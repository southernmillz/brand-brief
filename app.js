(() => {
  const { directions, sections, fields } = window.BRIEF;
  const URL_ = window.BRIEF_ENDPOINT, KEY = 'willy-brief';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const byId = Object.fromEntries(fields.map(f => [f.id, f]));

  const options = (q, list, type) => `<div class="opts">${list.map(o => `<label><input type="${type}" name="${q.id}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div>`;
  const MAX_FILES = 10, MAX_MB = 20;
  const TYPES = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif', 'svg', 'pdf', 'mp4', 'mov', 'webm'];
  const uploader = q => `<div class="q" role="group" aria-labelledby="${q.id}-l"><p class="lab" id="${q.id}-l">${esc(q.t)}</p>
    <div class="drop" id="drop"><input type="file" id="media" multiple hidden accept="${TYPES.map(t => '.' + t).join(',')}"><button type="button" id="pick-files">Choose files</button>
    <p>Images, videos or PDFs. Up to ${MAX_FILES} files, ${MAX_MB} MB each. Use a link for anything bigger.</p></div>
    <ul class="files" id="media-list"></ul><p class="hint" id="media-note" role="status"></p></div>`;
  const field = q => {
    if (q.ty === 'upload') return uploader(q);
    const hint = q.h ? `<p class="hint" id="${q.id}-h">${esc(q.h)}</p>` : '';
    if (q.o) return `<fieldset class="q"><legend>${esc(q.t)}${q.ty === 'check' ? ' <span class="req">Choose any</span>' : ''}</legend>${hint}${options(q, q.o, q.ty === 'check' ? 'checkbox' : 'radio')}</fieldset>`;
    if (q.ty === 'scale') return `<fieldset class="q"><legend>${esc(q.t)}</legend><div class="scale"><span>${esc(q.l)}</span>${options(q, [1, 2, 3, 4, 5], 'radio')}<span>${esc(q.r)}</span></div></fieldset>`;
    const at = `id="${q.id}" name="${q.id}" maxlength="${q.ty === 'area' ? 4000 : 400}"${q.h ? ` aria-describedby="${q.id}-h"` : ''}${q.req ? ' required' : ''}${q.ac ? ` autocomplete="${q.ac}"` : ''}`;
    return `<div class="q"><label for="${q.id}">${esc(q.t)}${q.req ? ' <span class="req">Required</span>' : ''}</label>${hint}${q.ty === 'area' ? `<textarea ${at}></textarea>` : `<input type="text" ${at}>`}</div>`;
  };
  const direction = d => `<div class="dir"><h3>${esc(d.name)}</h3><p>${esc(d.about)}</p>
    <div class="strip" role="group" aria-label="${esc(d.name)} examples">${d.imgs.map(([src, name, w, h]) => `<button type="button" class="ref" data-src="img/${src}" data-name="${esc(name)}"><img src="img/${src}" width="${w}" height="${h}" alt="" loading="lazy"><span>${esc(name)}</span></button>`).join('')}</div>
    <dl class="pc"><div><dt>Why it could work</dt><dd>${esc(d.pro)}</dd></div><div><dt>What to watch</dt><dd>${esc(d.con)}</dd></div></dl>${field(byId['r_' + d.id])}</div>`;

  $('sections').innerHTML = sections.map(s => `<section class="s" id="s-${s.id}"><h2>${esc(s.t)}</h2><p class="why">${esc(s.why)}</p>${s.dirs ? directions.map(direction).join('') : ''}${s.q.map(field).join('')}</section>`).join('');
  $('nav').innerHTML = sections.map(s => `<a href="#s-${s.id}">${esc(s.t)}<span></span></a>`).join('');

  const inputs = id => [...document.querySelectorAll(`[name="${id}"]`)];
  const read = f => (f.o || f.ty === 'scale') ? inputs(f.id).filter(e => e.checked).map(e => e.value).join(', ') : $(f.id).value.trim();
  const answers = () => Object.fromEntries(fields.map(f => [f.id, read(f)]));
  const fill = a => fields.forEach(f => {
    const v = a[f.id] || '';
    if (f.o || f.ty === 'scale') { const on = v.split(', '); inputs(f.id).forEach(e => { e.checked = on.includes(e.value); }); } else $(f.id).value = v;
  });
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  let briefId = newId();
  let files = []; // { name, size, file, sent }. Only sent ones survive a reload.
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ briefId, answers: answers(), sent: files.filter(f => f.sent).map(f => ({ name: f.name, size: f.size, sent: true })) })); } catch (e) { /* storage blocked */ } };
  const status = (t, bad) => { $('status').textContent = t; $('status').classList.toggle('bad', !!bad); };
  const progress = () => document.querySelectorAll('#nav a').forEach((a, i) => {
    const names = [...new Set([...$('s-' + sections[i].id).querySelectorAll('[name]')].map(e => e.name))];
    a.lastChild.textContent = `${names.filter(n => read(byId[n])).length}/${names.length}`;
  });

  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.answers) { fill(d.answers); briefId = d.briefId || briefId; files = d.sent || []; }
  } catch (e) { /* no draft */ }
  // A link ending in ?business=Name fills in the business name for that client.
  const preset = new URLSearchParams(location.search).get('business');
  if (preset && !$('business').value) $('business').value = preset.slice(0, 400);
  progress();

  const clearError = el => { el.removeAttribute('aria-invalid'); const p = $(el.id + '-e'); if (p) p.remove(); };
  $('form').addEventListener('input', e => { if (e.target.id && e.target.value.trim()) clearError(e.target); save(); progress(); });

  const ext = n => (n.split('.').pop() || '').toLowerCase();
  const size = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  const drawFiles = () => {
    $('media-list').innerHTML = files.map((f, i) => `<li>${f.url ? `<img src="${f.url}" alt="">` : `<i>${esc(ext(f.name).toUpperCase())}</i>`}<span><b>${esc(f.name)}</b><small>${size(f.size)}${f.sent ? ', sent' : ''}</small></span>${f.sent ? '' : `<button type="button" data-i="${i}" aria-label="Remove ${esc(f.name)}">Remove</button>`}</li>`).join('');
    $('pick-files').disabled = files.length >= MAX_FILES;
  };
  const note = t => { $('media-note').textContent = t; };
  const addFiles = list => {
    const skipped = [];
    for (const file of list) {
      if (!TYPES.includes(ext(file.name))) skipped.push(`${file.name} is not a supported type.`);
      else if (file.size > MAX_MB * 1048576) skipped.push(`${file.name} is over ${MAX_MB} MB. Share a link to it instead.`);
      else if (!file.size) skipped.push(`${file.name} is empty.`);
      else if (files.some(f => f.name === file.name && f.size === file.size)) continue;
      else if (files.length >= MAX_FILES) { skipped.push(`You can add up to ${MAX_FILES} files. Share a link to the rest.`); break; }
      else files.push({ name: file.name, size: file.size, file, url: /^(jpe?g|png|webp|gif|svg)$/.test(ext(file.name)) ? URL.createObjectURL(file) : '' });
    }
    drawFiles();
    note([...skipped, files.some(f => !f.sent) ? 'Files are sent when you press Send brief. Add them again if you reload the page first.' : ''].filter(Boolean).join(' '));
  };
  drawFiles();
  $('pick-files').addEventListener('click', () => $('media').click());
  $('media').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
  $('media-list').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || $('send').disabled) return;
    const [f] = files.splice(b.dataset.i, 1);
    if (f.url) URL.revokeObjectURL(f.url);
    drawFiles(); note(''); $('pick-files').focus();
  });
  ['dragover', 'dragleave', 'drop'].forEach(t => $('drop').addEventListener(t, e => {
    e.preventDefault(); $('drop').classList.toggle('over', t === 'dragover');
    if (t === 'drop' && !$('send').disabled) addFiles(e.dataTransfer.files);
  }));
  const post = async body => {
    // text/plain keeps this a simple request, which Apps Script needs.
    const r = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
    const out = await r.json();
    if (!out.ok) throw new Error(out.error);
  };
  const base64 = file => new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error);
    r.readAsDataURL(file);
  });

  const invalid = () => fields.filter(f => f.req).map(f => $(f.id)).filter(el => {
    clearError(el);
    if (el.value.trim()) return false;
    el.setAttribute('aria-invalid', 'true');
    el.insertAdjacentHTML('afterend', `<p class="err" id="${el.id}-e">Please fill this in.</p>`);
    return true;
  });

  $('form').addEventListener('submit', async e => {
    e.preventDefault();
    const bad = invalid();
    if (bad.length) { status('Fill in the required answers in the first section.', true); bad[0].focus(); return; }
    if (!URL_) { status('Sending is not set up yet. Use Copy answers and paste them into a message.', true); return; }
    $('send').disabled = true;
    let current = '';
    try {
      const waiting = files.filter(f => !f.sent);
      for (const [i, f] of waiting.entries()) {
        current = f.name;
        status(`Uploading file ${i + 1} of ${waiting.length}: ${f.name}. Keep this page open…`);
        await post({ action: 'upload', briefId, business: $('business').value.trim(), name: f.name, data: await base64(f.file) });
        f.sent = true; save(); drawFiles();
      }
      current = ''; note('');
      status('Sending your brief…');
      await post({ briefId, trap: $('trap').value, answers: answers() });
      save(); status('');
      $('form').hidden = true; $('nav').hidden = true; $('done').hidden = false; $('done').focus(); scrollTo(0, 0);
    } catch (err) {
      status(current ? `${current} did not upload, so your brief was not sent yet. Try again, or remove the file and share a link instead.` : 'Your brief was not sent. Check your connection and try again, or use Copy answers. Nothing you typed is lost.', true);
    }
    $('send').disabled = false;
  });

  $('copy').addEventListener('click', async () => {
    const t = fields.map(f => `${f.label || f.t}\n${read(f) || '-'}`).join('\n\n');
    try { await navigator.clipboard.writeText('Brand brief\n\n' + t); status('Answers copied. Paste them into a message to Willy_dzns.'); }
    catch (e) { status('Your browser blocked copying.', true); }
  });
  const showForm = () => { $('done').hidden = true; $('form').hidden = false; $('nav').hidden = false; scrollTo(0, 0); };
  const wipe = () => { $('form').reset(); briefId = newId(); files.forEach(f => f.url && URL.revokeObjectURL(f.url)); files = []; drawFiles(); note(''); try { localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } progress(); };
  let armed = 0;
  $('clear').addEventListener('click', () => {
    if (Date.now() - armed > 6000) { armed = Date.now(); status('This erases every answer on this device. Press Clear form again to confirm.', true); return; }
    armed = 0; wipe(); status('Form cleared.');
  });
  $('edit').addEventListener('click', showForm);
  $('another').addEventListener('click', () => { wipe(); showForm(); });

  $('sections').addEventListener('click', e => {
    const ref = e.target.closest('.ref');
    if (!ref) return;
    $('zoom-img').src = ref.dataset.src; $('zoom-img').alt = ref.dataset.name; $('zoom-name').textContent = ref.dataset.name;
    $('zoom').showModal();
  });
  $('zoom').addEventListener('click', e => { if (e.target === $('zoom')) $('zoom').close(); });

  const seen = new IntersectionObserver(es => es.forEach(x => {
    if (x.isIntersecting) document.querySelectorAll('#nav a').forEach(a => a.hash === '#' + x.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }), { rootMargin: '-15% 0px -75% 0px' });
  document.querySelectorAll('.s').forEach(s => seen.observe(s));
})();
