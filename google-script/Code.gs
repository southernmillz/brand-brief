/**
 * Saves briefs from the web form into the Google Sheet this script belongs to.
 * It can only reach this one Sheet and the Drive files it creates itself.
 * The permissions are listed in appsscript.json.
 */
const FIELDS = [
  ["contact", "Your name"],
  ["role", "Your role in the business"],
  ["reach", "Best email or WhatsApp number"],
  ["business", "Business name"],
  ["nameNote", "Anything we should know about the name?"],
  ["links", "Website and social media links"],
  ["offer", "What do you sell or do?"],
  ["started", "When did the business start?"],
  ["grow", "Which product or service do you most want to grow in the next year?"],
  ["stage", "What do you need?"],
  ["problems", "What is not working with the current brand?"],
  ["keep", "What must stay?"],
  ["avoid", "What do you never want to see in the new brand?"],
  ["success", "A year from now, what would make this a success?"],
  ["audience", "Who buys from you most often?"],
  ["price", "Where do your prices sit compared with competitors?"],
  ["priceGoal", "Where do you want them to sit?"],
  ["words", "Three words customers use about you"],
  ["found", "How do new customers usually find you?"],
  ["p1", "Playful or serious?"],
  ["p2", "Traditional or modern?"],
  ["p3", "Bold or quiet?"],
  ["p4", "Local or international?"],
  ["p5", "Accessible or exclusive?"],
  ["party", "If the brand walked into a party, how would it come across?"],
  ["r_wordmark", "Reaction: Wordmark"],
  ["r_lettermark", "Reaction: Lettermark (monogram)"],
  ["r_letterform", "Reaction: Letterform"],
  ["r_pictorial", "Reaction: Pictorial mark"],
  ["r_abstract", "Reaction: Abstract mark"],
  ["r_combo", "Reaction: Combination mark"],
  ["r_badge", "Reaction: Emblem / badge"],
  ["r_dynamic", "Reaction: Dynamic logo"],
  ["pick", "If you had to choose one today, which would it be?"],
  ["logoNote", "What do you like or dislike in these examples?"],
  ["colYes", "Colours that feel right"],
  ["colNo", "Colours to avoid"],
  ["type", "Which lettering style feels like you?"],
  ["places", "Where will it appear?"],
  ["first", "Which three matter most for launch?"],
  ["comp", "Who do customers compare you with?"],
  ["admire", "Which brands do you admire, and why?"],
  ["files", "Link to your current logo and photos"],
  ["deadline", "Is there a date the brand must be ready by?"],
  ["decider", "Who approves the final design?"],
  ["budget", "Budget range (optional)"],
  ["extra", "Anything else we should know?"]
];

const TAB = 'Briefs';
const HEADERS = ['Sent', 'Last updated'].concat(FIELDS.map(f => f[1]), ['Uploaded files', 'Brief ID']);

const MAX_FILES = 20; // The form allows 10. The rest leaves room for retries.
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_FILES_PER_DAY = 200; // Stops a stranger from filling up your Drive.
const TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
  heic: 'image/heic', heif: 'image/heif', svg: 'image/svg+xml', pdf: 'application/pdf',
  mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm'
};

/** Run this once from the editor. It approves access and prepares the Sheet. */
function setup() {
  getTab_();
  uploadsFolder_();
  console.log('Ready. Next: Deploy > New deployment > Web app.');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = e && e.postData && e.postData.contents;
    if (!raw || raw.length > MAX_BYTES * 1.4) return reply_({ ok: false, error: 'Bad request' });
    const data = JSON.parse(raw);
    if (data.action === 'upload') return reply_(saveFile_(data, lock));
    if (raw.length > 200000) return reply_({ ok: false, error: 'Bad request' });
    if (data.trap) return reply_({ ok: true });
    const a = data.answers || {};
    const id = String(data.briefId || '');
    if (!/^[0-9a-f]{32}$/.test(id)) return reply_({ ok: false, error: 'Bad request' });
    if (!clean_(a.contact) || !clean_(a.reach) || !clean_(a.business)) return reply_({ ok: false, error: 'Missing required answers' });

    lock.waitLock(20000);
    const tab = getTab_();
    const now = new Date();
    const last = tab.getLastRow();
    const ids = last > 1 ? tab.getRange(2, HEADERS.length, last - 1, 1).getValues().map(r => String(r[0])) : [];
    const found = ids.indexOf(id);
    const row = found < 0 ? last + 1 : found + 2;
    const first = found < 0 ? now : tab.getRange(row, 1).getValue();
    if (row > tab.getMaxRows()) tab.insertRowsAfter(tab.getMaxRows(), 50);
    tab.getRange(row, 1, 1, HEADERS.length).setValues([[first, now].concat(FIELDS.map(f => clean_(a[f[0]])), [clean_(folderLink_(id)), clean_(id)])]);
    SpreadsheetApp.flush();
    return reply_({ ok: true });
  } catch (err) {
    console.error(err);
    return reply_({ ok: false, error: 'Could not save' });
  } finally {
    lock.releaseLock();
  }
}

/** Saves one file into this brief's own folder in Drive. Nothing is shared. */
function saveFile_(data, lock) {
  const id = String(data.briefId || '');
  const name = String(data.name || '').replace(/[\u0000-\u001f\/\\]/g, ' ').trim().slice(-120);
  const type = TYPES[name.split('.').pop().toLowerCase()];
  if (!/^[0-9a-f]{32}$/.test(id) || !type || !data.data) return { ok: false, error: 'Bad file' };
  const bytes = Utilities.base64Decode(data.data);
  if (bytes.length > MAX_BYTES) return { ok: false, error: 'File too big' };

  lock.waitLock(20000);
  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), 'Africa/Lagos', 'yyyy-MM-dd');
  const [day, used] = (props.getProperty('uploadsToday') || '|0').split('|');
  const count = day === today ? Number(used) : 0;
  const brief = JSON.parse(props.getProperty('brief_' + id) || '{"n":0}');
  if (count >= MAX_FILES_PER_DAY || brief.n >= MAX_FILES) return { ok: false, error: 'Too many files' };
  if (!brief.folder) {
    const label = String(data.business || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 80) || 'Brief';
    brief.folder = newFolder_(label + ' (' + id.slice(0, 6) + ')', uploadsFolder_());
  }
  brief.n++;
  props.setProperties({ uploadsToday: today + '|' + (count + 1), ['brief_' + id]: JSON.stringify(brief) });
  lock.releaseLock();

  Drive.Files.create({ name: name, parents: [brief.folder] }, Utilities.newBlob(bytes, type, name), { fields: 'id' });
  return { ok: true };
}

function folderLink_(id) {
  const brief = JSON.parse(PropertiesService.getScriptProperties().getProperty('brief_' + id) || '{}');
  return brief.folder ? 'https://drive.google.com/drive/folders/' + brief.folder : '';
}

/** The "Brand brief uploads" folder. Made again if it was deleted. */
function uploadsFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('uploadsFolder');
  if (id) {
    try {
      if (!Drive.Files.get(id, { fields: 'trashed' }).trashed) return id;
    } catch (err) { /* deleted for good */ }
  }
  const made = newFolder_('Brand brief uploads');
  props.setProperty('uploadsFolder', made);
  return made;
}

function newFolder_(name, parent) {
  const meta = { name: name, mimeType: 'application/vnd.google-apps.folder' };
  if (parent) meta.parents = [parent];
  return Drive.Files.create(meta, null, { fields: 'id' }).id;
}

/** Stores answers as plain text, so nothing typed in the form runs as a formula. */
function clean_(v) {
  const s = String(v == null ? '' : v).trim().slice(0, 4000);
  return s ? "'" + s : '';
}

function getTab_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let tab = book.getSheetByName(TAB);
  // When the questions change, keep the old answers in their own tab and start a new one.
  if (tab && tab.getLastRow() > 0) {
    const now = tab.getRange(1, 1, 1, tab.getLastColumn()).getValues()[0];
    if (now.join('|') !== HEADERS.join('|')) {
      tab.setName(TAB + ' before ' + Utilities.formatDate(new Date(), 'Africa/Lagos', 'yyyy-MM-dd HH.mm.ss'));
      tab = null;
    }
  }
  tab = tab || book.insertSheet(TAB, 0);
  if (tab.getMaxColumns() < HEADERS.length) tab.insertColumnsAfter(tab.getMaxColumns(), HEADERS.length - tab.getMaxColumns());
  if (tab.getLastRow() === 0) {
    tab.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    tab.setFrozenRows(1);
  }
  return tab;
}

function reply_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
