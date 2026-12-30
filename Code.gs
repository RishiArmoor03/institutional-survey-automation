// Replace with the ID of your private Student_Engagement export folder.
const FOLDER_ID = "PASTE_YOUR_FOLDER_ID_HERE";

function importSurveyResponses() {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const iterator = DriveApp.getFolderById(FOLDER_ID).getFiles();
    const files = [];
    while (iterator.hasNext()) {
      const file = iterator.next();
      if (file.getName().toLowerCase().endsWith(".csv")) files.push(file);
    }
    if (!files.length) throw new Error("No CSV files found in the source folder.");
    files.sort((a,b) => a.getLastUpdated() - b.getLastUpdated());
    const records = new Map();
    const headers = new Set();
    let duplicateCount = 0;
    const rawSheet = getSheet(ss, "Raw_Responses");
    const cleanSheet = getSheet(ss, "Clean_Responses");
    const errorSheet = getSheet(ss, "Validation_Errors");
    const logSheet = getSheet(ss, "Import_Log");
    const oldData = rawSheet.getDataRange().getDisplayValues();
    const oldIdIndex = oldData[0].indexOf("ResponseId");
    const existingIds = new Set(oldIdIndex >= 0 ? oldData.slice(1).map(row => row[oldIdIndex]) : []);

    // EXTRACT: Rebuild from retained exports, preferring the latest modified file.
    files.forEach(file => {
      const csv = Utilities.parseCsv(file.getBlob().getDataAsString().replace(/^\uFEFF/, ""));
      const columns = csv[0];
      const required = ["ResponseId", "DistributionChannel", "Finished", "Q1", "Q2", "Q3", "Q4", "Q6", "Q7_1", "Q8_1", "Q9_1"];
      required.forEach(column => {
        if (!columns.includes(column)) throw new Error("Missing column " + column + " in " + file.getName());
      });
      if (!csv[2] || !csv[2].some(value => value.includes("ImportId"))) throw new Error("Unexpected CSV metadata structure.");
      columns.forEach(column => headers.add(column));
      csv.slice(3).forEach(row => {
        const record = {};
        columns.forEach((column,index) => record[column] = row[index] || "");
        const id = record.ResponseId.trim();
        if (!id) return;
        if (records.has(id)) duplicateCount++;
        records.set(id, record);
      });
    });

    // TRANSFORM: Critical validation errors exclude records; warnings retain them.
    const cleanRows = [], errors = [];
    let previews = 0, newRecords = 0;
    const cleanHeaders = ["ResponseId", "RecordedDate", "Term_Code", "Program_Code", "Other_Program", "Events_Attended", "Academic_Satisfaction", "Services_Used", "Services_Satisfaction", "Campus_Belonging", "Positive_Feedback", "Improvement_Feedback", "Survey_Version", "Data_Quality_Status"];
    records.forEach((r,id) => {
      if (!existingIds.has(id)) newRecords++;
      if (r.DistributionChannel === "preview") { previews++; return; }
      const issues = [], warnings = [];
      const email = (r.Q1 || "").trim().toLowerCase();
      const studentId = (r.Q2 || "").trim();
      const version = r.survey_version || "Legacy";
      if (r.Finished !== "1") issues.push("Incomplete response");
      if (!/^s[0-9]+@nwmissouri\.edu$/i.test(email)) {
        if (version === "Legacy") warnings.push("Legacy email format");
        else issues.push("Invalid university email");
      }
      if (!/^\d{9,10}$/.test(studentId)) issues.push("Missing or invalid student ID");
      if (r.ExternalReference && r.ExternalReference.trim() !== studentId) warnings.push("Student ID differs from contact reference");
      if (!r.Q3) issues.push("Missing academic term");
      if (!r.Q4) issues.push("Missing academic program");
      if (r.Q4 === "4" && !(r.Q5 || "").trim()) issues.push("Missing Other program description");
      const events = (r.Q6 || "").trim();
      if (!/^\d+$/.test(events)) issues.push("Invalid event count");
      if (!/^[1-4]$/.test(r.Q7_1 || "")) issues.push("Invalid academic satisfaction");
      if (!/^[1-5]$/.test(r.Q9_1 || "")) issues.push("Invalid campus belonging score");
      const servicesUsed = r.Q13 || "", servicesScore = r.Q8_1 || "";
      if (version !== "Legacy" && !["1","2"].includes(servicesUsed)) issues.push("Missing services usage response");
      if (servicesUsed === "1" && !/^[1-4]$/.test(servicesScore)) issues.push("Missing or invalid services satisfaction");
      if (servicesUsed === "2" && servicesScore) warnings.push("Unexpected skipped-question response");
      if (servicesScore && !/^[1-4]$/.test(servicesScore)) issues.push("Invalid services satisfaction score");
      if (r.Q_DuplicateRespondent === "TRUE") warnings.push("Qualtrics potential duplicate flag");
      issues.forEach(issue => errors.push([id,"ERROR",issue]));
      warnings.forEach(warning => errors.push([id,"WARNING",warning]));
      if (!issues.length) cleanRows.push([
        id, r.RecordedDate, r.Q3, r.Q4, (r.Q5 || "").trim(), Number(events), Number(r.Q7_1),
        servicesUsed === "1" ? "Yes" : servicesUsed === "2" ? "No" : "Unknown",
        servicesUsed === "2" || !servicesScore ? "" : Number(servicesScore), Number(r.Q9_1),
        (r.Q10 || "").trim(), (r.Q11 || "").trim(), version, warnings.length ? "Warning" : "Passed"
      ]);
    });

    // LOAD: Refresh report tables while retaining historical snapshots in Drive.
    const rawHeaders = Array.from(headers);
    const rawRows = Array.from(records.values()).map(r => rawHeaders.map(header => r[header] || ""));
    writeSheet(rawSheet, rawHeaders, rawRows);
    writeSheet(cleanSheet, cleanHeaders, cleanRows);
    writeSheet(errorSheet, ["ResponseId","Severity","Validation_Issue"], errors);
    if (!logSheet.getLastRow()) {
      logSheet.appendRow(["Import_Time","Files_Scanned","Unique_Responses","New_Responses","Duplicate_Rows","Preview_Responses","Clean_Responses","Validation_Issues","Status"]);
      logSheet.setFrozenRows(1);
    }
    logSheet.appendRow([new Date(),files.length,records.size,newRecords,duplicateCount,previews,cleanRows.length,errors.length,"Success"]);
    Logger.log("Import successful");
    Logger.log("Total responses: " + records.size);
    Logger.log("New responses: " + newRecords);
    Logger.log("Clean responses: " + cleanRows.length);
  } catch (error) {
    Logger.log("Import failed: " + error.message);
    throw error;
  } finally { lock.releaseLock(); }
}

function getSheet(ss,name) { return ss.getSheetByName(name) || ss.insertSheet(name); }
function writeSheet(sheet,headers,rows) {
  const safeRows = rows.map(row => row.map(value => typeof value === "string" && /^[=+\-@]/.test(value) ? "'" + value : value));
  sheet.clearContents();
  sheet.getRange(1,1,1,headers.length).setValues([headers]).setFontWeight("bold").setBackground("#D9EAF7");
  if (safeRows.length) sheet.getRange(2,1,safeRows.length,headers.length).setValues(safeRows);
  sheet.setFrozenRows(1);
}
