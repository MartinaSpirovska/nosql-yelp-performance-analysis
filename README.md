# NoSQL Yelp Performance Analysis

This repository contains the source code and experimental materials for the project:

**Document бази на податоци: MongoDB и CouchDB — Споредбена анализа на перформансите**

The project was developed for the course **Неструктурирани бази на податоци** at the Faculty of Computer Science and Engineering (FINKI), Ss. Cyril and Methodius University in Skopje.

## Project Goal

The goal of this project is to compare the performance of two document-oriented NoSQL databases:

- MongoDB
- Apache CouchDB

The comparison is performed using the **Yelp Academic Dataset** and two different data models:

- **Flat model** — data is stored in separate collections/documents.
- **Embedded model** — recent reviews are embedded inside business documents.

The experiments are executed in two resource configurations:

- **Limited:** 1 CPU, 2 GB RAM
- **High:** 4 CPUs, 4 GB RAM

## Quick Navigation

| Section | Description |
|---|---|
| [`docker-compose.yml`](./docker-compose.yml) | Docker setup for MongoDB and CouchDB limited/high instances |
| [`import_new.js`](./import_new.js) | Script used for importing/preparing the dataset |
| [`mongodb/`](./mongodb/) | MongoDB queries, indexes, flat model, embedded model and benchmark scripts |
| [`mongodb/indexes/`](./mongodb/indexes/) | MongoDB index definitions |
| [`mongodb/flat_mongo/`](./mongodb/flat_mongo/) | MongoDB flat model queries |
| [`mongodb/embedded_mongo/`](./mongodb/embedded_mongo/) | MongoDB embedded model queries |
| [`mongodb/benchmark/`](./mongodb/benchmark/) | MongoDB benchmark scripts |
| [`couchdb/benchmark/`](./couchdb/benchmark/) | CouchDB benchmark scripts and query implementations |
| [`results_flat_model/`](./results_flat_model/) | Results and charts for the flat model |
| [`results_embedded_model/`](./results_embedded_model/) | Results and charts for the embedded model |

## Repository Structure

```text
nosql-yelp-performance-analysis/
│
├── docker-compose.yml
├── import_new.js
├── package.json
├── package-lock.json
│
├── mongodb/
│   ├── indexes/
│   ├── flat_mongo/
│   ├── embedded_mongo/
│   └── benchmark/
│
├── couchdb/
│   └── benchmark/
│
├── results_flat_model/
│
└── results_embedded_model/
```

## Dataset

The project uses the **Yelp Academic Dataset**.

Dataset source:

https://www.yelp.com/dataset

The dataset contains multiple JSON datasets, including:

- businesses
- reviews
- users
- check-ins
- tips

The data is imported into both MongoDB and CouchDB so that the same logical queries can be tested on both systems.

## Data Models

### Flat Model

In the flat model, the original dataset structure is preserved. Each type of data is stored separately, for example:

- business
- review
- user
- checkin
- tip

This model avoids duplication, but complex queries often need to connect data from multiple collections/documents.

### Embedded Model

In the embedded model, the most recent reviews are embedded directly inside the business documents.

Each business document contains a field named `recent_reviews`, where up to 500 recent reviews for that business are stored.

This model reduces the need for joins/multiple requests, but increases document size.

## Experimental Environment

The databases are started using Docker Compose.

The setup contains four database instances:

| Instance | Port | CPU | RAM |
|---|---:|---:|---:|
| MongoDB Limited | 27017 | 1 CPU | 2 GB |
| MongoDB High | 27018 | 4 CPUs | 4 GB |
| CouchDB Limited | 5984 | 1 CPU | 2 GB |
| CouchDB High | 5985 | 4 CPUs | 4 GB |

The Docker configuration is available here:

[`docker-compose.yml`](./docker-compose.yml)

## Queries and Benchmarks

The project includes two groups of benchmark queries:

### Flat model queries

The flat model includes simple, complex and aggregation queries, such as:

- search businesses by city
- search businesses by rating
- get reviews for a selected business
- get businesses reviewed by a selected user
- calculate average rating by city
- calculate reviews by month/year/rating

MongoDB implementation:

[`mongodb/flat_mongo/`](./mongodb/flat_mongo/)

CouchDB implementation:

[`couchdb/benchmark/`](./couchdb/benchmark/)

### Embedded model queries

The embedded model includes queries that work with reviews embedded inside business documents, such as:

- number of reviews per business
- average review rating per business
- number of reviews per city
- number of positive reviews
- review distribution by rating
- review statistics by year

MongoDB implementation:

[`mongodb/embedded_mongo/`](./mongodb/embedded_mongo/)

CouchDB implementation:

[`couchdb/benchmark/`](./couchdb/benchmark/)

## Results

The measured execution times and generated charts are available in the results folders:

- Flat model results: [`results_flat_model/`](./results_flat_model/)
- Embedded model results: [`results_embedded_model/`](./results_embedded_model/)

The results compare:

- MongoDB Limited
- MongoDB High
- CouchDB Limited
- CouchDB High

The main goal of the results is to show how the database system, data model, indexes and available resources affect query execution time.

## How to Run

Start the database containers:

```bash
docker compose up -d
```

Install dependencies:

```bash
npm install
```

Import/prepare the dataset:

```bash
node import_new.js
```

Then run the benchmark scripts from the relevant folders:

```bash
cd mongodb/benchmark
```

or:

```bash
cd couchdb/benchmark
```

The exact benchmark scripts are organized inside the MongoDB and CouchDB folders.

## Notes

The full Yelp dataset is not included in this repository because of its size. It should be downloaded separately from the official Yelp dataset page.

The embedded model uses up to **500 most recent reviews per business**, so embedded-model results should be interpreted within that modeling decision.

## Authors

- Darko Divanisov — 201023
- Martin Grombanovski — 222061
- Sreten Glavincheski — 226019
- Ajsun Sulejmanturk — 221531
- Martina Spirovska — 221049
