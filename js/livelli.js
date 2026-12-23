// LIVELLI: elenco e lettura delle mappe scritte a caratteri in dati/livelloN.js
import livello1 from './dati/livello1.js';
import livello2 from './dati/livello2.js';
import livello3 from './dati/livello3.js';
import livello4 from './dati/livello4.js';
import livello5 from './dati/livello5.js';
import { PERSONAGGI } from './dati/personaggi.js';
import { SOLIDO, PIATTAFORMA, RACK, ARREDO, VUOTO, TILE } from './fisica.js';

export const LIVELLI = { 1: livello1, 2: livello2, 3: livello3, 4: livello4, 5: livello5 };
export const QUANTI = 5;
const SCHERMO = 17; // 17 caselle da 16 px = altezza dello schermo

/** Colleghi da liberare: chi sta giocando non può essere anche legato alla scrivania, quindi viene sostituito. */
export function colleghiDi(dati, chi) {
  const usati = new Set(Object.values(dati.colleghi).map((c) => c.chi)), libero = Object.keys(PERSONAGGI).find((p) => !usati.has(p) && p !== chi);
  return Object.fromEntries(Object.entries(dati.colleghi).map(([k, c]) => [k, c.chi === chi ? { ...c, chi: libero } : c]));
}

const NEMICI = { c: 'cliente', b: 'bug', v: 'valigetta', d: 'drone', t: 'stampante' };
export const ARREDI = {
  s: { tipo: 'scatola', l: 1, a: 1, hp: 2 }, S: { tipo: 'scatolone', l: 2, a: 2, hp: 5 },
  T: { tipo: 'scrivania', l: 3, a: 1, hp: 5 }, m: { tipo: 'monitor', l: 1, a: 1, hp: 2 },
};

/**
 * Trasforma le sezioni di un livello in caselle + elenco di cose da far comparire.
 * Una sezione può essere più alta dello schermo (la telecamera sale) e avere una `quota`: di quante caselle è rialzata.
 */
export function leggiLivello(dati, chi) {
  const colleghi = colleghiDi(dati, chi);
  const sezioni = dati.sezioni.map((s) => {
    const r = s.mappa.split('\n').map((x) => x.trimEnd()).filter((x) => x.length);
    const l = Math.max(...r.map((x) => x.length));
    while (r.length < SCHERMO) r.unshift('');
    return { nome: s.nome, l, quota: s.quota || 0, righe: r.map((x) => x.padEnd(l, '.')) };
  });
  const RIGHE = Math.max(...sezioni.map((s) => s.quota + s.righe.length));
  const L = sezioni.reduce((a, s) => a + s.l, 0), caselle = new Uint8Array(L * RIGHE), cose = [];
  let arena = 0, partenza = { x: 120, y: 224 }, x0 = 0;
  for (const s of sezioni) {
    const n = s.righe.length, cima = RIGHE - s.quota - n; // riga della mappa generale dove comincia la sezione
    s.x = x0 * TILE; s.fondo = (RIGHE - s.quota) * TILE; s.camGiu = s.fondo - SCHERMO * TILE; s.camSu = cima * TILE;
    for (let k = 0; k < s.l; k++) if (s.righe[n - 1][k] === '#') for (let ty = RIGHE - s.quota; ty < RIGHE; ty++) caselle[ty * L + x0 + k] = SOLIDO; // sotto una sezione rialzata è tutto pieno
    for (let j = 0; j < n; j++) for (let k = 0; k < s.l; k++) {
      const ty = cima + j;
      const c = s.righe[j][k], tx = x0 + k, i = ty * L + tx, x = tx * TILE + 8, y = (ty + 1) * TILE;
      if (c === '.' || c === ' ') continue;
      if (c === '#') caselle[i] = SOLIDO; else if (c === '=') caselle[i] = PIATTAFORMA; else if (c === 'H') caselle[i] = RACK;
      else if (NEMICI[c]) cose.push({ cosa: 'nemico', tipo: NEMICI[c], x, y });
      else if (ARREDI[c]) {
        const a = ARREDI[c];
        cose.push({ cosa: 'arredo', ...a, tx, ty: ty - a.a + 1, x: tx * TILE + (a.l * TILE) / 2, y });
        for (let j = 0; j < a.a; j++) for (let q = 0; q < a.l; q++) caselle[(ty - j) * L + tx + q] = ARREDO;
      } else if (c >= '1' && c <= '9') { const d = colleghi[c]; if (!d) throw new Error(`Collega ${c} non definito`); cose.push({ cosa: 'collega', id: c, ...d, x, y }); }
      else if (c === 'P') partenza = { x, y };
      else if (c === 'K') cose.push({ cosa: 'checkpoint', x, y });
      else if (c === 'A') { const d = dati.arene[arena++]; if (!d) throw new Error('Manca una voce in "arene"'); cose.push({ cosa: 'arena', dati: d, x, y }); }
      else if (c === 'Z') cose.push({ cosa: 'miniboss', x, y }); else if (c === 'X') cose.push({ cosa: 'boss', x, y });
      else if (c === 'L') cose.push({ cosa: 'molla', x, y });
      else if (c === 'M') cose.push({ cosa: 'mezzo', x, y }); else if (c === 'F') cose.push({ cosa: 'fiammata', x, y, sfasa: (tx * 37) % 170 });
      else if (c === 'g') cose.push({ cosa: 'oggetto', tipo: 'granate', x, y }); else if (c === 'o') cose.push({ cosa: 'oggetto', tipo: 'moneta', x, y });
      else if (c === 'B') cose.push({ cosa: 'oggetto', tipo: 'brioche', x, y });
      else throw new Error(`Sezione "${s.nome}": simbolo sconosciuto "${c}"`);
    }
    x0 += s.l;
  }
  cose.sort((a, b) => a.x - b.x);
  return { L, righe: RIGHE, caselle, cose, partenza, sezioni, VUOTO };
}
