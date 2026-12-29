/**
 * Raj Marketing Mysore — website bridge (Google Apps Script)
 * Zero-cost. Receives website POSTs into Google Sheets
 * and exposes read-only JSON or CSV feeds for the Windows CRM.
 *
 * Sheets:
 * - WebsiteEnquiries (customer enquiries)
 * - DealerRegistrations
 * - CustomerComplaints
 *
 * doGet feed selector:
 * - default or ?sheet=enquiries
 * - ?sheet=dealers
 * - ?sheet=complaints
 * Add &format=csv for CSV.
 *
 * After Raj approves the website pull request, deploy this web app
 * and paste the URL into ENDPOINT in website-enquiry-bridge.js.
 */

var ENQUIRY_HEADERS = [
  "timestamp","name","mobile","address","city","product","service","message","openings","property_type","timeline","campaign_ref","source","page","form_type"
];
var DEALER_HEADERS = [
  "timestamp","business_name","owner_name","mobile","business_address","business_category","interested_products","source","page","form_type"
];
var COMPLAINT_HEADERS = [
  "timestamp","name","mobile","installation_date","product","complaint_description","photo_name","source","page","form_type"
];

function sheetFor_(kind) {
  if (kind === "dealer") return { name: "DealerRegistrations", headers: DEALER_HEADERS };
  if (kind === "complaint") return { name: "CustomerComplaints", headers: COMPLAINT_HEADERS };
  return { name: "WebsiteEnquiries", headers: ENQUIRY_HEADERS };
}

function getSheet_(kind) {
  var spec = sheetFor_(kind);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(spec.name);
  if (!sheet) sheet = ss.insertSheet(spec.name);
  if (sheet.getLastRow() === 0) sheet.appendRow(spec.headers);
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function csvCell_(value) {
  var text = value == null ? "" : String(value);
  if (text.indexOf('"') !== -1 || text.indexOf(",") !== -1 || text.indexOf("\n") !== -1) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

function doPost(e) {
  var data = {};
  try {
    if (e && e.postData && e.postData.contents) data = JSON.parse(e.postData.contents);
    else if (e && e.parameter) data = e.parameter;
  } catch (err) {
    data = (e && e.parameter) || {};
  }
  var kind = String(data.form_type || "enquiry").toLowerCase();
  var spec = sheetFor_(kind);
  var sheet = getSheet_(kind);
  var row = spec.headers.map(function (key) {
    if (key === "timestamp") return new Date();
    if (key === "source") return data.source || "Website-Organic";
    if (key === "form_type") return kind;
    if (key === "campaign_ref") return data.campaign_ref || "";
    return data[key] == null ? "" : data[key];
  });
  sheet.appendRow(row);
  return json_({ ok: true, form_type: kind });
}

function readRows_(kind) {
  var spec = sheetFor_(kind);
  var sheet = getSheet_(kind);
  var values = sheet.getDataRange().getValues();
  var headers = values.length ? values[0] : spec.headers;
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      var value = values[i][c];
      if (Object.prototype.toString.call(value) === "[object Date]") {
        value = Utilities.formatDate(value, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
      }
      obj[String(headers[c])] = value;
    }
    rows.push(obj);
  }
  return { headers: headers, rows: rows };
}

function doGet(e) {
  var sheetParam = (e && e.parameter && e.parameter.sheet) ? String(e.parameter.sheet).toLowerCase() : "enquiries";
  var kind = "enquiry";
  if (sheetParam === "dealers" || sheetParam === "dealer") kind = "dealer";
  if (sheetParam === "complaints" || sheetParam === "complaint") kind = "complaint";
  var data = readRows_(kind);
  var format = (e && e.parameter && e.parameter.format) ? String(e.parameter.format) : "json";
  if (format === "csv") {
    var lines = [data.headers.map(csvCell_).join(",")];
    data.rows.forEach(function (row) {
      lines.push(data.headers.map(function (h) { return csvCell_(row[h]); }).join(","));
    });
    return ContentService.createTextOutput(lines.join("\n")).setMimeType(ContentService.MimeType.CSV);
  }
  var key = kind === "dealer" ? "dealers" : kind === "complaint" ? "complaints" : "enquiries";
  var out = { ok: true };
  out[key] = data.rows;
  return json_(out);
}
