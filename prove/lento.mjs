// Fluidità con processore rallentato: il robot gioca in tempo reale, si contano i fotogrammi in ritardo. Uso: node lento.mjs <livello> [fattore] [casella]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const URLB = process.env.URLB || 'http://localhost:8123/8bitgame';
const LIV = +process.argv[2] || 1, K = +process.argv[3] || 4, X = +process.argv[4] || 0, B = await chromium.launch(), c = await B.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }), p = await c.newPage();
await p.goto(URLB + '/index.html?debug=1&livelli=tutti'); await p.waitForTimeout(600);
const s = await c.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: K });
await p.evaluate((n) => { gioco.scegli('arianna', n); gioco.livelli(); gioco.menu.voci[n - 1].fai(); }, LIV); const t9 = Date.now(); await p.waitForFunction(() => gioco.scena === 'gioco'); console.log('presentazione', Date.now() - t9, 'ms');
const r = await p.evaluate(async (X) => {
  const { creaRobot } = await import('./prove/robot.js'); const G = window.gioco; G.ferma(true); G.gioca(); if (X) { const s = G.mondo.sezione(X * 16); G.gioca({ x: X * 16, y: s.fondo - 48, tempo: 0, liberati: [] }); } G.mondo.giocatore.vite = 99;
  const R = creaRobot(G), t0 = performance.now(), d = [], lav = []; let u = t0;
  await new Promise((ok) => { const f = (o) => { d.push(o - u); u = o; const a = performance.now(); R.passo(); if (G.mondo) G.disegna(); lav.push(performance.now() - a); performance.now() - t0 < 12000 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
  d.shift(); lav.sort((a, b) => a - b); return { fps: +(1000 / (d.reduce((a, b) => a + b) / d.length)).toFixed(1), lavoroMedio: +(lav.reduce((a, b) => a + b) / lav.length).toFixed(2), p99: +lav[Math.floor(lav.length * 0.99)].toFixed(1), max: +lav.at(-1).toFixed(1), peggiori: d.map((q, i) => [Math.round(q), Math.round(i / 60)]).sort((a, b) => b[0] - a[0]).slice(0, 5).join(' '), inRitardo: d.filter((q) => q > 25).length, di: d.length };
}, X);
console.log(`rallentato x${K}, casella ${X}:`, JSON.stringify(r)); await B.close();
