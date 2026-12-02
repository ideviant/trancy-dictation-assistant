# Trancy 听写助手

[English](./README.md) | **简体中文**

一个油猴脚本,帮你省掉 [Trancy](https://trancy.org) 听写练习里的拼写负担,把注意力放在**听力**上,而不是打字。

> 非官方,与 Trancy 无关联。

![效果示意](./demo.svg)

## 解决什么问题

Trancy 听写要求把听到的每个词都打出来。有些词你明明听懂了,却因为拼写卡壳白白浪费时间。这个脚本让你只打开头一两个字母,看到剩下的,再一键补全整词,把精力留给听力。

## 功能

- **灰字提示**:打出一个词的前 *N* 个字母后,剩余字母以灰色显示,方便照着打。
- **一键补全**:按 **空格**(或 **Tab**)立即补完当前词并跳到下一个词。
- **整词预览(Peek)**:连第一个字母都想不起来?按住一个键(默认 `` ` ``)把整词以灰色显示出来,松手隐藏,然后自己打一遍。
- **错字标红**:打错的字母不会被拦,而是**以红色显示**,让你一眼看到自己错在哪。
- **菜单里改设置**:开关、补全键、*N*、以及预览设置,都能在油猴菜单里调,自动保存。

## 需要

- 油猴类扩展:[**Tampermonkey**](https://www.tampermonkey.net/)(推荐)或 [Violentmonkey](https://violentmonkey.github.io/),支持 Chrome / Edge / Firefox / Safari。
- 一个 Trancy 账号。脚本在听写练习页运行:`https://learn.trancy.org/practice/*`。

## 安装

1. 安装 [Tampermonkey](https://www.tampermonkey.net/)。
2. 安装脚本:打开 [`trancy-dictation-assistant.user.js`](https://raw.githubusercontent.com/ideviant/trancy-dictation-assistant/main/trancy-dictation-assistant.user.js),扩展会提示安装。用"从文件安装"(而不是复制粘贴)还能启用自动更新。
3. 打开 Trancy 听写页开始练习。

## 怎么用

1. 听这一句。
2. 把词打出来。打错的字母会显示成红色,一眼看到错处。连第一个字母都卡住?按住 `` ` `` 把整词灰字预览一下。
3. 灰字出现后(即打够 *N* 个字母后),按补全键(默认 **空格**)补完整词并进入下一个。

## 设置

点 Tampermonkey 图标 → **Trancy Dictation Assistant**:

| 菜单项 | 作用 |
|---|---|
| **Enabled: ON / OFF** | 整个助手开 / 关。 |
| **Complete with: Space / Tab** | 选择用哪个键补全并跳词。 |
| **Hint after letters: N** | 打几个字母后出现灰字提示(也是可以开始补全的门槛)。 |
| **Peek word (hold key): ON / OFF** | 开关"按住某键预览整词"。 |
| **Peek key** | 预览时按住的键(默认 `` ` ``)。 |

## 原理

Trancy 把正确答案放在页面 DOM 里(每个字母是一个隐藏的 `<span>`),打字通过一个隐藏的 `<input>` 捕获。脚本读取当前词的答案,在你按补全键时把剩余字符喂进那个输入框,Trancy 便当作正常打字接受。打错的字母会在你按下的那一刻(此时该位还存着正确答案)被判出来,然后标成红色。

## 说明与限制

- 仅在 Trancy 网页听写页(`learn.trancy.org/practice`)生效。
- 依赖 Trancy 当前的页面结构;Trancy 改版后脚本可能需要更新。
- 这是学习辅助工具。过度依赖自动补全就失去了练习意义——用它跳过你已掌握的拼写,而不是跳过听力本身。

## 许可

MIT,见 [LICENSE](./LICENSE)。
