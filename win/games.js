{
// How hard each game is. Bigger numbers mean fewer winners.
const HARD = { cakeLayers: 12, ballRounds: 7, oddRounds: 12, oddSeconds: 7 };

const $ = (s, r = document) => r.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const GAMES = {
  cake: { name: 'Stack the cake', colour: '#ffd36a', icon: '<path d="M8 58h48v-9H8z" fill="#fffdf2"/><path d="M13 49h38V37H13z" fill="#a00f38"/><path d="M18 37h31V26H18z" fill="#ff5c9f"/><path d="M15 26h28V15H15z" fill="#fffdf2"/><circle cx="29" cy="10" r="5" fill="#a00f38"/>' },
  ball: { name: 'Find the ball', colour: '#ff9cc4', icon: '<path d="M8 54 13 22h14l5 32z" fill="#0a5f80"/><path d="M36 46 38 14h14l8 30z" fill="#0a5f80"/><circle cx="47" cy="52" r="6" fill="#bfff00" stroke="#1d0633" stroke-width="2"/>' },
  hang: { name: 'Too many candles', colour: '#00e5ff', icon: '<g fill="#1d0633"><path d="M29 2h6v16h-6zM29 46h6v16h-6zM2 29h16v6H2zM46 29h16v6H46z"/><path d="M29 2h6v16h-6zM29 46h6v16h-6z" transform="rotate(45 32 32)"/></g><circle cx="32" cy="32" r="18" fill="#a00f38"/><circle cx="32" cy="32" r="13.500" fill="#ff9cc4"/><circle cx="32" cy="32" r="4" fill="#fffdf2"/>' },
  odd: { name: 'Odd one out', colour: '#bfff00', icon: '<rect x="7" y="8" width="21" height="21" rx="5" fill="#a00f38"/><rect x="36" y="8" width="21" height="21" rx="5" fill="#a00f38"/><rect x="7" y="37" width="21" height="21" rx="5" fill="#a00f38"/><rect x="36" y="37" width="21" height="21" rx="5" fill="#e0507a"/>' },
};

// ---- the winning card, with a one-time code made by codes.js. One per phone: win again and you see the same code.
const long = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const mail = (code) => `mailto:sofiagaspar.studio@gmail.com?subject=${encodeURIComponent('I beat a game: ' + code)}&body=${encodeURIComponent(`Hi Sofia,\n\nMy 20% off code is ${code}.\n\nI'd like: `)}`;
const safe = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const winHTML = (w) => `<span class="prize">20% off</span><p class="how">the thing you want. Your code is:</p><span class="word" id="code">${w.code}</span><button type="button" class="copy">Copy my code</button><p class="how">Send it with your order: <a href="${mail(w.code)}">sofiagaspar.studio@gmail.com</a> or 07342 794414.</p><small>${GAMES[w.id].name}, ${long(new Date(w.at))}. This code only works for ${safe(w.email)}, and only once. Can't be added to another offer.</small>`;
const askHTML = `<span class="prize">20% off</span><form class="claim"><label for="em">Put your email in to get your code</label><input id="em" name="email" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" maxlength="120" required><p class="bad" role="alert" hidden></p><button>Get my code</button></form><small>One code per email, so use the one you'll order with. It's only used to make your code. You won't be added to a mailing list.</small>`;
// a win is kept on the phone from the moment it happens, and gets its code once there's an email
let mine = null;
const saved = () => { try { const w = JSON.parse(localStorage.sgwin); return GAMES[w.id] && !isNaN(new Date(w.at)) ? { ...w, code: w.email ? winCodes.make(w.email) : '' } : mine; } catch { return mine; } };
const keep = (w) => { mine = w; try { localStorage.sgwin = JSON.stringify(w); } catch {} showSaved(); };
const prizeHTML = () => (saved().code ? winHTML(saved()) : askHTML);
const won = (id) => { if (!saved()) keep({ id, at: new Date().toISOString() }); return prizeHTML(); };
document.addEventListener('submit', (e) => {
  if (!e.target.matches('.claim')) return;
  e.preventDefault(); const f = e.target, email = f.email.value.trim(), bad = $('.bad', f);
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { bad.textContent = "That email doesn't look right. Check it and try again."; bad.hidden = false; f.email.focus(); return; }
  const { id, at } = saved(), box = f.parentNode; keep({ id, at, email }); box.innerHTML = prizeHTML(); $('.copy', box).focus({ preventScroll: true }); (box.closest('.is-won') || box).scrollTop = 0;
});
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.copy'); if (!b) return;
  try { await navigator.clipboard.writeText(saved().code); b.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('#code')); b.textContent = 'Press and hold the code to copy'; }
});
function showSaved() { const w = saved(), b = $('#again'); b.hidden = !w; if (w) b.textContent = w.code ? `You've won. Show my code again` : `You've won. Get my code`; }

// ---- shared card for the three games below
function frame(el, cls, o) {
  el.innerHTML = `<div class="sk ${cls}"><p class="sk-n" aria-hidden="true"></p><div class="play"></div><div class="sk-card"><h3></h3><p class="sk-text"></p><div class="sk-win"></div><button type="button" class="sk-go">Play</button><button type="button" class="sk-slow" aria-pressed="false">${o.easyOn}</button></div><p class="sk-live" role="status"></p></div>`;
  const card = $('.sk-card', el), f = { easy: false, live: true, play: $('.play', el), n: (t) => { $('.sk-n', el).textContent = t; }, say: (t) => { $('.sk-live', el).textContent = t; } };
  f.card = (title, text, win) => {
    if (!f.live) return;
    $('h3', card).textContent = title; $('.sk-text', card).textContent = text; $('.sk-win', card).innerHTML = win || '';
    $('.sk-go', card).textContent = win ? 'Play again' : title === o.title ? 'Play' : 'Have another go';
    $('.sk-slow', card).hidden = !!win; card.classList.toggle('is-won', !!win); card.hidden = false; card.scrollTop = 0;
    f.say(`${title}. ${text}`); $('.sk-go', card).focus({ preventScroll: true });
  };
  $('.sk-go', card).onclick = () => { card.hidden = true; o.start(f); };
  $('.sk-slow', card).onclick = (e) => { f.easy = !f.easy; e.currentTarget.setAttribute('aria-pressed', f.easy); e.currentTarget.textContent = f.easy ? o.easyOff : o.easyOn; };
  f.card(o.title, o.how);
  return f;
}

const play = {
  cake(el) {
    el.innerHTML = '<div></div>';
    return mountStack(el.firstChild, {
      bg: 'fete.webp', goal: HARD.cakeLayers, label: 'Cake stacking game. Press the space bar or tap to drop each layer.', title: 'Stack the cake',
      how: `Tap to drop each layer. Whatever hangs over the edge is gone. ${HARD.cakeLayers} layers, then the cherry.`,
      wind: "Here's the wind", last: 'Now the cherry', lose: ["That's going on the floor", 'The pigeons say thank you', 'Nobody saw that', 'So close. Well, close.'],
      soClose: 'Not the cherry!', winTitle: 'You did it', winText: '',
      result: (r) => (r.won ? { title: 'You did it', html: won('cake') } : undefined),
    });
  },

  ball(el) {
    const spot = [18, 50, 82], cupColour = '#ff5c9f'; // all three the same, so you have to watch
    const f = frame(el, 'cups', {
      title: 'Find the ball', how: `Watch the ball, follow the cup. It gets faster. Find it ${HARD.ballRounds} times in a row.`, easyOn: 'Slow it down', easyOff: 'Back to full speed',
      async start() {
        for (let round = 1; round <= HARD.ballRounds; round++) {
          f.n(`${round}/${HARD.ballRounds}`);
          const ball = Math.floor(Math.random() * 3); let slot = [0, 1, 2];
          f.play.innerHTML = '<div class="cups-table"></div><p class="ask" hidden>Which one?</p>' + slot.map((c) => `<button type="button" class="cup" disabled style="left:${spot[c]}%" aria-label="Cup ${c + 1}">${c === ball ? '<i class="ball"></i>' : ''}<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M22 8h56l16 90a4 4 0 0 1-4 5H10a4 4 0 0 1-4-5z" fill="${cupColour}"/><path d="M22 8h15L27 103H10a4 4 0 0 1-4-5z" fill="#fff" opacity=".28"/><path d="M8.500 84h83l2.500 14a4 4 0 0 1-4 5H10a4 4 0 0 1-4-5z" fill="#1d1030" opacity=".22"/></svg></button>`).join('');
          const cups = [...f.play.querySelectorAll('.cup')], dot = $('.ball', f.play);
          await wait(250); cups[ball].classList.add('up'); await wait(950); cups[ball].classList.remove('up'); await wait(380);
          if (!f.live) return; dot.hidden = true;
          const time = Math.max(200, 500 - round * 40) * (f.easy ? 1.8 : 1);
          for (let i = 0; i < 4 + round; i++) {
            const [a, b] = pickOne([[0, 1], [1, 2], [0, 2]]), w = f.play.parentNode.clientWidth / 100;
            const moves = [a, b].map((c, k) => { const dx = (spot[slot[k ? a : b]] - spot[slot[c]]) * w; cups[c].style.zIndex = k ? 1 : 3; return cups[c].animate([{ transform: 'translate(-50%,0)' }, { transform: `translate(calc(-50% + ${dx / 2}px),${k ? -26 : 26}px) scale(${k ? 0.9 : 1.08})` }, { transform: `translate(calc(-50% + ${dx}px),0)` }], { duration: time, easing: 'ease-in-out', fill: 'forwards' }); });
            await wait(time + 20); if (!f.live) return;
            [slot[a], slot[b]] = [slot[b], slot[a]];
            [a, b].forEach((c, k) => { cups[c].style.left = `${spot[slot[c]]}%`; cups[c].setAttribute('aria-label', `Cup ${slot[c] + 1}`); moves[k].cancel(); });
            await wait(f.easy ? 110 : 40);
          }
          $('.ask', f.play).hidden = false; f.say('Which one?');
          const got = await new Promise((r) => cups.forEach((c, i) => { c.disabled = false; c.onclick = () => r(i); }));
          if (!f.live) return;
          cups.forEach((c) => { c.disabled = true; }); $('.ask', f.play).hidden = true; dot.hidden = false; cups[got].classList.add('up'); await wait(650);
          if (got !== ball) { cups[ball].classList.add('up'); await wait(800); return f.card(pickOne(['Wrong cup', 'It was never there', 'The ball says hi']), `You got to round ${round} of ${HARD.ballRounds}.`); }
          cups[got].classList.remove('up'); await wait(250); if (!f.live) return;
        }
        f.card('Sharp eyes', '', won('ball'));
      },
    });
    return () => { f.live = false; };
  },

  // Throw candles at a spinning cake without hitting the ones already in it. (Codes from this game still use the old id, "hang".)
  hang(el) {
    const cakes = [
      { need: 6, start: 1, icing: '#ff9cc4', sponge: '#a00f38', turn: () => 2.1 },
      { need: 7, start: 2, icing: '#8fe3ff', sponge: '#0a5f80', turn: () => -2.7 },
      { need: 8, start: 2, icing: '#d9b8ff', sponge: '#5a1fa8', turn: (t) => 2.7 + 1.9 * Math.sin(t * 1.9) },
      { need: 9, start: 2, icing: '#ffd36a', sponge: '#a8480f', turn: (t) => 3.7 * Math.sin(t * 1.15 + 1) },
      { need: 9, start: 3, icing: '#bfff00', sponge: '#2f6b00', turn: (t) => 2.3 + 2.4 * Math.sin(t * 1.3) + 1.7 * Math.sin(t * 3.1) },
    ];
    const GAP = 0.165, WAX = '#fffdf2', BAD = '#ff3b30', wax = ['#ff5c9f', '#fffdf2', '#4cc9e0', '#ffb52e']; // every candle looks the same, because they all count the same. wax is only for the sprinkles
    let raf, tap;
    const f = frame(el, 'candles', {
      title: 'Too many candles', how: `Tap to throw a candle at the cake. The number in the middle is how many are left. Hit a candle that's already in and you're out. ${cakes.length} cakes, and they get harder.`, easyOn: 'Slow the cake down', easyOff: 'Back to full speed',
      async start() {
        f.play.innerHTML = '<canvas class="sk-c" tabindex="0" role="img" aria-label="A spinning cake. Tap, or press the space bar, to throw a candle."></canvas>';
        const c = $('canvas', f.play), x = c.getContext('2d'), W = 400, H = 600, dpr = Math.min(3, devicePixelRatio || 1);
        c.width = W * dpr; c.height = H * dpr; c.focus({ preventScroll: true });
        const cx = 200, cy = 232, R = 92, L = 62;
        const candle = (col, lit, time) => { // drawn standing on the rim, pointing away from the cake
          x.fillStyle = col; x.fillRect(-6, 0, 12, L); x.fillStyle = col === BAD ? '#1d063333' : '#ff5c9f';
          for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(-6, 8 + k * 15); x.lineTo(6, 2 + k * 15); x.lineTo(6, 8 + k * 15); x.lineTo(-6, 14 + k * 15); x.fill(); }
          x.fillStyle = '#fff'; x.fillRect(-1, L, 2, 6);
          if (lit) { const s = 1 + (calm() ? 0 : Math.sin(time * 17 + lit) * 0.13); x.fillStyle = '#ff8a3d'; x.beginPath(); x.ellipse(0, L + 15, 6.5, 11 * s, 0, 0, 7); x.fill(); x.fillStyle = '#fff3a8'; x.beginPath(); x.ellipse(0, L + 12, 3, 6 * s, 0, 0, 7); x.fill(); }
        };
        for (let i = 0; i < cakes.length; i++) {
          const k = cakes[i], stuck = Array.from({ length: k.start }, (_, n) => ({ a: (n / k.start) * Math.PI * 2 + 0.4, col: WAX }));
          let rot = 0, left = k.need, fly = -1, hit = null, t0 = performance.now(), last = t0, shake = 0, plop = 0; f.n(`Cake ${i + 1} of ${cakes.length}`);
          const end = await new Promise((done) => {
            tap = (e) => { if (e.type === 'keydown' && e.code !== 'Space' && e.code !== 'Enter') return; e.preventDefault(); if (e.repeat) return; if (fly < 0 && left && !hit) fly = 0; };
            c.onpointerdown = tap; c.onkeydown = tap;
            const step = (now) => {
              if (!f.live) return done(null);
              const dt = Math.min(0.034, (now - last) / 1000), t = (now - t0) / 1000; last = now;
              if (!hit) rot += k.turn(t) * (f.easy ? 0.55 : 1) * dt;
              if (fly >= 0 && !hit) {
                fly += dt / 0.1;
                if (fly >= 1) {
                  const a = Math.PI / 2 - rot, near = stuck.find((s) => Math.abs(Math.atan2(Math.sin(s.a - a), Math.cos(s.a - a))) < GAP);
                  if (near) { near.col = BAD; hit = { t: 0 }; setTimeout(() => done('lost'), 1300); }
                  else { stuck.push({ a, col: WAX }); left--; shake = 1; plop = 1; f.say(`${left} left`); if (!left) setTimeout(() => done('won'), 620); }
                  fly = -1;
                }
              }
              shake = Math.max(0, shake - dt * 9); plop = Math.max(0, plop - dt * 4);
              x.setTransform(dpr, 0, 0, dpr, 0, 0);
              const g = x.createRadialGradient(cx, cy, 30, cx, cy, 420); g.addColorStop(0, '#5b2bb0'); g.addColorStop(1, '#1d0633'); x.fillStyle = g; x.fillRect(0, 0, W, H);
              x.save(); x.translate(cx, cy - shake * 7);
              for (const s of stuck) { x.save(); x.rotate(rot + s.a - Math.PI / 2); x.translate(0, R - 8); candle(s.col, s.a + 1, t); x.restore(); }
              x.rotate(rot);
              x.fillStyle = k.sponge; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
              x.fillStyle = k.icing; x.beginPath(); for (let n = 0; n < 14; n++) { const a = (n / 14) * Math.PI * 2; x.moveTo(Math.cos(a) * 78 + 15, Math.sin(a) * 78); x.arc(Math.cos(a) * 78, Math.sin(a) * 78, 15, 0, 7); } x.fill(); x.beginPath(); x.arc(0, 0, 80, 0, 7); x.fill();
              x.fillStyle = '#fffdf2'; for (let n = 0; n < 10; n++) { const a = (n / 10) * Math.PI * 2; x.beginPath(); x.arc(Math.cos(a) * 60, Math.sin(a) * 60, 8, 0, 7); x.fill(); }
              for (let n = 0; n < 16; n++) { x.save(); x.rotate(n * 2.4); x.translate(18 + (n * 7) % 26, 0); x.rotate(n); x.fillStyle = wax[n % 4 === 1 ? 0 : n % 4]; x.fillRect(-4, -1.5, 8, 3); x.restore(); }
              x.restore();
              // how many are left, in the middle of the cake
              x.save(); x.translate(cx, cy - shake * 7); x.fillStyle = '#1d0633'; x.beginPath(); x.arc(0, 0, 44, 0, 7); x.fill();
              x.scale(1 + plop * 0.35, 1 + plop * 0.35); x.fillStyle = plop ? '#bfff00' : '#fff'; x.font = '400 54px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
              if (left) x.fillText(left, 0, 3); else { x.strokeStyle = '#bfff00'; x.lineWidth = 9; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(-17, 1); x.lineTo(-5, 14); x.lineTo(18, -13); x.stroke(); }
              x.restore();
              if (hit || (left === k.need && fly < 0)) { x.fillStyle = hit ? '#ff9c94' : '#fff'; x.font = '400 32px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(hit ? 'YOU HIT THE RED ONE' : i ? `NEXT CAKE. ${left} MORE` : 'TAP TO THROW', cx, 455); }
              // the one in your hand
              if (hit) { hit.t += dt; x.save(); x.translate(cx + hit.t * 130, cy + R + 40 + hit.t * hit.t * 900 - hit.t * 120); x.rotate(hit.t * 9); candle(WAX, 0, t); x.restore(); }
              else if (left) { const y = 480 - Math.max(0, fly) * (480 - (cy + R - 8)); x.save(); x.translate(cx, y); candle(WAX, fly >= 0 ? 0 : 1, t); x.restore(); }
              raf = requestAnimationFrame(step);
            };
            raf = requestAnimationFrame(step);
          });
          cancelAnimationFrame(raf); if (!f.live) return;
          if (end === 'lost') return f.card(pickOne(['That one was taken', 'Two candles, one spot', 'Fire hazard']), `Your candle hit one that was already in. You were on cake ${i + 1} of ${cakes.length}, with ${left} ${left === 1 ? 'candle' : 'candles'} to go.`);
          f.say(`Cake ${i + 1} done`);
        }
        f.card('Make a wish', '', won('hang'));
      },
    });
    return () => { f.live = false; cancelAnimationFrame(raf); };
  },

  odd(el) {
    let t; const hues = [335, 265, 24, 190, 140, 45];
    const f = frame(el, 'odd', {
      title: 'Odd one out', how: `One monster is a slightly different shade. Tap it. ${HARD.oddRounds} rounds, ${HARD.oddSeconds} seconds each.`, easyOn: 'Give me longer', easyOff: 'Back to full speed',
      async start() {
        for (let i = 0; i < HARD.oddRounds; i++) {
          f.n(`${i + 1}/${HARD.oddRounds}`);
          const cols = i < 3 ? 2 : i < 7 ? 3 : 4, rows = i < 3 ? 3 : i < 7 ? 4 : 5, n = cols * rows, odd = Math.floor(Math.random() * n), h = hues[i % hues.length];
          const gap = Math.max(5, 20 - i * 1.5) * (Math.random() < 0.5 ? 1 : -1), secs = HARD.oddSeconds * (f.easy ? 3 : 1);
          const m = (l) => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M10 14 6 3l13 6h22L54 3l-4 11q6 6 6 18v23l-7-5-6 6-6-6-7 6-7-6-6 6-6-6-7 5V32q0-12 6-18z" fill="hsl(${h} 72% ${l}%)"/><rect x="14" y="19" width="14" height="14" rx="3" fill="#fffdf2"/><rect x="32" y="19" width="14" height="14" rx="3" fill="#fffdf2"/><circle cx="22" cy="27" r="4" fill="#1d0633"/><circle cx="38" cy="27" r="4" fill="#1d0633"/><path d="M20 41q10 6 20 0" stroke="#1d0633" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
          f.play.innerHTML = `<div class="time"><i></i></div><div class="grid" style="grid-template:repeat(${rows},minmax(0,1fr))/repeat(${cols},minmax(0,1fr))">${Array.from({ length: n }, (_, k) => `<button type="button" aria-label="Monster ${k + 1}">${m(k === odd ? 55 + gap : 55)}</button>`).join('')}</div>`;
          $('.time i', f.play).animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: secs * 1000, fill: 'forwards' });
          const got = await new Promise((r) => { t = setTimeout(() => r(-1), secs * 1000); f.play.querySelectorAll('.grid button').forEach((b, k) => { b.onclick = () => r(k); }); });
          clearTimeout(t); if (!f.live) return;
          if (got !== odd) { f.play.querySelectorAll('.grid button').forEach((b, k) => { if (k !== odd) b.style.opacity = 0.15; b.onclick = null; }); $('.time', f.play).hidden = true; await wait(1100); return f.card(got < 0 ? 'Too slow' : pickOne(['They look offended', 'Not that one', 'Rude']), `You got to round ${i + 1} of ${HARD.oddRounds}.`); }
        }
        f.card('Nothing gets past you', '', won('odd'));
      },
    });
    return () => { f.live = false; clearTimeout(t); };
  },
};

// ---- the page
const dlg = $('#dlg'), stage = $('#stage'); let stop, from;
function open(name) { $('#dn').textContent = name; dlg.showModal(); document.body.style.overflow = 'hidden'; }
$('#pick').innerHTML = Object.entries(GAMES).map(([id, g]) => `<li><button type="button" data-g="${id}" style="--c:${g.colour}"><h2>${g.name}</h2><svg viewBox="0 0 64 64" aria-hidden="true">${g.icon}</svg></button></li>`).join('');
$('#pick').onclick = (e) => { from = e.target.closest('[data-g]'); if (!from) return; const id = from.dataset.g; open(''); stop = play[id](stage); };
$('#again').onclick = (e) => { const w = saved(); if (!w) return; from = e.currentTarget; open('Your win'); stage.innerHTML = `<div class="sk cups"><div class="sk-card is-won"><h3>You did it</h3><div class="sk-win">${prizeHTML()}</div></div></div>`; };
$('#shut').onclick = () => dlg.close();
dlg.onclose = () => { stop?.(); stop = null; stage.innerHTML = ''; document.body.style.overflow = ''; from?.focus(); };
showSaved();
}
