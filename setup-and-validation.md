# Setup and validation

## 1. Collect and export

Use a Qualtrics pilot survey with matching export tags. Export CSV, all fields, numeric values (not labels). Keep the header, label and metadata rows intact. Export updated snapshots to a private Drive folder; retain previous exports for historical reconstruction.

## 2. Google Sheets and Apps Script

Create a blank private Google spreadsheet. From Extensions > Apps Script, paste `Code.gs` and replace the folder ID placeholder with the ID (not full URL) of the source folder. Save, review requested Drive/Sheets permissions and run `importSurveyResponses`. Create a time-driven trigger for that function with a 15-minute interval and failure notifications. The script creates or updates:

- Raw_Responses: unique latest records with original fields, private access only.
- Clean_Responses: reporting fields, validated rows and warning status.
- Validation_Errors: issue-level errors and warnings; multiple issues per response may appear.
- Import_Log: successful runs and counts. Failures surface in Apps Script execution history and trigger failure notifications; this script does not append failure rows to the log.

## 3. Power BI

In Desktop, connect to the private spreadsheet using the Google Sheets connector and authenticate. Create `Clean_Responses` using its query file. In the original `Student Engagement Survey Responses` query, replace its M code with the compatibility query (back up the PBIX first). Review DAX dependencies; Email and Student ID are deliberately empty placeholders. Do not count them for participant or response metrics. Use the response ID for counts. Apply the current-version belonging measure and keep four-point satisfaction and five-point belonging separate. Publish privately to Power BI Service. Authenticate the cloud connection; configure daily semantic model refresh at 8 AM, noon, 4 PM and 8 PM Eastern time if permitted. Refresh the browser report visuals after the semantic model updates if necessary. Check refresh history. In Desktop, refresh is manual.

## 4. Test cases

| Test | Expected result | Pilot status |
|---|---|---|
| Initial import | 30 unique records, 26 preview exclusions, 4 reporting-ready | Observed |
| Updated cumulative export | New ID imported, earlier IDs not duplicated | Reported successful by owner |
| Attendance = 14 | Outlier status; record still retained | Observed by owner |
| No student services | Blank services score remains not applicable | Logic implemented |
| Services used but no score | Critical validation error | Logic implemented |
| New satisfaction score outside 1–4 | Critical validation error | Logic implemented |
| New belonging score outside 1–5 | Critical validation error | Logic implemented |
| Repeat import | Unique response total unchanged; zero new IDs | Expected; confirm in log |
| Scheduled Power BI refresh | Success and updated model | Configured; verify in service |

## Optional: monitoring

Power BI Service has native alert rules for supported dashboard tiles. Create an `Outlier Responses` measure from Measures.dax, place it on a numeric card, publish and pin that individual card to a dashboard. Set a threshold above zero using Manage alerts if available. The alert is evaluated when refreshed data changes, and the notification is personal to its creator. Existing trigger failure notifications and semantic model refresh history provide operational monitoring. The outlier alert is an optional enhancement, not yet tested or configured.

## Limitations and next improvements

- Qualtrics CSV export/upload is manual; no API access on the pilot account.
- The script scans all retained exports on each run. Keep snapshots in the folder, rename or archive deliberately, and do not remove historical exports if they are the only copy. Latest modified file wins for a repeated response ID; uploading an older export later can supersede a newer record. For production, use a documented snapshot timestamp and incremental processing.
- Term/program mappings are explicit and must be updated for new codes; current ETL checks presence, not membership in those maps. For a production workflow, version the codebook and fail or quarantine unknown codes.
- Nine or ten digit IDs are provisionally accepted based on pilot records; use an institution-approved ID policy. Potential respondent duplicates are warnings; response IDs deduplicate submissions, not individual students.
- The outlier rule is a fixed review threshold, not a statistical anomaly detector. Do not automatically discard legitimately high attendance.
- Legacy and current belonging scores must not be pooled; current-version measure handles this. The sample is small and synthetic; no generalization to an actual institution.
- Raw data and qualitative feedback may include sensitive information. Review any public screenshot, report and demo input before sharing. Do not publish real student-level data or personal links.
- Public code has been reconstructed and syntax-checked for JavaScript; Power Query and DAX need a live Power BI environment to validate. The original PBIX itself is not included.
