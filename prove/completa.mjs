// Il robot gioca un livello intero a velocità accelerata. Uso: node completa.mjs <livello> [partite] [personaggio] [cartella foto]
// VITE=n parte con n vite, DETT=1 elenca da cosa viene colpito.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const liv = +(process.argv[2] || 1), N = +(process.argv[3] || 1), chi = process.argv[4] || 'vincenzo', foto = process.argv[5], URLB = process.env.URLB || 'http://localhost:8123/8bitgame';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
let errori = 0; p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') { errori++; console.log('[console]', m.text()); } }); p.on('pageerror', (e) => { errori++; console.log('ERRORE', e.stack); });
await p.goto(URLB + '/index.html?debug=1&livelli=tutti'); await p.waitForTimeout(500); let vinte = 0;
for (let n = 0; n < N; n++) {
  const r = await p.evaluate(async ([liv, chi, vite]) => {
    const { creaRobot } = await import('./prove/robot.js'); const G = window.gioco; G.ferma(true); G.scegli(chi, liv); G.gioca();
    if (vite) G.mondo.giocatore.vite = vite;
    const R = creaRobot(G); let passi = 0, continua = 0; const tempi = [];
    while (passi < 60 * 60 * 14) {
      R.passo(); passi++;
      const m = G.mondo; if (!m) break;
      const s = m.sezione(m.giocatore.x).nome; if (!tempi.some((z) => z[0] === s)) tempi.push([s, Math.round(passi / 60)]);
      if (G.scena === 'fine') { continua++; if (continua > 12) break; G.gioca(m.salvato || m.ripresa); if (vite) G.mondo.giocatore.vite = vite; }
      if (G.scena === 'vittoria') return { livello: liv, chi, esito: 'vittoria', secondi: Math.round(passi / 60), continua, colpi: R.stato.colpi, punti: m.punti, colleghi: m.liberati.size, tempi: tempi.map((t) => t.join(' ')).join(', ') };
    }
    const m = G.mondo; return { livello: liv, chi, esito: 'bloccato', scena: G.scena, x: m && Math.round(m.giocatore.x / 16), y: m && Math.round(m.giocatore.y / 16), blocco: m?.blocco && { ...m.blocco, arena: undefined }, boss: m?.boss && { hp: m.boss.hp, at: m.boss.at?.prim, t: m.boss.at?.t }, nemici: m?.nemici.map((e) => [e.tipo, Math.round(e.x / 16), Math.round(e.y), e.stato]), continua, colpi: R.stato.colpi, meta: R.stato.meta, tempi: tempi.map((t) => t.join(' ')).join(', ') };
  }, [liv, chi, +(process.env.VITE || 0)]);
  if (r.esito === 'vittoria') vinte++; else if (foto) { await p.evaluate(() => window.gioco.disegna()); await p.screenshot({ path: `${foto}/bloccato${liv}_${n}.png` }); }
  const per = {}; for (const c of r.colpi) { const k = `${c.boss ? c.boss + ' f' + (c.fase + 1) : 'x' + c.x} ${c.at || ''} ${c.vicini} ${c.da.replace(/\?.*?:/g, ':').split(' <')[0]}`; per[k] = (per[k] || 0) + 1; }
  console.log(JSON.stringify({ ...r, colpi: r.colpi.length }, null, 0)); if (process.env.DETT) console.log(per);
}
console.log(`livello ${liv}: vinte ${vinte}/${N}, errori console ${errori}`); await b.close(); process.exit(errori || vinte < N ? 1 : 0);
