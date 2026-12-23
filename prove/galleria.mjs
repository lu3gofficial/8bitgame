// Fotografa ogni attacco di mini-boss e boss di un livello. Uso: node galleria.mjs <livello> <cartella> [mini|boss]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const n = +process.argv[2] || 1, out = process.argv[3] || '.', chi = process.argv[4], URLB = process.env.URLB || 'http://localhost:8123/8bitgame';
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); let male = 0;
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) { male++; console.log('[console]', m.text()); } }); p.on('pageerror', (e) => { male++; console.log('ERRORE', e.stack); });
await p.goto(URLB + '/index.html?debug=1&livelli=tutti'); await p.waitForTimeout(600);
for (const quale of ['mini', 'boss']) { if (chi && chi !== quale) continue;
  await p.evaluate(([k, q]) => { const G = gioco; G.ferma(true); G.scegli('arianna', k); G.gioca(); const sez = G.mondo.sezioni.filter((s) => (q === 'mini' ? s.nome === 'Mini-boss' : s.nome === 'Boss'))[0];
    G.gioca({ x: sez.x + 40, y: sez.fondo - 48, tempo: 0, liberati: [] }); const g = G.mondo.giocatore; g.colpisci = () => false; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyD' })); let i = 0; while (!G.mondo.boss && i++ < 900) { G.passo(); if (G.mondo.giocatore.x > sez.x + 300) break; } dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyD' }));
    for (let j = 0; j < 900 && (!G.mondo.boss || G.mondo.boss.entrata > 0); j++) { G.passo(); } g.x = sez.x + 180; }, [n, quale]);
  const fasi = await p.evaluate(() => gioco.mondo.boss?.vita?.length || 0); let i = 0; console.log(n, quale, 'fasi', fasi);
  for (let f = 0; f < fasi; f++) {
    const quanti = await p.evaluate((k) => { const B = gioco.mondo.boss; B.fase = k; B.dopoCambio(gioco.mondo); B.at = null; B.attesa = 999; for (let j = 0; j < 30; j++) gioco.passo(); return B.attacchi().map((a) => a.prim); }, f); console.log(' fase', f, quanti.join(' '));
    for (let q = 0; q < quanti.length; q++) for (const quando of [0.5, 1.35]) {
      await p.evaluate(([k, c, prima]) => { const G = gioco, m = G.mondo, B = m.boss; if (prima) { m.fumetti = []; m.nemici = []; B.onde = []; B.x = B.casa; B.at = { p: 0, ...B.attacchi()[k], t: 0 }; } const T = Math.round(B.pre * (prima ? c : 0.85)); B.vita[B.fase] = 80; for (let j = 0; j < T && B.at; j++) G.passo(); G.disegna(); }, [q, quando, quando < 1]);
      await p.screenshot({ path: `${out}/b${n}${quale}_${String(i++).padStart(2, '0')}.png` });
    }
  }
}
console.log('errori', male); await b.close();
