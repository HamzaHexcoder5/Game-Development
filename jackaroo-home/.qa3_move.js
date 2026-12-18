(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const snap = () => (window.__jackarooDebug ? window.__jackarooDebug.snapshot() : null);
  const btns = () => Array.from(document.querySelectorAll('[role=button]'));
  const s0 = snap();
  if (!s0 || s0.turn !== 'gold' || s0.uiPhase !== 'idle') return 'not-ready';
  const playable = btns().find((x) => (x.getAttribute('aria-label') || '').startsWith('Play '));
  if (!playable) return 'not-ready';
  const rec = { card: playable.getAttribute('aria-label') };
  const clickAtPx = (x, y) => {
    const base = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, screenX: x, screenY: y, button: 0, pointerId: 1, isPrimary: true, pointerType: 'mouse' };
    const target = document.elementFromPoint(x, y) || document.body;
    target.dispatchEvent(new PointerEvent('pointerdown', { ...base, buttons: 1 }));
    target.dispatchEvent(new MouseEvent('mousedown', { ...base, buttons: 1 }));
    target.dispatchEvent(new PointerEvent('pointerup', { ...base, buttons: 0 }));
    target.dispatchEvent(new MouseEvent('mouseup', { ...base, buttons: 0 }));
    target.dispatchEvent(new MouseEvent('click', { ...base, buttons: 0 }));
  };
  const t0 = s0.turnCount;
  playable.click();
  await sleep(170);
  let s = snap();
  rec.afterCard = { sel: s.selection.marbleId, card: s.selection.card, dests: s.dests.length, hint: s.hint && s.hint.text };
  if (s.turnCount === t0 && s.uiPhase === 'idle' && s.selection.card !== null && s.selection.marbleId === null) {
    const el = document.querySelector('[aria-label="Board"]');
    if (el) {
      const r = el.getBoundingClientRect();
      const h = s.highlights.find((x) => x.tone === 'selectable') || s.highlights[0];
      const m = s.board.find((x) => x.id === h.id);
      clickAtPx(r.x + m.x * r.width, r.y + m.z * r.height);
      await sleep(170);
      s = snap();
      rec.afterMarble = { marble: s.selection.marbleId, dests: s.dests.map((d) => d.key + '[' + (d.badge || '') + ']'), hint: s.hint && s.hint.text };
    }
  }
  s = snap();
  if (s.turnCount === t0 && s.uiPhase === 'idle' && s.selection.card !== null && s.selection.marbleId !== null && s.dests.length > 0 && s.selection.splitSteps === null) {
    const el = document.querySelector('[aria-label="Board"]');
    if (el) {
      const r = el.getBoundingClientRect();
      const d0 = s.dests[0];
      clickAtPx(r.x + d0.x * r.width, r.y + d0.y * r.height);
      await sleep(170);
      s = snap();
      rec.afterDest = { dest: d0.key, splitSteps: s.selection.splitSteps, dests2: s.dests.length };
      if (s.turnCount === t0 && s.selection.splitSteps !== null && s.dests.length > 0) {
        const d1 = s.dests[0];
        clickAtPx(r.x + d1.x * r.width, r.y + d1.y * r.height);
      }
    }
  }
  for (let i = 0; i < 140; i += 1) {
    await sleep(70);
    const t = snap();
    if (t && t.turnCount > t0) break;
  }
  const f = snap();
  rec.after = { tc: f.turnCount, turn: f.turn, uiPhase: f.uiPhase, hand: f.hand.length, safe: f.safe, errs: window.__qaErrors ? window.__qaErrors.length : -1 };
  return JSON.stringify(rec);
})()
