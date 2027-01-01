(() => {
  const { directions, sections, fields } = window.BRIEF;
  const URL_ = window.BRIEF_ENDPOINT, KEY = 'willy-brief';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const byId = Object.fromEntries(fields.map(f => [f.id, f]));

  const options = (q, list, type) => `<div class="opts">${list.map(o => `<label><input type="${type}" name="${q.id}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join('')}</div>`;
  const field = q => {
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
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ briefId, answers: answers() })); } catch (e) { /* storage blocked */ } };
  const status = (t, bad) => { $('status').textContent = t; $('status').classList.toggle('bad', !!bad); };
  const progress = () => document.querySelectorAll('#nav a').forEach((a, i) => {
    const names = [...new Set([...$('s-' + sections[i].id).querySelectorAll('[name]')].map(e => e.name))];
    a.lastChild.textContent = `${names.filter(n => read(byId[n])).length}/${names.length}`;
  });

  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.answers) { fill(d.answers); briefId = d.briefId || briefId; }
  } catch (e) { /* no draft */ }
  // A link ending in ?business=Name fills in the business name for that client.
  const preset = new URLSearchParams(location.search).get('business');
  if (preset && !$('business').value) $('business').value = preset.slice(0, 400);
  progress();

  const clearError = el => { el.removeAttribute('aria-invalid'); const p = $(el.id + '-e'); if (p) p.remove(); };
  $('form').addEventListener('input', e => { if (e.target.id && e.target.value.trim()) clearError(e.target); save(); progress(); });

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
    $('send').disabled = true; status('Sending your brief…');
    try {
      // text/plain keeps this a simple request, which Apps Script needs.
      const r = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ briefId, trap: $('trap').value, answers: answers() }) });
      const out = await r.json();
      if (!out.ok) throw new Error(out.error);
      save(); status('');
      $('form').hidden = true; $('nav').hidden = true; $('done').hidden = false; $('done').focus(); scrollTo(0, 0);
    } catch (err) {
      status('Your brief was not sent. Check your connection and try again, or use Copy answers. Nothing you typed is lost.', true);
    }
    $('send').disabled = false;
  });

  $('copy').addEventListener('click', async () => {
    const t = fields.map(f => `${f.label || f.t}\n${read(f) || '-'}`).join('\n\n');
    try { await navigator.clipboard.writeText('Brand brief\n\n' + t); status('Answers copied. Paste them into a message to Willy_dzns.'); }
    catch (e) { status('Your browser blocked copying.', true); }
  });
  const showForm = () => { $('done').hidden = true; $('form').hidden = false; $('nav').hidden = false; scrollTo(0, 0); };
  const wipe = () => { $('form').reset(); briefId = newId(); try { localStorage.removeItem(KEY); } catch (e) { /* storage blocked */ } progress(); };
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
