/**
 * GOOGLE APPS SCRIPT — APPLICANT CONFIRMATION EMAIL
 * ------------------------------------------------
 * 1. Open the office Google account that owns liberialibrainc@gmail.com
 *    (or create a new Apps Script project while signed in as that account).
 * 2. Go to https://script.google.com → New project.
 * 3. Paste this file → Save.
 * 4. Set EXPECTED_SECRET below to a long random string.
 * 5. Deploy → New deployment → Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web app URL (ends with /exec) into the site environment:
 *    GOOGLE_CONFIRMATION_MAILER_URL=https://script.google.com/macros/s/.../exec
 *    CONFIRMATION_MAIL_SECRET=same_as_EXPECTED_SECRET
 * 7. Redeploy the script after edits (Manage deployments → Edit → Version: New).
 *
 * The website calls this only after Google Forms confirms a submission.
 * Mail is sent from the signed-in office Gmail account.
 */

var EXPECTED_SECRET = ""; // paste a long random string

function doPost(e) {
  try {
    var payload = (e && e.parameter) || {};
    if (e && e.postData && e.postData.contents) {
      try {
        payload = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        payload = e.parameter || {};
      }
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
      name: "Liberia Libra Incorporated",
      replyTo: "liberialibrainc@gmail.com",
    });

    return jsonOut({ ok: true });
  } catch (err) {
    return jsonOut({ ok: false, error: "server" });
  }
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
