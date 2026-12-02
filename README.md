# Trancy Dictation Assistant

**English** | [简体中文](./README.zh-CN.md)

A userscript that takes the spelling busywork out of [Trancy](https://trancy.org) dictation practice, so you can focus on **listening** instead of typing.

> Unofficial. Not affiliated with or endorsed by Trancy.

![Demo](./demo.svg)

## Why

Trancy's dictation mode makes you type out every word you hear. If you already recognized a word but fumble its spelling, you lose time on something you weren't trying to practice. This script lets you type just the first letter or two, see the rest, and fill the word in with a single key — keeping your attention on your listening.

## What it does

- **Gray hint** — after you type the first *N* letters of a word, the remaining letters appear in gray so you can read them.
- **One-key complete** — press **Space** (or **Tab**) to instantly fill in the rest of the current word and jump to the next one.
- **Peek a word** — can't even recall the first letter? Hold a key (default `` ` ``) to reveal the whole current word in gray; release to hide it, then type it yourself.
- **Mistakes shown in red** — a wrong letter isn't blocked; it's displayed in red so you can see exactly what you got wrong.
- **Settings in the userscript menu** — toggle on/off, choose the complete key, set *N*, and configure peek, all from the Tampermonkey menu. Your choices are saved.

## Requirements

- A userscript manager: [**Tampermonkey**](https://www.tampermonkey.net/) (recommended) or [Violentmonkey](https://violentmonkey.github.io/), on Chrome, Edge, Firefox, or Safari.
- A Trancy account. The script runs on the dictation practice page: `https://learn.trancy.org/practice/*`.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Install the script: open [`trancy-dictation-assistant.user.js`](https://raw.githubusercontent.com/ideviant/trancy-dictation-assistant/main/trancy-dictation-assistant.user.js) and your userscript manager will offer to install it. Installing from this file (rather than copy‑pasting) also enables automatic updates.
3. Open a Trancy dictation page and start practicing.

## How to use

1. Listen to the line.
2. Type the word. A wrong letter is shown in red so you can see the mistake. Stuck on the very first letter? Hold `` ` `` to peek at the whole word in gray.
3. Once the gray hint shows (any time after *N* letters), press your complete key (**Space** by default) to fill the rest of the word and move on.

## Settings

Open your userscript manager's menu (click the Tampermonkey icon → **Trancy Dictation Assistant**):

| Menu item | What it does |
|---|---|
| **Enabled: ON / OFF** | Turn the whole assistant on or off. |
| **Complete with: Space / Tab** | Choose which key completes the word and advances. |
| **Hint after letters: N** | How many letters you type before the gray hint appears (and before completing becomes available). |
| **Peek word (hold key): ON / OFF** | Enable holding a key to reveal the current word in gray. |
| **Peek key** | Which key to hold for peeking (default `` ` ``). |

## How it works

Trancy keeps the correct answer in the page's DOM (each letter is a hidden `<span>`) and captures typing through a hidden `<input>`. The script reads the answer for the active word and, on your complete key, feeds the remaining characters into that input so Trancy accepts them as normal typing. A mistyped letter is detected the moment you press it — while the slot still holds the answer — and then shown in red.

## Notes & limitations

- Works only on the Trancy web dictation page (`learn.trancy.org/practice`).
- It relies on Trancy's current page structure. If Trancy changes its HTML, the script may need an update.
- This is a learning aid. Leaning on auto-complete too hard defeats the point — use it to skip spelling you already know, not the listening itself.

## License

MIT — see [LICENSE](./LICENSE).
