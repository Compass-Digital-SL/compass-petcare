// SUDSWORTH concept page. Content works without this file; it adds the 3D wash program,
// the paw trail, the shelf, the bubble wall and the care-label request form.

// Contact details: Compass Digital's own (this is a Compass Digital concept page).
const CONFIG = {
  whatsapp: '94763651998',
  whatsappDisplay: '+94 76 365 1998',
  email: 'info@compassdigital.space',
  phone: '+94 76 365 1998',
  address: 'Colombo, Sri Lanka',
};

const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&h=1030&q=72`;
// hero bubble, then cycles 1 to 6
const PROGRAM_PHOTOS = [
  'photo-1647002380358-fc70ed2f04e0',
  'photo-1597603413826-cd1c06b05222',
  'photo-1528846104175-4fd300ee59da',
  'photo-1583534778255-5d67d3dcf95d',
  'photo-1733964659477-35534815c626',
  'photo-1719464454959-9cf304ef4774',
  'photo-1772437883387-8076cf660c65',
].map(IMG);
const CYCLE_NAMES = ['Ready to start', 'Check-in', 'Brush-out', 'Bath', 'Dry', 'Trim', 'Ready'];
const SIZES = ['Toy', 'Small', 'Medium', 'Large', 'Giant'];
const SIZE_SCALE = [0.5, 0.64, 0.78, 0.9, 1];
const SYMBOL = { Bath: 'i-bath', Dry: 'i-dry', 'Brush-out': 'i-brush', Trim: 'i-trim', Nails: 'i-nails', Ears: 'i-ear' };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* contacts */
function wireContacts() {
  const set = (id, href, text) => {
    const a = document.getElementById(id);
    if (!a) return;
    if (href) { a.href = href; a.textContent = text; } else { a.textContent = text + ' (to be added)'; a.classList.add('empty'); a.removeAttribute('href'); }
  };
  set('c-wa', CONFIG.whatsapp && `https://wa.me/${CONFIG.whatsapp}`, `WhatsApp ${CONFIG.whatsappDisplay}`);
  set('c-mail', CONFIG.email && `mailto:${CONFIG.email}`, CONFIG.email || 'Email');
  set('c-tel', CONFIG.phone && `tel:${CONFIG.phone.replace(/\s/g, '')}`, CONFIG.phone || 'Phone');
  const addr = document.getElementById('c-addr');
  if (addr) addr.textContent = CONFIG.address || 'Address to be added';
}

/* paw trail */
const trailLinks = $$('.trail a');
const trailTargets = trailLinks.map((a) => document.getElementById(a.dataset.key));
function updateTrail() {
  const line = innerHeight * 0.45;
  let current = 0;
  trailTargets.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= line) current = i; });
  trailLinks.forEach((a, i) => {
    a.classList.toggle('passed', i < current);
    if (i === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
}

/* wash program progress (0 to 7) */
const beats = $$('.track .beat');
function programProgress() {
  for (let i = beats.length - 1; i >= 0; i--) {
    const r = beats[i].getBoundingClientRect();
    if (r.top <= 0) return Math.min(beats.length - 0.001, i + clamp(-r.top / r.height));
  }
  return 0;
}
const leds = $$('.panel-leds i');
const panelCycle = $('#panel-cycle');
function updatePanel(s) {
  const seg = Math.floor(s);
  leds.forEach((l, i) => { l.classList.toggle('on', i + 1 < seg); l.classList.toggle('now', i + 1 === seg); });
  if (panelCycle) panelCycle.textContent = seg === 0 ? CYCLE_NAMES[0] : `Cycle ${seg} · ${CYCLE_NAMES[seg]}`;
}

/* shelf and bubble wall scroll values */
const shelfScene = $('.shelf-scene');
const foamWall = $('#foam-wall');
function sectionProgress(el, start = 1, end = 0.3) {
  const r = el.getBoundingClientRect();
  const a = innerHeight * start, b = innerHeight * end;
  return clamp((a - r.top) / (a - b));
}
function updateScrollBits() {
  if (REDUCED) return;
  if (shelfScene) shelfScene.style.setProperty('--p', sectionProgress(shelfScene, 1, 0.35).toFixed(3));
  if (foamWall) {
    const r = foamWall.getBoundingClientRect();
    foamWall.style.setProperty('--p', clamp((innerHeight - r.top) / (innerHeight + r.height)).toFixed(3));
  }
}

/* before / after wipe */
function wireWipe() {
  $$('.wipe').forEach((w) => {
    const range = $('.wipe-range', w);
    const set = () => w.style.setProperty('--w', range.value + '%');
    range.addEventListener('input', set);
    set();
  });
}

/* bubble wall viewer */
function wireViewer() {
  const dlg = $('#viewer');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const img = $('img', dlg);
  $$('.fb').forEach((b) => {
    const thumb = $('img', b);
    b.setAttribute('aria-label', 'Open photo: ' + thumb.alt);
    b.addEventListener('click', () => {
      img.src = b.dataset.full;
      img.alt = thumb.alt;
      dlg.showModal();
    });
  });
  $('.viewer-close', dlg).addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}

/* shop picks */
const picks = new Set();
function wireShelf(onChange) {
  $$('.item').forEach((item) => {
    const btn = $('.add', item);
    btn.addEventListener('click', () => {
      const name = item.dataset.item;
      const on = !picks.has(name);
      if (on) picks.add(name); else picks.delete(name);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? 'Added to your visit' : 'Add to your visit';
      onChange();
    });
  });
}

/* care-label request form */
function wireForm() {
  const form = $('#label-form');
  if (!form) return () => {};
  const daysBox = $('#days');
  const fmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const today = new Date();
  for (let i = 1; i <= 7; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const lab = document.createElement('label');
    const inp = document.createElement('input');
    inp.type = 'radio'; inp.name = 'day'; inp.value = fmt.format(d);
    const span = document.createElement('span');
    span.textContent = inp.value;
    lab.append(inp, span);
    daysBox.append(lab);
  }
  const size = $('#size'), sizeOut = $('#size-out'), sil = $('#silhouette');
  const out = {
    pet: $('#cl-pet'), kind: $('#cl-kind'), sym: $('#cl-symbols'), when: $('#cl-when'), pick: $('#cl-pick'),
  };
  const read = () => {
    const fd = new FormData(form);
    return {
      kind: fd.get('kind') || 'Dog',
      pet: (fd.get('pet') || '').toString().trim(),
      size: SIZES[Number(fd.get('size') ?? 2)],
      coat: fd.get('coat') || 'Double',
      care: fd.getAll('care'),
      day: fd.get('day') || '',
      time: fd.get('time') || '',
      name: (fd.get('name') || '').toString().trim(),
      phone: (fd.get('phone') || '').toString().trim(),
      note: (fd.get('note') || '').toString().trim(),
    };
  };
  const render = () => {
    const v = read();
    sizeOut.textContent = v.size;
    size.setAttribute('aria-valuetext', v.size);
    sil.style.setProperty('--sz', SIZE_SCALE[Number(size.value)]);
    sil.dataset.coat = v.coat;
    $('#sil-dog').toggleAttribute('hidden', v.kind !== 'Dog');
    $('#sil-cat').toggleAttribute('hidden', v.kind !== 'Cat');
    out.pet.textContent = v.pet || 'Your pet';
    out.kind.textContent = `${v.kind} · ${v.size} · ${v.coat} coat`;
    out.sym.replaceChildren(...(v.care.length ? v.care : ['Nothing picked yet']).map((c) => {
      const li = document.createElement('li');
      if (SYMBOL[c]) {
        li.innerHTML = `<svg aria-hidden="true"><use href="#${SYMBOL[c]}"/></svg>`;
      }
      li.append(c);
      return li;
    }));
    out.when.textContent = v.day ? `${v.day}, ${v.time.toLowerCase()}` : `Pick a day · ${v.time.toLowerCase()}`;
    out.pick.hidden = picks.size === 0;
    out.pick.textContent = picks.size ? 'Pick up at the desk: ' + [...picks].join(', ') : '';
  };
  form.addEventListener('input', render);
  form.addEventListener('change', render);

  const status = $('#form-status');
  const showErr = (field, id, bad) => {
    field.setAttribute('aria-invalid', String(bad));
    document.getElementById(id).hidden = !bad;
    if (bad) field.setAttribute('aria-describedby', id); else field.removeAttribute('aria-describedby');
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const via = e.submitter && e.submitter.dataset.via === 'mail' ? 'mail' : 'wa';
    const v = read();
    const nameEl = form.elements.name, phoneEl = form.elements.phone;
    const badName = !v.name, badPhone = v.phone.replace(/\D/g, '').length < 9;
    showErr(nameEl, 'err-name', badName);
    showErr(phoneEl, 'err-phone', badPhone);
    if (badName || badPhone) {
      (badName ? nameEl : phoneEl).focus();
      status.textContent = 'Two details are missing, marked above.';
      return;
    }
    const lines = [
      'Grooming request for Sudsworth (Compass Digital concept page)',
      `Pet: ${v.pet || 'not named'} (${v.kind}, ${v.size}, ${v.coat} coat)`,
      `Needs: ${v.care.length ? v.care.join(', ') : 'not sure yet'}`,
      `When: ${v.day || 'any day'}, ${v.time.toLowerCase()}`,
      picks.size ? `Pick up at the desk: ${[...picks].join(', ')}` : '',
      v.note ? `Note: ${v.note}` : '',
      `From: ${v.name}, ${v.phone}`,
      'This is a request, not a booking.',
    ].filter(Boolean);
    const text = lines.join('\n');
    let url = '';
    if (via === 'wa' && CONFIG.whatsapp) url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
    if (via === 'mail' && CONFIG.email) url = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Grooming request')}&body=${encodeURIComponent(text)}`;
    if (!url) { status.textContent = 'This contact is still to be added.'; return; }
    $('#care-label').classList.add('sent');
    status.textContent = via === 'wa' ? 'Opening WhatsApp with your label written out…' : 'Opening your email app with your label written out…';
    if (via === 'mail') location.href = url; else window.open(url, '_blank', 'noopener');
  });
  render();
  return render;
}

/* 3D */
function canUse3D() {
  if (REDUCED) return false;
  const lowPower = (navigator.hardwareConcurrency || 8) <= 4 && Math.min(innerWidth, innerHeight) < 500;
  if (lowPower) return false;
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

async function start3D() {
  if (!canUse3D()) return;
  const canvas = $('#scene');
  const pause = $('.pause');
  const hint = $('.hint');
  let api;
  try {
    document.documentElement.classList.add('has3d');
    const mod = await import('./assets/js/scene.min.js?v=2');
    api = mod.createScene({ canvas, photos: PROGRAM_PHOTOS });
  } catch (err) {
    document.documentElement.classList.remove('has3d');
    console.warn('3D scene unavailable, showing the still version', err);
    return;
  }
  const wash = $('#wash');
  let inView = true;
  new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    api.setRunning(inView);
    pause.hidden = !inView;
  }).observe(wash);
  pause.hidden = false;
  pause.addEventListener('click', () => {
    const on = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', String(on));
    pause.textContent = on ? 'Play bubbles' : 'Pause bubbles';
    api.setPaused(on);
  });
  const onScroll = () => {
    const s = programProgress();
    api.setProgress(s);
    updatePanel(s);
    if (s > 0.6 && hint) hint.classList.add('gone');
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { api.resize(); onScroll(); });
  addEventListener('pointermove', (e) => {
    if (!inView || e.pointerType === 'touch') return;
    api.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  }, { passive: true });
  // the stage sits under the cards, so taps are read from the whole section
  wash.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, label, .card, .hero-copy')) return;
    if (api.tap(e.clientX, e.clientY) && hint) hint.classList.add('gone');
  });
  api.setRunning(true);
  onScroll();
}

/* wire everything, then start the 3D last (after every const above) */
wireContacts();
wireWipe();
wireViewer();
const renderLabel = wireForm();
wireShelf(renderLabel);
const onPageScroll = () => { updateTrail(); updateScrollBits(); };
addEventListener('scroll', onPageScroll, { passive: true });
addEventListener('resize', onPageScroll);
onPageScroll();
start3D();
