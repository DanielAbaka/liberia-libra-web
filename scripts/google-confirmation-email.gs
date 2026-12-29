/**
 * GOOGLE APPS SCRIPT — APPLICANT CONFIRMATION EMAIL
 * ------------------------------------------------
 * 1. Open https://script.google.com while signed in as liberialibrainc@gmail.com
 * 2. New project → paste this file → Save.
 * 3. Set EXPECTED_SECRET to a long random string.
 * 4. Deploy → New deployment → Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Copy the Web app URL (ends with /exec) into the site environment:
 *    CONFIRMATION_EMAIL_WEBAPP_URL=https://script.google.com/macros/s/.../exec
 *    CONFIRMATION_EMAIL_SECRET=same_as_EXPECTED_SECRET
 * 6. Redeploy the script after edits (Manage deployments → Edit → Version: New).
 *
 * The website calls this only after Google Forms confirms the submission.
 * The script emails the applicant a copy of the received details.
 */

var EXPECTED_SECRET = ""; // paste a long random string
var OFFICE_EMAIL = "liberialibrainc@gmail.com";
var OFFICE_NAME = "Liberia Libra Incorporated";

function doPost(e) {
  try {
    var payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      payload = e.parameter;
    }

    if (EXPECTED_SECRET && String(payload.secret || "") !== EXPECTED_SECRET) {
      return jsonOut({ ok: false, error: "forbidden" });
    }

    var to = String(payload.to || "").trim();
    var subject = String(payload.subject || "").trim();
    var body = String(payload.body || "").trim();
    if (!isEmail(to) || !subject || !body) {
      return jsonOut({ ok: false, error: "validation" });
    }

    MailApp.sendEmail({
      to: to,
      subject: subject.substring(0, 180),
      body: body.substring(0, 8000),
      name: OFFICE_NAME,
      replyTo: OFFICE_EMAIL,
    });

    return jsonOut({ ok: true });
  } catch (err) {
    return jsonOut({ ok: false, error: "server" });
  }
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ""));
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
