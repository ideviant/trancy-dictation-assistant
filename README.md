# Trancy Dictation Assistant

**English** | [简体中文](./README.zh-CN.md)

A userscript that takes the spelling busywork out of [Trancy](https://trancy.org) dictation practice, so you can focus on **listening** instead of typing.

> Unofficial. Not affiliated with or endorsed by Trancy.

![Demo](./demo.svg)

## Why

Trancy's dictation mode makes you type out every word you hear. If you already recognized a word but fumble its spelling, you lose time on something you weren't trying to practice. This script lets you type just the first letter or two, see the rest, and fill the word in with a single key — keeping your attention on your listening.

## What it does

- **Gray hint** — after you type the first *N* letters of a word correctly, the remaining letters appear in gray so you can read them.
- **One-key complete** — press **Space** (or **Tab**) to instantly fill in the rest of the current word and jump to the next one.
- **Wrong-letter guard** — a wrong key is rejected (the word flashes red) so a word can never be mistyped. By default this guards the whole word; you can switch it to guard only the first *N* letters.
- **Settings in the userscript menu** — toggle on/off, pick the complete key, and change *N*, all from the Tampermonkey menu. Your choices are saved.

## Requirements

- A userscript manager: [**Tampermonkey**](https://www.tampermonkey.net/) (recommended) or [Violentmonkey](https://violentmonkey.github.io/), on Chrome, Edge, Firefox, or Safari.
- A Trancy account. The script runs only on the dictation page: `https://learn.trancy.org/practice/*`.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Install the script: open [`trancy-dictation-assistant.user.js`](./trancy-dictation-assistant.user.js) and your userscript manager will offer to install it. (Or create a new script and paste the file's contents.)
3. Open a Trancy dictation page and start practicing.

## How to use

1. Listen to the line.
2. Type the first letter(s) of a word. A wrong key is blocked and the word flashes red until you get it right.
3. Once the gray hint shows, either keep typing or press your complete key (**Space** by default) to fill the word and move on.

## Settings

Open your userscript manager's menu (click the Tampermonkey icon → **Trancy Dictation Assistant**):

| Menu item | What it does |
|---|---|
| **Enabled: ON / OFF** | Turn the whole assistant on or off. |
| **Complete with: Space / Tab** | Choose which key completes the word and advances. |
| **Hint after letters: N** | How many letters you type before the gray hint appears. |
| **Guard wrong letters: Whole word / First N** | Reject wrong keys across the whole word (so it's always correct), or only for the first *N* letters. |

## How it works

Trancy keeps the correct answer in the page's DOM (each letter is a hidden `<span>`), and typing is captured through a hidden `<input>`. The script reads the answer for the active word and, on your complete key, feeds the remaining characters into that input so Trancy accepts them as normal typing. The wrong-letter guard simply blocks a keystroke when it doesn't match the next expected letter — this is how correctness is guaranteed, since a letter that was already entered wrong can't be corrected afterward (Trancy ignores programmatic backspace, and a wrong letter is indistinguishable from a right one in the DOM).

## Notes & limitations

- Works only on the Trancy web dictation page (`learn.trancy.org/practice`).
- It relies on Trancy's current page structure. If Trancy changes its HTML, the script may need an update.
- This is a learning aid. Leaning on auto-complete too hard defeats the point — use it to skip spelling you already know, not the listening itself.

## License

MIT — see [LICENSE](./LICENSE).
