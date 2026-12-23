// Controlla senza browser che ogni livello sia percorribile: buche e dislivelli alla portata del salto, colleghi raggiungibili.
import { LIVELLI, leggiLivello } from '../js/livelli.js';
import { passaggi, raggiungibili } from './rotta.js';
let guai = 0;
for (const n of Object.keys(LIVELLI)) {
  const l = leggiLivello(LIVELLI[n], 'vincenzo'), { L, righe: H } = l, p = passaggi(l);
  const visti = raggiungibili(p, Math.floor(l.partenza.x / 16), Math.round(l.partenza.y / 16));
  const arriva = (o) => { const x = Math.floor(o.x / 16), y = Math.round(o.y / 16); for (let q = -1; q <= 1; q++) for (let k = 0; k < 30; k++) if (visti.has(x + q + ',' + (y + k))) return k < 3; return false; };
  for (const o of l.cose) if (['collega', 'boss', 'miniboss', 'checkpoint', 'arena', 'mezzo'].includes(o.cosa) && !arriva(o)) { guai++; console.log(`livello ${n}: ${o.cosa} ${o.chi || ''} non raggiungibile alla casella ${Math.floor(o.x / 16)}`); }
  const quanti = (t) => l.cose.filter((o) => o.cosa === t).length;
  console.log(`livello ${n}: ${L} caselle, alto ${H}, colleghi ${quanti('collega')}, backup ${quanti('checkpoint')}, nemici ${quanti('nemico')}, arene ${quanti('arena')}`);
}
process.exit(guai ? 1 : 0);
