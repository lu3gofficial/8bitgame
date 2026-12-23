// Fotografa titolo, scelte, presentazioni e finale. Uso: node schermate.mjs <cartella>
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || '.', URLB = process.env.URLB || 'http://localhost:8123/8bitgame';
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); let male = 0;
p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) { male++; console.log('[console]', m.text()); } }); p.on('pageerror', (e) => { male++; console.log('ERRORE', e.stack); });
await p.goto(URLB + '/index.html?debug=1&livelli=tutti'); await p.waitForTimeout(1200);
const foto = async (n) => { await p.screenshot({ path: `${out}/${n}.png` }); };
await foto('s_titolo');
await p.evaluate(() => gioco.reparti()); await p.waitForTimeout(500); await foto('s_reparti');
for (const q of [0, 1, 2, 3, 4]) { await p.evaluate((k) => { gioco.reparti(); gioco.menu.voci[k].fai(); }, q); await p.waitForTimeout(300); await foto('s_gente' + q); }
await p.evaluate(() => gioco.livelli()); await p.waitForTimeout(500); await foto('s_livelli');
for (const n of [1, 2, 3, 4, 5]) { await p.evaluate((k) => { gioco.livelli(); gioco.menu.voci[k - 1].fai(); }, n); await p.waitForTimeout(700); await foto('s_intro' + n); }
await p.evaluate(() => gioco.finale()); await p.waitForTimeout(5000); await foto('s_finale');
console.log('errori:', male); await b.close();
