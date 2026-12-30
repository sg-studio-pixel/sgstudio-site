// One-time win codes that read as a silly sentence, such as SOGGY YETI STOLE MY HAUNTED TROUSERS 17.
const winCodes = (() => {
  const w = (s) => s.trim().toUpperCase().split(/\s+/);
  const WHAT = w('soggy smug furry grumpy sleepy feral polite nosy wobbly sneaky dusty crispy jolly daft bossy clumsy moody posh rowdy shy itchy greedy giddy bald ancient tiny giant lazy famous angry baffled bored brave chatty cheeky confused cosmic dizzy dramatic fancy fluffy frozen gloomy grubby hairy hungry invisible jazzy lonely loud lucky magic musical mystery nervous noisy purple retired royal rusty salty shiny silly spooky');
  const WHO = w('yeti goblin badger pigeon walrus wizard hamster ghost llama otter pirate robot vampire penguin turnip potato gnome dragon moose parrot lobster ferret hedgehog camel octopus panda sloth beaver weasel goose donkey zombie mermaid unicorn dentist plumber duchess viking ninja astronaut baker cactus toaster kettle sausage crumpet pickle noodle biscuit alien monster troll ogre fairy puffin newt squid toad rhino gorilla emu yak crab swan');
  const DID = w('stole ate hid borrowed buried painted ironed sold lost juggled knitted hugged married sued tickled polished washed framed fried toasted dropped chased kidnapped insulted ignored adopted boiled microwaved parked taught worshipped upstaged');
  const KIND = w('haunted lukewarm emotional suspicious backup inflatable wooden glittery borrowed cursed edible electric elderly enormous expensive favourite floppy forbidden foreign pretend fragile frosty golden heroic holy hopeless illegal imaginary jealous knitted leaky left legendary stripy magnetic mediocre medieval melted miniature moral musty novelty organic overdue paper plastic pointless portable prize rented rubber secret sentimental silent singing sparkly spare squeaky tartan trendy underwater unpaid velvet wonky');
  const THING = w('trousers teapot sandwich moustache wardrobe trombone custard lampshade slippers spatula ladder wheelbarrow toothbrush umbrella sofa bagpipes caravan homework birthday passport eyebrow shed socks gravy lasagne trampoline cardigan doorbell pudding bicycle lawnmower wig banjo cheese hoover handbag elbow kneecap pillow bathtub curtains fridge kazoo tambourine wellies pyjamas porridge omelette sandcastle scarf hammock waffle marmalade remote ukulele snorkel stapler tractor tuba violin yoghurt bungalow canoe carpet');
  const LISTS = [WHAT, WHO, DID, KIND, THING], M = 2 ** 25;
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
  const seal = (n) => hash('one email, one door:' + n) % 1024;
  // the same person's address always comes out the same: capitals, spaces, +tags and Gmail's dots don't count
  const tidy = (e) => { let [a, d] = String(e).trim().toLowerCase().split('@'); if (!d) return ''; a = a.split('+')[0]; if (d === 'googlemail.com') d = 'gmail.com'; if (d === 'gmail.com') a = a.replaceAll('.', ''); return a + '@' + d; };
  const forEmail = (e) => hash('knock knock:' + tidy(e)) % M;
  const say = (p) => {
    let n = p * 1024 + seal(p); const out = [];
    const num = n % 64; n = Math.floor(n / 64);
    for (const l of LISTS) { out.push(l[n % l.length]); n = Math.floor(n / l.length); }
    return `${out[0]} ${out[1]} ${out[2]} MY ${out[3]} ${out[4]} ${num + 11}`;
  };
  const far = (a, b) => { let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = q; } return r[b.length]; };
  // forgives a spelling slip or two in each word
  const find = (list, t) => { const e = list.indexOf(t); if (e >= 0) return e; const s = list.map((x, i) => [far(x, t), i]).sort((a, b) => a[0] - b[0]); return s[0][0] <= (t.length > 5 ? 2 : 1) && s[0][0] < s[1][0] ? s[0][1] : -1; };
  return {
    // one email, one code: the same address always gets the same sentence
    make: (email) => say(forEmail(email)),
    belongs: (c, email) => c.p === forEmail(email),
    tidy,
    read(text) {
      const t = String(text).toUpperCase().match(/[A-Z]+|\d+/g) || [], m = t.indexOf('MY'), words = t.filter((_, i) => i !== m), num = Number(words[5]) - 11;
      if (words.length !== 6 || !(num >= 0 && num < 64)) return null;
      const at = LISTS.map((l, i) => find(l, words[i])); if (at.includes(-1)) return null;
      let n = 0; for (let i = 4; i >= 0; i--) n = n * LISTS[i].length + at[i];
      n = n * 64 + num; const p = Math.floor(n / 1024); if (p >= M || n % 1024 !== seal(p)) return null;
      return { code: say(p), key: 'e' + p, p };
    },
    lists: LISTS,
  };
})();
