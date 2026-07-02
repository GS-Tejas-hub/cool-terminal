<!-- ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  COOL TERMINAL  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ -->

<a name="top"></a>

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:F5BE37,50:4A90E2,100:9C7CE2&height=220&section=header&text=Cool%20Terminal&fontSize=78&fontColor=ffffff&fontAlignY=38&desc=a%20living,%20breathing%20status%20line%20for%20Claude%20Code&descAlignY=60&descSize=18&animation=fadeIn" width="100%" alt="Cool Terminal banner" />

<br/>

<a href="https://github.com/GS-Tejas-hub/cool-terminal">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&duration=2600&pause=700&color=F5BE37&center=true&vCenter=true&width=720&lines=Golden+context+bar+%2B+live+usage+limits;Anime+%2F+dev+%2F+motivational+quotes+%E2%80%94+rotating+every+15s;Fresh+quotes+pulled+from+the+internet+in+the+background;Zero+dependencies+%E2%80%A2+one-command+install" alt="Typing SVG" />
</a>

<br/><br/>

<img alt="Built with Node.js" src="https://img.shields.io/badge/Node.js-%E2%89%A516-339933?style=for-the-badge&logo=node.js&logoColor=white" />
<img alt="For Claude Code" src="https://img.shields.io/badge/Claude%20Code-status%20line-D97757?style=for-the-badge&logo=anthropic&logoColor=white" />
<img alt="Zero dependencies" src="https://img.shields.io/badge/dependencies-0-success?style=for-the-badge" />
<img alt="Platform" src="https://img.shields.io/badge/Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-4A90E2?style=for-the-badge" />
<img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-9C7CE2?style=for-the-badge" />

</div>

<br/>

<!-- ───────────────────────────────  PREVIEW  ─────────────────────────────── -->

## 🎬 What it looks like

> Three live **text-backed progress bars** — the stats sit *inside* the colored fill —
> with a motivational quote rotating in the open space to the right.

```text
🟨 Opus 4.8 (1M)    14% · 139k/1M · $5.66 · 216k out       "You don't need motivation. You need
🟦 Current session  52% · resets in 2h 10m                 discipline."
🟪 Weekly · all     23% · resets Sun 3:30 PM             — Raj Shamani
```

<div align="center">

| 🟨 Gold bar | 🟦 Blue bar | 🟪 Violet bar | ✨ The quote |
|:-----------:|:-----------:|:-------------:|:------------:|
| Context window used | 5-hour session limit | 7-day weekly limit | Rotates every 15s |
| tokens · cost · output | live reset countdown | reset day & time | anime · dev · wisdom |

</div>

<br/>

<!-- ───────────────────────────────  FEATURES  ────────────────────────────── -->

## 🌟 Features

- 🟨 **Golden context bar** — `% used · tokens · session $ · output tokens`, all *inside* the bar.
- 🟦 **Real usage limits** — your actual **5-hour** and **7-day** Claude limits with live reset countdowns, straight from Claude Code's own rate-limit data.
- ✨ **Rotating quotes** — One Piece, Naruto, Black Clover, developer wisdom & motivational lines, changing every **15 seconds**, vertically centered and word-wrapped for long ones.
- 🌐 **Self-growing pool** — a background fetcher quietly pulls **fresh quotes from the internet** (max once / 6h), dedupes them, and *never deletes* old ones — until a safe **2,000** ceiling.
- 🎚️ **Tunable mix** — ships at ~62% anime / 25% developer / 10% motivational; change one line to rebalance.
- ⚡ **Instant & non-blocking** — pure local render every refresh; the internet fetch runs **detached** so your terminal never lags.
- 📦 **Zero dependencies** — only Node.js built-ins. Nothing to `npm install`.

<br/>

<!-- ───────────────────────────────  INSTALL  ─────────────────────────────── -->

## 🚀 Installation

> **Prereqs:** [Node.js](https://nodejs.org) ≥ 16 and [Claude Code](https://claude.com/claude-code).

### 1 · Clone

```bash
git clone https://github.com/GS-Tejas-hub/cool-terminal.git
cd cool-terminal
```

### 2 · Install (one command)

```bash
node install.js
```

That's it. The installer adds a `statusLine` entry to your `~/.claude/settings.json`
(creating the file if needed) and **leaves every other setting untouched**.

### 3 · Restart Claude Code

Start a new session and the status line appears at the bottom. 🎉

<details>
<summary><b>🔧 Prefer to wire it up manually?</b></summary>

<br/>

Add this to `~/.claude/settings.json` (use the **absolute path** to where you cloned it):

```jsonc
{
  "statusLine": {
    "type": "command",
    "command": "node \"/absolute/path/to/cool-terminal/statusline.js\""
  }
}
```

On Windows the path looks like `node "C:\\Users\\YOU\\cool-terminal\\statusline.js"`.

</details>

<br/>

<!-- ───────────────────────────────  TRY IT  ──────────────────────────────── -->

## 👀 Preview without installing

See it render right now with sample data:

```bash
npm run preview
```

Fetch a fresh batch of internet quotes on demand:

```bash
node quotes-fetch.js
```

<br/>

<!-- ───────────────────────────────  HOW IT WORKS  ────────────────────────── -->

## 🧠 How it works

```text
        ┌──────────────────────────────────────────────────────────────┐
        │  Every refresh, Claude Code pipes live session JSON on stdin  │
        │   { model, context_window, cost, rate_limits, transcript… }   │
        └───────────────────────────────┬──────────────────────────────┘
                                         ▼
                              ┌────────────────────┐
                              │    statusline.js   │  ← renders the 3 bars + quote
                              └─────────┬──────────┘
                          reads │       │ spawns (≤ once / 6h, detached)
                                ▼       ▼
                      ┌──────────────┐  ┌──────────────────┐
                      │  quotes.json │◀─│  quotes-fetch.js │ ← pulls from the web
                      │  (storage)   │  │  (background)    │   (Yurippe + Quotable)
                      └──────────────┘  └──────────────────┘
```

- **`statusline.js`** — the renderer. Builds the bars with ANSI truecolor *background* fills (that's the "stats inside the bar" trick), picks a quote with a 15-second-seeded RNG, and wraps + positions it.
- **`quotes.json`** — the storage. A plain array of `{ "q": "...", "a": "...", "cat": "..." }`. Hand-edit it to add your own.
- **`quotes-fetch.js`** — the gardener. Runs detached, fetches fresh quotes, dedupes, appends. Capped at 2,000.

<br/>

<!-- ───────────────────────────────  CUSTOMIZE  ───────────────────────────── -->

## 🎨 Make it yours

Everything lives at the top of **`statusline.js`** — no build step, just save and start a new session.

| Want to… | Change this |
|----------|-------------|
| 🎨 Recolor a bar | the `GOLD` / `BLUE` / `VIO` arrays — `[fillBg, fillFg, trackBg, trackFg]` (RGB) |
| ⚖️ Rebalance quote mix | the `CATW` weights (e.g. more `dev`, less `anime`) |
| 📏 Quote line length | `QW` (wrap width, default `44`) |
| ↔️ Gap before the quote | the `+ 6` in `const col = visLen(lines[0]) + 6` |
| 🏷️ Rename the row labels | `'Current session'` / `'Weekly · all'` strings |
| ⏱️ Rotation speed | the two `15000` (ms) values — drop to `10000` for 10s |

### ✍️ Add your own quotes

Open **`quotes.json`** and append objects:

```json
{ "q": "Talk is cheap. Show me the code.", "a": "Linus Torvalds", "cat": "dev" }
```

`cat` can be `onepiece` · `naruto` · `anime` · `raj` · `dev` · `motivation`
(omit it and it's auto-classified from the author).

<br/>

<!-- ───────────────────────────────  UNINSTALL  ───────────────────────────── -->

## 🧹 Uninstall

```bash
node install.js --remove
```

Removes only the `statusLine` entry from your settings — everything else is left alone.

<br/>

<!-- ───────────────────────────────  FOOTER  ──────────────────────────────── -->

## 📄 License

[MIT](LICENSE) — do whatever you like. Quotes are fetched from the free
[Yurippe](https://yurippe.vercel.app) and [Quotable](https://github.com/lukePeavey/quotable) APIs.

<div align="center">

<br/>

**Made with 🟨🟦🟪 for the terminal.**

<a href="#top">⬆️ back to top</a>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:9C7CE2,50:4A90E2,100:F5BE37&height=120&section=footer&animation=fadeIn" width="100%" alt="footer" />


</div>
