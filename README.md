# NoSQL Yelp Performance Analysis

This repository contains the implementation of the **NoSQL Databases** course project developed at the **Faculty of Computer Science and Engineering (FINKI), Ss. Cyril and Methodius University**.

---

##  Project Overview

This project presents a comparative performance analysis of **MongoDB** and **Apache CouchDB** using the **Yelp Academic Dataset**.

Two different data models were evaluated:

* Flat Model
* Embedded Model

Benchmark experiments were performed under two hardware configurations:

* **Limited resources:** 1 CPU, 2 GB RAM
* **High resources:** 4 CPUs, 4 GB RAM

The performance evaluation includes **simple**, **complex**, and **aggregation** queries executed on both database systems.

---

##  Technologies

* MongoDB
* Apache CouchDB
* Docker
* Node.js
* JavaScript

---

##  Repository Structure

```text
nosql-yelp-project
│
├── docker-compose.yml          # Docker configuration
├── package.json
├── package-lock.json
├── import_new.js               # Dataset import script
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
├── results_embedded_model/
│
└── report/
    └── Elaborat.pdf
```

---

##  Dataset

This project uses the **Yelp Academic Dataset**.

Dataset download:

https://www.yelp.com/dataset

---

##  Authors

* Martina Spirovska (221049)
* Sreten Glavincheski (226019)
* Martin Grombanovski (222061)
* Darko Divanisov (201023)
* Ajsun Sulejmanturk (221531)

---

##  License

This repository was created for educational purposes as part of the **NoSQL Databases** course at **FINKI**.
