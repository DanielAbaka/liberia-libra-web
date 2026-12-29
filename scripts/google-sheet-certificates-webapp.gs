/**
 * GOOGLE SHEETS + APPS SCRIPT — CERTIFICATE TRACKER
 * ------------------------------------------------
 * 1. Create a new Google Sheet named Liberia Libra Graduate Certificates.
 * 2. File → Import → Upload scripts/certificate-graduates-template.csv
 *    Replace the current sheet. Keep this header row:
 *    Certificate Number | Graduate Name | Program | Cohort | Issued On | Status
 * 3. Add one row per graduate. Use Status Valid, or leave Status blank.
 *    Use Status Revoked to hide a certificate from the public check.
 * 4. Do not add phone, email, or address columns. The public check only
 *    returns certificate number, graduate name, program, cohort, and issue date.
 * 5. Keep the sheet private. Do not publish it to the web.
 * 6. Extensions → Apps Script → paste this file → Save.
 * 7. Deploy → New deployment → Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 8. Copy the Web app URL (ends with /exec) into the site environment:
 *    GOOGLE_CERTIFICATES_WEBAPP_URL=https://script.google.com/macros/s/.../exec
 * 9. Redeploy the script after edits (Manage deployments → Edit → Version: New).
 *
 * The website looks up one certificate number at a time. It does not download
 * the full graduate list.
 */

function doGet(e) {
  try {
    var id = normalizeId(e && e.parameter ? e.parameter.id : "");
    if (!id) {
      return jsonOut({ ok: false, error: "validation" });
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var values = sheet.getDataRange().getValues();
    if (!values || values.length < 2) {
      return jsonOut({ ok: true, found: false, published: false });
    }

    var headers = values[0].map(function (cell) {
      return String(cell || "")
        .trim()
        .toLowerCase();
    });
    var idCol = findColumn(headers, ["certificate number", "certificate", "id"]);
    var nameCol = findColumn(headers, ["graduate name", "name", "holder name"]);
    var programCol = findColumn(headers, ["program"]);
    var cohortCol = findColumn(headers, ["cohort"]);
    var issuedCol = findColumn(headers, ["issued on", "issued", "issue date"]);
    var statusCol = findColumn(headers, ["status"]);

    if (idCol < 0 || nameCol < 0 || programCol < 0) {
      return jsonOut({ ok: false, error: "headers" });
    }

    var published = false;
    for (var r = 1; r < values.length; r++) {
      var row = values[r];
      var rowId = normalizeId(row[idCol]);
      if (!rowId) continue;
      published = true;
      if (rowId !== id) continue;

      var status = statusCol >= 0 ? String(row[statusCol] || "").trim().toLowerCase() : "";
      if (status === "revoked" || status === "void" || status === "cancelled") {
        return jsonOut({ ok: true, found: false, published: true });
      }

      return jsonOut({
        ok: true,
        found: true,
        published: true,
        record: {
          id: rowId,
          holderName: String(row[nameCol] || "").trim(),
          program: String(row[programCol] || "").trim(),
          cohort: cohortCol >= 0 ? String(row[cohortCol] || "").trim() : "",
          issuedOn: issuedCol >= 0 ? formatIssuedOn(row[issuedCol]) : "",
        },
      });
    }

    return jsonOut({ ok: true, found: false, published: published });
  } catch (err) {
    return jsonOut({ ok: false, error: "server" });
  }
}

function findColumn(headers, names) {
  for (var i = 0; i < names.length; i++) {
    var idx = headers.indexOf(names[i]);
    if (idx >= 0) return idx;
  }
  return -1;
}

function normalizeId(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

function formatIssuedOn(value) {
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    return Utilities.formatDate(value, Session.getScriptTimeZone() || "Africa/Monrovia", "yyyy-MM-dd");
  }
  return String(value || "").trim();
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
