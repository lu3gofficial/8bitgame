// Sprite del mini-boss e del boss del livello 5.
import { Pix, rampa, mescola } from '../pixel.js';
import { scrivi } from '../font.js';

const memo = {};
const una = (k, f) => memo[k] || (memo[k] = f());
const CONT = '#17111f';

/* ---- Livello 5, mini-boss: IL CONFLITTO DI MERGE ---- */
export const COLORI_MERGE = { head: { m: '#3f9be8', f: '#8ad8ff' }, main: { m: '#e8559b', f: '#ffb0d8' } };

export const mergeCorpo = (furia) => una('mc' + furia, () => {
  const p = new Pix(100, 84, 50, 78);
  for (const x of [-26, -10, 8, 24]) { p.capsula(x, -10, x + (x < 0 ? -5 : 5), -3, 3.4, 3, '#59607c'); p.rett(x + (x < 0 ? -10 : 2), -3, 9, 3, '#343a52'); }
  p.blocco(-34, -30, 68, 20, '#b9ae95'); p.rett(-34, -14, 68, 4, '#8c8068');
  for (let i = 0; i < 8; i++) { p.rett(-26 + i * 6, -25, 4, 3, '#efe6cf'); p.rett(-26 + i * 6, -20, 4, 3, '#efe6cf'); }
  p.rett(24, -26, 6, 4, furia ? '#ff4a4a' : '#ffcf3a');
  p.blocco(-28, -70, 56, 41, '#d9cfb6'); p.rett(-28, -70, 56, 3, '#fff6dc'); p.rett(-23, -65, 46, 30, '#101a24');
  p.rett(-22, -64, 44, 28, furia ? '#3a0f1c' : '#0f2a22');
  p.rett(18, -33, 6, 2, '#8c8068');
  const s = p.contorno(CONT).sprite();
  for (const [c, sp] of [[s.c, 0], [s.f, 1]]) {
    const x = c.getContext('2d'), cx = sp ? s.w - 1 - s.ox : s.ox, k = furia ? '#ff7a6a' : '#5dffa8';
    x.save(); scrivi(x, furia ? 'FORCE' : 'MERGE', cx, s.oy - 61, { colore: k, bordo: null, al: 'centro' }); scrivi(x, furia ? 'PUSH!' : 'ERROR', cx, s.oy - 48, { colore: k, bordo: null, al: 'centro' }); x.restore();
  }
  return s;
});

export const mergeTesta = (quale, bocca, furia) => una('mt' + quale + bocca + furia, () => {
  const p = new Pix(56, 52, 28, 26), c = COLORI_MERGE[quale], a = [6, 10, 14][bocca];
  const r = rampa(furia ? mescola(c.m, '#ff3020', 0.45) : c.m);
  p.capsula(9, 0, -16, a, 6, 3.4, r); p.rett(-15, a - 5, 3, 3, '#fff'); p.rett(-9, a - 6, 3, 3, '#fff');
  p.capsula(9, 0, -17, -a, 7, 4, r); p.rett(-16, -a + 3, 3, 3, '#fff'); p.rett(-10, -a + 4, 3, 3, '#fff');
  p.ellisse(10, 0, 9, 9, r);
  if (bocca === 2) p.ellisse(-3, 0, 4, 4, c.f);
  p.ellisse(3, -9, 5, 5, '#ffffff'); p.rett(0, -10, 3, 4, furia ? '#d0102a' : '#1b1420'); p.linea(-3, -14, 8, -11, CONT); p.linea(-3, -13, 8, -10, CONT);
  return p.contorno(CONT).sprite();
});
export const mergeCollo = (quale) => una('mcol' + quale, () => { const p = new Pix(20, 20, 10, 10); p.ellisse(0, 0, 6, 6, COLORI_MERGE[quale].m); p.ellisse(0, 0, 2.4, 2.4, COLORI_MERGE[quale].f); return p.contorno(CONT).sprite(); });

/* ---- Livello 5, boss: IL DEPLOY DEL VENERDÌ ---- */
export const deployTorre = (danno) => una('dt' + danno, () => {
  const p = new Pix(180, 200, 100, 192);
  // camini dietro
  for (const [x, h] of [[40, 128], [54, 108]]) { p.blocco(x, -h, 11, h - 20, '#6b5a86'); p.rett(x - 1, -h, 13, 4, '#9a88b8'); p.rett(x, -h + 16, 11, 3, '#ffcf3a'); }
  // base
  p.blocco(-62, -22, 128, 22, '#4b557a');
  for (let q = -60; q < 60; q += 12) p.poligono([[q, -2], [q + 6, -2], [q + 12, -9], [q + 6, -9]], '#ffcf3a');
  p.rett(-62, -11, 128, 1, '#2b3350');
  // torre di server
  p.blocco(-40, -98, 84, 78, '#5a6ba6'); p.rett(-40, -98, 5, 78, '#7d90cc'); p.rett(39, -98, 5, 78, '#3d4a7c');
  for (let i = 0; i < 3; i++) { p.blocco(-31, -92 + i * 11, 66, 9, '#2b3350'); for (let k = 0; k < 9; k++) p.rett(-4 + k * 4, -89 + i * 11, 2, 3, '#47527e'); }
  // pulsantone sotto vetro
  p.blocco(-24, -56, 52, 32, '#d6dcec'); p.rett(-21, -53, 46, 26, '#343a52'); p.ellisse(2, -36, 17, 6, '#7a1424'); p.ellisse(2, -40, 17, 7, danno ? '#ff7a3a' : '#ff3b4a'); p.rett(-8, -44, 8, 2, '#ffd0c8');
  p.linea(-17, -50, -11, -50, '#aeb8dc'); p.linea(-17, -49, -17, -44, '#aeb8dc');
  // scivolo pacchi (verso il giocatore)
  p.poligono([[-40, -84], [-40, -62], [-74, -74], [-74, -90]], '#8d95b5'); p.rett(-76, -92, 5, 20, '#c9d2ea'); p.rett(-75, -89, 3, 14, '#1b1420');
  // laser alto e basso
  for (const y of [-34, -9]) { p.blocco(-56, y - 6, 20, 11, '#8d95b5'); p.rett(-60, y - 4, 5, 7, '#ff4a4a'); p.rett(-60, y - 2, 2, 3, '#ffe0d0'); }
  if (danno) { for (const [a, b] of [[-30, -80], [20, -66], [-10, -26], [30, -90]]) { p.rett(a, b, 7, 5, '#1b1420'); p.linea(a - 3, b - 2, a + 9, b + 6, '#1b1420'); p.punto(a + 3, b + 2, '#ff8a24'); } }
  return p.contorno(CONT).sprite();
});

/** Monitor-faccia del boss (occhi e bocca li disegna boss.js sullo schermo). */
export const deployFaccia = (volo) => una('df' + volo, () => {
  const p = new Pix(140, 110, 70, 55);
  if (volo) {
    for (const x of [-34, 26]) { p.blocco(x, 24, 14, 14, '#6b7393'); p.poligono([[x - 2, 38], [x + 16, 38], [x + 13, 43], [x + 1, 43]], '#454b66'); }
    p.linea(-8, 30, -12, 42, '#3f9be8'); p.linea(2, 30, 6, 46, '#ffcf3a'); p.linea(8, 30, 9, 40, '#e8559b');
  }
  p.blocco(-52, -34, 104, 64, '#dfe4f2'); p.rett(-52, -34, 104, 3, '#ffffff'); p.rett(-52, 25, 104, 5, '#99a2c0');
  p.rett(-46, -28, 92, 50, '#1b1420'); p.rett(-45, -27, 90, 48, volo ? '#3d1020' : '#13263c');
  for (let y = -26; y < 21; y += 3) p.rett(-45, y, 90, 1, volo ? '#481528' : '#183049');
  // orologio in cima
  p.blocco(-20, -48, 40, 15, '#343a52'); p.rett(-18, -46, 36, 11, '#1b0d14');
  if (volo) { p.linea(-52, -20, -44, -12, '#1b1420'); p.linea(-44, -12, -47, -5, '#1b1420'); p.linea(40, -34, 34, -26, '#1b1420'); p.linea(34, -26, 38, -20, '#1b1420'); }
  return p.contorno(CONT).sprite();
});
export const pacco = () => una('pacco', () => {
  const p = new Pix(30, 30, 15, 15);
  p.blocco(-11, -11, 22, 22, '#d99a58'); p.rett(-2, -11, 4, 22, '#fbf4e2'); p.rett(-11, -2, 22, 4, '#fbf4e2'); p.poligono([[-6, -9], [6, -9], [0, 1]], '#e8393b'); p.rett(-1, -7, 2, 4, '#fff'); p.punto(0, -2, '#fff');
  return p.contorno(CONT).sprite();
});
