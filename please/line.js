// Five pointless steps before the real page. Each one lives one folder deeper.
const step = +document.body.dataset.step, main = document.querySelector('main');
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const next = () => { location.href = step === 5 ? '/why/' : ['before/', 'you/', 'say/', 'no/'][step - 1]; };
const say = el('p'); say.setAttribute('aria-live', 'polite');
const go = el('button', { textContent: 'Continue', onclick: next });
const bar = () => { const fill = el('div'); return [el('div', { className: 'bar' }, fill), fill]; };

if (step === 1) { // a line with nobody in it
  let n = 10;
  go.disabled = true;
  const show = () => {
    say.textContent = n ? `You're number ${n} in line.` : "It's your turn. There was nobody else in line.";
    go.textContent = n ? 'Please wait' : 'Continue'; go.disabled = n > 0;
  };
  show(); main.append(say, go);
  const t = setInterval(() => { n--; show(); if (!n) clearInterval(t); }, 1000);
}
if (step === 2) { // ten confirmations
  const lines = ['Yes', 'Yes, really', 'Still yes', 'Yes again', 'Halfway yes', 'Yes, I can count', 'Yes, keep going', 'Yes, this is silly', 'Almost final yes', 'Final yes'];
  let n = 0;
  say.textContent = 'Say yes ten times, one for each buck.';
  go.textContent = lines[0];
  go.onclick = () => { if (++n === 10) return next(); go.textContent = lines[n]; say.textContent = `${n} of 10.`; };
  main.append(say, go);
}
if (step === 3) { // a loading bar that changes its mind
  const [box, fill] = bar(), plan = [[0, 0], [3, 70], [5.5, 99], [7.5, 99], [8, 35], [11, 90], [12, 100]];
  const start = performance.now(); let phase = '';
  go.disabled = true; go.textContent = 'Loading';
  main.append(box, say, go);
  const tick = () => {
    const t = (performance.now() - start) / 1000, i = plan.findIndex(p => p[0] > t);
    const pct = i < 0 ? 100 : plan[i - 1][1] + (plan[i][1] - plan[i - 1][1]) * (t - plan[i - 1][0]) / (plan[i][0] - plan[i - 1][0]);
    fill.style.width = pct + '%';
    const now = i < 0 ? "Done. There was nothing to load." : t < 5.5 ? 'Loading nothing.' : t < 7.5 ? '99%. So close.' : t < 9.5 ? 'Whoops. Lost some.' : 'OK, for real this time.';
    if (now !== phase) say.textContent = phase = now;
    if (i < 0) { go.disabled = false; go.textContent = 'Continue'; } else requestAnimationFrame(tick);
  };
  tick();
}
if (step === 4) { // pick the bills that add up to ten
  const grid = el('div', { className: 'grid' }), on = new Set();
  const values = [1, 5, 2, 7, 1, 20, 3, 50, 8];
  const show = () => {
    const sum = [...on].reduce((t, i) => t + values[i], 0);
    go.disabled = sum !== 10;
    say.textContent = !sum ? 'You have $0.' : sum === 10 ? "That's 10 bucks. You know exactly what it looks like." : sum > 10 ? `That's $${sum}. Generous, but too much.` : `That's $${sum}. Keep going.`;
  };
  values.forEach((v, i) => { const b = el('button', { textContent: '$' + v, onclick() { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); show(); } }); b.setAttribute('aria-pressed', 'false'); grid.append(b); });
  main.append(grid, say, go); show();
}
if (step === 5) { // a heavy door
  const [box, fill] = bar(); let held = false, p = 0, last = performance.now(), phase = '';
  go.textContent = 'Hold to push'; go.onclick = null;
  go.onpointerdown = e => { go.setPointerCapture(e.pointerId); held = true; };
  go.onpointerup = go.onpointercancel = go.onblur = go.onkeyup = () => { held = false; };
  go.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); held = true; } };
  go.oncontextmenu = e => e.preventDefault();
  main.append(box, say, go);
  const tick = t => {
    const dt = Math.min((t - last) / 1000, .1); last = t;
    p = Math.min(1, Math.max(0, p + (held ? .2 : -.3) * dt)); fill.style.width = p * 100 + '%';
    const now = p === 1 ? "It's open." : !p ? 'Hold the button down until it opens.' : !held ? "Don't let go, it's closing." : p < .5 ? 'Heavy, right?' : p < .85 ? 'Keep pushing.' : 'Almost.';
    if (now !== phase) say.textContent = phase = now;
    p === 1 ? setTimeout(next, 500) : requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
// Coming back with the browser's Back button starts the step over.
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
