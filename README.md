# Institutional Survey Assessment & Reporting Automation

A student engagement survey portfolio project by Rishi Armoor. Demonstrates survey design, distribution, data quality, longitudinal reporting and a low-cost automated reporting workflow using synthetic pilot responses.

## Problem

Qualtrics survey reporting can require repeated CSV exports, manual data preparation and report refreshes. My personal Qualtrics plan restricted API access and native invitation emails. I wanted to automate the reporting stages without a paid integration platform, while preserving data quality and keeping personal identifiers out of the report.

## Solution

```mermaid
flowchart TD
    Q[Qualtrics survey] -->|Manual CSV export and upload| D[Google Drive]
    D -->|Scheduled every 15 minutes| A[Google Apps Script]
    A --> S[Google Sheets]
    S -->|Scheduled semantic model refresh| P[Power BI Service]
    S -->|Manual refresh for development| B[Power BI Desktop]
```

The only regular manual collection step is to export the Qualtrics response CSV and upload it to Drive. Apps Script scans retained exports, deduplicates response IDs, validates data and rebuilds reporting tables. Power Query restores coded labels and preserves the existing report model. Power BI Service has a configured refresh schedule; Desktop refresh remains manual. This is batch/semi-automated reporting, not a real-time API integration.

## Project highlights

- Designed student success/retention, engagement and career outcomes surveys; the implemented reporting pipeline focuses on **Student Engagement**.
- Used question display logic, skip logic, piped text, embedded metadata, numeric and pattern-based validation, and optional feedback prompts.
- Prepared a synthetic contact list of 15 and generated personal links in Qualtrics; invitations were simulated manually, not emailed to real students.
- Exported numeric response recodes and retained historical survey versions.
- Excluded preview responses, detected duplicates by Response ID, validated mandatory fields and scale ranges, and treated skipped satisfaction answers as missing by design.
- Flagged event attendance of 10 or more as a review threshold, not an error or automatic exclusion.
- Connected a pre-existing Power BI report to Google Sheets, preserving suitable column names and visuals; configured cloud refresh four times daily.
- Maintained a separate current-version belonging measure because its scale changed from four to five points.

## Verified pilot results

The first import logged 30 unique responses, including 26 preview responses, and produced 4 reporting-ready responses. Three of the four latest-version rows were generated-link responses and one was a preview; the four reporting-ready rows included one older QR response. This is a technical pilot, **not** a representative sample or a real student response rate. A subsequent new-response import and Power BI Desktop refresh were reported successful by the project owner. An existing 14-event record was verified as flagged in Power BI. Cloud scheduled refresh has been configured; verify an actual scheduled run in refresh history before calling it validated.

## Repository contents

| Path | Purpose |
|---|---|
| `apps-script/Code.gs` | ETL script with placeholder configuration |
| `power-bi/Clean_Responses.pq` | Google Sheets connection and types |
| `power-bi/Student_Engagement_Survey_Responses.pq` | Existing report compatibility, code mappings and outlier flag |
| `power-bi/Measures.dax` | Current-version belonging measure, example KPI formulas and optional monitoring measure |
| `docs/setup-and-validation.md` | Reproduction steps, checks and limitations |
| `docs/survey-design.md` | Survey instrument and distribution design |

## Demo and dashboard

- Survey: add a public anonymous **demo copy** link here, not a personal link tied to a contact. The demo should request only fictional test entries and should not feed the reporting pilot.
- Dashboard: add an up-to-date, redacted dashboard screenshot to `docs/dashboard.png` and embed it here when available.

Actual survey responses, contacts, personal links, private spreadsheet URLs, folder IDs and PBIX files are deliberately not included. The source code is reconstructed from the implementation conversation with configuration placeholders and tightened satisfaction rules; it is not an export taken directly from the live accounts.

## Data governance

Keep the Drive export folder and spreadsheet private. The clean sheet excludes direct identifiers such as emails, student IDs, names and IP addresses, but response keys and free-text comments may still contain sensitive information; review or redact comments and small groups before sharing. Use synthetic test data only in public demonstrations. Institutional deployment would require approved storage, access control, retention policies and a documented survey data dictionary.
