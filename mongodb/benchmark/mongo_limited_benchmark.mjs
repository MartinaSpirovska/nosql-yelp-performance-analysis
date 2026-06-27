import { MongoClient } from "mongodb";
import { performance } from "perf_hooks";

const port = 27017;
const client = new MongoClient(
    `mongodb://admin:admin123@localhost:${port}/yelp?authSource=admin`
);

await client.connect();
const db = client.db("yelp");

const BENCHMARK_LIMIT = 10000;

async function measure(label, queryFunction) {
    const start = performance.now();
    const resultCount = await queryFunction();
    const end = performance.now();

    console.log(`${label}: ${((end - start) / 1000).toFixed(3)}s | results: ${resultCount}`);
}

async function countCursor(cursor) {
    let count = 0;
    for await (const _ of cursor) {
        count++;
    }
    return count;
}

console.log("MongoDB LIMITED benchmark started");

await measure("Q1 - Businesses in Philadelphia", async () => {
    return await countCursor(
        db.collection("business").find({ city: "Philadelphia" }).limit(BENCHMARK_LIMIT)
    );
});

await measure("Q2 - Businesses with rating >= 4", async () => {
    return await countCursor(
        db.collection("business").find({ stars: { $gte: 4 } }).limit(BENCHMARK_LIMIT)
    );
});

await measure("Q3 - Business by ID", async () => {
    const result = await db.collection("business").findOne({
        business_id: "MTSW4McQd7CbVtyjqoe9mw"
    });
    return result ? 1 : 0;
});

await measure("Q4 - Reviews for given business", async () => {
    return await countCursor(
        db.collection("business").aggregate([
            { $match: { business_id: "MTSW4McQd7CbVtyjqoe9mw" } },
            {
                $lookup: {
                    from: "review",
                    localField: "business_id",
                    foreignField: "business_id",
                    as: "reviews"
                }
            },
            { $unwind: "$reviews" },
            { $limit: BENCHMARK_LIMIT }
        ], { allowDiskUse: true })
    );
});

await measure("Q5 - Businesses reviewed by given user", async () => {
    return await countCursor(
        db.collection("review").aggregate([
            { $match: { user_id: "mh_-eMZ6K5RLWhZyISBhwA" } },
            {
                $lookup: {
                    from: "business",
                    localField: "business_id",
                    foreignField: "business_id",
                    as: "business"
                }
            },
            { $unwind: "$business" },
            { $limit: BENCHMARK_LIMIT }
        ], { allowDiskUse: true })
    );
});

await measure("Q6 - Tips for Restaurants", async () => {
    return await countCursor(
        db.collection("business").aggregate([
            { $match: { categories: /Restaurants/ } },
            {
                $lookup: {
                    from: "tip",
                    localField: "business_id",
                    foreignField: "business_id",
                    as: "tips"
                }
            },
            { $unwind: "$tips" },
            { $limit: BENCHMARK_LIMIT }
        ], { allowDiskUse: true })
    );
});


await measure("Q7 - Check-in counts for businesses rated >= 4", async () => {
    return await countCursor(
        db.collection("business").aggregate([
            { $match: { stars: { $gte: 4 } } },
            {
                $lookup: {
                    from: "checkin",
                    localField: "business_id",
                    foreignField: "business_id",
                    as: "checkin_data"
                }
            },
            { $unwind: "$checkin_data" },
            {
                $project: {
                    business_id: 1,
                    name: 1,
                    stars: 1,
                    checkin_count: {
                        $size: { $split: ["$checkin_data.date", ", "] }
                    }
                }
            },
            { $limit: BENCHMARK_LIMIT },
            { $sort: { checkin_count: -1 } }
        ], { allowDiskUse: true })
    );
});


await measure("Q8 - Average rating by city", async () => {
    return await countCursor(
        db.collection("business").aggregate([
            {
                $group: {
                    _id: "$city",
                    average_stars: { $avg: "$stars" },
                    business_count: { $sum: 1 }
                }
            },
            { $match: { business_count: { $gte: 50 } } },
            { $sort: { average_stars: -1 } }
        ])
    );
});


await measure("Q9 - Top 10 businesses by review count per category", async () => {
    const result = await db.collection("business").aggregate([
        { $match: { categories: { $ne: null } } },
        {
            $addFields: {
                category_array: {
                    $map: {
                        input: { $split: ["$categories", ","] },
                        as: "category",
                        in: { $trim: { input: "$$category" } }
                    }
                }
            }
        },
        { $unwind: "$category_array" },
        { $sort: { category_array: 1, review_count: -1 } },
        {
            $group: {
                _id: "$category_array",
                top_businesses: {
                    $push: {
                        business_id: "$business_id",
                        name: "$name",
                        review_count: "$review_count"
                    }
                }
            }
        },
        {
            $project: {
                category: "$_id",
                top_10_businesses: { $slice: ["$top_businesses", 10] }
            }
        },
        { $count: "total_categories" }
    ], { allowDiskUse: true }).toArray();

    return result[0]?.total_categories || 0;
});


await measure("Q10 - Reviews per rating by month/year", async () => {
    const result = await db.collection("review").aggregate([
        {
            $addFields: {
                review_date: {
                    $dateFromString: { dateString: "$date" }
                }
            }
        },
        {
            $group: {
                _id: {
                    year: { $year: "$review_date" },
                    month: { $month: "$review_date" },
                    stars: "$stars"
                },
                review_count: { $sum: 1 }
            }
        },
        { $sort: { "_id.year": 1, "_id.month": 1, "_id.stars": 1 } },
        { $count: "total_groups" }
    ], { allowDiskUse: true }).toArray();

    return result[0]?.total_groups || 0;
});

console.log("MongoDB LIMITED benchmark completed");

await client.close();