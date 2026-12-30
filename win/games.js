{
// How hard each game is. Bigger numbers mean fewer winners.
const HARD = { cakeLayers: 12, ballRounds: 7, pictures: 5, oddRounds: 12, oddSeconds: 7 };

const $ = (s, r = document) => r.querySelector(s);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const GAMES = {
  cake: { name: 'Stack the cake', colour: '#ffd36a', icon: '<path d="M8 58h48v-9H8z" fill="#fffdf2"/><path d="M13 49h38V37H13z" fill="#a00f38"/><path d="M18 37h31V26H18z" fill="#ff5c9f"/><path d="M15 26h28V15H15z" fill="#fffdf2"/><circle cx="29" cy="10" r="5" fill="#a00f38"/>' },
  ball: { name: 'Find the ball', colour: '#ff9cc4', icon: '<path d="M8 54 13 22h14l5 32z" fill="#7a2fd0"/><path d="M36 46 38 14h14l8 30z" fill="#0a5f80"/><circle cx="47" cy="52" r="6" fill="#bfff00" stroke="#1d0633" stroke-width="2"/>' },
  hang: { name: 'Hang it straight', colour: '#00e5ff', icon: '<g transform="rotate(-13 32 34)"><rect x="11" y="14" width="42" height="40" fill="#1d0633"/><rect x="17" y="20" width="30" height="28" fill="#ff8a3d"/><rect x="23" y="27" width="7" height="7" fill="#fff"/><rect x="34" y="27" width="7" height="7" fill="#fff"/></g>' },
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
    const spot = [18, 50, 82], tones = ['#ff5c9f', '#ffd36a', '#4cc9e0'];
    const f = frame(el, 'cups', {
      title: 'Find the ball', how: `Watch the ball, follow the cup. It gets faster. Find it ${HARD.ballRounds} times in a row.`, easyOn: 'Slow it down', easyOff: 'Back to full speed',
      async start() {
        for (let round = 1; round <= HARD.ballRounds; round++) {
          f.n(`${round}/${HARD.ballRounds}`);
          const ball = Math.floor(Math.random() * 3); let slot = [0, 1, 2];
          f.play.innerHTML = '<div class="cups-table"></div><p class="ask" hidden>Which one?</p>' + slot.map((c) => `<button type="button" class="cup" disabled style="left:${spot[c]}%" aria-label="Cup ${c + 1}">${c === ball ? '<i class="ball"></i>' : ''}<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M22 8h56l16 90a4 4 0 0 1-4 5H10a4 4 0 0 1-4-5z" fill="${tones[c]}"/><path d="M22 8h15L27 103H10a4 4 0 0 1-4-5z" fill="#fff" opacity=".28"/><path d="M8.500 84h83l2.500 14a4 4 0 0 1-4 5H10a4 4 0 0 1-4-5z" fill="#1d1030" opacity=".22"/></svg></button>`).join('');
          const cups = [...f.play.querySelectorAll('.cup')], dot = $('.ball', f.play);
          await wait(250); cups[ball].classList.add('up'); await wait(950); cups[ball].classList.remove('up'); await wait(380);
          if (!f.live) return; dot.hidden = true;
          const time = Math.max(170, 480 - round * 42) * (f.easy ? 1.8 : 1);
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

  hang(el) {
    const art = [['frog.webp', 'Frog'], ['puppet.webp', 'Puppet'], ['ghosts.webp', 'Ghosts'], ['butterflies.webp', 'Butterflies'], ['watcher.webp', 'The one with all the eyes']];
    const f = frame(el, 'hang', {
      title: 'Hang it straight', how: `${HARD.pictures} of my drawings, all wonky. Slide until each one's straight. I get pickier as you go.`, easyOn: 'Be less picky', easyOff: 'Be picky again',
      async start() {
        for (let i = 0; i < HARD.pictures; i++) {
          f.n(`${i + 1}/${HARD.pictures}`);
          const limit = Math.max(1, 2.8 - i * 0.4) * (f.easy ? 2 : 1), [src, name] = art[i % art.length];
          // straight sits somewhere different on the slider each time, so the middle is no help
          let zero = 0; while (Math.abs(zero) < 5) zero = Math.random() * 32 - 16;
          f.play.innerHTML = `<div class="pic"><img src="${src}" alt="${name}"></div><div class="ctl"><input type="range" min="-25" max="25" step="0.1" value="0" aria-label="Tilt the picture"><button type="button">That's straight</button></div>`;
          const pic = $('.pic', f.play), s = $('input', f.play), tilt = () => +s.value - zero, draw = () => { pic.style.transform = `rotate(${tilt()}deg)`; };
          s.oninput = draw; draw(); s.focus({ preventScroll: true });
          await new Promise((r) => { $('button', f.play).onclick = r; }); if (!f.live) return;
          s.disabled = true; const off = Math.abs(tilt());
          if (off > limit) { pic.style.transition = 'transform .5s cubic-bezier(.5,0,.9,.4)'; pic.style.transform = calm() ? pic.style.transform : `translateY(160%) rotate(${tilt() * 5}deg)`; await wait(700); return f.card(pickOne(['And it fell off', 'Mind the frame', 'Is the floor wonky?']), `You were ${off.toFixed(1)}° out on picture ${i + 1}.`); }
          f.say('Straight'); pic.style.boxShadow = '0 0 0 8px #bfff00'; await wait(550); if (!f.live) return;
        }
        f.card('Dead straight', '', won('hang'));
      },
    });
    return () => { f.live = false; };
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
