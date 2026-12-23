// Fotografa ogni sezione di un livello con tutti i nemici accesi. Uso: node panorami.mjs <livello> <cartella>
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const n = +process.argv[2] || 1, out = process.argv[3] || '.', URLB = process.env.URLB || 'http://localhost:8123/8bitgame';
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); let male = 0;
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) { male++; console.log('[console]', m.text()); } }); p.on('pageerror', (e) => { male++; console.log('ERRORE', e.stack); });
await p.goto(URLB + '/index.html?debug=1&livelli=tutti'); await p.waitForTimeout(600);
const viste = await p.evaluate((k) => { const G = gioco; G.ferma(true); G.scegli('giulia', k); G.gioca(); const v = [];
  for (const s of G.mondo.sezioni) for (let x = s.x; x < s.x + s.l * 16 - 200; x += 460) for (let y = s.camGiu ?? 0; ; y -= 230) { v.push([x, y, s.nome]); if (!(y > (s.camSu ?? 0) + 40)) break; } return v; }, n);
let i = 0; for (const [x, y, nome] of viste) {
  await p.evaluate(([a, c]) => { const G = gioco, m = G.mondo; m.giocatore.x = a + 240; m.giocatore.y = c + 130; m.cam.x = a; m.cam.y = c; m.giocatore.invulnerabile = 1e6; m.giocatore.disegna = () => {};
    m.disegna(document.querySelector('#schermo').getContext('2d')); }, [x, y]);
  await p.screenshot({ path: `${out}/p${n}_${String(i++).padStart(2, '0')}.png` });
}
console.log('livello', n, 'viste', i, 'errori', male); await b.close();
