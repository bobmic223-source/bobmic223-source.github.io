// Tells the owner's phone that somebody showed up. Sends no names, no answers and nothing typed.
// Open any page once with ?me on the end to stop your own visits from counting on that device.
(() => {
  const send = text => fetch('https://ntfy.sh/tenbucks-ebabedff1213', { method: 'POST', mode: 'no-cors', keepalive: true, body: text }).catch(() => {});
  try {
    if (new URLSearchParams(location.search).has('me')) localStorage.setItem('owner', '1');
    if (localStorage.getItem('owner') || navigator.webdriver) return;
    const seen = sessionStorage.getItem('pinged'), joined = +sessionStorage.getItem('joined'), inside = location.pathname.startsWith('/why');
    if (!seen) {
      sessionStorage.setItem('pinged', '1');
      send(inside ? 'Somebody just opened your 10 bucks site.' : 'Somebody just got in line for your 10 bucks site.');
    } else if (inside && joined) {
      const s = Math.round((Date.now() - joined) / 1000);
      send(`They made it through the whole line. It took ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}.`);
    }
  } catch {}
})();
