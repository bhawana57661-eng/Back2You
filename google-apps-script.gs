/**
 * Back2You — Free Google Sheets Bridge for Zapier AI & Gmail Notifications
 *
 * How to deploy (100% Free, no Zapier paid plan needed):
 * 1. Create a Google Sheet (e.g. "Back2You_Cloud_Sync").
 * 2. Open Extensions -> Apps Script, paste this file, and Save.
 * 3. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL (https://script.google.com/macros/s/.../exec)
 *    and paste it into Back2You -> DSW Admin -> "Google Sheets + Zapier AI Sync".
 * 5. Connect Zapier AI Agent (or a free 2-step Zap) to Watch "New Spreadsheet Row"
 *    in the "Back2You_Feed" tab and send Gmail notifications!
 */

const SHEET_NAME = 'Back2You_Feed';
const HEADERS = [
  'Timestamp',
  'EventType',
  'TicketId',
  'Type',
  'Title',
  'Category',
  'Zone',
  'Room',
  'Date',
  'ReporterName',
  'RollNo',
  'NotificationEmail',
  'Status',
  'MatchScore',
  'PairId',
  'Description',
  'ClaimId',
  'ClaimProof'
];

function getOrCreateFeedSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    const firstSheet = ss.getSheets()[0];
    if (firstSheet && firstSheet.getLastRow() === 0 && firstSheet.getName() === 'Sheet1') {
      firstSheet.setName(SHEET_NAME);
      sheet = firstSheet;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: 'Back2You Google Sheets Bridge', sheet: SHEET_NAME }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const data = JSON.parse(raw);
    const sheet = getOrCreateFeedSheet();

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.eventType || 'UNKNOWN',
      data.ticketId || '',
      data.type || '',
      data.title || '',
      data.category || '',
      data.zone || '',
      data.room || '',
      data.date || '',
      data.reporterName || '',
      data.rollNo || '',
      data.notificationEmail || '',
      data.status || '',
      data.matchScore || '',
      data.pairId || '',
      data.description || '',
      data.claimId || '',
      data.claimProof || ''
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
