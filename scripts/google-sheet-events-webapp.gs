/**
 * GOOGLE SHEETS + APPS SCRIPT — LIBRA FREE EVENTS AND TICKETS
 * ---------------------------------------------------------
 * 1. Create a new Google Sheet named Liberia Libra Free Events.
 * 2. Rename the first tab to Events.
 *    File → Import → Upload scripts/free-events-template.csv
 *    Import location: Replace current sheet.
 *    Keep this header row:
 *    Event ID | Slug | Title | Summary | Description | Date | Time | Venue | Capacity | Status | Attendance Code
 *    Add one row per free event. Status Open shows the event on the website.
 *    Status Closed or Cancelled removes the event from the public pages.
 *    Attendance Code is one private code per event. Only the attendance officer uses it.
 * 3. Add a second tab named Tickets.
 *    File → Import → Upload scripts/event-tickets-template.csv
 *    Import location: Replace current sheet.
 * 4. Keep the sheet private. Do not publish it to the web.
 * 5. Extensions → Apps Script → paste this file → Save.
 * 6. Deploy → New deployment → Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 7. Copy the Web app URL (ends with /exec) into the site environment:
 *    GOOGLE_EVENTS_WEBAPP_URL=https://script.google.com/macros/s/.../exec
 * 8. Put one private Attendance Code on each Events row. The officer enters
 *    that code at the entrance to mark attendance. A ticket can be marked once.
 * 9. In Apps Script, run installApprovalEmailTriggers once and allow mail access.
 *    Then, when Status is changed to Approved, the participant receives an email
 *    with the ticket number, QR code, and check-in instructions.
 *    You can also use Libra Events → Send approval emails.
 * 10. Redeploy the script after edits (Manage deployments → Edit → Version: New).
 *
 * To create a new event, add a row on the Events tab. The website reads that
 * tab. Ticket registrations are written to the Tickets tab.
 * Set Status to Closed or Cancelled to remove the event from the website.
 * New registrations are written to Tickets with Status Pending.
 * Change that Status to Approved to issue the QR ticket and send the selection email.
 * Status Rejected or Cancelled hides the registration.
 * Existing QR tickets still verify after an event is closed.
 * After a ticket is approved, the attendance officer enters the event
 * Attendance Code to mark entry. A checked-in ticket cannot be used again.
 * Public ticket checks do not return email, phone, or the attendance code.
 */

var EVENT_HEADERS = [
  "Event ID",
  "Slug",
  "Title",
  "Summary",
  "Description",
  "Date",
  "Time",
  "Venue",
  "Capacity",
  "Status",
  "Attendance Code",
];

var TICKET_HEADERS = [
  "Ticket ID",
  "Event ID",
  "Event Title",
  "Event Date",
  "Event Time",
  "Venue",
  "Full Name",
  "Email",
  "Phone",
  "Organization",
  "Registered On",
  "Status",
  "Checked In On",
  "Approval Email Sent",
];

var SITE_URL = "https://www.libraincorporated.com";

function doGet(e) {
  try {
    var action = String((e && e.parameter && e.parameter.action) || "list");
    if (action === "list") return listEvents();
    if (action === "event") {
      return getEvent(e.parameter.id || e.parameter.slug || "");
    }
    if (action === "lookup") {
      return lookupTicket(e.parameter.ticket || e.parameter.id || "");
    }
    return jsonOut({ ok: false, error: "validation" });
  } catch (err) {
    return jsonOut({ ok: false, error: "server" });
  }
}

function doPost(e) {
  try {
    var payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }
    var action = String(payload.action || "register");
    if (action === "checkin") {
      return checkInTicket(payload.ticket || "", payload.attendanceCode || payload.code || "");
    }
    return registerTicket(payload);
  } catch (err) {
    return jsonOut({ ok: false, error: "server" });
  }
}

function listEvents() {
  var events = readEvents().filter(function (event) {
    return isPublicEvent(event);
  });
  events.sort(function (a, b) {
    return String(a.date).localeCompare(String(b.date));
  });
  return jsonOut({ ok: true, events: events });
}

function getEvent(raw) {
  var event = findEvent(raw);
  if (!isPublicEvent(event)) {
    return jsonOut({ ok: true, found: false });
  }
  return jsonOut({ ok: true, found: true, event: event });
}

function registerTicket(payload) {
  var event = findEvent(payload.eventId);
  var name = cleanText(payload.name, 80);
  var email = cleanText(payload.email, 120).toLowerCase();
  var phone = normalizeLiberiaPhone(payload.phone);
  var organization = cleanText(payload.organization, 80);
  if (!event || !name || !email || !phone) {
    return jsonOut({ ok: false, error: event ? "validation" : "not_found" });
  }
  if (event.status !== "open" || !isUpcoming(event.date)) {
    return jsonOut({ ok: false, error: "closed" });
  }

  var sheet = ticketSheet();
  var values = sheet.getDataRange().getValues();
  var capacity = Number(event.capacity) > 0 ? Number(event.capacity) : 0;
  var approved = 0;

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var rowEvent = normalizeEventId(row[1]);
    var rowEmail = String(row[7] || "")
      .trim()
      .toLowerCase();
    var rowStatus = ticketStatusFromCell(row[11]);
    if (
      (rowEvent !== event.id && rowEvent !== event.slug) ||
      rowStatus === "cancelled"
    ) {
      continue;
    }
    if (rowEmail === email) {
      return jsonOut({ ok: false, error: "duplicate" });
    }
    if (rowStatus === "valid" || rowStatus === "checked_in") approved += 1;
  }

  if (capacity && approved >= capacity) {
    return jsonOut({ ok: false, error: "full" });
  }

  var ticketId = makeTicketId(values);
  var registeredOn = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || "Africa/Monrovia",
    "yyyy-MM-dd"
  );
  var newRow = [
    ticketId,
    event.id,
    event.title,
    event.date,
    event.time,
    event.venue,
    name,
    email,
    phone,
    organization,
    registeredOn,
    "Pending",
    "",
  ];
  sheet.appendRow(newRow);
  return jsonOut({
    ok: true,
    existing: false,
    ticket: publicTicketFromRow(newRow),
  });
}

function lookupTicket(raw) {
  var ticketId = normalizeTicketId(raw);
  if (!ticketId) return jsonOut({ ok: false, error: "validation" });
  var row = findTicketRow(ticketId);
  if (!row) return jsonOut({ ok: true, found: false });
  var status = ticketStatusFromCell(row[11]);
  if (status === "cancelled") return jsonOut({ ok: true, found: false });
  return jsonOut({ ok: true, found: true, ticket: publicTicketFromRow(row) });
}

function checkInTicket(raw, attendanceCode) {
  var ticketId = normalizeTicketId(raw);
  if (!ticketId) return jsonOut({ ok: false, error: "validation" });
  var sheet = ticketSheet();
  var values = sheet.getDataRange().getValues();
  for (var r = 1; r < values.length; r++) {
    if (normalizeTicketId(values[r][0]) !== ticketId) continue;
    var status = ticketStatusFromCell(values[r][11]);
    if (status === "cancelled") return jsonOut({ ok: true, found: false });
    if (status !== "valid" && status !== "checked_in") {
      return jsonOut({
        ok: true,
        found: true,
        ticket: publicTicketFromRow(values[r]),
      });
    }
    var expectedCode = attendanceCodeForEvent(values[r][1]);
    if (!expectedCode) return jsonOut({ ok: false, error: "not_configured" });
    if (!codesMatch(expectedCode, attendanceCode)) {
      return jsonOut({ ok: false, error: "forbidden" });
    }
    if (status === "checked_in") {
      return jsonOut({
        ok: true,
        found: true,
        alreadyUsed: true,
        ticket: publicTicketFromRow(values[r]),
      });
    }
    var checkedInOn = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || "Africa/Monrovia",
      "yyyy-MM-dd"
    );
    sheet.getRange(r + 1, 12).setValue("Checked in");
    sheet.getRange(r + 1, 13).setValue(checkedInOn);
    values[r][11] = "Checked in";
    values[r][12] = checkedInOn;
    return jsonOut({
      ok: true,
      found: true,
      ticket: publicTicketFromRow(values[r]),
    });
  }
  return jsonOut({ ok: true, found: false });
}

function readEvents() {
  var values = eventSheet().getDataRange().getValues();
  var events = [];
  for (var r = 1; r < values.length; r++) {
    var event = eventFromRow(values[r]);
    if (event) events.push(event);
  }
  return events;
}

function findEvent(raw) {
  var id = normalizeEventId(raw);
  if (!id) return null;
  var events = readEvents();
  for (var i = 0; i < events.length; i++) {
    if (events[i].id === id || events[i].slug === id) return events[i];
  }
  return null;
}

function eventFromRow(row) {
  var id = normalizeEventId(row[0] || row[1]);
  var title = cleanText(row[2], 120);
  if (!id || !title) return null;
  var statusRaw = String(row[9] || "open")
    .trim()
    .toLowerCase();
  var status = "open";
  if (statusRaw === "closed") status = "closed";
  if (statusRaw === "cancelled" || statusRaw === "canceled") status = "cancelled";
  return {
    id: id,
    slug: normalizeEventId(row[1] || id) || id,
    title: title,
    summary: cleanText(row[3], 240),
    description: cleanText(row[4], 800),
    date: formatDateValue(row[5]),
    time: formatTimeValue(row[6]),
    venue: cleanText(row[7], 160),
    capacity: Number(row[8]) > 0 ? Number(row[8]) : 0,
    status: status,
  };
}

function findTicketRow(ticketId) {
  var values = ticketSheet().getDataRange().getValues();
  for (var r = 1; r < values.length; r++) {
    if (normalizeTicketId(values[r][0]) === ticketId) return values[r];
  }
  return null;
}

function eventSheet() {
  var sheet = namedSheet("Events", EVENT_HEADERS);
  var header = String(sheet.getRange(1, 11).getValue() || "").trim();
  if (!header) sheet.getRange(1, 11).setValue("Attendance Code");
  return sheet;
}

function attendanceCodeForEvent(raw) {
  var eventId = normalizeEventId(raw);
  if (!eventId) return "";
  var values = eventSheet().getDataRange().getValues();
  for (var r = 1; r < values.length; r++) {
    var rowId = normalizeEventId(values[r][0] || values[r][1]);
    var slug = normalizeEventId(values[r][1] || values[r][0]);
    if (rowId === eventId || slug === eventId) {
      return String(values[r][10] || "").trim();
    }
  }
  return "";
}

function codesMatch(expected, provided) {
  var left = String(expected || "")
    .trim()
    .toLowerCase();
  var right = String(provided || "")
    .trim()
    .toLowerCase();
  return Boolean(left) && left === right;
}

function ticketSheet() {
  var sheet = namedSheet("Tickets", TICKET_HEADERS);
  var header = String(sheet.getRange(1, 14).getValue() || "").trim();
  if (!header) sheet.getRange(1, 14).setValue("Approval Email Sent");
  return sheet;
}

function namedSheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  var first = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  if (!String(first[0] || "").trim()) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  return sheet;
}

function ticketStatusFromCell(value) {
  var status = String(value || "")
    .trim()
    .toLowerCase();
  if (status === "checked in" || status === "checked_in") return "checked_in";
  if (status === "cancelled" || status === "canceled" || status === "rejected") {
    return "cancelled";
  }
  if (status === "approved" || status === "valid" || status === "selected") {
    return "valid";
  }
  return "pending";
}

function publicTicketFromRow(row) {
  return {
    ticketId: normalizeTicketId(row[0]),
    eventId: normalizeEventId(row[1]),
    eventTitle: String(row[2] || "").trim(),
    eventDate: formatDateValue(row[3]),
    eventTime: formatTimeValue(row[4]),
    venue: String(row[5] || "").trim(),
    holderName: String(row[6] || "").trim(),
    status: ticketStatusFromCell(row[11]),
    registeredOn: formatDateValue(row[10]),
    checkedInOn: formatDateValue(row[12]),
  };
}

function makeTicketId(values) {
  var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (var attempt = 0; attempt < 20; attempt++) {
    var body = "";
    for (var i = 0; i < 8; i++) {
      body += alphabet.charAt(Math.floor(Math.random() * alphabet.length));
    }
    var ticketId = "LLFE-" + body;
    var exists = false;
    for (var r = 1; r < values.length; r++) {
      if (normalizeTicketId(values[r][0]) === ticketId) exists = true;
    }
    if (!exists) return ticketId;
  }
  return "LLFE-" + String(Date.now()).slice(-8);
}

function isUpcoming(isoDate) {
  var value = String(isoDate || "").trim();
  if (!value) return true;
  var end = new Date(value + "T23:59:59");
  return !isNaN(end.getTime()) && end.getTime() >= new Date().getTime();
}

function isPublicEvent(event) {
  return Boolean(event) && event.status === "open" && isUpcoming(event.date);
}

function normalizeTicketId(raw) {
  return String(raw || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
}

function normalizeEventId(raw) {
  return String(raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function cleanText(value, max) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, max);
}

function normalizeLiberiaPhone(raw) {
  var digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.indexOf("00231") === 0) digits = digits.slice(2);
  if (digits.indexOf("2310") === 0 && digits.length === 13) {
    digits = "231" + digits.slice(4);
  }
  if (digits.indexOf("0") === 0 && digits.length === 10) {
    digits = "231" + digits.slice(1);
  }
  if (digits.length === 9) {
    digits = "231" + digits;
  }
  return /^231[2-9]\d{8}$/.test(digits) ? digits : "";
}

function formatDateValue(value) {
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    return Utilities.formatDate(
      value,
      Session.getScriptTimeZone() || "Africa/Monrovia",
      "yyyy-MM-dd"
    );
  }
  return String(value || "").trim();
}

function formatTimeValue(value) {
  if (Object.prototype.toString.call(value) === "[object Date]" && !isNaN(value.getTime())) {
    return Utilities.formatDate(
      value,
      Session.getScriptTimeZone() || "Africa/Monrovia",
      "HH:mm"
    );
  }
  return String(value || "").trim();
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Libra Events")
    .addItem("Send approval emails", "sendPendingApprovalEmails")
    .addItem("Resend approval emails", "resendApprovalEmails")
    .addItem("Install approval email triggers", "installApprovalEmailTriggers")
    .addToUi();
}

function installApprovalEmailTriggers() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    var handler = triggers[i].getHandlerFunction();
    if (
      handler === "onEditSendApprovalEmail" ||
      handler === "sendPendingApprovalEmails"
    ) {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("onEditSendApprovalEmail")
    .forSpreadsheet(SpreadsheetApp.getActive())
    .onEdit()
    .create();
  ScriptApp.newTrigger("sendPendingApprovalEmails")
    .timeBased()
    .everyMinutes(5)
    .create();
  SpreadsheetApp.getActive().toast(
    "Approval emails will send when a ticket is marked Approved."
  );
}

function onEditSendApprovalEmail(e) {
  try {
    if (!e || !e.range) return;
    var sheet = e.range.getSheet();
    if (sheet.getName() !== "Tickets") return;
    if (e.range.getColumn() !== 12 || e.range.getRow() < 2) return;
    sendApprovalEmailForRow(sheet, e.range.getRow());
  } catch (err) {
    // Keep the sheet edit even if the email cannot be sent.
  }
}

function sendPendingApprovalEmails() {
  sendApprovalEmails(false);
}

function resendApprovalEmails() {
  sendApprovalEmails(true);
}

function sendApprovalEmails(force) {
  var sheet = ticketSheet();
  var values = sheet.getDataRange().getValues();
  var sent = 0;
  for (var r = 1; r < values.length; r++) {
    if (sendApprovalEmailForRow(sheet, r + 1, force)) sent += 1;
  }
  SpreadsheetApp.getActive().toast(
    sent ? "Sent " + sent + " approval email(s)." : "No new approval emails to send."
  );
}

function sendApprovalEmailForRow(sheet, rowNumber, force) {
  var row = sheet.getRange(rowNumber, 1, 1, 14).getValues()[0];
  var status = ticketStatusFromCell(row[11]);
  var alreadySent = String(row[13] || "").trim();
  var email = String(row[7] || "")
    .trim()
    .toLowerCase();
  if (
    (status !== "valid" && status !== "checked_in") ||
    (alreadySent && !force) ||
    !isEmail(email)
  ) {
    return false;
  }

  var ticketId = normalizeTicketId(row[0]);
  var name = String(row[6] || "").trim() || "Participant";
  var eventTitle = String(row[2] || "").trim() || "Libra FREE Event";
  var eventDate = formatDateValue(row[3]);
  var eventTime = formatTimeValue(row[4]);
  var venue = String(row[5] || "").trim();
  var checkInTime = checkInStartTime(eventTime);
  var verifyUrl =
    SITE_URL + "/events/verify?ticket=" + encodeURIComponent(ticketId);
  var qrBlob = ticketQrBlob(verifyUrl, ticketId);
  var qrImageUrl = ticketQrImageUrl(verifyUrl);
  var dateLabel = formatEmailDate(eventDate);
  var timeLabel = eventTime || "the published event time";
  var arriveLabel = checkInTime
    ? checkInTime + " (30 minutes before " + timeLabel + ")"
    : "30 minutes before the event time";

  var subject = "You are selected for " + eventTitle;
  var body =
    "Hello " +
    name +
    ",\n\n" +
    "You have been selected to attend " +
    eventTitle +
    ".\n\n" +
    "Event: " +
    eventTitle +
    "\n" +
    "Date: " +
    dateLabel +
    "\n" +
    "Time: " +
    timeLabel +
    "\n" +
    "Venue: " +
    venue +
    "\n" +
    "Ticket number: " +
    ticketId +
    "\n\n" +
    "Please arrive at " +
    arriveLabel +
    " to check in your attendance.\n" +
    "After the check-in time, you will not be allowed entry to the event.\n\n" +
    "Show this ticket number and QR code at the entrance:\n" +
    verifyUrl +
    "\n\n" +
    "Liberia Libra Incorporated";

  var html =
    "<p>Hello " +
    escapeHtml(name) +
    ",</p>" +
    "<p>You have been selected to attend <strong>" +
    escapeHtml(eventTitle) +
    "</strong>.</p>" +
    "<p><strong>Event:</strong> " +
    escapeHtml(eventTitle) +
    "<br><strong>Date:</strong> " +
    escapeHtml(dateLabel) +
    "<br><strong>Time:</strong> " +
    escapeHtml(timeLabel) +
    "<br><strong>Venue:</strong> " +
    escapeHtml(venue) +
    "<br><strong>Ticket number:</strong> " +
    escapeHtml(ticketId) +
    "</p>" +
    "<p>Please arrive at <strong>" +
    escapeHtml(arriveLabel) +
    "</strong> to check in your attendance.<br>" +
    "After the check-in time, you will not be allowed entry to the event.</p>" +
    "<p>Show this ticket number and QR code at the entrance.</p>" +
    '<p><img src="' +
    (qrBlob ? "cid:ticketQr" : escapeHtml(qrImageUrl)) +
    '" alt="QR ticket ' +
    escapeHtml(ticketId) +
    '" width="220" height="220"></p>' +
    '<p><a href="' +
    escapeHtml(verifyUrl) +
    '">Open ticket verification</a></p>' +
    "<p>Liberia Libra Incorporated</p>";

  var message = {
    to: email,
    subject: subject.substring(0, 180),
    body: body,
    htmlBody: html,
    name: "Liberia Libra Incorporated",
    replyTo: "liberialibrainc@gmail.com",
  };
  if (qrBlob) {
    message.inlineImages = { ticketQr: qrBlob };
    message.attachments = [qrBlob];
  }
  MailApp.sendEmail(message);

  sheet
    .getRange(rowNumber, 14)
    .setValue(
      Utilities.formatDate(
        new Date(),
        Session.getScriptTimeZone() || "Africa/Monrovia",
        "yyyy-MM-dd HH:mm"
      )
    );
  return true;
}

function ticketQrImageUrl(verifyUrl) {
  return (
    "https://quickchart.io/qr?size=280&margin=1&text=" +
    encodeURIComponent(verifyUrl)
  );
}

function ticketQrBlob(verifyUrl, ticketId) {
  var urls = [
    ticketQrImageUrl(verifyUrl),
    "https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=" +
      encodeURIComponent(verifyUrl),
  ];
  for (var i = 0; i < urls.length; i++) {
    try {
      var response = UrlFetchApp.fetch(urls[i], {
        muteHttpExceptions: true,
        followRedirects: true,
      });
      if (response.getResponseCode() !== 200) continue;
      var blob = response.getBlob();
      if (blob && blob.getBytes().length > 100) {
        return blob.setName(ticketId + ".png").setContentType("image/png");
      }
    } catch (err) {
      // Try the next QR image source.
    }
  }
  return null;
}

function checkInStartTime(eventTime) {
  var match = String(eventTime || "")
    .trim()
    .match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return "";
  var hours = Number(match[1]);
  var minutes = Number(match[2]) - 30;
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) hours += 24;
  return (hours < 10 ? "0" : "") + hours + ":" + (minutes < 10 ? "0" : "") + minutes;
}

function formatEmailDate(isoDate) {
  var value = String(isoDate || "").trim();
  if (!value) return "Date to be announced";
  var date = new Date(value + "T12:00:00");
  if (isNaN(date.getTime())) return value;
  return Utilities.formatDate(
    date,
    Session.getScriptTimeZone() || "Africa/Monrovia",
    "EEEE, dd MMMM yyyy"
  );
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
