# Assignment No. 4 – API Testing (Postman & Apache JMeter)
## Target API: JSONPlaceholder (`https://jsonplaceholder.typicode.com/`)

This directory contains all deliverables for **Assignment No. 4 (API Testing)** of the QA Internship program, covering functional REST API testing with automated Postman scripts and load/performance testing with Apache JMeter.

---

## 📂 Deliverables in `Assignment4/`

| Deliverable | File | Description |
| :--- | :--- | :--- |
| **Postman Collection** | [`JSONPlaceholder_API_Collection.postman_collection.json`](./JSONPlaceholder_API_Collection.postman_collection.json) | 8 automated REST API tests across 5 folders (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`, `Negative`) with 30 `pm.test` assertions. |
| **Postman Environment** | [`JSONPlaceholder_Environment.postman_environment.json`](./JSONPlaceholder_Environment.postman_environment.json) | Stores `baseUrl`, `postId`, `userId`, `createdPostId`, and `maxResponseTimeMs`. |
| **JMeter Test Plan** | [`JSONPlaceholder_Load_Test.jmx`](./JSONPlaceholder_Load_Test.jmx) | Apache JMeter 5.6.3 plan with `10 Threads`, `5s Ramp-Up`, `5 Loops`, 5 HTTP samplers, status assertions, `View Results Tree`, and `Summary Report`. |
| **Test Report** | [`API_and_Performance_Test_Report.md`](./API_and_Performance_Test_Report.md) | Verified Newman functional test results (**30/30 passed**) and 250-request load test analysis (Avg `201.4ms`, Throughput `27.01 req/s`, Error `0.0%`). |
| **Results & Charts** | [`results/`](./results/) | `newman_report.json`, `load_test_summary.csv`, `load_test_raw_results.csv`, `load_test_summary_chart.png`, and `response_time_timeline.png`. |
| **Load Test Runner** | [`run_load_test_and_report.py`](./run_load_test_and_report.py) | Optional helper script used to execute the 250-request baseline load test and generate summary CSVs/charts. |

---

## 🚀 How to Run the Postman Tests

### Option A: Postman Desktop App (GUI)
1. Open **Postman** → click **Import**.
2. Import both:
   - `JSONPlaceholder_API_Collection.postman_collection.json`
   - `JSONPlaceholder_Environment.postman_environment.json`
3. Select **`JSONPlaceholder Environment`** in the top-right environment dropdown.
4. Click the collection → **Run collection** → **Run JSONPlaceholder API Testing - Assignment 4**.
5. Verify **8 requests** and **30/30 assertions passed**.

### Option B: Newman CLI (Terminal)
```powershell
npx.cmd newman run JSONPlaceholder_API_Collection.postman_collection.json `
  -e JSONPlaceholder_Environment.postman_environment.json `
  --reporters cli,json `
  --reporter-json-export results/newman_report.json
```

---

## 📈 How to Run the Apache JMeter Load Test

### Prerequisites
- Install **Java (JDK 11+)** and **Apache JMeter 5.6+**.

### Option A: JMeter GUI
1. Launch JMeter (`jmeter.bat` on Windows or `jmeter` on macOS/Linux).
2. Go to **File → Open** and select `JSONPlaceholder_Load_Test.jmx`.
3. Inspect the Thread Group settings:
   - **Number of Threads (Users):** `10`
   - **Ramp-Up Period (seconds):** `5`
   - **Loop Count:** `5`
4. Click the green **Start (▶)** button.
5. View live output in **View Results Tree** and **Summary Report** (take screenshots if your evaluator requests native JMeter GUI screenshots).

### Option B: JMeter Non-GUI Mode + HTML Dashboard Report (Recommended)
```powershell
mkdir results -Force
jmeter -n -t JSONPlaceholder_Load_Test.jmx `
  -l results/jmeter_results.jtl `
  -e -o results/jmeter_html_report
```
Open `results/jmeter_html_report/index.html` in a browser to inspect interactive JMeter graphs.

---

## 📊 Latest Verified Results Summary

* **Postman / Newman Functional Run:** `8 / 8` requests passed | **`30 / 30` assertions passed** | Duration: `4s` | Avg RT: `362 ms`
* **Concurrent Load Test (10 Users / 5s Ramp-Up / 5 Loops):** `250` requests | Duration: `9.26s` | Avg RT: **`201.4 ms`** | 90th Pct: `262.8 ms` | Throughput: **`27.01 req/s`** | Error Rate: **`0.0%`**
