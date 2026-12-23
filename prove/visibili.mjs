// 1) Ogni ostacolo solido deve vedersi PRIMA di essere colpito. 2) Nessun disegno con coordinate non valide in partite intere.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const URLB = process.env.URLB || 'http://localhost:8123/8bitgame';
const LIV = +process.argv[2] || 1, B = await chromium.launch(), p = await B.newPage({ viewport: { width: 960, height: 540 } }); let male = 0; p.on('pageerror', (e) => { male++; console.log('ERRORE', e.message); });
await p.goto(URLB + '/index.html?debug=1&livelli=tutti'); await p.waitForTimeout(400);
const r = await p.evaluate(async (LIV) => {
  const G = gioco, ctx = document.querySelector('#schermo').getContext('2d'), P = CanvasRenderingContext2D.prototype, brutti = {};
  for (const f of ['drawImage', 'fillRect']) { const o = P[f]; P[f] = function (...a) { if (a.some((v, i) => (f === 'drawImage' && i === 0 ? !v : !Number.isFinite(v)))) { const k = f + ' ' + new Error().stack.split('\n').slice(2, 4).map((q) => q.trim().replace(/\(?http.*\/js\//, '').replace(/\)$/, '')).join(' < '); brutti[k] = (brutti[k] || 0) + 1; } return o.apply(this, a); }; }
  G.ferma(true); G.scegli('andrea', LIV); G.gioca(); let m = G.mondo; const esiti = [];
  m.giocatore.disegna = () => {}; m.effetti.disegna = () => {}; m.effetti.disegnaTesti = () => {};
  const foto = () => { m.disegna(ctx); return ctx.getImageData(0, 0, 480, 270).data; };
  const lum = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
  for (const a of [...m.arredi]) { m.cam.x = Math.max(0, a.x - 240); { const s = m.sezione(a.x); m.cam.y = Math.max(s.camSu, Math.min(s.camGiu, a.y - 180)); } const con = foto(), tutti = m.arredi; m.arredi = tutti.filter((q) => q !== a); const senza = foto(); m.arredi = tutti;
    let n = 0, tot = 0; for (let y = a.y - a.a * 16; y < a.y; y++) for (let x = a.x - a.l * 8; x < a.x + a.l * 8; x++) { const i = ((y - Math.round(m.cam.y)) * 480 + Math.floor(x - Math.round(m.cam.x))) * 4; tot++; if (Math.abs(lum(con, i) - lum(senza, i)) > 12) n++; }
    esiti.push({ tipo: a.tipo, casella: a.tx, visibile: Math.round((n / tot) * 100) }); }
  const { creaRobot } = await import('./prove/robot.js'); let vittorie = 0;
  for (let k = 0; k < 1; k++) { G.gioca(); const R = creaRobot(G); for (let i = 0; i < 60 * 60 * 12; i++) { R.passo(); if (i % 2 === 0) G.disegna(); if (G.scena === 'fine') G.gioca(G.mondo.salvato || G.mondo.ripresa); if (G.scena === 'vittoria') { vittorie++; break; } } }
  return { esiti, brutti, vittorie };
}, LIV);
for (const e of r.esiti) if (e.visibile < 50) { male++; console.log('NON SI VEDE', JSON.stringify(e)); }
console.log('livello', LIV, 'ostacoli:', r.esiti.length, 'visibilità minima:', Math.min(...r.esiti.map((e) => e.visibile)) + '%', JSON.stringify(r.esiti.reduce((a, e) => ({ ...a, [e.tipo]: Math.min(a[e.tipo] ?? 100, e.visibile) }), {})));
console.log('disegni non validi:', JSON.stringify(r.brutti), 'vittorie', r.vittorie); if (male || Object.keys(r.brutti).length) process.exitCode = 1;
await B.close();
