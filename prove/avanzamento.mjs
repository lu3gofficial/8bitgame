// Dal primo livello al finale: ogni vittoria sblocca il livello dopo, tutto resta salvato, e senza localStorage si gioca lo stesso.
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const F = process.argv[2] || '.', URLB = process.env.URLB || 'http://localhost:8123/8bitgame', B = await chromium.launch(), errori = [];
const ok = (n, v, x = '') => { console.log((v ? 'ok   ' : 'NO   ') + n, x); if (!v) process.exitCode = 1; };
for (const senza of [false, true]) {
  const c = await B.newContext({ viewport: { width: 960, height: 540 }, reducedMotion: senza ? 'reduce' : 'no-preference' }), p = await c.newPage(); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errori.push(m.text())); p.on('pageerror', (e) => errori.push(e.message));
  if (senza) await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('bloccato'); } }));
  await p.goto(URLB + '/index.html?debug=1'); await p.waitForTimeout(500); const S = () => p.evaluate(() => gioco.scena), aspetta = (s) => p.waitForFunction((q) => gioco.scena === q, s, { timeout: 5000 });
  await p.evaluate(() => { gioco.scegli('alessia'); gioco.livelli(); }); await p.waitForTimeout(250); ok('all\'inizio solo il livello 1 è aperto', (await p.evaluate(() => gioco.menu.voci.map((v) => (v.bloccata ? 0 : 1)).join(''))) === '10000');
  await p.keyboard.press('Enter');
  for (let n = 1; n <= 5; n++) {
    await aspetta('intro'); await p.waitForTimeout(700); if (await S() === 'intro') await p.keyboard.press('Enter'); await aspetta('gioco'); await p.waitForTimeout(200);
    const l = await p.evaluate(() => gioco.livello); await p.evaluate(() => { const m = gioco.mondo; m.punti = 5000; m.finito = true; m.esito = 'vittoria'; }); await aspetta('vittoria'); await p.waitForTimeout(n === 2 ? 2300 : 1300);
    if (n === 2 && !senza) await p.screenshot({ path: F + '/a_vittoria.png' });
    ok(`${senza ? 'senza salvataggi: ' : ''}livello ${n} vinto`, l === n); await p.keyboard.press('Enter');
  }
  await aspetta('finale'); ok('dopo il livello 5 c\'è il finale', true); await p.waitForTimeout(2300); await p.keyboard.press('Enter'); await aspetta('titolo'); ok('dal finale al titolo', true);
  if (!senza) { await p.goto(URLB + '/index.html?debug=1'); await p.waitForTimeout(400); await p.evaluate(() => gioco.livelli()); ok('riaprendo la pagina i livelli restano sbloccati', (await p.evaluate(() => gioco.menu.voci.map((v) => (v.bloccata ? 0 : 1)).join(''))) === '11111'); await p.waitForTimeout(300); await p.screenshot({ path: F + '/a_livelli.png' }); }
  await c.close();
}
console.log('errori console:', errori.length, errori.slice(0, 4)); if (errori.length) process.exitCode = 1; await B.close();
