/**
 * Westwood Winter Classic - sign-up capture
 * Writes every registration (and paid / team update) from the website into a
 * "Registrations" tab of your sheet.
 *
 * SETUP
 * 1. In this editor, select all the default code and delete it.
 * 2. Paste ALL of this, then click Save (disk icon).
 * 3. Deploy  ->  New deployment  ->  (gear) Web app.
 * 4. Execute as: Me.   Who has access: Anyone.
 * 5. Deploy, then Authorize access and Allow.
 * 6. Copy the Web app URL (ends in /exec) and send it to Ben / Claude.
 */

var SHEET_ID = '1BiAUajM6m1yO4z8wRz5KcTSCrA1BKVMDmyp-FAyOXVM';
var SHEET_NAME = 'Registrations';
var HEADERS = ['Timestamp','Team','First','Last','Email','Cell','DUPR ID','DUPR Rank','Partner','Paid','id'];

function sheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  return sh;
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    var sh = sheet_();
    var idCol = HEADERS.indexOf('id') + 1;
    var last = Math.max(sh.getLastRow(), 1);
    var ids = sh.getRange(1, idCol, last, 1).getValues().map(function (r) { return String(r[0]); });
    var r = ids.indexOf(String(d.id));          // 0 = header row
    if (d.deleted) {
      if (r > 0) sh.deleteRow(r + 1);
      return json_({ ok: true, deleted: true });
    }
    var row = [
      d.ts ? new Date(d.ts) : new Date(),
      d.team || '',
      d.first || '', d.last || '', d.email || '', d.phone || '',
      d.dupr || '', d.rank || '', d.partner || '',
      d.paid ? 'Yes' : 'No',
      d.id || ''
    ];
    if (r > 0) sh.getRange(r + 1, 1, 1, row.length).setValues([row]);
    else sh.appendRow(row);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json_({ ok: true, msg: 'Winter Classic endpoint live' });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
