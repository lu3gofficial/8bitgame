// Ripete solo mini-boss o boss, a piedi, e conta durata e colpi presi. Uso: node solo_boss.mjs <livello> <mini|boss> [volte] [personaggio]
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [liv, quale = 'boss', volte = 4, chi = 'cesare'] = process.argv.slice(2), URLB = process.env.URLB || 'http://localhost:8123/8bitgame';
const b = await chromium.launch(), p = await b.newPage(); let male = 0; p.on('pageerror', (e) => { male++; console.log('ERRORE', e.stack); });
await p.goto(URLB + '/index.html?debug=1&livelli=tutti'); await p.waitForTimeout(400);
const r = await p.evaluate(async ([liv, quale, n, chi]) => {
  const { creaRobot } = await import('./prove/robot.js'); const G = gioco; G.ferma(true); const per = {}, durate = [], colpi = [], esiti = [];
  for (let k = 0; k < n; k++) {
    G.scegli(chi, liv); G.gioca(); const s = G.mondo.sezioni.find((q) => q.nome === (quale === 'mini' ? 'Mini-boss' : 'Boss')); G.gioca({ x: s.x + 24, y: s.fondo - 48, tempo: 0, liberati: [] }); G.mondo.giocatore.vite = 40;
    const R = creaRobot(G); let i = 0, da = 0, visto = false; while (i++ < 60 * 200) { R.passo(); if (G.mondo?.boss) { if (!visto) da = i; visto = true; } else if (visto) break; if (G.scena !== 'gioco') break; }
    esiti.push(i < 60 * 200 ? 'ok' : 'NON FINITO'); durate.push(Math.round((i - da) / 60)); colpi.push(R.stato.colpi.length); for (const c of R.stato.colpi) { const z = `f${c.fase + 1} ${c.at} | ${c.vicini} | ${c.da.split(' <')[0].replace(/\?.*?:/, ':')}`; per[z] = (per[z] || '') + ' ' + c.dove + ';'; }
  }
  return { durate, colpi, esiti: esiti.join(' '), per };
}, [+liv, quale, +volte, chi]);
console.log(`livello ${liv} ${quale}: secondi ${r.durate.join(' ')} | colpi ${r.colpi.join(' ')} | ${r.esiti}`, Object.keys(r.per).length ? r.per : ''); await b.close(); process.exit(male || r.esiti.includes('NON') ? 1 : 0);
