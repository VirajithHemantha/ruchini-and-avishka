/**
 * Ruchini & Avishka - RSVP and Wishes to Google Sheets
 *
 * Paste this whole file into the Google Sheet's Apps Script editor
 * (Extensions > Apps Script). It is plain JavaScript, so it works there as is.
 *
 * 1. Run setup() once and allow access. It creates both tabs with headers.
 * 2. Deploy > New deployment > Web app
 *      Execute as:     Me
 *      Who has access: Anyone
 * 3. Copy the URL ending in /exec into SCRIPT_URL in src/wedding.ts.
 */

const SPREADSHEET_ID = "1CEB2cMF83wrwOrOUqhDRPw-EpbT_CB4xlXd1wOiFE3A";
const TIME_ZONE = "Asia/Colombo";

// formName sent by the website -> tab, headers, and the row to save
const FORMS = {
  rsvp: {
    sheetName: "RSVP",
    headers: ["Timestamp", "Name", "Attending", "Guests"],
    required: ["name", "guests"],
    toRow: function (p) {
      const guests = Math.max(0, Math.min(20, parseInt(p.guests, 10) || 0));
      return [new Date(), cleanText(p.name, 150), guests > 0 ? "Yes" : "No", guests];
    },
  },
  wish: {
    sheetName: "Wishes",
    headers: ["Timestamp", "Name", "Message"],
    required: ["name", "message"],
    toRow: function (p) {
      return [new Date(), cleanText(p.name, 150), cleanText(p.message, 2000)];
    },
  },
};

/** Run once from the editor: creates the RSVP and Wishes tabs with headers. */
function setup() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  spreadsheet.setSpreadsheetTimeZone(TIME_ZONE);
  Object.keys(FORMS).forEach(function (key) {
    getOrCreateSheet(spreadsheet, FORMS[key]);
  });
}

/** Receives RSVP and wish submissions from the website. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const params = (e && e.parameter) || {};
    const form = FORMS.hasOwnProperty(params.formName) ? FORMS[params.formName] : null;
    if (!form) return jsonResponse({ result: "error", error: "Invalid formName" });

    const missing = form.required.filter(function (field) {
      return !String(params[field] || "").trim();
    });
    if (missing.length) {
      return jsonResponse({ result: "error", error: "Missing: " + missing.join(", ") });
    }

    // One submission at a time, so two guests never write to the same row.
    lock.waitLock(20000);
    const sheet = getOrCreateSheet(SpreadsheetApp.openById(SPREADSHEET_ID), form);
    sheet.appendRow(form.toRow(params));
    SpreadsheetApp.flush();
    return jsonResponse({ result: "success" });
  } catch (error) {
    return jsonResponse({ result: "error", error: String((error && error.message) || error) });
  } finally {
    lock.releaseLock();
  }
}

/** Open the /exec URL in a browser to check it is live. Never returns guest data. */
function doGet() {
  return jsonResponse({ result: "success", message: "RSVP and Wishes service is running." });
}

/** Returns the form's tab, creating it and its header row when they are missing. */
function getOrCreateSheet(spreadsheet, form) {
  const sheet = spreadsheet.getSheetByName(form.sheetName) || spreadsheet.insertSheet(form.sheetName);
  const width = form.headers.length;

  const hasHeaders =
    sheet.getLastRow() > 0 &&
    sheet.getRange(1, 1, 1, width).getValues()[0].join("|") === form.headers.join("|");

  if (!hasHeaders) {
    // Keep anything already in row 1 by pushing it down.
    if (sheet.getLastRow() > 0) sheet.insertRowBefore(1);
    sheet
      .getRange(1, 1, 1, width)
      .setValues([form.headers])
      .setFontWeight("bold")
      .setFontColor("#ffffff")
      .setBackground("#1d4430");
    sheet.setFrozenRows(1);
    sheet.getRange("A2:A").setNumberFormat("yyyy-mm-dd hh:mm");
    sheet.setColumnWidth(1, 150);
    sheet.setColumnWidth(2, 220);
    if (form.sheetName === "Wishes") {
      sheet.setColumnWidth(3, 480);
      sheet.getRange("C2:C").setWrap(true);
    }
  }
  return sheet;
}

/** Trims and limits text, and stops input such as "=..." from running as a formula. */
function cleanText(value, maxLength) {
  const text = String(value || "").trim().slice(0, maxLength);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
