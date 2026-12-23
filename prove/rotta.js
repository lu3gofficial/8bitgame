// Mappa dei punti in cui si può stare in piedi e dei salti possibili. La usano percorsi.mjs (controllo dei livelli) e il robot.
// Un salto normale sale 3 caselle, il trampolino 7; in orizzontale si va da 3 (salendo) a 5 caselle (scendendo).
export function passaggi(l) {
  const { L, righe: H, caselle } = l;
  const c = (x, y) => (x < 0 || x >= L ? 1 : y < 0 || y >= H ? 0 : caselle[y * L + x]);
  const pieno = (x, y) => c(x, y) === 1 || c(x, y) === 3; // gli arredi si rompono
  const appoggio = (x, y) => [1, 2, 3].includes(c(x, y)) && !pieno(x, y - 1) && !pieno(x, y - 2) && !pieno(x, y - 3);
  const molle = new Set(l.cose.filter((o) => o.cosa === 'molla').map((o) => Math.floor(o.x / 16) + ',' + Math.round(o.y / 16)));
  /** Dove si arriva da (x, y): [x, y, costo] */
  const vicini = (x, y) => {
    const esce = [], molla = molle.has(x + ',' + y), su = molla ? 7 : 3;
    for (let dx = -5; dx <= 5; dx++) for (let dy = -su; dy <= 40; dy++) { // dy < 0 = più in alto
      const max = dy <= -3 && !molla ? 3 : dy < 0 ? 4 : 5; if (Math.abs(dx) > max || (!dx && !dy) || !appoggio(x + dx, y + dy)) continue;
      const cima = Math.min(y, y + dy) - (dy >= 0 ? 2 : 0); let ok = true; // la strada non attraversa muri pieni
      for (let q = Math.min(cima, y - 1); q < y && ok; q++) if (pieno(x, q)) ok = dy >= 0 && !pieno(x, y - 1) && !pieno(x, y - 2) && q < y - 2;
      for (let k = 1; k <= Math.abs(dx) && ok; k++) { const xx = x + Math.sign(dx) * k, liv = Math.min(y, y + dy); if (pieno(xx, liv - 1) && pieno(xx, liv - 2)) ok = false; if (dy > 0) for (let q = liv - 1; q < y + dy && k === Math.abs(dx); q++) if (pieno(xx, q)) ok = false; }
      if (ok) esce.push([x + dx, y + dy, dy === 0 && Math.abs(dx) === 1 ? 1 : Math.abs(dx) * 1.2 + (dy < 0 ? 3 - dy * 1.5 : dy > 0 ? 3 + dy * 0.6 : 5) + (dy < 0 && Math.abs(dx) === 0 ? 0 : 0.5)]);
    }
    return esce;
  };
  return { c, pieno, appoggio, vicini, molle };
}
/** Tutti i punti raggiungibili partendo da (x, y). */
export function raggiungibili(p, x, y) {
  const visti = new Set([x + ',' + y]), coda = [[x, y]];
  while (coda.length) { const [a, b] = coda.pop(); for (const [q, r] of p.vicini(a, b)) { const k = q + ',' + r; if (!visti.has(k)) { visti.add(k); coda.push([q, r]); } } }
  return visti;
}
/** Per ogni punto fra le colonne x0 e x1, la prossima mossa per arrivare alla colonna x1. */
export function rotta(l, x0, x1) {
  const p = passaggi(l), nodi = [], entra = new Map(), dist = new Map(), poi = new Map();
  for (let x = Math.max(0, x0); x <= Math.min(l.L - 1, x1); x++) for (let y = 0; y < l.righe; y++) if (p.appoggio(x, y)) nodi.push([x, y]);
  for (const [x, y] of nodi) for (const [a, b, k] of p.vicini(x, y)) { const c = a + ',' + b; if (!entra.has(c)) entra.set(c, []); entra.get(c).push([x + ',' + y, k]); }
  const coda = []; for (const [x, y] of nodi) if (x === x1) { dist.set(x + ',' + y, 0); coda.push([0, x + ',' + y]); }
  while (coda.length) { coda.sort((a, b) => b[0] - a[0]); const [d, k] = coda.pop(); if (d > dist.get(k)) continue; for (const [da, costo] of entra.get(k) || []) if (d + costo < (dist.get(da) ?? 1e9)) { dist.set(da, d + costo); poi.set(da, k); coda.push([d + costo, da]); } }
  return { poi, molle: p.molle, casella: p.c };
}
