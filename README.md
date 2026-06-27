\# NoSQL Yelp Performance Analysis



This repository contains the implementation of the NoSQL Databases course project developed at the Faculty of Computer Science and Engineering (FINKI), Ss. Cyril and Methodius University.



\## Project Overview



The project presents a comparative performance analysis of \*\*MongoDB\*\* and \*\*Apache CouchDB\*\* using the \*\*Yelp Academic Dataset\*\*. The evaluation compares two different data models:



\* Flat model

\* Embedded model



Benchmark experiments were performed under two hardware configurations:



\* Limited resources (1 CPU, 2 GB RAM)

\* High resources (4 CPUs, 4 GB RAM)



The performance evaluation includes simple, complex and aggregation queries executed on both database systems.



\## Technologies



\* MongoDB

\* Apache CouchDB

\* Docker

\* Node.js

\* JavaScript



\## Repository Structure



```text

docker-compose.yml      Docker configuration



import\_new.js           Dataset import script



mongodb/                MongoDB implementation

&#x20;   indexes/

&#x20;   flat\_mongo/

&#x20;   embedded\_mongo/

&#x20;   benchmark/



couchdb/                CouchDB benchmark scripts



results\_flat\_model/     Benchmark results for the Flat model



results\_embedded\_model/ Benchmark results for the Embedded model



report/                 Final project report

```



\## Dataset



This project uses the Yelp Academic Dataset.



https://www.yelp.com/dataset



\## Authors



\* Martina Spirovska 221049

\* Сретен Главинчески 226019

\* Мартин Громбановски 222061

\* Дарко Диванисов 201023

\* Ajsun Sulejmanturk 221531



