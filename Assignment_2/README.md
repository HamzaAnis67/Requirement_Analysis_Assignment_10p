# Assignment No. 2 – Test Plan, Test Cases & Test Execution Report
## Online Book Store System (*BookVerse* — Release 1.0)

This directory contains all deliverables for **Assignment No. 2 (Test Plan and Test Cases)** of the QA Internship program, built directly on top of the functional and non-functional requirements refined in Assignment 1.

---

## 📂 Deliverables in `Assignment2/`

| Deliverable | File(s) | Description |
| :--- | :--- | :--- |
| **High-Level Test Plan** | [`Test_Plan_Document.docx`](./Test_Plan_Document.docx) / [`TEST_PLAN.md`](./TEST_PLAN.md) | Covers Introduction, Scope, Objectives, Test Environment, Testing Types, Entry/Exit Criteria, Risks/Assumptions, and Deliverables. |
| **Test Cases Export (CSV)** | [`TestCases_Export.csv`](./TestCases_Export.csv) | All **36 test cases** with ID, Suite, Requirement ID, Scenario, Preconditions, Steps, Test Data, Expected Result, Priority, Test Type, Classification Tags, Automation Candidate, Status, Actual Result, and Defect ID. |
| **Testworthy Import CSV** | [`TestCases_Testworthy_Import.csv`](./TestCases_Testworthy_Import.csv) | Clean CSV formatted for direct import into **Testworthy** Test Suites (`TS-01` through `TS-07`). |
| **Test Execution Report** | [`Test_Execution_Report.docx`](./Test_Execution_Report.docx) / [`TEST_EXECUTION_REPORT.md`](./TEST_EXECUTION_REPORT.md) / [`report-272.pdf`](./report-272.pdf) | Realistic Test Run (`TR-01`) report with visual charts, suite-wise metrics (**30 Pass / 4 Fail / 2 Blocked**), defect log (`BUG-001`–`BUG-004`), blocker log (`BLK-001`–`BLK-002`), and native **Testworthy PDF export** (`report-272.pdf`). |
| **Charts** | [`charts/execution_summary.png`](./charts/execution_summary.png), [`charts/classification_breakdown.png`](./charts/classification_breakdown.png) | Visual KPI charts embedded in the Word & Markdown reports. |

---

## 📊 Test Suite & Classification Summary

* **Total Test Cases:** `36` across `7` logical Testworthy suites (`TS-01` to `TS-07`)
* **Execution Results (`TR-01`):** `30 Pass (83.3%)` | `4 Fail (11.1%)` | `2 Blocked (5.6%)` | **Smoke Pass Rate: 100% (8/8)**
* **Classifications:**
  * **Smoke:** 8 cases
  * **Regression:** 31 tagged cases
  * **Negative / Boundary:** 13 cases
  * **Automation Candidates:** 22 cases

---

## 🛠️ Step-by-Step Guide: Managing & Exporting in Testworthy

If you want to upload these exact suites into your personal **Testworthy** workspace and download native Testworthy PDF/CSV artifacts:

1. **Create Project in Testworthy**
   * Log in to [Testworthy](https://testworthy.us/) and click **Create Project**.
   * Name: `BookVerse - Online Book Store (QA Assignment 2)`.
2. **Add Test Suites (`S3`)**
   * Create the 7 suites (or let CSV import auto-map sections):
     * `TS-01: User Registration & Authentication`
     * `TS-02: Book Catalog Browsing & Search`
     * `TS-03: Book Details & Live Inventory`
     * `TS-04: Shopping Cart & Pricing Engine`
     * `TS-05: Checkout, Payment & Order Confirmation`
     * `TS-06: Reviews, Wishlist & Admin Operations`
     * `TS-07: Non-Functional (Security, Performance, Usability)`
3. **Import Test Cases (`S2` & `S3`)**
   * Inside your Testworthy project, go to **Test Cases → Import CSV**.
   * Upload [`TestCases_Testworthy_Import.csv`](./TestCases_Testworthy_Import.csv) and map columns (`Title`, `Section`, `Preconditions`, `Steps`, `Expected Result`, `Priority`, `Type`, `References`).
4. **Create & Execute Test Run (`S4`)**
   * Go to **Test Runs → Add Test Run** → Name it `TR-01 - Release 1.0 Full Functional & NFR Cycle`.
   * Select all 36 test cases and mark each case's result (`Pass`, `Fail`, `Blocked`) matching [`TestCases_Export.csv`](./TestCases_Export.csv), adding the Defect/Blocker comments for the 4 failed and 2 blocked cases.
5. **Download Testworthy Execution Report & Export CSV (`S5` & `S6`)**
   * Open **Reports → Test Run Summary** in Testworthy and download the PDF/HTML report.
   * Open **Test Cases → Export CSV** to download Testworthy's native CSV export (and optionally replace or keep alongside `TestCases_Export.csv` in this folder).

---

## 🔄 Regenerating Deliverables (Optional)
If you edit any test case in `test_cases_data.py`, regenerate all CSVs, charts, Word docs, and Markdown reports automatically:
```powershell
python Assignment2/test_cases_data.py
python Assignment2/make_test_plan.py
python Assignment2/make_execution_report.py
```
