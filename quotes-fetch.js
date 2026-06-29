#!/usr/bin/env node
/**
 * Background quote fetcher — runs detached, never blocks the status line.
 * Pulls fresh anime + motivational quotes from free public APIs and merges
 * them into quotes.json (deduped, curated entries always preserved).
 *
 * Portable: writes to quotes.json next to this script. Zero dependencies.
 */
const fs = require('fs');
const https = require('https');
const path = require('path');
const FILE = path.join(__dirname, 'quotes.json');

const get = (url) => new Promise((resolve) => {
  try {
    const req = https.get(url, { headers: { 'User-Agent': 'cool-terminal-statusline' } }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => { try { resolve(JSON.parse(d)); } catch (_) { resolve(null); } });
    });
    req.setTimeout(6000, () => { req.destroy(); resolve(null); });
    req.on('error', () => resolve(null));
  } catch (_) { resolve(null); }
});

const CAP = 2000; // stop fetching once the pool reaches this many quotes

(async () => {
  let existing = [];
  try { existing = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (_) {}
  if (!Array.isArray(existing)) existing = [];
  if (existing.length >= CAP) return; // ceiling reached — stop fetching entirely

  const fetched = [];

  // Anime quotes — more One Piece & Naruto, some Black Clover (Yurippe API)
  const shows = [['One Piece', 'onepiece', 6], ['Naruto', 'naruto', 6], ['Black Clover', 'anime', 4]];
  for (const [show, cat, n] of shows) {
    const r = await get(`https://yurippe.vercel.app/api/quotes?show=${encodeURIComponent(show)}&random=${n}`);
    if (Array.isArray(r)) {
      for (const it of r) {
        if (it && it.quote) fetched.push({ q: String(it.quote).trim(), a: `${it.character || '?'} · ${it.show || show}`, cat });
      }
    }
  }

  // Developer / tech quotes (Quotable, technology tag)
  const dq = await get('https://api.quotable.io/quotes/random?limit=5&tags=technology');
  if (Array.isArray(dq)) {
    for (const it of dq) if (it && it.content) fetched.push({ q: String(it.content).trim(), a: it.author || 'Unknown', cat: 'dev' });
  }

  // General motivation (Quotable)
  const mq = await get('https://api.quotable.io/quotes/random?limit=3&tags=wisdom|success|inspirational');
  if (Array.isArray(mq)) {
    for (const it of mq) if (it && it.content) fetched.push({ q: String(it.content).trim(), a: it.author || 'Unknown', cat: 'motivation' });
  }

  if (!fetched.length) return; // nothing reachable — leave the file untouched

  const seen = new Set(existing.map((e) => (e.q || '').toLowerCase()));
  for (const f of fetched) {
    if (existing.length >= CAP) break;                       // never exceed the cap
    const k = f.q.toLowerCase();
    if (f.q.length > 4 && f.q.length < 160 && !seen.has(k)) { existing.push(f); seen.add(k); }
  }

  // never delete old quotes — the pool only ever grows (curated stay at the front)
  try { fs.writeFileSync(FILE, JSON.stringify(existing, null, 2)); } catch (_) {}
})();
