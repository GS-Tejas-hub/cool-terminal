#!/usr/bin/env node
/**
 * Cool Terminal — a custom Claude Code status line.
 *  - 3 text-backed progress bars (stats sit INSIDE the colored bar):
 *      1. Context window (gold)   2. 5-hour session (blue)   3. 7-day weekly (violet)
 *  - Rotating motivational quote (anime / dev / motivational) filling the space to
 *    the right, wrapping across multiple lines for long quotes. Changes every 15s.
 *
 * Portable: reads/writes everything relative to its own folder, so it runs from
 * wherever you clone it. Zero dependencies — Node.js built-ins only.
 */
const fs = require('fs');
const cp = require('child_process');
const path = require('path');
const BASE = __dirname;

let raw = '';
try { raw = fs.readFileSync(0, 'utf8'); } catch (_) {}
let data = {};
try { data = JSON.parse(raw || '{}'); } catch (_) {}

// ---- colors ----
const RESET = '\x1b[0m';
const LBL = '\x1b[38;2;150;142;130m', VAL = '\x1b[38;2;220;214;202m';
const QC = '\x1b[3;38;2;196;186;222m';   // quote text (italic violet)
const QA = '\x1b[3;38;2;140;132;160m';   // quote author (dimmer)

// bar palettes: [fillBg, fillFg, trackBg, trackFg]
const GOLD = ['214;165;48', '28;22;8',  '58;52;42', '208;200;186'];
const BLUE = ['72;132;212',  '8;14;26',  '40;54;78', '198;206;220'];
const VIO  = ['148;124;226', '14;10;28', '60;52;94', '206;200;220'];

const fmt = (n) => {
  n = n || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return Math.round(n / 1e3) + 'k';
  return String(n | 0);
};
const visLen = (s) => s.replace(/\x1b\[[0-9;]*m/g, '').length;
const padR = (s, w) => (s.length >= w ? s : s + ' '.repeat(w - s.length));

// text-backed bar: the text sits inside; background fill shows progress
const tbar = (text, frac, c) => {
  const s = ' ' + text + ' ';
  const w = s.length;
  const filled = Math.max(0, Math.min(w, Math.round((frac || 0) * w)));
  let o = '';
  for (let i = 0; i < w; i++) {
    o += i < filled ? `\x1b[48;2;${c[0]};38;2;${c[1]}m` : `\x1b[48;2;${c[2]};38;2;${c[3]}m`;
    o += s[i];
  }
  return o + RESET;
};

// word-wrap to a width
const wrap = (t, w) => {
  const out = []; let cur = '';
  for (const word of t.split(' ')) {
    if (!cur) cur = word;
    else if ((cur + ' ' + word).length <= w) cur += ' ' + word;
    else { out.push(cur); cur = word; }
  }
  if (cur) out.push(cur);
  return out;
};

// ---- reset-time formatters ----
const inX = (e) => {
  if (!e) return '—';
  let s = e - Math.floor(Date.now() / 1000);
  if (s <= 0) return 'now';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
};
const atDay = (e) => {
  if (!e) return '—';
  const d = new Date(e * 1000);
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()];
  let h = d.getHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
  return `${wd} ${h}:${String(d.getMinutes()).padStart(2, '0')} ${ap}`;
};

// ---- context window ----
const cw = data.context_window || {};
const cu = cw.current_usage || {};
const ctxUsed = (cu.input_tokens || 0) + (cu.cache_creation_input_tokens || 0)
              + (cu.cache_read_input_tokens || 0) + (cu.output_tokens || 0);
const limit = cw.context_window_size || (data.exceeds_200k_tokens ? 1000000 : 200000);
const ctxPct = cw.used_percentage != null ? cw.used_percentage : Math.round(ctxUsed / limit * 100);
const cost = (data.cost && data.cost.total_cost_usd) || 0;

// cumulative session output tokens (summed from the transcript)
let out = 0;
const tpath = data.transcript_path;
if (tpath && fs.existsSync(tpath)) {
  try {
    for (const ln of fs.readFileSync(tpath, 'utf8').split('\n')) {
      if (!ln || ln.indexOf('"output_tokens"') === -1) continue;
      try { out += JSON.parse(ln).message?.usage?.output_tokens || 0; } catch (_) {}
    }
  } catch (_) {}
}
if (!out) out = cw.total_output_tokens || cu.output_tokens || 0;

let model = (data.model && data.model.display_name) || 'Claude';
model = model.replace(' context)', ')');

// ---- rate limits ----
const rl = data.rate_limits || {};
const fh = rl.five_hour || {};
const wk = rl.seven_day || {};

// ---- build the three bar lines (stats live INSIDE each bar) ----
const LW = 16; // label column
let t1 = `${ctxPct}% · ${fmt(ctxUsed)}/${fmt(limit)} · $${cost.toFixed(2)} · ${fmt(out)} out`;
let t2 = `${fh.used_percentage || 0}% · resets in ${inX(fh.resets_at)}`;
let t3 = `${wk.used_percentage || 0}% · resets ${atDay(wk.resets_at)}`;
const tw = Math.max(t1.length, t2.length, t3.length);
t1 = padR(t1, tw); t2 = padR(t2, tw); t3 = padR(t3, tw);

const lines = [
  `${VAL}${padR(model, LW)}${RESET}${tbar(t1, ctxPct / 100, GOLD)}`,
  `${LBL}${padR('Current session', LW)}${RESET}${tbar(t2, (fh.used_percentage || 0) / 100, BLUE)}`,
  `${LBL}${padR('Weekly · all', LW)}${RESET}${tbar(t3, (wk.used_percentage || 0) / 100, VIO)}`,
];

// ---- rotating quote, wrapped, placed to the right (vertically centered) ----
let quotes = [];
try { quotes = JSON.parse(fs.readFileSync(path.join(BASE, 'quotes.json'), 'utf8')); } catch (_) {}
if (!Array.isArray(quotes) || !quotes.length) quotes = [{ q: 'Keep building.', a: '' }];

// category inference (used when a quote has no explicit `cat`)
const DEVS = new Set(['john johnson', 'cory house', 'kent beck', 'harold abelson', 'thomas fuchs',
  'linus torvalds', 'donald knuth', 'martin fowler', 'austin freeman']);
const classify = (a) => {
  a = (a || '').toLowerCase();
  if (a.includes('one piece')) return 'onepiece';
  if (a.includes('naruto')) return 'naruto';
  if (a.includes('black clover')) return 'anime';
  if (a.includes('raj shamani')) return 'raj';
  if (a.includes('dev mantra') || DEVS.has(a)) return 'dev';
  return 'motivation';
};
// display mix: ~62% anime (OP + Naruto heavy), 25% dev, 10% Raj Shamani, 3% other.
// Tweak these weights to change how often each category appears.
const CATW = { onepiece: 0.26, naruto: 0.26, anime: 0.10, dev: 0.25, raj: 0.10, motivation: 0.03 };
const groups = {};
for (const it of quotes) { const c = it.cat || classify(it.a); (groups[c] = groups[c] || []).push(it); }

// seeded RNG → random order, but stable within each 15s slot (no flicker)
const mulberry32 = (a) => () => {
  a |= 0; a = a + 0x6D2B79F5 | 0;
  let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const rng = mulberry32(Math.floor(Date.now() / 15000) + 1);

try {
  const present = Object.keys(CATW).filter((c) => groups[c] && groups[c].length);
  const total = present.reduce((s, c) => s + CATW[c], 0);
  let r = rng() * total, cat = present[present.length - 1];
  for (const c of present) { if ((r -= CATW[c]) <= 0) { cat = c; break; } }
  const arr = groups[cat] || quotes;
  const it = arr[Math.floor(rng() * arr.length)];
  const QW = 44; // quote wrap width
  const chunks = wrap('“' + String(it.q || '') + '”', QW).map((t) => ({ t, c: QC }));
  if (it.a) for (const ln of wrap('— ' + it.a, QW)) chunks.push({ t: ln, c: QA });

  const col = visLen(lines[0]) + 6; // bars are equal width; gap before the quote
  const start = chunks.length <= 3 ? Math.floor((3 - chunks.length) / 2) : 0;
  const extra = [];
  chunks.forEach((ch, i) => {
    const piece = ch.c + ch.t + RESET;
    const row = start + i;
    if (row < 3) lines[row] += ' '.repeat(Math.max(2, col - visLen(lines[row]))) + piece;
    else extra.push(' '.repeat(col) + piece);
  });
  lines.push(...extra);
} catch (_) {}

// ---- non-blocking background top-up from the internet (≤ once / 6h) ----
try {
  const marker = path.join(BASE, '.quotes-fetched');
  let stale = true;
  try { stale = (Date.now() - fs.statSync(marker).mtimeMs) > 6 * 3600 * 1000; } catch (_) {}
  if (stale) {
    fs.writeFileSync(marker, String(Date.now()));
    cp.spawn('node', [path.join(BASE, 'quotes-fetch.js')], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  }
} catch (_) {}

process.stdout.write(lines.join('\n'));
