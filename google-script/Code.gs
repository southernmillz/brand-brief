/**
 * Saves briefs from the web form into the Google Sheet this script belongs to,
 * and writes each one up as a Google Doc that is easy to read.
 * It can only reach this one Sheet and the Drive files it creates itself.
 * The permissions are listed in appsscript.json.
 */
// id, question, section, and the two ends of a scale
const FIELDS = [
  ["contact","Your name","About the business"],
  ["role","Your role in the business","About the business"],
  ["reach","Best email or WhatsApp number","About the business"],
  ["business","Business name","About the business"],
  ["nameNote","Anything we should know about the name?","About the business"],
  ["links","Website and social media links","About the business"],
  ["offer","What do you sell or do?","About the business"],
  ["started","When did the business start?","About the business"],
  ["grow","Which product or service do you most want to grow in the next year?","About the business"],
  ["stage","What do you need?","Why now"],
  ["problems","What is not working with the current brand?","Why now"],
  ["keep","What must stay?","Why now"],
  ["avoid","What do you never want to see in the new brand?","Why now"],
  ["success","A year from now, what would make this a success?","Why now"],
  ["audience","Who buys from you most often?","Your customers"],
  ["price","Where do your prices sit compared with competitors?","Your customers"],
  ["priceGoal","Where do you want them to sit?","Your customers"],
  ["words","Three words customers use about you","Your customers"],
  ["found","How do new customers usually find you?","Your customers"],
  ["p1","Playful or serious?","Brand personality","Playful","Serious"],
  ["p2","Traditional or modern?","Brand personality","Traditional","Modern"],
  ["p3","Bold or quiet?","Brand personality","Bold","Quiet"],
  ["p4","Local or international?","Brand personality","Local","International"],
  ["p5","Accessible or exclusive?","Brand personality","Accessible","Exclusive"],
  ["party","If the brand walked into a party, how would it come across?","Brand personality"],
  ["r_wordmark","Reaction: Wordmark","Logo direction"],
  ["r_lettermark","Reaction: Lettermark (monogram)","Logo direction"],
  ["r_letterform","Reaction: Letterform","Logo direction"],
  ["r_pictorial","Reaction: Pictorial mark","Logo direction"],
  ["r_abstract","Reaction: Abstract mark","Logo direction"],
  ["r_combo","Reaction: Combination mark","Logo direction"],
  ["r_badge","Reaction: Emblem / badge","Logo direction"],
  ["r_dynamic","Reaction: Dynamic logo","Logo direction"],
  ["pick","If you had to choose one today, which would it be?","Logo direction"],
  ["logoNote","What do you like or dislike in these examples?","Logo direction"],
  ["colYes","Colours that feel right","Colour and type"],
  ["colNo","Colours to avoid","Colour and type"],
  ["type","Which lettering style feels like you?","Colour and type"],
  ["places","Where will it appear?","Where the brand will live"],
  ["first","Which three matter most for launch?","Where the brand will live"],
  ["comp","Who do customers compare you with?","Competitors and inspiration"],
  ["admire","Which brands do you admire, and why?","Competitors and inspiration"],
  ["files","Link to your current logo and photos","Competitors and inspiration"],
  ["deadline","Is there a date the brand must be ready by?","Timeline and approval"],
  ["decider","Who approves the final design?","Timeline and approval"],
  ["budget","Budget range (optional)","Timeline and approval"],
  ["extra","Anything else we should know?","Timeline and approval"]
];

const TAB = 'Briefs';
const HEADERS = ['Sent', 'Last updated', 'Brief document'].concat(FIELDS.map(f => f[1]), ['Uploaded files', 'Brief ID']);

const MAX_FILES = 20; // The form allows 10. The rest leaves room for retries.
const MAX_BYTES = 20 * 1024 * 1024;
const MAX_FILES_PER_DAY = 200; // Stops a stranger from filling up your Drive.
const MAX_DOCS_PER_DAY = 100;
const TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
  heic: 'image/heic', heif: 'image/heif', svg: 'image/svg+xml', pdf: 'application/pdf',
  mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm'
};

/** Run this once from the editor. It approves access and prepares the Sheet. */
function setup() {
  getTab_();
  uploadsFolder_();
  docsFolder_();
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
    tab.getRange(row, 1, 1, HEADERS.length).setValues([[first, now, clean_(docLink_(id))].concat(FIELDS.map(f => clean_(a[f[0]])), [clean_(folderLink_(id)), clean_(id)])]);
    SpreadsheetApp.flush();
    // The answers are safe in the Sheet by now, so a problem here must not fail the brief.
    try {
      writeDoc_(id, a, first);
      tab.getRange(row, 3).setValue(clean_(docLink_(id)));
    } catch (err) { console.error(err); }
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
  const brief = brief_(id);
  if (brief.n >= MAX_FILES || !underLimit_('uploadsToday', MAX_FILES_PER_DAY)) return { ok: false, error: 'Too many files' };
  if (!brief.folder) {
    const label = String(data.business || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 80) || 'Brief';
    brief.folder = newFolder_(label + ' (' + id.slice(0, 6) + ')', uploadsFolder_());
  }
  brief.n++;
  props.setProperty('brief_' + id, JSON.stringify(brief));
  lock.releaseLock();

  Drive.Files.create({ name: name, parents: [brief.folder] }, Utilities.newBlob(bytes, type, name), { fields: 'id' });
  return { ok: true };
}

/** What the script remembers about a brief: file count, folder and document. */
function brief_(id) {
  return Object.assign({ n: 0 }, JSON.parse(PropertiesService.getScriptProperties().getProperty('brief_' + id) || '{}'));
}

/** Counts one more use today. Returns false once the daily limit is reached. */
function underLimit_(key, max) {
  const props = PropertiesService.getScriptProperties();
  const today = Utilities.formatDate(new Date(), 'Africa/Lagos', 'yyyy-MM-dd');
  const [day, used] = (props.getProperty(key) || '|0').split('|');
  const count = day === today ? Number(used) : 0;
  if (count >= max) return false;
  props.setProperty(key, today + '|' + (count + 1));
  return true;
}

function folderLink_(id) {
  const folder = brief_(id).folder;
  return folder ? 'https://drive.google.com/drive/folders/' + folder : '';
}

function docLink_(id) {
  const doc = brief_(id).doc;
  return doc ? 'https://docs.google.com/document/d/' + doc + '/edit' : '';
}

/** Creates the brief's Google Doc, or rewrites it when the client sends again. */
function writeDoc_(id, answers, sent) {
  if (!underLimit_('docsToday', MAX_DOCS_PER_DAY)) throw new Error('Daily document limit reached');
  const brief = brief_(id);
  const name = String(answers.business).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 80) + ' brand brief';
  const meta = { name: name, mimeType: 'application/vnd.google-apps.document' };
  const html = Utilities.newBlob(docHtml_(answers, sent, folderLink_(id)), 'text/html', name + '.html');
  if (isLive_(brief.doc)) {
    Drive.Files.update(meta, brief.doc, html, { fields: 'id' });
    return;
  }
  meta.parents = [docsFolder_()];
  brief.doc = Drive.Files.create(meta, html, { fields: 'id' }).id;
  PropertiesService.getScriptProperties().setProperty('brief_' + id, JSON.stringify(brief));
}

/** The document as a web page, which Google Drive turns into a Doc. */
function docHtml_(answers, sent, folder) {
  const text = v => String(v == null ? '' : v).trim().slice(0, 4000)
    .replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')
    .replace(/https?:\/\/[^\s<]+/g, u => '<a href="' + u + '">' + u + '</a>')
    .replace(/\r?\n/g, '<br>');
  const scale = (v, l, r) => ({ 1: 'Strongly ' + l, 2: 'Leans ' + l, 3: 'In the middle', 4: 'Leans ' + r, 5: 'Strongly ' + r })[v] || '';
  const font = 'font-family:Arial;color:#1a1a1a;';
  const small = 'font-family:Arial;font-size:9.5pt;color:#666666;';
  const h2 = t => '<h2 style="' + font + 'font-size:15pt;font-weight:bold;margin:22pt 0 6pt">' + text(t) + '</h2>';
  const day = Utilities.formatDate(new Date(sent), 'Africa/Lagos', 'd MMMM yyyy');
  const out = [
    '<h1 style="' + font + 'font-size:26pt;font-weight:bold;margin:0 0 4pt">' + text(answers.business) + '</h1>',
    '<p style="' + small + 'margin:0">Brand brief, sent ' + day + ' by ' + text(answers.contact) + (answers.role ? ', ' + text(answers.role) : '') + '<br>Contact: ' + text(answers.reach) + '</p>'
  ];
  const missing = [];
  [...new Set(FIELDS.map(f => f[2]))].forEach(section => {
    const rows = [], block = [];
    FIELDS.filter(f => f[2] === section).forEach(([id, question, , left, right]) => {
      if (['contact', 'role', 'reach', 'business'].includes(id)) return;
      const answer = left ? scale(answers[id], left.toLowerCase(), right.toLowerCase()) : text(answers[id]);
      if (!answer) { missing.push([section, question]); return; }
      if (left || id.startsWith('r_')) rows.push([question.replace('Reaction: ', ''), answer]);
      else block.push('<p style="' + small + 'margin:10pt 0 2pt">' + text(question) + '</p><p style="' + font + 'font-size:11pt;line-height:1.4;margin:0">' + answer + '</p>');
    });
    if (section === 'Competitors and inspiration' && folder) block.push('<p style="' + small + 'margin:10pt 0 2pt">Uploaded files</p><p style="' + font + 'font-size:11pt;margin:0"><a href="' + folder + '">Open the folder</a></p>');
    const cell = 'border:1px solid #dddddd;padding:5pt 8pt;' + font + 'font-size:10.5pt;';
    if (rows.length) block.unshift('<table style="border-collapse:collapse;width:100%">' + rows.map(r => '<tr><td style="' + cell + 'width:50%">' + text(r[0]) + '</td><td style="' + cell + 'font-weight:bold">' + r[1] + '</td></tr>').join('') + '</table>');
    if (block.length) out.push(h2(section), ...block);
  });
  if (missing.length) {
    out.push(h2('Not answered yet'));
    [...new Set(missing.map(m => m[0]))].forEach(s => out.push('<p style="' + font + 'font-size:10.5pt;margin:6pt 0 0"><b>' + text(s) + ':</b> ' + missing.filter(m => m[0] === s).map(m => text(m[1].replace('Reaction: ', 'Reaction to '))).join(' &middot; ') + '</p>'));
  }
  out.push('<p style="' + small + 'margin:24pt 0 0">This document is rewritten if the client sends the brief again. Keep your own notes in a copy.</p>');
  return '<html><head><meta charset="utf-8"></head><body>' + out.join('') + '</body></html>';
}

/** True if the Drive file is still there and not in the trash. */
function isLive_(id) {
  if (!id) return false;
  try { return !Drive.Files.get(id, { fields: 'trashed' }).trashed; } catch (err) { return false; }
}

function uploadsFolder_() { return folder_('uploadsFolder', 'Brand brief uploads'); }
function docsFolder_() { return folder_('docsFolder', 'Brand brief documents'); }

/** Finds one of the script's own folders. Made again if it was deleted. */
function folder_(key, name) {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(key);
  if (isLive_(id)) return id;
  const made = newFolder_(name);
  props.setProperty(key, made);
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
