// Fotografa una partita vera del robot ogni tot secondi. Uso: node momenti.mjs <livello> <cartella> [personaggio] [ogni quanti secondi]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [liv, out, chi = 'alessia', ogni = 10] = process.argv.slice(2), URLB = process.env.URLB || 'http://localhost:8123/8bitgame';
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); let male = 0; p.on('pageerror', (e) => { male++; console.log('ERRORE', e.stack); });
await p.goto(URLB + '/index.html?debug=1&livelli=tutti'); await p.waitForTimeout(500);
await p.evaluate(async ([l, c]) => { const { creaRobot } = await import('./prove/robot.js'); const G = gioco; G.ferma(true); G.scegli(c, l); G.gioca(); G.mondo.giocatore.vite = 9; window.R = creaRobot(G); }, [+liv, chi]);
for (let i = 0; i < 30; i++) { const s = await p.evaluate((n) => { for (let k = 0; k < n && gioco.scena === 'gioco'; k++) R.passo(); gioco.disegna(); return gioco.scena; }, ogni * 60); await p.screenshot({ path: `${out}/m${liv}_${String(i).padStart(2, '0')}.png` }); if (s !== 'gioco') break; }
await b.close(); process.exit(male ? 1 : 0);
