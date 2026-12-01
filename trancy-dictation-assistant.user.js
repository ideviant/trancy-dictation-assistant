// ==UserScript==
// @name         Trancy Dictation Assistant
// @namespace    trancy-dictation-assistant
// @version      2.0
// @description  Reject wrong letters for the first N letters (N = hint threshold); gray hint after N; Space/Tab auto-completes the word and advances. Settings live in the Tampermonkey menu. Runs only on the dictation practice page.
// @author       your-name
// @license      MIT
// @match        *://learn.trancy.org/practice*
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
  };
  // Wrong-letter rejection only guards the first `hintAfter` letters (same as the hint threshold).
  const CHAR_DELAY = 15;
  const GHOST_COLOR = '#9aa0a6';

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
  const activeWord = () => document.querySelector('.dict-words .word.active');
  const lettersOf = w => [...w.querySelectorAll('.dict-word-text .letter')];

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
    const t = w.querySelector('.dict-word-text') || w;
    t.style.setProperty('outline', '2px solid #e55', 'important');
    t.style.setProperty('border-radius', '3px', 'important');
    setTimeout(() => {
      t.style.removeProperty('outline');
      t.style.removeProperty('border-radius');
    }, 220);
  }

  // ---- Gray hint ----
  function clearGhost() {
    document.querySelectorAll('[data-tm-ghost]').forEach(el => {
      el.style.removeProperty('color');
      el.style.removeProperty('-webkit-text-fill-color');
      delete el.dataset.tmGhost;
    });
  }
  function render() {
    if (busy) return;
    clearGhost();
    if (!settings.enabled) return;
    const w = activeWord();
    if (!w) return;
    const letters = lettersOf(w);
    const typedCount = letters.filter(l => l.classList.contains('typed')).length;
    if (typedCount < settings.hintAfter) return;
    letters.forEach(l => {
      if (l.classList.contains('masked')) {
        l.style.setProperty('color', GHOST_COLOR, 'important');
        l.style.setProperty('-webkit-text-fill-color', GHOST_COLOR, 'important');
        l.dataset.tmGhost = '1';
      }
    });
  }

  // ---- Reject wrong letters (only the first `hintAfter` letters) ----
  document.addEventListener('keydown', e => {
    if (!settings.enabled || busy) return;
    if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === ' ') return;
    const w = activeWord();
    if (!w) return;
    const letters = lettersOf(w);
    const firstMasked = letters.find(l => l.classList.contains('masked'));
    if (!firstMasked) return;
    if (letters.indexOf(firstMasked) >= settings.hintAfter) return;
    if (e.key.toLowerCase() !== (firstMasked.textContent || '').toLowerCase()) {
      e.preventDefault();
      e.stopPropagation();
      flashError(w);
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

  // ---- Settings in the Tampermonkey menu ----
  let menuIds = [];
  function reg(label, fn) {
    if (typeof GM_registerMenuCommand !== 'function') return;
    menuIds.push(GM_registerMenuCommand(label, fn));
  }
  function rebuildMenu() {
    if (typeof GM_unregisterMenuCommand === 'function') {
      menuIds.forEach(id => { try { GM_unregisterMenuCommand(id); } catch (e) {} });
    }
    menuIds = [];
    reg(`Enabled: ${settings.enabled ? 'ON' : 'OFF'}  (toggle)`, () => {
      settings.enabled = !settings.enabled; saveSettings(); rebuildMenu(); render();
    });
    reg(`Complete with: ${settings.triggerKey}  (switch)`, () => {
      settings.triggerKey = settings.triggerKey === 'Space' ? 'Tab' : 'Space';
      saveSettings(); rebuildMenu();
    });
    reg(`Hint after letters: ${settings.hintAfter}  (change)`, () => {
      const v = prompt('Show gray hint after how many typed letters?', String(settings.hintAfter));
      if (v === null) return;
      const n = Math.min(20, Math.max(1, parseInt(v, 10)));
      if (!isNaN(n)) { settings.hintAfter = n; saveSettings(); rebuildMenu(); render(); }
    });
  }
  rebuildMenu();

  // ---- Observe the dictation area ----
  const observer = new MutationObserver(render);
  const wait = setInterval(() => {
    const el = document.querySelector('.dict-words');
    if (el) {
      clearInterval(wait);
      const root = el.closest('.dictation-typing') || document.body;
      observer.observe(root, {
        subtree: true, childList: true,
        attributes: true, attributeFilter: ['class'],
      });
      render();
    }
  }, 500);
})();
