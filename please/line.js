// Twelve pointless steps before the real page. Each one lives one folder deeper.
const toy = document.body.dataset.toy, step = +document.body.dataset.step, main = document.querySelector('main');
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const next = () => { location.href = step === 12 ? '/why/' : ['before/', 'you/', 'say/', 'no/', 'because/', 'i/', 'need/', 'ten/', 'bucks/', 'thank/', 'you/'][step - 1]; };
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
    const now = p === 1 ? "It's open. There's more stuff behind it." : !p ? 'Hold the button down until it opens.' : !held ? "Don't let go, it's closing." : p < .5 ? 'Heavy, right?' : p < .85 ? 'Keep pushing.' : 'Almost.';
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
if (toy === 'robot') { // three tests, each one harder
  const h = document.querySelector('h1'), box = el('div'), shuffle = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  box.style.width = '100%'; main.append(box, say, go); go.hidden = true;
  const then = (text, label, f) => { say.textContent = text; go.hidden = false; go.disabled = false; go.textContent = label; go.onclick = () => { go.hidden = true; f(); }; };

  const mark = el('span'), tick = el('button', { className: 'check', onclick() {
    if (mark.textContent) return;
    mark.textContent = '?'; buzz(15);
    then("Hmm. That's exactly what a robot would say.", 'Prove it', money);
  } }, mark, "I'm not a robot");
  box.append(tick); say.textContent = 'Just check the box.';

  function money() {
    h.textContent = 'Test 1 of 3: easy';
    const cells = shuffle(['$10', '$5', '$20', '$1', 'SOCK', 'CAT', 'FORK', 'TREE', 'HAT']), on = new Set(), grid = el('div', { className: 'grid' });
    cells.forEach((c, i) => { const b = el('button', { textContent: c, onclick() { on.has(i) ? on.delete(i) : on.add(i); b.setAttribute('aria-pressed', on.has(i)); } }); b.setAttribute('aria-pressed', 'false'); grid.append(b); });
    box.replaceChildren(grid); say.textContent = 'Tap every square with money in it.';
    go.hidden = false; go.textContent = 'Check';
    go.onclick = () => {
      if (cells.some((c, i) => (c[0] === '$') !== on.has(i))) { say.textContent = 'Not quite. Money has a $ on it.'; return; }
      go.hidden = true; then('Fine. But a smart robot could do that.', 'Next test', memory);
    };
  }

  function memory() {
    h.textContent = 'Test 2 of 3: harder';
    const grid = el('div', { className: 'grid memory' }), cells = Array.from({ length: 9 }, (_, i) => { const b = el('button', { onclick: () => press(i) }); b.setAttribute('aria-label', 'Square ' + (i + 1)); grid.append(b); return b; });
    let order = [], at = 0, misses = 0, open = false;
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const flash = async (i, ms) => { cells[i].classList.add('lit'); buzz(10); await wait(ms); cells[i].classList.remove('lit'); };
    async function show() {
      open = false; at = 0; say.textContent = 'Watch.'; order = [];
      while (order.length < Math.max(4, 6 - misses)) { const n = Math.floor(Math.random() * 9); if (n !== order.at(-1)) order.push(n); }
      await wait(900);
      for (const i of order) { await flash(i, 480); await wait(170); }
      open = true; say.textContent = `Now you. ${order.length} squares, same order.`;
    }
    async function press(i) {
      if (!open) return;
      flash(i, 160);
      if (i !== order[at]) { open = false; misses++; say.textContent = misses < 3 ? "Nope. Here's an easier one." : 'Nope. One more time.'; await wait(1300); return show(); }
      if (++at === order.length) { open = false; then("Good memory. Robots have those too, though.", 'Last test', letters); }
    }
    box.replaceChildren(grid); show();
  }

  function letters() {
    h.textContent = 'Test 3 of 3: good luck';
    const c = el('canvas', { className: 'letters' }), input = el('input', { type: 'text', maxLength: 6, autocomplete: 'off', spellcheck: false });
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Six moving letters'); input.setAttribute('aria-label', 'Type the six letters'); input.setAttribute('autocapitalize', 'characters');
    const form = el('form', {}, input); let code = '', until = 0, misses = 0, done = false;
    const deal = () => { code = Array.from({ length: 6 }, () => 'ACDEFHJKLMNPRTUVWXY'[Math.floor(Math.random() * 19)]).join(''); until = performance.now() + 20000 + misses * 8000; input.value = ''; };
    const draw = t => {
      if (done) return;
      if (t > until) { misses++; deal(); say.textContent = 'Too slow. New letters.'; }
      const d = devicePixelRatio || 1, w = c.clientWidth, H = c.clientHeight, g = c.getContext('2d'), wild = Math.max(.25, 1 - misses * .25), s = t / 1000;
      if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(H * d); }
      g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, w, H); g.fillStyle = g.strokeStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle';
      [...code].forEach((ch, i) => { g.save(); g.translate(w * (i + .7) / 6.4 + Math.sin(s * 1.9 + i * 2) * 7 * wild, H * .46 + Math.sin(s * 2.3 + i * 1.3) * 28 * wild); g.rotate(Math.sin(s * 1.5 + i * 1.7) * .75 * wild); g.font = `900 ${Math.min(50, w / 6.6)}px Arial, sans-serif`; g.fillText(ch, 0, 0); g.restore(); });
      g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g[x ? 'lineTo' : 'moveTo'](x, H * (.2 + k * .18) + Math.sin(x / 34 + s * 2 + k * 2) * 12); g.stroke(); }
      g.fillRect(0, H - 7, w * Math.max(0, (until - t) / (20000 + misses * 8000)), 7);
      requestAnimationFrame(draw);
    };
    const check = () => {
      if (input.value.trim().toUpperCase() !== code) { misses++; deal(); input.focus(); say.textContent = 'Wrong. New letters, and they calmed down a little.'; return; }
      done = true; input.disabled = true; then("OK, you're a person. A robot would have quit by now.", 'Finally', next);
    };
    form.onsubmit = e => { e.preventDefault(); if (!done) check(); };
    box.replaceChildren(c, form); deal(); say.textContent = 'Type the letters before the bar runs out.';
    go.hidden = false; go.textContent = 'Check'; go.onclick = check; requestAnimationFrame(draw);
  }
}
if (toy === 'terms') { // the important words only exist on the printed copy
  const rules = ['This website is free. Looking at it while holding a # is also free.', "If you give me 10 bucks, I won't spend it on a #. Probably.", 'You may not pay me with a #.', 'Crying on the printer voids the #.', "I'm not responsible for any # you buy after reading this.", 'Changing your mind is allowed, but the # will know.', 'All complaints go to the nearest #.', 'You can share this website with one friend and one #.', 'This paper is worth more than a # and less than 10 bucks.', "None of this is real law. You don't owe me anything, not even a #."];
  const pool = ['goose', 'pickle', 'trombone', 'waffle', 'cactus', 'noodle', 'walrus', 'button', 'pancake', 'turnip', 'kazoo', 'muffin', 'penguin', 'sock', 'teapot', 'banana'];
  // Kept for this tab, so a reload after printing still matches the paper.
  let deal = null;
  try { deal = JSON.parse(sessionStorage.getItem('terms')); } catch {}
  if (!deal) { const mix = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]); deal = { words: mix(pool).slice(0, 10), ask: mix([...rules.keys()]).slice(0, 3).sort((a, b) => a - b) }; try { sessionStorage.setItem('terms', JSON.stringify(deal)); } catch {} }
  const paper = el('section', { id: 'terms' }, el('h2', { textContent: 'Terms and conditions of giving me 10 bucks' }), el('ol', {}, ...rules.map((r, i) => { const [a, b] = r.split('#'), hide = el('span', { className: 'hide' }); hide.setAttribute('role', 'img'); hide.setAttribute('aria-label', 'hidden word'); return el('li', {}, a, el('span', { className: 'word', textContent: deal.words[i] }), hide, b); })), el('p', { className: 'paperonly', textContent: 'I read all ten rules.   Signed: ______________________   Date: ____________' }));
  const form = el('form', { hidden: true }), other = el('form', { hidden: true }), print = el('button', { type: 'button', textContent: 'Print the terms' }), none = el('button', { type: 'button', textContent: "I don't have a printer" });
  const finish = text => { form.hidden = other.hidden = true; print.disabled = none.disabled = true; say.textContent = `${text} That all took you ${waited()}.`; go.hidden = false; go.textContent = 'Enter the website'; go.focus(); };
  const clean = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();

  // Messages go right under the button that was pressed.
  const note = f => { const n = el('p', { className: 'note' }); n.setAttribute('aria-live', 'polite'); f.append(n); return text => { n.textContent = text; n.scrollIntoView({ block: 'nearest' }); }; };

  const blanks = deal.ask.map(i => { const input = el('input', { type: 'text', autocomplete: 'off', spellcheck: false }); input.setAttribute('autocapitalize', 'none'); form.append(el('label', {}, `Rule ${i + 1}: ${rules[i].replace('#', '_____')}`, input)); return [i, input]; });
  form.append(el('button', { textContent: 'I read it' }));
  const tellForm = note(form);
  form.onsubmit = e => {
    e.preventDefault();
    const bad = blanks.find(([i, input]) => clean(input.value).replace(/^an? /, '') !== deal.words[i]);
    if (bad) { bad[1].focus(); tellForm(`Rule ${bad[0] + 1} is wrong. Go read your paper.`); return; }
    finish('You really read it.');
  };
  print.onclick = () => { form.hidden = false; other.hidden = true; say.textContent = 'Now fill in the blanks from your paper. Saving it as a PDF counts.'; window.print(); };

  const oath = 'I have no printer, but I read every rule I could see, and I still think 10 bucks is a very reasonable thing to ask for.';
  const typed = el('textarea', { rows: 5, autocomplete: 'off', onpaste: e => { e.preventDefault(); tellOther('No pasting. Type it.'); } });
  other.append(el('label', {}, `Then type this out: "${oath}"`, typed), el('button', { textContent: 'I swear' }));
  const tellOther = note(other);
  // How many letters are off, so small typos still pass.
  const off = (a, b) => { let row = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const now = [i]; for (let j = 1; j <= b.length; j++) now[j] = Math.min(now[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] !== b[j - 1])); row = now; } return row[b.length]; };
  other.onsubmit = e => { e.preventDefault(); const got = clean(typed.value), want = clean(oath), wrong = off(got, want);
    if (wrong <= 10) return finish('Good enough.');
    const a = got.split(' '), b = want.split(' '), i = b.findIndex((w, k) => a[k] === undefined || off(a[k], w) > 2);
    tellOther(!got ? 'You have to type it first.' : a.length < b.length && i >= a.length ? `Keep going. The next word is "${b[a.length]}".` : `Close, but check around the word "${b[Math.max(i, 0)]}".`); typed.focus({ preventScroll: true }); };
  none.onclick = () => { other.hidden = false; form.hidden = true; say.textContent = 'Convenient.'; };

  say.textContent = 'The important words only show up on paper. Print it, read it, and prove it.';
  go.hidden = true; main.append(paper, say, el('div', { className: 'row' }, print, none), form, other, go);
}
// Coming back with the browser's Back button starts the step over.
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
