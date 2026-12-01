# Trancy Dictation Assistant

A userscript that takes the spelling busywork out of [Trancy](https://trancy.org) dictation practice, so you can focus on **listening** instead of typing.

> Unofficial. Not affiliated with or endorsed by Trancy.

![Demo](./demo.svg)

## Why

Trancy's dictation mode makes you type out every word you hear. If you already recognized a word but fumble its spelling, you lose time on something you weren't trying to practice. This script lets you type just the first letter or two, see the rest, and fill the word in with a single key — keeping your attention on your listening.

## What it does

- **Gray hint** — after you type the first *N* letters of a word correctly, the remaining letters appear in gray so you can read them.
- **One-key complete** — press **Space** (or **Tab**) to instantly fill in the rest of the current word and jump to the next one.
- **Wrong-letter guard** — for those first *N* letters, a wrong key is rejected (the word flashes red) so you can't drift onto the wrong word. After that it stops guarding.
- **Settings in the userscript menu** — toggle on/off, pick the complete key, and change *N*, all from the Tampermonkey menu. Your choices are saved.

## Requirements

- A userscript manager: **Tampermonkey** (recommended) or Violentmonkey, on Chrome, Edge, Firefox, or Safari.
- A Trancy account. The script runs only on the dictation page: `https://learn.trancy.org/practice/*`.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Install the script: open [`trancy-dictation-assistant.user.js`](./trancy-dictation-assistant.user.js) and your userscript manager will offer to install it. (Or create a new script and paste the file's contents.)
3. Open a Trancy dictation page and start practicing.

> If you navigate into a practice page from elsewhere on the site and the script doesn't kick in, just refresh the page (the site is a single-page app).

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
| **Hint after letters: N** | How many letters you type before the gray hint appears. This same *N* is how many leading letters are guarded against wrong input. |

## How it works

Trancy keeps the correct answer in the page's DOM (each letter is a hidden `<span>`), and typing is captured through a hidden `<input>`. The script reads the answer for the active word and, on your complete key, feeds the remaining characters into that input so Trancy accepts them as normal typing. The wrong-letter guard simply blocks a keystroke when it doesn't match the next expected letter.

## Notes & limitations

- Works only on the Trancy web dictation page (`learn.trancy.org/practice`).
- It relies on Trancy's current page structure. If Trancy changes its HTML, the script may need an update.
- This is a learning aid. Leaning on auto-complete too hard defeats the point — use it to skip spelling you already know, not the listening itself.

## License

MIT — see [LICENSE](./LICENSE).

---

# Trancy 听写助手(中文）

一个油猴脚本,帮你省掉 [Trancy](https://trancy.org) 听写练习里的拼写负担,把注意力放在**听力**上,而不是打字。

> 非官方,与 Trancy 无关联。

## 解决什么问题

Trancy 听写要求把听到的每个词都打出来。有些词你明明听懂了,却因为拼写卡壳白白浪费时间。这个脚本让你只打开头一两个字母,看到剩下的,再一键补全整词,把精力留给听力。

## 功能

- **灰字提示**:正确打出一个词的前 *N* 个字母后,剩余字母以灰色显示,方便你照着打。
- **一键补全**:按 **空格**(或 **Tab**)立即补完当前词并跳到下一个词。
- **错误拦截**:在前 *N* 个字母阶段,按错键会被挡下(词闪红),避免打成别的词;之后不再拦截。
- **菜单里改设置**:开关、补全键、*N* 都能在油猴菜单里调,自动保存。

## 需要

- 油猴类扩展:**Tampermonkey**(推荐)或 Violentmonkey,支持 Chrome / Edge / Firefox / Safari。
- 一个 Trancy 账号。脚本只在听写页运行:`https://learn.trancy.org/practice/*`。

## 安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/)。
2. 安装脚本:打开 [`trancy-dictation-assistant.user.js`](./trancy-dictation-assistant.user.js),扩展会提示安装;或新建脚本把文件内容粘进去。
3. 打开 Trancy 听写页开始练习。

> 如果你是从站内其他页面跳进练习页、脚本没生效,刷新一下即可(该站是单页应用)。

## 设置

点 Tampermonkey 图标 → **Trancy Dictation Assistant**,里面三项:开关、补全键(Space/Tab)、灰字阈值 *N*(同时也是前 *N* 个字母的错误拦截范围)。

## 说明

- 仅在 Trancy 网页听写页生效,依赖其当前页面结构;Trancy 改版后脚本可能需要更新。
- 这是学习辅助工具。过度依赖自动补全就失去了练习意义——用它跳过你已掌握的拼写,而不是跳过听力本身。

## 许可

MIT,见 [LICENSE](./LICENSE)。
