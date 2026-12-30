// One-time win codes that read as a silly sentence, such as SOGGY YETI STOLE MY HAUNTED TROUSERS 17.
const winCodes = (() => {
  const w = (s) => s.trim().toUpperCase().split(/\s+/);
  const WHAT = w('soggy smug furry grumpy sleepy feral polite nosy wobbly sneaky dusty crispy jolly daft bossy clumsy moody posh rowdy shy itchy greedy giddy bald ancient tiny giant lazy famous angry baffled bored brave chatty cheeky confused cosmic dizzy dramatic fancy fluffy frozen gloomy grubby hairy hungry invisible jazzy lonely loud lucky magic musical mystery nervous noisy purple retired royal rusty salty shiny silly spooky');
  const WHO = w('yeti goblin badger pigeon walrus wizard hamster ghost llama otter pirate robot vampire penguin turnip potato gnome dragon moose parrot lobster ferret hedgehog camel octopus panda sloth beaver weasel goose donkey zombie mermaid unicorn dentist plumber duchess viking ninja astronaut baker cactus toaster kettle sausage crumpet pickle noodle biscuit alien monster troll ogre fairy puffin newt squid toad rhino gorilla emu yak crab swan');
  const DID = w('stole ate hid borrowed buried painted ironed sold lost juggled knitted hugged married sued tickled polished washed framed fried toasted dropped chased kidnapped insulted ignored adopted boiled microwaved parked taught worshipped upstaged');
  const KIND = w('haunted lukewarm emotional suspicious backup inflatable wooden glittery borrowed cursed edible electric elderly enormous expensive favourite floppy forbidden foreign pretend fragile frosty golden heroic holy hopeless illegal imaginary jealous knitted leaky left legendary stripy magnetic mediocre medieval melted miniature moral musty novelty organic overdue paper plastic pointless portable prize rented rubber secret sentimental silent singing sparkly spare squeaky tartan trendy underwater unpaid velvet wonky');
  const THING = w('trousers teapot sandwich moustache wardrobe trombone custard lampshade slippers spatula ladder wheelbarrow toothbrush umbrella sofa bagpipes caravan homework birthday passport eyebrow shed socks gravy lasagne trampoline cardigan doorbell pudding bicycle lawnmower wig banjo cheese hoover handbag elbow kneecap pillow bathtub curtains fridge kazoo tambourine wellies pyjamas porridge omelette sandcastle scarf hammock waffle marmalade remote ukulele snorkel stapler tractor tuba violin yoghurt bungalow canoe carpet');
  const LISTS = [WHAT, WHO, DID, KIND, THING], IDS = ['cake', 'ball', 'hang', 'odd'], START = Date.UTC(2026, 11, 1);
  const M = 2 ** 25, K = 20903717, inv = (() => { let x = 1; for (let i = 0; i < 6; i++) x = Number((BigInt(x) * (2n - BigInt(K) * BigInt(x))) & BigInt(M - 1)); return x; })();
  const times = (a, b) => Number((BigInt(a) * BigInt(b)) & BigInt(M - 1));
  // shuffles the numbers, so two wins on the same day don't share the same words
  const stir = (n) => { for (let i = 0; i < 3; i++) { n = times(n, K); n ^= n >>> 13; } return n; };
  const unstir = (n) => { for (let i = 0; i < 3; i++) { n ^= n >>> 13; n = times(n, inv); } return n; };
  const seal = (n) => { let h = 2166136261; for (const c of 'open neon door:' + n) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) % 1024; };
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
    make(id, when = new Date()) {
      const day = Math.floor((Date.UTC(when.getFullYear(), when.getMonth(), when.getDate()) - START) / 864e5), r = crypto.getRandomValues(new Uint32Array(1))[0] % 2048;
      return say(stir((IDS.indexOf(id) * 4096 + (day & 4095)) * 2048 + r)); // 2 + 12 + 11 bits
    },
    read(text) {
      const t = String(text).toUpperCase().match(/[A-Z]+|\d+/g) || [], m = t.indexOf('MY'), words = t.filter((_, i) => i !== m), num = Number(words[5]) - 11;
      if (words.length !== 6 || !(num >= 0 && num < 64)) return null;
      const at = LISTS.map((l, i) => find(l, words[i])); if (at.includes(-1)) return null;
      let n = 0; for (let i = 4; i >= 0; i--) n = n * LISTS[i].length + at[i];
      n = n * 64 + num; const p = Math.floor(n / 1024); if (p >= M || n % 1024 !== seal(p)) return null;
      const v = unstir(p), g = Math.floor(v / 2048);
      return { code: say(p), key: 'w' + p, game: IDS[Math.floor(g / 4096)], day: new Date(START + (g % 4096) * 864e5) };
    },
    lists: LISTS,
  };
})();
