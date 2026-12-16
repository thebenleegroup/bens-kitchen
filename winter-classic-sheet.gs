/**
 * Ben's Kitchen - sign-up capture (Winter Classic + Tuesday Ladder)
 * Writes every sign-up (and paid / team / remove update) from the website into
 * your Google Sheet:
 *   - Winter Classic  -> "Registrations" tab
 *   - Tuesday Ladder   -> "Tuesday Ladder" tab
 *
 * UPDATING (keeps the same /exec URL, no re-authorizing needed):
 * 1. In the Apps Script editor, select all the old code and delete it.
 * 2. Paste ALL of this, then click Save (disk icon).
 * 3. Deploy -> Manage deployments -> (pencil/Edit) -> Version: New version -> Deploy.
 * 4. Done. The Web app URL stays the same.
 */

var SHEET_ID = '1BiAUajM6m1yO4z8wRz5KcTSCrA1BKVMDmyp-FAyOXVM';

var WC_NAME = 'Registrations';
var WC_HEADERS = ['Timestamp','Team','First','Last','Email','Cell','DUPR ID','DUPR Rank','Partner','Paid','id'];

var WT_NAME = 'Tuesday Ladder';
var WT_HEADERS = ['Timestamp','Name','Email','Cell','Paid','id'];

function sheet_(name, headers) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(headers);
  return sh;
}

// Upsert a row keyed by the 'id' column. Returns a result object.
function upsert_(sh, headers, id, deleted, row) {
  var idCol = headers.indexOf('id') + 1;
  var last = Math.max(sh.getLastRow(), 1);
  var ids = sh.getRange(1, idCol, last, 1).getValues().map(function (r) { return String(r[0]); });
  var r = ids.indexOf(String(id)); // 0 = header row
  if (deleted) {
    if (r > 0) sh.deleteRow(r + 1);
    return { ok: true, deleted: true };
  }
  if (r > 0) sh.getRange(r + 1, 1, 1, row.length).setValues([row]);
  else sh.appendRow(row);
  return { ok: true };
}

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);

    if (d.sheet === 'ladder') {
      var shL = sheet_(WT_NAME, WT_HEADERS);
      var rowL = [
        d.ts ? new Date(d.ts) : new Date(),
        d.name || '', d.email || '', d.cell || '',
        d.paid ? 'Yes' : 'No',
        d.id || ''
      ];
      return json_(upsert_(shL, WT_HEADERS, d.id, d.deleted, rowL));
    }

    var sh = sheet_(WC_NAME, WC_HEADERS);
    var row = [
      d.ts ? new Date(d.ts) : new Date(),
      d.team || '',
      d.first || '', d.last || '', d.email || '', d.phone || '',
      d.dupr || '', d.rank || '', d.partner || '',
      d.paid ? 'Yes' : 'No',
      d.id || ''
    ];
    return json_(upsert_(sh, WC_HEADERS, d.id, d.deleted, row));
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doGet() {
  return json_({ ok: true, msg: "Ben's Kitchen endpoint live (Winter Classic + Tuesday Ladder)" });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
}
