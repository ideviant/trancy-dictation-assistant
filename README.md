# Trancy Dictation Assistant

**English** | [简体中文](./README.zh-CN.md)

A userscript that takes the spelling busywork out of [Trancy](https://trancy.org) dictation practice, so you can focus on **listening** instead of typing.

> Unofficial. Not affiliated with or endorsed by Trancy.

![Demo](./demo.svg)

## Why

Trancy's dictation mode makes you type out every word you hear. If you already recognized a word but fumble its spelling, you lose time on something you weren't trying to practice. This script lets you type just the first letter or two, see the rest, and fill the word in with a single key — keeping your attention on your listening.

## Features

- **Gray hint** — after you type the first *N* letters of a word, the remaining letters appear in gray so you can read them. If there's a mistake in the word, the hint stays hidden until you fix it.
- **One-key complete** — press **Space** (or **Tab**) to instantly fill in the rest of the current word and jump to the next one (once you've typed at least *N* correct letters).
- **Peek a word** — can't even recall the first letter? Hold a key (default `` ` ``) to reveal the whole current word in gray; release to hide it, then type it yourself.
- **Mistakes shown in red** — a wrong letter isn't blocked; it's displayed in red so you can see exactly what you got wrong. Case-insensitive (wrong case still counts), and each letter is shown in the answer's own case.
- **Practice timer** — a clock button in the control bar tracks how many minutes you've practiced today; hover it to see the time. It pauses after a minute with no typing, or when the tab is in the background.
- **Save the current sentence** — a heart button in the control bar favorites the sentence you're on (the same action as the heart in the subtitle panel); it turns purple once saved.
- **Settings in the userscript menu** — everything is configurable from the Tampermonkey menu, and your choices are saved.

Everything activates only in **Dictation** mode (not Watch & Listen or Shadowing).

## Requirements

- A userscript manager: [**Tampermonkey**](https://www.tampermonkey.net/) (recommended) or [Violentmonkey](https://violentmonkey.github.io/), on Chrome, Edge, Firefox, or Safari.
- A Trancy account. The script runs on the dictation practice page: `https://learn.trancy.org/practice/*`.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Install the script: open [`trancy-dictation-assistant.user.js`](./trancy-dictation-assistant.user.js) and your userscript manager will offer to install it. Installing from this file (rather than copy‑pasting) also enables automatic updates.
3. Open a Trancy dictation page and start practicing.

## How to use

1. Listen to the line.
2. Type the word. A wrong letter is shown in red. Stuck on the very first letter? Hold `` ` `` to peek at the whole word in gray.
3. Press your complete key (**Space** by default) to fill the rest of the word and move on.
4. Tap the **heart** button to save the current sentence; hover the **clock** button to see today's practice time.

## Settings

Open your userscript manager's menu (click the Tampermonkey icon → **Trancy Dictation Assistant**):

| Menu item | What it does |
|---|---|
| **Enabled: ON / OFF** | Turn the whole assistant on or off. |
| **Complete with: Space / Tab** | Choose which key completes the word and advances. |
| **Hint after letters: N** | How many letters you type before the gray hint appears (and before completing is allowed). |
| **Peek word (hold key): ON / OFF** | Enable holding a key to reveal the current word in gray. |
| **Peek key** | Which key to hold for peeking (default `` ` ``). |
| **Timer: shown / hidden** | Show or hide the practice-timer clock button. |
| **Reset today's timer** | Reset today's practice minutes. |

## How it works

Trancy keeps the correct answer in the page's DOM (each letter is a hidden `<span>`) and captures typing through a hidden `<input>`. The script reads the answer for the active word and, on your complete key, feeds the remaining characters into that input so Trancy accepts them as normal typing. A mistyped letter is detected the moment you press it — while the slot still holds the answer — and then shown in red. The save button and the practice timer reuse Trancy's own controls and styling so they match the rest of the UI.

## Notes & limitations

- Works only on the Trancy web dictation page (`learn.trancy.org/practice`), in Dictation mode.
- The save/heart button relies on the current sentence being present in the subtitle panel; if that panel is collapsed it may be unavailable.
- It relies on Trancy's current page structure. If Trancy changes its HTML, the script may need an update.
- This is a learning aid. Leaning on auto-complete too hard defeats the point — use it to skip spelling you already know, not the listening itself.

## Author

Made by [ideviant](https://github.com/ideviant).

## License

MIT — see [LICENSE](./LICENSE).
