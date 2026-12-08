// ==UserScript==
// @name         Trancy Dictation Assistant
// @namespace    trancy-dictation-assistant
// @version      3.5.7
// @description  Reject wrong letters for the first N letters (N = hint threshold); gray hint after N; Space/Tab auto-completes the word and advances. Settings live in the Tampermonkey menu. Activates on the dictation practice page (no refresh needed).
// @author       ideviant (https://github.com/ideviant)
// @license      MIT
// @homepageURL  https://github.com/ideviant/trancy-dictation-assistant
// @supportURL   https://github.com/ideviant/trancy-dictation-assistant/issues
// @downloadURL  https://raw.githubusercontent.com/ideviant/trancy-dictation-assistant/main/trancy-dictation-assistant.user.js
// @updateURL    https://raw.githubusercontent.com/ideviant/trancy-dictation-assistant/main/trancy-dictation-assistant.user.js
// @match        *://learn.trancy.org/*
// @run-at       document-idle
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(function () {
  'use strict';

  // ===== Settings (persisted; edited via the Tampermonkey menu) =====
  const DEFAULTS = {
    enabled: true,
    triggerKey: 'Space', // 'Space' or 'Tab' — completes the current word and advances
    hintAfter: 2,        // show gray hint after this many typed letters
    peekEnabled: true,   // hold peekKey to reveal the whole current word in gray
    peekKey: '`',        // key to hold for peeking
    timerVisible: true,  // show the practice timer badge
  };
  // Wrong-letter rejection only guards the first `hintAfter` letters (same as the hint threshold).
  const CHAR_DELAY = 15;
  const GHOST_COLOR = '#9aa0a6';
  const WRONG_COLOR = '#e06666';
  const ACCENT_COLOR = 'rgb(107, 63, 214)'; // Trancy's purple accent (for a saved sentence)

  const hasGM = typeof GM_getValue === 'function';
  function loadSettings() {
    try {
      if (hasGM) return Object.assign({}, DEFAULTS, GM_getValue('settings', {}));
      return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem('tda-settings') || '{}'));
    } catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function saveSettings() {
    try {
      if (hasGM) GM_setValue('settings', settings);
      else localStorage.setItem('tda-settings', JSON.stringify(settings));
    } catch (e) {}
  }
  let settings = loadSettings();
  // =================================================================

  // Use the page's real objects for the input mechanism (robust under @grant).
  const PW = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  const PDOC = PW.document;
  const nativeSetter = Object.getOwnPropertyDescriptor(PW.HTMLInputElement.prototype, 'value').set;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let busy = false;
  let peeking = false;
  const activeWord = () => document.querySelector('.dict-words .word.active');
  const lettersOf = w => [...w.querySelectorAll('.dict-word-text .letter')];
  // Dictation mode only: its typing area (.dict-words) is absent in Watch & Listen / Shadowing.
  const inDictation = () => location.pathname.indexOf('/practice') === 0 && !!document.querySelector('.dict-words');

  // Feed one character into the hidden capture input so Trancy processes it.
  function fillChar(ch) {
    const inp = PDOC.querySelector('input.dict-capture');
    if (!inp) return false;
    inp.focus();
    nativeSetter.call(inp, ch);
    inp.dispatchEvent(new PW.InputEvent('beforeinput',
      { bubbles: true, cancelable: true, data: ch, inputType: 'insertText' }));
    inp.dispatchEvent(new PW.InputEvent('input',
      { bubbles: true, cancelable: true, data: ch, inputType: 'insertText' }));
    return true;
  }

  async function completeAndAdvance() {
    if (busy) return;
    const w = activeWord();
    if (!w) return;
    const remaining = lettersOf(w)
      .filter(l => l.classList.contains('masked'))
      .map(l => l.textContent);
    if (!remaining.length) return;
    busy = true;
    try {
      for (const ch of remaining) {
        if (!fillChar(ch)) break;
        await sleep(CHAR_DELAY);
      }
      for (let i = 0; i < 15; i++) {
        await sleep(20);
        const cur = activeWord();
        if (!cur || cur !== w) break;
        if (!lettersOf(cur).some(l => l.classList.contains('masked'))) break;
      }
      if (activeWord() === w) fillChar(' ');
    } finally {
      busy = false;
    }
  }

  function flashError(w) {
    const letters = lettersOf(w);
    letters.forEach(l => l.style.setProperty('border-bottom-color', '#ef9a9a', 'important'));
    setTimeout(() => {
      letters.forEach(l => l.style.removeProperty('border-bottom-color'));
    }, 220);
  }

  // ---- Gray hint ----
  function clearGhost() {
    document.querySelectorAll('[data-tm-ghost]').forEach(el => {
      el.style.removeProperty('color');
      el.style.removeProperty('-webkit-text-fill-color');
      el.style.removeProperty('text-transform');
      delete el.dataset.tmGhost;
    });
  }
  function render() {
    if (busy) return;
    clearGhost();
    // Drop red marks from slots that became empty again (corrected via backspace).
    document.querySelectorAll('[data-tda-wrong]').forEach(el => {
      if (el.classList.contains('masked')) {
        el.style.removeProperty('color');
        el.style.removeProperty('-webkit-text-fill-color');
        delete el.dataset.tdaWrong;
      }
    });
    if (!settings.enabled) return;
    const w = activeWord();
    if (!w) return;
    const letters = lettersOf(w);
    const typedCount = letters.filter(l => l.classList.contains('typed')).length;
    const hasWrong = letters.some(l => l.dataset.tdaWrong);
    if (!peeking) {
      if (hasWrong) return;                          // a mistake in this word → no auto hint
      if (typedCount < settings.hintAfter) return;
    }
    letters.forEach(l => {
      if (l.classList.contains('masked')) {
        l.style.setProperty('color', GHOST_COLOR, 'important');
        l.style.setProperty('-webkit-text-fill-color', GHOST_COLOR, 'important');
        l.style.setProperty('text-transform', 'none', 'important'); // show the answer's real case
        l.dataset.tmGhost = '1';
      }
    });
  }

  // ---- Peek: hold peekKey to reveal the whole current word in gray ----
  document.addEventListener('keydown', e => {
    if (!settings.enabled || !settings.peekEnabled) return;
    if (e.key !== settings.peekKey || e.ctrlKey || e.altKey || e.metaKey) return;
    e.preventDefault();
    e.stopImmediatePropagation(); // don't let the guard treat this key as a wrong letter
    if (!peeking) { peeking = true; render(); }
  }, true);
  document.addEventListener('keyup', e => {
    if (e.key !== settings.peekKey) return;
    if (peeking) { peeking = false; render(); }
  }, true);

  // ---- Show a wrongly typed letter in red (don't block it) ----
  document.addEventListener('keydown', e => {
    if (!settings.enabled || busy) return;
    if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === ' ') return;
    const w = activeWord();
    if (!w) return;
    const firstMasked = lettersOf(w).find(l => l.classList.contains('masked'));
    if (!firstMasked) return;
    // At this moment the slot still holds the correct answer; compare against the key.
    const expected = firstMasked.textContent || '';
    if (e.key.toLowerCase() !== expected.toLowerCase()) {
      const el = firstMasked;
      // Let Trancy accept the keystroke, then color that letter red.
      setTimeout(() => {
        if (el.classList.contains('typed')) {
          el.style.setProperty('color', WRONG_COLOR, 'important');
          el.style.setProperty('-webkit-text-fill-color', WRONG_COLOR, 'important');
          el.dataset.tdaWrong = '1';
          render(); // re-evaluate now that there's a mistake → hide the gray hint
        }
      }, 10);
    } else {
      // Correct (case-insensitive): clear any leftover red, and force the answer's letter case.
      firstMasked.style.removeProperty('color');
      firstMasked.style.removeProperty('-webkit-text-fill-color');
      delete firstMasked.dataset.tdaWrong;
      const c = expected.charAt(0);
      if (c && c !== c.toLowerCase()) firstMasked.style.setProperty('text-transform', 'uppercase', 'important');
      else if (c && c !== c.toUpperCase()) firstMasked.style.setProperty('text-transform', 'lowercase', 'important');
    }
  }, true);

  // ---- Completion trigger (Space or Tab, per settings) ----
  document.addEventListener('keydown', e => {
    if (!settings.enabled || busy) return;
    if (e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
    const trig = settings.triggerKey;
    const isTrigger = (trig === 'Space' && e.key === ' ') || (trig === 'Tab' && e.key === 'Tab');
    if (!isTrigger) return;
    const w = activeWord();
    if (!w) return;
    const letters = lettersOf(w);
    const hasMasked = letters.some(l => l.classList.contains('masked'));
    if (!hasMasked) {
      if (trig === 'Tab') { e.preventDefault(); fillChar(' '); } // Tab advances a finished word
      return;                                                     // Space: let it advance normally
    }
    // Require at least `hintAfter` correct letters typed before completing.
    const typedCount = letters.filter(l => l.classList.contains('typed')).length;
    if (typedCount < settings.hintAfter) {
      e.preventDefault();
      e.stopPropagation();
      flashError(w); // signal "type a few letters first"
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    completeAndAdvance();
  }, true);

  // ---- Practice timer: active minutes today; pauses after 1 min idle or when the tab is hidden ----
  const IDLE_MS = 60000;
  let lastActivity = Date.now();
  let timerDay = new Date().toDateString();
  let practiceSec = 0;
  try {
    const t = hasGM ? GM_getValue('timer', null) : JSON.parse(localStorage.getItem('tda-timer') || 'null');
    if (t && t.date === timerDay) practiceSec = t.sec || 0;
  } catch (e) {}
  function saveTimer() {
    const v = { date: timerDay, sec: practiceSec };
    try { if (hasGM) GM_setValue('timer', v); else localStorage.setItem('tda-timer', JSON.stringify(v)); } catch (e) {}
  }
  document.addEventListener('keydown', () => { lastActivity = Date.now(); }, true);

  // Hover tooltip for the timer button
  const timerTip = document.createElement('div');
  timerTip.className = 'trancy-tooltip trancy-tooltip-default'; // reuse Trancy's own tooltip styling
  timerTip.style.cssText = 'position:fixed;z-index:1000000;pointer-events:none;white-space:nowrap;display:none;';
  document.documentElement.appendChild(timerTip);
  // Vertically center the clock icon like the other control buttons.
  const tdaStyle = document.createElement('style');
  tdaStyle.textContent = '.tda-timer-btn,.tda-save-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;}';
  document.documentElement.appendChild(tdaStyle);
  let tipAnchor = null;
  function timerText() {
    const idle = Date.now() - lastActivity > IDLE_MS;
    return 'Today: ' + Math.floor(practiceSec / 60) + ' min' + (idle ? ' (paused)' : '');
  }
  function placeTip() {
    if (!tipAnchor) return;
    const r = tipAnchor.getBoundingClientRect();
    timerTip.style.left = (r.left + r.width / 2 - timerTip.offsetWidth / 2) + 'px';
    timerTip.style.top = (r.top - timerTip.offsetHeight - 8) + 'px';
  }
  function showTip(e) {
    tipAnchor = e.currentTarget;
    timerTip.textContent = timerText();
    timerTip.style.setProperty('display', 'block', 'important');
    timerTip.style.setProperty('opacity', '1', 'important');
    timerTip.style.setProperty('visibility', 'visible', 'important');
    timerTip.style.setProperty('transform', 'none', 'important');
    placeTip();
  }
  function hideTip() { tipAnchor = null; timerTip.style.setProperty('display', 'none', 'important'); }

  // Replace Trancy's volume button with a timer button that matches its control-bar style.
  function ensureTimerUI() {
    const grp = document.querySelector('.ctrl-right-btn-group');
    if (!grp) return;
    const vol = grp.querySelector('.volume-control');
    let btn = grp.querySelector('.tda-timer-btn');
    if (inDictation() && settings.timerVisible) {
      if (vol) vol.style.display = 'none';
      if (!btn) {
        btn = document.createElement('button');
        btn.className = 'ctrl-right-btn tda-timer-btn';
        btn.setAttribute('aria-label', 'practice time');
        btn.innerHTML = '<i class="ri-time-line"></i>';
        btn.addEventListener('mouseenter', showTip);
        btn.addEventListener('mouseleave', hideTip);
        if (vol && vol.parentElement === grp) grp.insertBefore(btn, vol);
        else grp.appendChild(btn);
      }
    } else {
      if (btn) btn.remove();
      if (vol) vol.style.display = '';
      if (tipAnchor) hideTip();
    }
  }

  // ---- Save/favorite the current sentence (mirrors the right panel's heart) ----
  function activeSaveSource() {
    const item = document.querySelector('.item-readable.active');
    return item ? item.querySelector('.save-sentence') : null;
  }
  function syncSaveIcon(btn) {
    const i = btn.querySelector('i');
    if (!i) return;
    const src = activeSaveSource();
    const si = src && src.querySelector('i');
    if (si) {
      i.className = si.className;                      // mirror outline vs filled
      if (/fill/i.test(si.className)) {
        i.style.setProperty('color', ACCENT_COLOR, 'important'); // saved → purple (on the icon, beats :hover)
      } else {
        i.style.removeProperty('color');
      }
      btn.style.removeProperty('color');
    } else {
      i.className = 'ri-heart-line';
      i.style.removeProperty('color');
      btn.style.removeProperty('color');
    }
  }
  function ensureSaveBtn() {
    const wrap = document.querySelector('.controller-wrapper');
    const host = document.querySelector('.controller-center') ||
                 (wrap && wrap.children.length >= 3 ? wrap.children[1] : null) ||
                 document.querySelector('.controller-left');
    let btn = document.querySelector('.tda-save-btn');
    if (!inDictation() || !host) { if (btn) btn.remove(); return; }
    if (!btn) {
      btn = document.createElement('button');
      btn.className = 'ctrl-btn tda-save-btn';
      btn.setAttribute('aria-label', 'save sentence');
      btn.innerHTML = '<i class="ri-heart-line"></i>';
      btn.addEventListener('click', ev => {
        ev.preventDefault();
        const src = activeSaveSource();
        if (src) src.click();
        setTimeout(() => { const b = document.querySelector('.tda-save-btn'); if (b) syncSaveIcon(b); }, 60);
      });
      host.insertBefore(btn, host.lastElementChild); // place heart just before the ">" (next) button
    }
    // keep it between the lightbulb and the ">" even if re-rendered
    if (btn.parentElement === host && btn === host.lastElementChild && btn.previousElementSibling) {
      host.insertBefore(btn, btn.previousElementSibling);
    }
    syncSaveIcon(btn);
    // match the icon size of the neighboring control buttons
    const myIcon = btn.querySelector('i');
    const refIcon = host.querySelector('button:not(.tda-save-btn) i') ||
                    document.querySelector('.ctrl-btn:not(.tda-save-btn) i');
    if (myIcon && refIcon) myIcon.style.setProperty('font-size', getComputedStyle(refIcon).fontSize, 'important');
  }

  // Put the hint (lightbulb) button before the play button: order becomes  <  💡 ▶ ♥  >
  function ensureButtonOrder() {
    if (!inDictation()) return;
    const play = document.querySelector('.ctrl-btn.original-sound');
    const hint = document.querySelector('.ctrl-btn.dict-hint');
    if (play && hint && play.parentElement === hint.parentElement && play.previousElementSibling !== hint) {
      play.parentElement.insertBefore(hint, play);
    }
  }

  let saveTick = 0;
  setInterval(() => {
    const d = new Date().toDateString();
    if (d !== timerDay) { timerDay = d; practiceSec = 0; }
    const idle = Date.now() - lastActivity > IDLE_MS;
    if (!idle && !document.hidden && inDictation()) {
      practiceSec++;
      if (++saveTick % 15 === 0) saveTimer();
    }
    ensureTimerUI();
    ensureSaveBtn();
    ensureButtonOrder();
    if (tipAnchor) { timerTip.textContent = timerText(); placeTip(); }
  }, 1000);
  window.addEventListener('beforeunload', saveTimer);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveTimer(); });

  // ---- Settings in the Tampermonkey menu (registered only on practice pages) ----
  let menuIds = [];
  let menuOn = false;
  function clearMenu() {
    if (typeof GM_unregisterMenuCommand === 'function') {
      menuIds.forEach(id => { try { GM_unregisterMenuCommand(id); } catch (e) {} });
    }
    menuIds = [];
  }
  function buildMenu() {
    clearMenu();
    if (typeof GM_registerMenuCommand !== 'function') return;
    menuIds.push(GM_registerMenuCommand(`Enabled: ${settings.enabled ? 'ON' : 'OFF'}  (toggle)`, () => {
      settings.enabled = !settings.enabled; saveSettings(); buildMenu(); render();
    }));
    menuIds.push(GM_registerMenuCommand(`Complete with: ${settings.triggerKey}  (switch)`, () => {
      settings.triggerKey = settings.triggerKey === 'Space' ? 'Tab' : 'Space'; saveSettings(); buildMenu();
    }));
    menuIds.push(GM_registerMenuCommand(`Hint after letters: ${settings.hintAfter}  (change)`, () => {
      const v = prompt('Show gray hint after how many typed letters?', String(settings.hintAfter));
      if (v === null) return;
      const n = Math.min(20, Math.max(1, parseInt(v, 10)));
      if (!isNaN(n)) { settings.hintAfter = n; saveSettings(); buildMenu(); render(); }
    }));
    menuIds.push(GM_registerMenuCommand(`Peek word (hold "${settings.peekKey}"): ${settings.peekEnabled ? 'ON' : 'OFF'}  (toggle)`, () => {
      settings.peekEnabled = !settings.peekEnabled; saveSettings(); buildMenu();
    }));
    menuIds.push(GM_registerMenuCommand(`Peek key: ${settings.peekKey}  (change)`, () => {
      const v = prompt('Hold which key to peek? Enter a single character (e.g. ` ).', settings.peekKey);
      if (v === null) return;
      const k = v.trim().charAt(0);
      if (k) { settings.peekKey = k; saveSettings(); buildMenu(); }
    }));
    menuIds.push(GM_registerMenuCommand(`Timer: ${settings.timerVisible ? 'shown' : 'hidden'}  (toggle)`, () => {
      settings.timerVisible = !settings.timerVisible; saveSettings(); buildMenu(); ensureTimerUI();
    }));
    menuIds.push(GM_registerMenuCommand(`Reset today's timer`, () => {
      practiceSec = 0; saveTimer(); ensureTimerUI();
    }));
  }
  function updateMenu() {
    const should = inDictation();
    if (should && !menuOn) { buildMenu(); menuOn = true; }
    else if (!should && menuOn) { clearMenu(); menuOn = false; }
  }

  // ---- Stay attached to the dictation area; survives SPA navigation, no refresh needed ----
  const observer = new MutationObserver(render);
  let observedRoot = null;
  setInterval(() => {
    const el = document.querySelector('.dict-words');
    const root = el ? (el.closest('.dictation-typing') || document.body) : null;
    if (root && root !== observedRoot) {
      observer.disconnect();
      observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      observedRoot = root;
      render();
    } else if (!root && observedRoot) {
      observer.disconnect();
      observedRoot = null;
    }
    updateMenu();
  }, 800);
  updateMenu();
})();
