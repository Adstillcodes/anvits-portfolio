import { regions, europe, contact } from './data/pricing.js';
import { demos } from './data/demos.js';
import './menu.js';

const $ = (s) => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
const wa = (text) => `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
document.querySelectorAll('[data-wa]').forEach((a) => { a.href = wa(a.dataset.wa); });

/* ── the week ── */
let clock24 = false, words = {};
const hour = (h) => (clock24 ? `${String(h).padStart(2, '0')}:00` : h === 24 || h === 0 ? 'midnight' : h === 12 ? 'noon' : h > 12 ? `${h - 12}pm` : `${h}am`);
const week = $('.week'), box = $('#windows'), open = $('#open'), close = $('#close'), power = $('#power');
for (let h = 5; h <= 12; h++) open.add(new Option(hour(h), h, h === 8, h === 8));
for (let h = 13; h <= 23; h++) close.add(new Option(hour(h), h, h === 19, h === 19));
const cells = Array.from({ length: 168 }, (_, i) => {
  const c = document.createElement('i');
  c.style.setProperty('--d', `${(i % 24) * 26 + Math.floor(i / 24) * 75}ms`);
  return box.appendChild(c);
});
const markNow = () => {
  const n = new Date(), at = ((n.getDay() + 6) % 7) * 24 + n.getHours();
  cells.forEach((c, i) => c.classList.toggle('now', i === at));
};
markNow(); setInterval(markNow, 60000);
let shown = 0;
function count(to) {
  const el = $('#tally'), from = shown, t0 = performance.now();
  shown = to;
  if (calm) { el.textContent = to; return; }
  const step = (t) => {
    const p = Math.min(1, (t - t0) / 700);
    el.textContent = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
    if (p < 1 && shown === to) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function drawWeek() {
  const o = +open.value, c = +close.value;
  let staffed = 0;
  cells.forEach((el, i) => {
    const d = Math.floor(i / 24), h = i % 24;
    const t = h >= o && h < c && (d < 5 || (d === 5 && $('#sat').checked) || (d === 6 && $('#sun').checked));
    el.classList.toggle('t', t); staffed += t;
  });
  $('#closeWord').textContent = hour(c);
  week.classList.toggle('on', power.checked);
  count(power.checked ? 168 : 168 - staffed);
  $('#tallyText').textContent = power.checked ? 'of 168 hours answered. Every window lit.' : `of the 168 hours in your week, ${words.tally || 'nobody picks up.'}`;
}
$('.week-set').addEventListener('change', drawWeek);
$('.week-set').addEventListener('submit', (e) => e.preventDefault());
power.addEventListener('change', () => { clearTimeout(auto); drawWeek(); });
shown = 113; drawWeek();
// Let the dark windows register first, then switch the lights on.
const auto = setTimeout(() => { power.checked = true; drawWeek(); }, calm ? 0 : 1900);

/* ── sample calls ── */
const demo = $('.demo'), audio = $('#audio'), script = $('#script'), seek = $('#seek'), panel = $('#panel');
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let cur = null, playing = false, t = 0, last = 0, raf = 0, lineAt = -1;
const tabs = Object.entries(demos).map(([id, d]) => {
  const b = document.createElement('button');
  b.setAttribute('role', 'tab'); b.id = `tab-${id}`; b.dataset.id = id; b.setAttribute('aria-controls', 'panel');
  b.innerHTML = `<b>${d.tab}</b><span></span>`;
  b.onclick = () => { touched = true; load(id); };
  return $('#tabs').appendChild(b);
});
$('#tabs').addEventListener('keydown', (e) => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const n = tabs[(tabs.findIndex((b) => b.dataset.id === cur.id) + step + tabs.length) % tabs.length];
  n.click(); n.focus();
});
let touched = false;
function bars(d) {
  const p = d.peaks || Array.from({ length: 96 }, (_, i) => (d.lines.some((l) => i / 96 * d.d >= l.s && i / 96 * d.d < l.s + 1.6) ? 0.45 : 0.07));
  const w = 4, path = p.map((v, i) => { const h = Math.max(3, v * 48); return `M${i * 6} ${26 - h / 2}h${w}v${h}h-${w}z`; }).join('');
  document.querySelectorAll('.bars').forEach((s) => { s.setAttribute('viewBox', `0 0 ${p.length * 6 - 2} 52`); s.firstElementChild.setAttribute('d', path); });
}
function load(id) {
  stop();
  const d = demos[id];
  cur = { id, ...d }; t = 0; lineAt = -1;
  demo.classList.remove('started');
  panel.classList.toggle('is-chat', d.kind === 'chat');
  panel.setAttribute('aria-labelledby', `tab-${id}`);
  tabs.forEach((b) => { const on = b.dataset.id === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  script.replaceChildren(...d.lines.map((l) => {
    const li = document.createElement('li'); li.className = l.w;
    const s = document.createElement('small'); s.textContent = d.who[l.w === 'a' ? 0 : 1];
    li.append(s, l.t.replace(/'/g, '’')); return li;
  }));
  script.scrollTop = 0;
  $('#noteTo').textContent = d.to;
  $('#note').replaceChildren(...d.note.map(([k, v]) => {
    const r = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd');
    a.textContent = k; b.textContent = v; r.append(a, b); return r;
  }));
  if (d.src) audio.src = d.src; else audio.removeAttribute('src');
  seek.max = d.d; bars(d); paint();
}
function paint() {
  $('#wave').style.setProperty('--p', `${(t / cur.d) * 100}%`);
  seek.value = t; seek.setAttribute('aria-valuetext', `${clock(t)} of ${clock(cur.d)}`);
  $('#time').textContent = clock(t ? cur.d - t : cur.d);
  if (!demo.classList.contains('started')) return;
  let at = -1;
  cur.lines.forEach((l, i) => { const later = t < l.s; script.children[i].classList.toggle('later', later); if (!later) at = i; });
  cur.note.forEach((n, i) => $('#note').children[i].classList.toggle('later', t < n[2]));
  if (at !== lineAt && at >= 0) {
    lineAt = at;
    const li = script.children[at];
    script.scrollTo({ top: li.offsetTop - script.offsetTop - script.clientHeight / 2 + li.offsetHeight / 2, behavior: calm ? 'auto' : 'smooth' });
  }
}
function tick(now) {
  if (!playing) return;
  if (cur.src) t = audio.currentTime; else { t += (now - last) / 1000; last = now; }
  if (t >= cur.d) { t = cur.d; paint(); stop(); return; }
  paint(); raf = requestAnimationFrame(tick);
}
async function start() {
  if (t >= cur.d - 0.05) { t = 0; if (cur.src) audio.currentTime = 0; }
  demo.classList.add('started'); lineAt = -1; paint();
  if (cur.src) {
    demo.classList.add('loading');
    const id = cur.id;
    try { await audio.play(); } catch { demo.classList.remove('loading'); if (cur.id === id) $('#time').textContent = 'Error'; return; }
    demo.classList.remove('loading');
    if (cur.id !== id) return;
  }
  playing = true; last = performance.now(); demo.classList.add('playing'); $('#play').setAttribute('aria-label', 'Pause');
  raf = requestAnimationFrame(tick);
}
function stop() {
  playing = false; cancelAnimationFrame(raf); audio.pause();
  demo.classList.remove('playing', 'loading'); $('#play').setAttribute('aria-label', 'Play');
}
$('#play').onclick = () => { touched = true; if (playing) stop(); else start(); };
seek.addEventListener('input', () => {
  touched = true; t = +seek.value; demo.classList.add('started');
  if (cur.src) { if (!audio.readyState) { audio.preload = 'auto'; audio.load(); audio.addEventListener('loadedmetadata', () => { audio.currentTime = t; }, { once: true }); } else audio.currentTime = t; }
  paint();
});
audio.addEventListener('ended', () => { t = cur.d; paint(); stop(); });

/* ── prices by country ── */
// The wording in the HTML is the fallback; a region's own words replace it.
const slots = [...document.querySelectorAll('[data-w]')].map((el) => [el, el.dataset.w, el.textContent]);
const to24 = (s) => s.replace(/(\d+):(\d+)(am|pm)/, (_, h, m, x) => `${String((h % 12) + (x === 'pm' ? 12 : 0)).padStart(2, '0')}:${m}`);
function setWords(r, country) {
  words = r.words;
  document.documentElement.lang = r.lang;
  slots.forEach(([el, key, fallback]) => {
    const t = words[key] ?? fallback;
    el.textContent = t;
    (el.closest('details') || el).hidden = !t;
  });
  // 24-hour times for Europe, except Ireland and Malta where 7pm is normal.
  clock24 = !!r.clock24 && !['IE', 'MT'].includes(country);
  [open, close].forEach((s) => [...s.options].forEach((o) => { o.textContent = hour(+o.value); }));
  [...document.querySelectorAll('#hours span')].forEach((s, i) => { s.textContent = clock24 ? hour(i * 6) : ['Midnight', '6am', 'Noon', '6pm'][i]; });
  tabs.forEach((b) => { const s = demos[b.dataset.id].sub; b.lastElementChild.textContent = clock24 ? to24(s) : s; });
  drawWeek();
}
function placeName(country) {
  try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(country).replace(/^(United|Netherlands|Philippines|Bahamas|Maldives|Czech Republic)/, 'the $1'); } catch { return ''; }
}
function regionNote(code, why, country) {
  if (why === 'choice') return 'You can switch region at any time.';
  const place = country && placeName(country);
  if (code === 'XX') return place ? `It looks like you’re in ${place}, where I price in US dollars.` : 'If your country isn’t listed, these are the prices for you.';
  return `It looks like you’re in ${place || regions[code].title}. Not right? Pick another region.`;
}
function roll(text) {
  const w = document.createElement('span'); w.className = 'roll'; w.setAttribute('aria-hidden', 'true');
  for (const ch of text) {
    const i = document.createElement('i');
    if (/\d/.test(ch)) {
      i.className = 'dg'; i.innerHTML = '0123456789'.replace(/./g, '<u>$&</u>');
      i.style.setProperty('--n', ch); i.dataset.n = ch;
    } else i.textContent = ch;
    w.append(i);
  }
  return w;
}
// The real price is always in place; rolling up to it is only decoration.
const spin = (root) => { if (!calm) root.querySelectorAll('.dg').forEach((i, k) => i.animate?.([{ transform: 'translateY(0)' }, { transform: `translateY(-${i.dataset.n}em)` }], { duration: 620, delay: (k % 5) * 45, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' })); };
let region = null;
function setRegion(code, why, country) {
  $('#regionNote').textContent = regionNote(code, why, country);
  if (code === region) { if (country) setWords(regions[code], country); return; }
  region = code;
  const r = regions[code];
  $('#regions').querySelector(`[value=${code}]`).checked = true;
  $('#regionTitle').textContent = r.title;
  document.querySelectorAll('[data-from]').forEach((e) => { e.textContent = r.from; });
  setWords(r, country);
  const plans = $('#plans'); plans.dataset.n = r.plans.length;
  plans.replaceChildren(...r.plans.map((p) => {
    const el = document.createElement('div'); el.className = 'plan';
    el.innerHTML = `<h3>${p.name}</h3><p>${p.line}</p><div class="price"><span class="sr">${p.price}</span><small>a month</small></div><ul>${p.includes.map((x) => `<li>${x}</li>`).join('')}</ul><p class="fine">${p.extra}.<br>Setup is normally ${p.setup}, once.</p><a class="btn btn-ink" href="${wa(`Hi Anvit, I'm interested in the ${p.name} plan (${p.price} a month, ${r.label}). My business is: `)}" aria-label="Ask about ${p.name}">Ask about this plan</a>`;
    el.querySelector('.price').prepend(roll(p.price)); return el;
  }));
  if (seen) spin(plans);
  if (!touched) load(r.demo);
}
let seen = false;
new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { seen = true; spin($('#plans')); o.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' }).observe($('#plans'));

Object.entries(regions).forEach(([code, r]) => {
  const l = document.createElement('label');
  l.innerHTML = `<input type="radio" name="region" value="${code}"><span>${r.label}</span>`;
  $('#regions').append(l);
});
$('#regions').addEventListener('change', (e) => { store.set('region', e.target.value); setRegion(e.target.value, 'choice'); });

const pick = (c) => (europe.includes(c) ? 'EU' : regions[c] ? c : 'XX');
function byTimeZone() {
  const z = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (/Kolkata|Calcutta/.test(z)) return 'IN';
  if (/^Australia\//.test(z)) return 'AU';
  if (/London|Belfast|Jersey|Guernsey|Isle_of_Man/.test(z)) return 'GB';
  if (/^(US\/|America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage|Boise|Indiana|Kentucky)|Pacific\/Honolulu)/.test(z)) return 'US';
  if (/^(Europe\/(?!Moscow|Istanbul|Kiev|Kyiv|Minsk|Belgrade|Sarajevo|Skopje|Tirane|Podgorica|Chisinau|Tiraspol|Samara|Saratov|Volgograd|Kirov|Astrakhan|Ulyanovsk|Kaliningrad|Simferopol|Gibraltar)|Atlantic\/(Canary|Madeira|Azores|Reykjavik)|Arctic\/Longyearbyen|Asia\/(Nicosia|Famagusta))/.test(z)) return 'EU';
  return 'XX';
}
// A region picked by hand always wins. Otherwise: time zone straight away, then the server's answer.
const saved = store.get('region');
if (regions[saved]) setRegion(saved, 'choice');
else {
  setRegion(byTimeZone(), 'guess');
  fetch('/api/region').then((r) => (r.ok ? r.json() : null)).then((r) => {
    if (r && /^[A-Z]{2}$/.test(r.country) && !store.get('region')) setRegion(pick(r.country), 'guess', r.country);
  }).catch(() => {});
}

/* ── run the missed-call strip only while it's on screen ── */
new IntersectionObserver(([e]) => $('#path').classList.toggle('go', e.isIntersecting), { threshold: 0.25 }).observe($('#path'));
