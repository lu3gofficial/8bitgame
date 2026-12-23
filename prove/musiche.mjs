// Controlla le musiche: note valide e canali della stessa lunghezza.
import { MUSICHE } from '../js/dati/musiche.js';
let male = 0;
for (const [n, m] of Object.entries(MUSICHE)) {
  const canali = Object.entries(m).filter(([, v]) => typeof v === 'string'), lung = {};
  for (const [c, v] of canali) { const p = v.replace(/\|/g, ' ').trim().split(/\s+/); lung[c] = p.length; const brutte = p.filter((q) => !(c === 'batteria' ? /^[KSh.HOo-]$/ : /^([A-G]#?\d|[.-])$/).test(q)); if (brutte.length) { male++; console.log(n, c, 'note non valide', [...new Set(brutte)]); } }
  const v = Object.values(lung); if (v.some((q) => q % 16 || Math.max(...v) % q)) { male++; console.log(n, 'lunghezze diverse', lung); }
  console.log(n.padEnd(10), m.bpm, 'bpm', JSON.stringify(lung), Math.round((Math.max(...v) * 15) / m.bpm) + ' s');
}
process.exit(male ? 1 : 0);
