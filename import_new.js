const fs = require('fs');
const path = require('path');
const readline = require('readline');
const { MongoClient } = require('mongodb');

const DATASET_PATH = './yelp_dataset';

const MONGO_BATCH_SIZE = 1000;

const COUCH_BATCH_SIZE = 5000;

const COUCH_CONCURRENCY = 4;

const FILES = {
  business: 'yelp_academic_dataset_business.json',
  review: 'yelp_academic_dataset_review.json',
  user: 'yelp_academic_dataset_user.json',
  checkin: 'yelp_academic_dataset_checkin.json',
  tip: 'yelp_academic_dataset_tip.json'
};

async function importMongoDB(port, label) {
  console.log(`\n  MongoDB (${label}) - Port ${port}`);
  const client = new MongoClient(`mongodb://admin:admin123@localhost:${port}/yelp?authSource=admin`);
  await client.connect();
  const db = client.db('yelp');

  for (const [collection, filename] of Object.entries(FILES)) {
    const filepath = path.join(DATASET_PATH, filename);
    if (!fs.existsSync(filepath)) continue;

    console.log(`  Importing ${collection}...`);
    const coll = db.collection(collection);
    const stream = fs.createReadStream(filepath, 'utf-8');
    const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

    let batch = [], count = 0;
    for await (const line of rl) {
      if (!line.trim()) continue;
      try { batch.push(JSON.parse(line)); } catch (e) { continue; }

      if (batch.length >= MONGO_BATCH_SIZE) {
        try { await coll.insertMany(batch, { ordered: false }); } catch (e) {}
        count += batch.length;
        batch = [];
        if (count % 10000 === 0) process.stdout.write(`\r     ${count.toLocaleString()}...`);
      }
    }
    if (batch.length) {
      try { await coll.insertMany(batch, { ordered: false }); } catch (e) {}
      count += batch.length;
    }
  }
  await client.close();
  console.log(`  MongoDB ${label} - Port ${port} done!`);
}

async function sendBulkDocs(base, dbName, auth, docs) {
  const res = await fetch(`${base}/${dbName}/_bulk_docs?batch=ok`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': auth },
    body: JSON.stringify({ docs })
  });

  let result = [];
  try { result = await res.json(); } catch (e) {}

  if (Array.isArray(result)) {
    let ok = 0, err = 0;
    for (const r of result) {
      if (r.ok) ok++;
      else if (r.error) err++;
    }
    return { ok, err, sent: docs.length };
  }

  return { ok: docs.length, err: 0, sent: docs.length };
}

async function runPipelined(tasks, concurrency) {
  const results = [];
  let i = 0;
  async function worker() {
    while (i < tasks.length) {
      const idx = i++;
      results[idx] = await tasks[idx]();
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  return results;
}

async function importCouchDB(port, label) {
  console.log(`\n  CouchDB (${label}) - Port ${port}`);
  const base = `http://localhost:${port}`;
  const auth = 'Basic ' + Buffer.from('admin:admin123').toString('base64');

  for (const [name, filename] of Object.entries(FILES)) {
    const dbName = `yelp_${name}`;
    const filepath = path.join(DATASET_PATH, filename);
    if (!fs.existsSync(filepath)) continue;

    await fetch(`${base}/${dbName}`, { method: 'PUT', headers: { 'Authorization': auth } });

    const stream = fs.createReadStream(filepath, 'utf-8');
    const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

    let count = 0, errors = 0;
    let pendingBatches = [];
    let batch = [];

    const flushPending = async () => {
      if (pendingBatches.length === 0) return;
      const tasks = pendingBatches.map(b => () => sendBulkDocs(base, dbName, auth, b));
      const results = await runPipelined(tasks, COUCH_CONCURRENCY);
      for (const r of results) {
        count += r.ok;
        errors += r.err;
      }
      pendingBatches = [];
    };

    for await (const line of rl) {
      if (!line.trim()) continue;
      let doc;
      try { doc = JSON.parse(line); } catch (e) { continue; }

      if (doc.business_id) doc._id = doc.business_id;
      else if (doc.review_id) doc._id = doc.review_id;
      else if (doc.user_id) doc._id = doc.user_id;
      else doc._id = String(Math.random());

      if (doc._id.startsWith('_')) {
        doc._id = 'id_' + doc._id;
      }

      batch.push(doc);

      if (batch.length >= COUCH_BATCH_SIZE) {
        pendingBatches.push(batch);
        batch = [];
        if (pendingBatches.length >= COUCH_CONCURRENCY) {
          await flushPending();
        }
      }
    }
    if (batch.length) pendingBatches.push(batch);
    await flushPending();
  }
  console.log(` CouchDB ${label} - Port ${port} done!`);
}

async function main() {
  console.log('='.repeat(50));
  console.log('   YELP IMPORT');
  console.log('='.repeat(50));

  await Promise.all([
    importMongoDB(27017, 'Limited'),
    importMongoDB(27018, 'High'),
    importCouchDB(5984, 'Limited'),
    importCouchDB(5985, 'High')
  ]);

  console.log('\n' + '='.repeat(50));
  console.log('DONE');
  console.log('='.repeat(50));
}

main().catch(console.error);
