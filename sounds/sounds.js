// Plays short recordings. sfx('coin') picks one of the coin clips.
const sfx = (() => {
  const sets = { coin: 3, paper: 2, scratch: 2, knock: 2, pop: 3 };
  const people = ['yay', 'bigyay', 'woo', 'aww', 'boo', 'gasp', 'laugh', 'laugh2', 'chuckle', 'sigh', 'uhoh', 'hmm', 'thanks', 'ohyeah', 'cough', 'throat', 'claps'];
  const clips = {}, last = {}; let ctx = null, talking = null, on = true;
  try { on = localStorage.getItem('sound') !== 'off'; } catch {}
  const start = () => { ctx ??= new AudioContext(); if (ctx.state !== 'running') ctx.resume(); };
  const files = n => sets[n] ? Array.from({ length: sets[n] }, (_, i) => n + (i + 1)) : [n];
  const get = f => clips[f] ??= fetch(`/sounds/${f}.mp3`).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(() => { delete clips[f]; });
  // Browsers only allow sound after a tap or a key.
  for (const e of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(e, () => { if (on) start(); }, true);

  async function play(name, { v = 1, r = 1, gap = 45 } = {}) {
    const now = performance.now();
    if (!on || !ctx || now - (last[name] ?? -1e9) < gap) return;
    last[name] = now;
    const all = files(name), clip = await get(all[Math.floor(Math.random() * all.length)]);
    if (!clip || !on || ctx.state !== 'running' || performance.now() - now > 600) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = clip; g.gain.value = v;
    s.playbackRate.value = name === 'piano' || people.includes(name) ? r : r * (.94 + Math.random() * .12);
    s.connect(g).connect(ctx.destination);
    if (people.includes(name)) { // one person at a time
      talking?.g.gain.setTargetAtTime(0, ctx.currentTime, .04);
      const me = talking = { g }; s.onended = () => { if (talking === me) talking = null; };
    }
    s.start(); play.log.push(name); if (play.log.length > 200) play.log.shift();
  }
  play.log = [];
  play.load = names => addEventListener('pointerdown', () => { if (on) { start(); names.flatMap(files).forEach(get); } }, { once: true, capture: true });
  play.on = () => on;
  play.set = x => { on = x; try { localStorage.setItem('sound', x ? 'on' : 'off'); } catch {} if (on) start(); else ctx?.suspend(); };
  // A button that turns it all off.
  play.button = b => {
    const show = () => { b.textContent = on ? 'Sound: on' : 'Sound: off'; b.setAttribute('aria-pressed', on); };
    b.onclick = () => { play.set(!on); show(); if (on) play('snap'); }; show(); play.show = show;
  };
  return play;
})();
