// Ten pointless steps before the real page. Each one lives one folder deeper.
const toy = document.body.dataset.toy, step = +document.body.dataset.step, main = document.querySelector('main');
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const next = () => { location.href = step === 10 ? '/why/' : ['before/', 'you/', 'say/', 'no/', 'because/', 'i/', 'need/', 'ten/', 'bucks/'][step - 1]; };
const say = el('p'); say.setAttribute('aria-live', 'polite');
const buzz = ms => navigator.vibrate?.(ms);
// Remembers when the visitor joined the line, in this tab only.
const clock = { get: () => { try { return +sessionStorage.getItem('joined') || 0; } catch { return 0; } }, set: v => { try { sessionStorage.setItem('joined', v); } catch {} } };
if (step === 1 || !clock.get()) clock.set(Date.now());
const waited = () => { const s = Math.round((Date.now() - clock.get()) / 1000), m = Math.floor(s / 60), n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`; return m ? `${n(m, 'minute')} and ${n(s % 60, 'second')}` : n(s, 'second'); };
const timer = el('span');
const showTime = () => { const s = Math.round((Date.now() - clock.get()) / 1000); timer.textContent = `Time wasted: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
document.querySelector('footer').append(timer); showTime(); setInterval(showTime, 1000);
const go = el('button', { textContent: 'Continue', onclick: next });
const bar = () => { const fill = el('div'); return [el('div', { className: 'bar' }, fill), fill]; };

if (toy === 'queue') { // a line with nobody in it
  let n = 10;
  go.disabled = true;
  const show = () => {
    say.textContent = n ? `You're number ${n} in line.` : "It's your turn. There was nobody else in line.";
    go.textContent = n ? 'Please wait' : 'Continue'; go.disabled = n > 0;
  };
  show(); main.append(say, go);
  const t = setInterval(() => { n--; show(); if (!n) clearInterval(t); }, 1000);
}
if (toy === 'sure') { // ten confirmations
  const lines = ['Yes', 'Yes, really', 'Still yes', 'Yes again', 'Halfway yes', 'Yes, I can count', 'Yes, keep going', 'Yes, this is silly', 'Almost final yes', 'Final yes'];
  let n = 0;
  say.textContent = 'Say yes ten times, one for each buck.';
  go.textContent = lines[0];
  go.onclick = () => { if (++n === 10) return next(); go.textContent = lines[n]; say.textContent = `${n} of 10.`; };
  main.append(say, go);
}
if (toy === 'loading') { // a loading bar that changes its mind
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
if (toy === 'bills') { // pick the bills that add up to ten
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
if (toy === 'door') { // a heavy door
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
    const now = p === 1 ? `It's open. That took you ${waited()}.` : !p ? 'Hold the button down until it opens.' : !held ? "Don't let go, it's closing." : p < .5 ? 'Heavy, right?' : p < .85 ? 'Keep pushing.' : 'Almost.';
    if (now !== phase) say.textContent = phase = now;
    p === 1 ? setTimeout(next, 1800) : requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
if (toy === 'wrap') { // bubble wrap
  const wrap = el('div', { className: 'wrap' }); let left = 20;
  const show = () => { say.textContent = left ? `${left} to go. You have to get them all.` : 'All popped. That was the best part, honestly.'; go.disabled = left > 0; };
  for (let i = 1; i <= 20; i++) { const b = el('button', { onclick: () => pop(b) }); b.setAttribute('aria-label', 'Bubble ' + i); wrap.append(b); }
  function pop(b) { if (b.disabled) return; b.disabled = true; left--; buzz(12); show(); }
  const drag = e => { if (!e.buttons) return; const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('.wrap button'); if (b) pop(b); };
  wrap.onpointermove = drag;
  main.append(wrap, say, go); show();
}
if (toy === 'coin') { // a coin that takes three flips
  const coin = el('div', { className: 'coin', textContent: '?' }); let n = 0;
  say.textContent = 'Heads, you can keep going. Tails, flip again.'; go.textContent = 'Flip it';
  go.onclick = async () => {
    if (n === 3) return next();
    go.disabled = true; say.textContent = '...'; n++;
    const face = n === 3 ? 'HEADS' : 'TAILS';
    const spin = coin.animate([{ transform: 'none' }, { transform: 'translateY(-7rem) rotateX(900deg)', offset: .5 }, { transform: 'rotateX(1800deg)' }], { duration: 1500, easing: 'ease-in-out' });
    setTimeout(() => { coin.textContent = face; buzz(20); }, 750);
    await spin.finished;
    say.textContent = ['', 'Tails. Again.', 'Tails. Unlucky.', 'Heads! It was always going to take three.'][n];
    go.textContent = n === 3 ? 'Continue' : 'Flip again'; go.disabled = false;
  };
  main.append(coin, say, go);
}
if (toy === 'crank') { // wind it five full turns
  const wheel = el('button', { className: 'wheel' }), [box, fill] = bar();
  wheel.setAttribute('aria-label', 'Crank. Drag it in circles, or hold an arrow key.');
  let turned = 0, angle = 0, last = null;
  const at = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
  const show = () => {
    const n = Math.min(5, Math.floor(turned / 360));
    wheel.style.transform = `rotate(${angle}deg)`; fill.style.width = Math.min(100, turned / 18) + '%';
    const text = n === 5 ? 'Fully wound. It powers nothing.' : n ? `${n} of 5 turns.` : 'Drag the crank around in circles, five full turns.';
    if (say.textContent !== text) say.textContent = text;
    go.disabled = n < 5;
  };
  const turn = d => { angle += d; turned += Math.abs(d); show(); };
  wheel.onpointerdown = e => { wheel.setPointerCapture(e.pointerId); last = at(e); };
  wheel.onpointermove = e => { if (last === null) return; const a = at(e), d = (a - last + 540) % 360 - 180; last = a; turn(d); };
  wheel.onpointerup = wheel.onpointercancel = () => { last = null; };
  wheel.onkeydown = e => { if (/^Arrow/.test(e.key)) { e.preventDefault(); turn(/Right|Down/.test(e.key) ? 20 : -20); } };
  main.append(wheel, box, say, go); show();
}
if (toy === 'stop') { // stop the counter on ten; every miss slows it down
  const num = el('p', { className: 'huge', textContent: '1' }); let n = 1, misses = 0, timer = 0, won = false;
  num.setAttribute('aria-hidden', 'true');
  const run = () => { timer = setInterval(() => { n = n % 15 + 1; num.textContent = n; }, 150 + misses * 70); go.textContent = 'Stop'; };
  say.textContent = 'Stop it on exactly 10.';
  go.onclick = () => {
    if (won) return next();
    if (!timer) return run();
    clearInterval(timer); timer = 0;
    if (n === 10) { won = true; say.textContent = 'Ten. My favorite number.'; go.textContent = 'Continue'; }
    else { misses++; say.textContent = `${n} is not 10. ${misses > 1 ? "I'll slow it down some more." : "I'll slow it down for you."}`; go.textContent = 'Try again'; }
  };
  main.append(num, say, go); run();
}
if (toy === 'chase') { // a button that runs away six times
  const arena = el('div', { className: 'arena' }); let n = 0, x = 0, y = 0, movedAt = 0;
  const place = () => { go.style.transform = `translate(${x}px,${y}px)`; };
  const run = () => {
    const w = arena.clientWidth - go.offsetWidth, h = arena.clientHeight - go.offsetHeight, ox = x, oy = y;
    x = ox > w / 2 ? Math.random() * w * .3 : w * (.7 + Math.random() * .3); y = oy > h / 2 ? Math.random() * h * .35 : h * (.65 + Math.random() * .35);
    n++; movedAt = Date.now(); buzz(15); place();
    say.textContent = ['', 'Too slow.', 'Nope.', 'Over here.', 'You almost had it.', 'One more.', "OK, I'm tired. You win."][n];
    if (n === 6) go.textContent = 'Fine, continue';
  };
  go.onpointerenter = go.onpointermove = e => { if (n < 6 && e.pointerType === 'mouse' && Date.now() - movedAt > 200) run(); };
  go.onpointerdown = () => { if (n < 6 && Date.now() - movedAt > 160) run(); };
  go.onclick = e => { if (e.detail && Date.now() - movedAt < 350) return; n < 6 ? run() : next(); };
  say.textContent = 'All you have to do is press Continue.';
  arena.append(go); main.append(arena, say);
  x = (arena.clientWidth - go.offsetWidth) / 2; y = (arena.clientHeight - go.offsetHeight) / 2; place();
}
// Coming back with the browser's Back button starts the step over.
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
