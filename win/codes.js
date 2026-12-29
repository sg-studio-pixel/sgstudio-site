// One-time win codes. The check letters catch typos and made-up codes.
const winCodes = (() => {
  const L = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', IDS = ['cake', 'ball', 'hang', 'odd'], START = Date.UTC(2026, 11, 1);
  const PETS = ['YETI', 'GOBLIN', 'PICKLE', 'BADGER', 'NOODLE', 'PIGEON', 'CRUMPET', 'TURNIP', 'WOBBLE', 'TROMBONE', 'CUSTARD', 'BISCUIT', 'TEAPOT', 'GRAVY', 'SPATULA', 'MOUSTACHE'];
  const mix = (s) => { let h = 2166136261; for (const c of 'furry green monster:' + s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ (h >>> 16)) >>> 0; };
  const put = (n, k) => { let s = ''; while (k--) { s = L[n % 32] + s; n = Math.floor(n / 32); } return s; };
  const take = (s) => [...s].reduce((n, c) => n * 32 + L.indexOf(c), 0);
  const seal = (body) => { const h = mix(body); return put(h % 32768, 3); };
  const show = (body) => { const t = body + seal(body); return `${PETS[mix('pet' + body) % 16]}-${t.slice(0, 5)}-${t.slice(5)}`; };
  return {
    make(id, when = new Date()) {
      const day = Math.floor((Date.UTC(when.getFullYear(), when.getMonth(), when.getDate()) - START) / 864e5), r = crypto.getRandomValues(new Uint32Array(1))[0] % 2097152;
      return show(put(((IDS.indexOf(id) * 4096) + (day & 4095)) * 2097152 + r, 7)); // 2 + 12 + 21 bits
    },
    read(text) {
      const t = String(text).toUpperCase().replace(/[^0-9A-Z]/g, '').slice(-10).replace(/O/g, '0').replace(/[IL]/g, '1');
      if (t.length < 10 || [...t].some((c) => !L.includes(c)) || seal(t.slice(0, 7)) !== t.slice(7)) return null;
      const n = Math.floor(take(t.slice(0, 7)) / 2097152);
      return { code: show(t.slice(0, 7)), key: t, game: IDS[Math.floor(n / 4096)], day: new Date(START + (n % 4096) * 864e5) };
    },
  };
})();
