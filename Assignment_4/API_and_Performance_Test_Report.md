# API Functional & Performance Test Report — Assignment No. 4
## Target System: JSONPlaceholder REST API (`https://jsonplaceholder.typicode.com`)

**Date:** December 23, 2026  
**Tools Used:** Postman Collection v2.1.0 (executed via **Newman CLI**) + Apache JMeter 5.6.3 Test Plan (`.jmx`) & live concurrent load-test runner matching the exact JMeter Thread Group configuration.

---

## 1. Functional API Test Results (Postman Collection via Newman)

**Command Executed:**
```powershell
npx.cmd newman run JSONPlaceholder_API_Collection.postman_collection.json -e JSONPlaceholder_Environment.postman_environment.json
```

### Summary Metrics
| Metric | Executed | Failed |
| :--- | :---: | :---: |
| **Iterations** | 1 | 0 |
| **HTTP Requests** | 8 | 0 |
| **Postman Test Scripts** | 8 | 0 |
| **Assertions** | **30** | **0 (100% Pass)** |
| **Total Run Duration** | 4s | — |
| **Total Data Received** | 31.08 kB | — |
| **Average Response Time** | 362 ms *(min: 32 ms, max: 688 ms, s.d.: 294 ms)* | — |

### Endpoint-by-Endpoint Validation
| Folder | Request | Status | Time (ms) | Assertions Passed | Validations Verified |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `01 - GET Endpoints` | `GET /posts` | `200 OK` | 183 | 5 / 5 | Status, RT < 2000ms, JSON header, array of 100 items, all keys/types |
| `01 - GET Endpoints` | `GET /posts/1` | `200 OK` | 37 | 5 / 5 | Status, RT < 2000ms, JSON header, keys, exact values (`id=1`, `userId=1`, `title`) |
| `01 - GET Endpoints` | `GET /posts?userId=1` | `200 OK` | 33 | 3 / 3 | Status, RT < 2000ms, all returned items belong to `userId=1` |
| `02 - POST Endpoints` | `POST /posts` | `201 Created` | 640 | 4 / 4 | Status, RT < 2000ms, JSON header, generated `id > 100` & echoed payload |
| `03 - PUT & PATCH` | `PUT /posts/1` | `200 OK` | 645 | 4 / 4 | Status, RT < 2000ms, JSON header, all updated fields match payload |
| `03 - PUT & PATCH` | `PATCH /posts/1` | `200 OK` | 688 | 3 / 3 | Status, RT < 2000ms, patched title & preserved existing fields |
| `04 - DELETE Endpoints` | `DELETE /posts/1` | `200 OK` | 640 | 3 / 3 | Status, RT < 2000ms, empty JSON object `{}` |
| `05 - Negative Tests` | `GET /posts/99999` | `404 Not Found` | 32 | 3 / 3 | Status `404`, RT < 2000ms, empty JSON object `{}` |

Raw Newman JSON output is saved at [`results/newman_report.json`](./results/newman_report.json).

---

## 2. Performance / Load Test Results

> **Execution Note:** Apache JMeter (`jmeter`) and Java are not installed on this workstation, so the load-test metrics below were gathered by executing a **live concurrent Python runner** against `https://jsonplaceholder.typicode.com` using the **exact same Thread Group settings** saved in [`JSONPlaceholder_Load_Test.jmx`](./JSONPlaceholder_Load_Test.jmx). To generate native JMeter GUI screenshots/HTML reports on a machine with Java & JMeter installed, follow the instructions in [`README.md`](./README.md).

### Load Test Configuration
* **Virtual Users (Threads):** `10`
* **Ramp-Up Period:** `5 seconds` (1 new virtual user launched every `0.5s`)
* **Loop Count:** `5 iterations` per user (`50 iterations × 5 endpoints = 250 total requests`)
* **Total Execution Time:** `9.26 seconds`

### Summary Report (JMeter-Compatible Format)
| Label | Samples | Avg (ms) | Min (ms) | Max (ms) | 90th Pct (ms) | Std Dev (ms) | Error % | Throughput (req/s) | Avg Bytes |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `GET All Posts (/posts)` | 50 | 193.8 | 29.0 | 1020.6 | 805.2 | 325.6 | 0.0% | 5.40 | 27,520.0 |
| `GET Single Post (/posts/1)` | 50 | 32.6 | 28.0 | 45.9 | 37.2 | 3.8 | 0.0% | 5.40 | 292.0 |
| `POST Create Post (/posts)` | 50 | 240.5 | 230.9 | 281.1 | 249.4 | 9.6 | 0.0% | 5.40 | 117.0 |
| `PUT Update Post (/posts/1)` | 50 | 283.5 | 232.7 | 667.5 | 310.7 | 123.5 | 0.0% | 5.40 | 101.0 |
| `DELETE Post (/posts/1)` | 50 | 256.6 | 229.7 | 656.1 | 260.0 | 80.7 | 0.0% | 5.40 | 2.0 |
| **TOTAL** | **250** | **201.4** | **28.0** | **1020.6** | **262.8** | **182.1** | **0.0%** | **27.01** | **5,606.4** |

![Load Test Summary Chart](./results/load_test_summary_chart.png)

![Response Time Timeline](./results/response_time_timeline.png)

---

## 3. Performance Analysis

1. **Response Time:**
   * **`GET /posts/1`** was the fastest endpoint (`32.6 ms` avg, `37.2 ms` p90, `3.8 ms` std dev), reflecting CDN edge caching on small single-item reads.
   * **`GET /posts`** showed high initial variance (`min 29.0 ms`, `max 1020.6 ms`, `p90 805.2 ms`) due to larger payload size (`~27.5 KB` per response) and cold connections during ramp-up.
   * **Write operations (`POST`, `PUT`, `DELETE`)** consistently averaged `240–284 ms` because they bypass read caching and hit origin simulation handlers (with occasional spikes to `~660 ms`).
   * All 250 requests completed well within the `2000 ms` SLA threshold defined in Postman.
2. **Throughput:**
   * Combined sustained throughput reached **`27.01 requests/second`** (`5.40 req/s` per endpoint) across 10 concurrent users with a 5-second ramp-up.
3. **Error Rate:**
   * **`0.0%` error rate** across all 250 requests (`200 OK` on GET/PUT/DELETE and `201 Created` on POST), confirming high reliability under 10-user concurrent load.
