// SPRITE: persone, armi, nemici, oggetti, esplosioni e fuoco, tutti generati da codice.
import { Pix, rampa, mescola, caso, nuovaTela } from './pixel.js';
import { PERSONAGGI, CLIENTI } from './dati/personaggi.js';

const RAD = Math.PI / 180;
export const DIREZIONI = { avanti: 0, diagsu: -45, su: -90, diaggiu: 45, giu: 90 };

/* ---------- Persone: scheletro a segmenti + testa a mappa ---------- */

function posaGamba([coscia, ginocchio], L1, L2) {
  const a = coscia * RAD, b = (coscia - ginocchio) * RAD;
  const kx = Math.sin(a) * L1, ky = Math.cos(a) * L1;
  return { kx, ky, fx: kx + Math.sin(b) * L2, fy: ky + Math.cos(b) * L2, b };
}

/** Disegna due gambe. Ritorna l'altezza della vita da terra. coppia = [davanti, dietro] in gradi. */
function gambe(p, L, coppia, { hx = 0, L1 = 5.6, L2 = 6, spes = 1, sospeso = null } = {}) {
  const A = posaGamba(coppia[0], L1, L2), B = posaGamba(coppia[1], L1, L2);
  const suola = 1.6;
  const vita = sospeso ?? Math.max(A.fy, B.fy) + suola;
  const una = (g, off, tela, scarpa) => {
    const x = hx + off, y = -vita;
    p.capsula(x, y, x + g.kx, y + g.ky, 2.7 * spes, 2.2 * spes, tela);
    p.capsula(x + g.kx, y + g.ky, x + g.fx, y + g.fy, 2.2 * spes, 1.7 * spes, tela);
    const appoggio = g.fy + suola >= vita - 1.2 && sospeso === null;
    const t = appoggio ? 0 : -g.b * 0.9;
    const px = x + g.fx, py = y + g.fy;
    p.capsula(px, py, px + Math.cos(t) * 3.4, py + Math.sin(t) * 3.4, 1.6, 1.5, scarpa);
  };
  const scura = rampa(mescola(L.pantaloni, '#1c1430', 0.36)), sc2 = rampa(mescola(L.scarpe, '#1c1430', 0.3));
  una(B, 1.6, scura, sc2);
  una(A, -1.2, rampa(L.pantaloni), rampa(L.scarpe));
  return vita;
}

function tavolozza(L) {
  const h = rampa(L.capelli), s = rampa(L.pelle), b = rampa(L.barba);
  return {
    h: h.m, H: h.s, i: mescola(L.capelli, '#e0a878', 0.27), s: s.m, S: mescola(L.pelle, '#8a3a3a', 0.34), k: s.l, e: '#1b1420', w: '#ffffff',
    b: b.m, B: b.s, m: '#8c3a3c', t: '#ffffff', o: mescola(L.capelli, '#1b1420', 0.3), g: L.accessorio || '#1b1420',
  };
}

function testa(p, L, x, y, occhi) {
  const pal = tavolozza(L);
  p.mappa(x, y, L.testa, pal);
  if (!occhi) return;
  for (const ex of [7, 13]) {
    p.rett(x + ex, y + 9, 2, 2, pal.s);
    if (occhi === 'colpito') {
      p.punto(x + ex, y + 8, pal.e); p.punto(x + ex + 1, y + 9, pal.e); p.punto(x + ex, y + 10, pal.e);
      if (ex < 10) { p.punto(x + ex + 2, y + 8, pal.e); p.punto(x + ex + 2, y + 10, pal.e); }
    } else if (occhi === 'felice') {
      p.punto(x + ex - 1, y + 10, pal.e); p.punto(x + ex, y + 9, pal.e); p.punto(x + ex + 1, y + 9, pal.e); if (ex < 10) p.punto(x + ex + 2, y + 10, pal.e);
    } else p.rett(x + ex, y + 10, 2, 1, pal.e);
  }
  if (occhi === 'colpito') p.rett(x + 9, y + 13, 3, 2, '#5a1f2a');
  if (occhi === 'felice') { p.rett(x + 8, y + 12, 5, 2, '#ffffff'); p.rett(x + 8, y + 13, 5, 1, pal.m); }
}

function braccio(p, sx, sy, mx, my, stoffa, pelle, piega = 1) {
  const dx = mx - sx, dy = my - sy, d = Math.min(9.6, Math.hypot(dx, dy) || 0.1), l = 5;
  const h = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  const ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  const ex = sx + ux * d * 0.5 - uy * h * piega, ey = sy + uy * d * 0.5 + ux * h * piega;
  p.capsula(sx, sy, ex, ey, 2.4, 2, stoffa);
  p.capsula(ex, ey, mx, my, 2, 1.7, stoffa);
  p.ellisse(mx, my, 1.9, 1.9, pelle);
}

export const LUNGHEZZA_ARMA = { graffettatrice: 13, postit: 16, laser: 13, toner: 15, puntine: 14, vuota: 6 };

function arma(p, tipo, x, y, ang, fr) {
  const a = (bx, by, w, h, c) => p.asta(x, y, ang, bx, by, w, h, c);
  switch (tipo) {
    case 'graffettatrice': {
      const su = fr === 1 ? -2 : 0;
      a(-1, 0, 3, 5, '#8f1f2b'); a(-4, 1, 16, 2, '#59607c'); a(-4, 2, 16, 1, '#343a52');
      a(-5, -4 + su, 16, 4, '#e8393b'); a(-5, -4 + su, 16, 1, '#ff9c86'); a(-5, -1 + su, 16, 1, '#a3222f'); a(9, -2, 3, 4, '#d6dcec');
      break;
    }
    case 'postit':
      a(-1, 1, 3, 5, '#a3751c'); a(-6, -4, 14, 5, '#ffd93a'); a(-6, -4, 14, 1, '#fff3a8'); a(-6, 0, 14, 1, '#c9931e');
      a(3, 1, 5, 5, '#ff6fa8'); a(3, 5, 5, 1, '#b83c74'); a(8, -3, 7, 3, '#59607c'); a(8, -3, 7, 1, '#9aa3c0'); a(14, -4, 2, 5, fr === 1 ? '#ffffff' : '#59607c');
      break;
    case 'laser':
      a(-1, 2, 3, 4, '#59607c'); a(-6, -5, 15, 8, '#eef1f8'); a(-6, 1, 15, 2, '#a9b2cb'); a(-4, -3, 4, 2, '#e8393b'); a(1, -3, 5, 1, '#a9b2cb'); a(1, -1, 5, 1, '#a9b2cb');
      a(9, -4, 3, 6, '#2b3350'); a(11, -3, 2, 4, fr === 1 ? '#ffffff' : '#37e0ff');
      break;
    case 'toner':
      a(0, 1, 3, 5, '#343a52'); a(-10, -5, 25, 7, '#3b3f58'); a(-10, -5, 25, 1, '#7d84a8'); a(-10, 1, 25, 1, '#20233a');
      a(4, -5, 2, 7, '#22c3e6'); a(7, -5, 2, 7, '#ec3f9b'); a(10, -5, 2, 7, '#ffd93a'); a(14, -6, 2, 9, '#7d84a8'); a(-12, -4, 2, 5, '#7d84a8');
      break;
    case 'puntine':
      a(-1, 1, 3, 5, '#8a4614'); a(-6, -4, 12, 6, '#f08a2c'); a(-6, -4, 12, 1, '#ffc98a'); a(-6, 1, 12, 1, '#b85a14'); a(6, -4, 3, 6, '#59607c'); a(9, -5, 3, 8, '#8d95b5'); a(12, -6, 2, 10, fr === 1 ? '#fff6c8' : '#d6dcec');
      break;
    case 'tastiera':
      a(-2, -3, 23, 7, '#e6dfc8'); a(-2, 3, 23, 1, '#a89f86'); a(-2, -3, 23, 1, '#fffaf0');
      for (let i = 0; i < 9; i++) { a(i * 2.4, -1, 1, 1, '#59607c'); a(i * 2.4, 1, 1, 1, '#59607c'); }
      break;
    case 'megafono':
      a(-3, -1, 5, 3, '#59607c'); a(2, -3, 4, 7, '#f4f1ea'); a(6, -5, 3, 11, '#e8393b'); a(9, -6, 1, 13, '#ffb3a0');
      break;
    case 'telefono':
      a(-2, -5, 5, 9, '#22263a'); a(-1, -4, 3, 6, '#7ad7ff');
      break;
    case 'tazza': tazza(p, x + 2, y - 2); break;
  }
}

export function tazza(p, x, y) {
  p.rett(x - 3, y - 3, 6, 7, '#f7f3ea'); p.rett(x + 2, y - 3, 1, 7, '#c9bfae'); p.rett(x - 3, y - 3, 6, 1, '#6b3c22');
  p.rett(x - 3, y, 6, 2, '#e8393b'); p.punto(x + 3, y - 1, '#f7f3ea'); p.punto(x + 4, y, '#f7f3ea'); p.punto(x + 3, y + 1, '#f7f3ea');
}

/** Busto, testa e braccia. (x,y) = vita. Ritorna la posizione della bocca dell'arma. */
function busto(p, L, o) {
  const { x = 0, y = 0, incl = 1, alto = 10, tdx = 0, tdy = 0, occhi, ang = null, fr = 0, tipo = 'vuota', manoF, manoB, tieneF, davantiPrima } = o;
  const st = rampa(L.busto), sd = rampa(mescola(L.busto, '#1c1430', 0.3)), pe = rampa(L.pelle);
  const cx = x + incl, cy = y - alto;
  const sF = [cx - 2, cy + 3], sB = [cx + 3.6, cy + 3];
  let mF = manoF, mB = manoB, a = 0, bocca = null;
  if (ang !== null) {
    a = ang * RAD;
    const pos = { 0: [9, 3], '-45': [9, -3.4], '-90': [9.4, -4.5], 45: [7.6, 7], 90: [5, 9.4] }[ang];
    const rin = fr === 1 ? 2.2 : fr === 2 ? 1 : 0;
    mF = [sF[0] + pos[0] - Math.cos(a) * rin, sF[1] + pos[1] - Math.sin(a) * rin];
    if (!mB) mB = [mF[0] + Math.cos(a) * 4.5 + (ang === -90 ? 1 : 0), mF[1] + Math.sin(a) * 4.5 + 1.5];
    const l = LUNGHEZZA_ARMA[tipo] || 6;
    bocca = [mF[0] + Math.cos(a) * l, mF[1] + Math.sin(a) * l - (ang === 0 ? 1.5 : 0)];
  }
  if (mB) braccio(p, sB[0], sB[1], mB[0], mB[1], sd, pe);
  p.capsula(x + 0.3, y - 0.8, cx + 0.4, cy + 3.6, 4.5, 5.3, st);
  p.rett(Math.round(x) - 3, y, 7, 2, mescola(L.pantaloni, '#1c1430', 0.25));
  // colletto e dettagli
  const tx = Math.round(cx - 8 + tdx), ty = Math.round(cy - 15 + tdy);
  if (L.cappuccio) p.capsula(cx - 4.4, cy + 0.6, cx - 2, cy + 2.4, 2.6, 2.4, rampa(L.cappuccio));
  testa(p, L, tx, ty, occhi);
  p.rett(cx - 2, cy, 7, 1, L.colletto); p.rett(cx - 1, cy + 1, 6, 1, L.colletto); p.rett(cx, cy + 2, 4, 1, mescola(L.colletto, '#6b5a78', 0.35));
  if (L.zip) for (let i = 2; i < 9; i++) p.punto(cx + 3, cy + i, L.zip);
  if (L.ciocca) p.mappa(tx, ty + 17, L.ciocca, tavolozza(L));
  if (L.cravatta) { p.rett(cx + 3, cy + 1, 2, 7, L.cravatta); p.punto(cx + 3, cy + 7, mescola(L.cravatta, '#7a3a10', 0.4)); }
  if (ang !== null && tipo !== 'vuota') arma(p, tipo, mF[0], mF[1], a, fr);
  if (tieneF) arma(p, tieneF.tipo, mF[0] + (tieneF.dx || 0), mF[1] + (tieneF.dy || 0), (tieneF.ang || 0) * RAD, tieneF.fr || 0);
  if (mF) braccio(p, sF[0], sF[1], mF[0], mF[1], st, pe, davantiPrima ? -1 : 1);
  return bocca;
}

// Ciclo di corsa: [coscia, ginocchio] in gradi, gamba davanti; quella dietro è sfasata di 4.
const CORSA = [[38, 12], [24, 34], [2, 22], [-24, 14], [-38, 40], [-14, 92], [24, 98], [46, 54]];
const CAMMINO = [[24, 6], [14, 14], [0, 6], [-14, 8], [-24, 22], [-8, 48], [12, 50], [24, 26]];
const ciclo = (t, i) => [t[i], t[(i + 4) % 8]];
const ACCOVACCIATO = [[[92, 104], [28, 112]], [[80, 92], [46, 118]], [[92, 104], [28, 112]], [[102, 112], [14, 104]]];

const CONT = '#17111f';

export class SpritePersona {
  constructor(L) {
    this.L = L; this.cache = new Map();
    const fai = (coppia, o) => {
      const p = new Pix(48, 40, 24, 34);
      const vita = gambe(p, L, coppia, o);
      return p.contorno(CONT).sprite({ vita });
    };
    this.gambe = {
      fermo: [fai([[10, 4], [-10, 6]])],
      corsa: CORSA.map((_, i) => fai(ciclo(CORSA, i), { sospeso: null })),
      saltoSu: [fai([[62, 78], [-12, 40]], { sospeso: 12.5 })],
      saltoGiu: [fai([[34, 26], [-20, 30]], { sospeso: 12.5 })],
      accovacciato: ACCOVACCIATO.map((c) => fai(c)),
    };
  }
  fatto(k, f) { let s = this.cache.get(k); if (!s) this.cache.set(k, (s = f())); return s; }

  /** Busto con arma. basso = accovacciato. Punto d'appoggio: la vita. */
  busto(tipo, dir, fr, basso) {
    return this.fatto(`b${tipo}${dir}${fr}${basso ? 1 : 0}`, () => {
      const p = new Pix(84, 84, 38, 50), ang = DIREZIONI[dir];
      const o = basso ? { incl: 4, alto: 6, tdx: 1, tdy: 2 } : { incl: dir === 'giu' ? 2 : 1, alto: 10, tdx: ang < 0 ? -1.5 : 0, tdy: 0 };
      const bocca = busto(p, this.L, { ...o, ang, fr, tipo });
      return p.contorno(CONT).sprite({ bocca });
    });
  }
  /** Colpo di tastiera, 4 fotogrammi. */
  mischia(fr, basso) {
    return this.fatto(`m${fr}${basso ? 1 : 0}`, () => {
      const p = new Pix(84, 84, 38, 50);
      const pose = [{ m: [-6, -6], a: -130 }, { m: [4, -8], a: -70 }, { m: [9, 2], a: 8 }, { m: [7, 7], a: 48 }][fr];
      const o = basso ? { incl: 4, alto: 6, tdx: 1, tdy: 2 } : { incl: fr > 1 ? 3 : 0, alto: 10 };
      const sF = [(o.incl || 0) - 2, -(o.alto) + 3];
      const mF = [sF[0] + pose.m[0], sF[1] + pose.m[1]];
      busto(p, this.L, { ...o, manoF: mF, manoB: [mF[0] + 3, mF[1] + 2], tieneF: { tipo: 'tastiera', ang: pose.a } });
      return p.contorno(CONT).sprite();
    });
  }
  /** Lancio della tazza, 3 fotogrammi. */
  lancio(fr, basso) {
    return this.fatto(`l${fr}${basso ? 1 : 0}`, () => {
      const p = new Pix(84, 84, 38, 50);
      const o = basso ? { incl: 4, alto: 6, tdx: 1, tdy: 2 } : { incl: [-1, 1, 3][fr], alto: 10 };
      const sF = [o.incl - 2, -o.alto + 3], d = [[-8, -4], [1, -9], [9, -1]][fr];
      busto(p, this.L, { ...o, manoF: [sF[0] + d[0], sF[1] + d[1]], manoB: [o.incl + 9, -o.alto + 7], tieneF: fr < 2 ? { tipo: 'tazza', dy: -3 } : null, davantiPrima: fr < 2 });
      return p.contorno(CONT).sprite();
    });
  }
  /** Figura intera in posa libera. */
  intero(k, o) {
    return this.fatto('i' + k, () => {
      const p = new Pix(76, 76, 36, 66);
      const v = gambe(p, this.L, o.gambe, { sospeso: o.sospeso ?? null });
      busto(p, this.L, { y: -v, ...o });
      return p.contorno(CONT).sprite();
    });
  }
  colpito() { return this.intero('col', { gambe: [[70, 40], [30, 20]], sospeso: 11, incl: -5, tdx: -2, tdy: 1, occhi: 'colpito', manoF: [-13, -22], manoB: [8, -25] }); }
  esulta(fr) {
    const su = [0, 1, 2, 1][fr % 4];
    return this.intero('es' + (fr % 4), {
      gambe: su === 2 ? [[50, 80], [-30, 70]] : [[14, 8], [-14, 8]], sospeso: su === 2 ? 12.5 : null, occhi: 'felice', incl: 0,
      manoF: [[-9, -26], [-8, -30], [-7, -33], [-8, -30]][fr % 4], manoB: [[9, -28], [9, -31], [8, -34], [9, -31]][fr % 4], davantiPrima: true,
    });
  }
  cammina(i) { return this.intero('w' + (i % 8), { gambe: ciclo(CAMMINO, i % 8), manoF: [-2 + Math.sin(i * 0.785) * 5, -13], manoB: [4 - Math.sin(i * 0.785) * 5, -13] }); }
  scappa(i) { return this.intero('c' + (i % 8), { gambe: ciclo(CORSA, i % 8), occhi: 'felice', manoF: [-6, -28 + (i % 2) * 2], manoB: [9, -28 - (i % 2) * 2], davantiPrima: true }); }
  legato(i) { return this.fatto('leg' + i, () => {
    const p = new Pix(64, 64, 30, 54), st = rampa(this.L.busto);
    // sedia
    p.rett(-8, -22, 3, 16, '#3a4560'); p.rett(-8, -22, 1, 16, '#6b7aa0'); p.rett(-7, -8, 15, 3, '#3a4560'); p.rett(0, -5, 2, 4, '#59607c'); p.rett(-6, -1, 14, 1, '#59607c');
    busto(p, this.L, { x: 0, y: -8, incl: 0, alto: 10, tdy: i ? 1 : 0, occhi: i ? 'chiusi' : null });
    p.capsula(-3, -14, -2, -9, 2.2, 2, st);
    for (const yy of [-16, -13, -10]) { p.rett(-6, yy, 13, 1, '#f0d9a0'); p.rett(-6, yy + 1, 13, 1, '#a98a4c'); }
    // scrivania davanti
    p.blocco(2, -10, 24, 3, '#c98a4b'); p.rett(4, -7, 2, 7, '#8a5a30'); p.rett(22, -7, 2, 7, '#8a5a30'); p.rett(6, -7, 16, 3, '#a56f3a');
    p.blocco(13, -21, 10, 8, '#59607c'); p.rett(14, -20, 8, 6, i ? '#7ad7ff' : '#4fb0e0'); p.rett(17, -13, 2, 3, '#343a52');
    return p.contorno(CONT).sprite();
  }); }
  ritratto() { return this.fatto('rit', () => {
    const p = new Pix(19, 19, 1, 1); testa(p, this.L, 0, 0);
    return p.contorno(CONT).sprite();
  }); }
  seduto(dir, fr, tipo) { return this.fatto(`s${dir}${fr}`, () => {
    const p = new Pix(84, 84, 38, 50);
    busto(p, this.L, { incl: 0, alto: 9, manoF: [5, -3], manoB: [7, -4] });
    return p.contorno(CONT).sprite();
  }); }
}

const persone = {};
export function persona(id) { return persone[id] || (persone[id] = new SpritePersona(PERSONAGGI[id])); }

/* ---------- Clienti ---------- */
const clienti = [];
export function cliente(v) {
  if (clienti[v]) return clienti[v];
  const S = new SpritePersona(CLIENTI[v]);
  const tel = { tipo: 'telefono', dx: 1, dy: -3 }, meg = (fr) => ({ tipo: 'megafono', ang: 0, dx: 3, dy: -1, fr });
  return (clienti[v] = {
    cammina: [...Array(8)].map((_, i) => S.intero('w' + i, { gambe: ciclo(CAMMINO, i), manoF: [5, -17], manoB: [6 - Math.sin(i * 0.785) * 4, -13], tieneF: tel })),
    carica: [0, 1].map((i) => S.intero('k' + i, { gambe: [[14, 6], [-18, 8]], incl: -2, tdy: -i, manoF: [6, -27 - i], manoB: [-8, -26 + i * 2], tieneF: meg(0) })),
    lancia: [S.intero('l', { gambe: [[26, 14], [-20, 8]], incl: 3, manoF: [11, -26], manoB: [-7, -18], tieneF: meg(1) })],
    colpito: [S.intero('h', { gambe: [[60, 30], [10, 40]], sospeso: 12, incl: -4, occhi: 'colpito', manoF: [-11, -25], manoB: [9, -26] })],
    scappa: [...Array(8)].map((_, i) => S.intero('r' + i, { gambe: ciclo(CORSA, i), incl: 3, occhi: 'colpito', manoF: [-4, -29 + (i % 2) * 3], manoB: [10, -29 - (i % 2) * 3], davantiPrima: true })),
  });
}

/* ---------- Altri nemici ---------- */
const memo = {};
const una = (k, f) => memo[k] || (memo[k] = f());

export const bug = () => una('bug', () => {
  const fai = (i, salto) => {
    const p = new Pix(34, 28, 16, 23);
    const z = salto ? 0 : Math.sin(i * 1.57) * 2;
    for (let k = 0; k < 3; k++) {
      const bx = -5 + k * 4.5, s = k % 2 ? z : -z, f = salto ? 3 : 0;
      p.linea(bx, -6, bx - 2 + s, -3 - f, '#1d5a4a'); p.linea(bx - 2 + s, -3 - f, bx - 3 + s * 1.5, 0 + (salto ? 1 : 0), '#1d5a4a');
      p.linea(bx + 1, -6, bx + 3 - s, -3 - f, '#123f38'); p.linea(bx + 3 - s, -3 - f, bx + 3 - s * 1.5, 0 + (salto ? 1 : 0), '#123f38');
    }
    p.ellisse(-1, -9, 9, 6, '#35c46c'); p.linea(-2, -15, 0, -4, '#1f8a55');
    p.rett(-7, -11, 2, 2, '#c8ff8a'); p.rett(-4, -7, 2, 2, '#c8ff8a'); p.rett(2, -10, 2, 2, '#c8ff8a');
    p.ellisse(9, -8, 4.4, 4.2, '#24906a');
    p.rett(8, -11, 3, 3, '#ffffff'); p.rett(11, -10, 2, 2, '#ffffff'); p.punto(10, -10, '#b0122b'); p.punto(12, -10, '#b0122b'); p.linea(7, -13, 11, -12, '#123f38');
    p.linea(10, -12, 13, -17, '#24906a'); p.linea(8, -12, 8, -18, '#24906a'); p.punto(13, -18, '#ffd93a'); p.punto(8, -19, '#ffd93a');
    p.linea(11, -6, 13, -4, '#eafff0');
    return p.contorno(CONT).sprite();
  };
  return { cammina: [0, 1, 2, 3].map((i) => fai(i)), carica: [fai(1)], salta: [fai(0, true)] };
});

export const valigetta = () => una('valigetta', () => {
  const L = { pantaloni: '#3c4a78', scarpe: '#e8c25a' };
  const fai = (i, corre, umore) => {
    const p = new Pix(44, 44, 21, 38), T = corre ? CORSA : CAMMINO;
    const v = gambe(p, L, i === null ? [[20, 30], [-14, 26]] : ciclo(T, i), { L1: 4, L2: 4.4, spes: 0.8 });
    const y = -v - 15, k = corre ? 2 : 0;
    p.rett(-4 + k, y - 4, 9, 2, '#6b3c1c'); p.rett(-4 + k, y - 4, 2, 5, '#6b3c1c'); p.rett(3 + k, y - 4, 2, 5, '#6b3c1c');
    p.blocco(-12 + k, y, 25, 16, '#b8743a'); p.rett(-12 + k, y + 6, 25, 1, '#7d4a20'); p.rett(-12 + k, y, 3, 3, '#e8c25a'); p.rett(10 + k, y, 3, 3, '#e8c25a'); p.rett(-12 + k, y + 13, 3, 3, '#e8c25a'); p.rett(10 + k, y + 13, 3, 3, '#e8c25a');
    // occhi arrabbiati
    p.rett(1 + k, y + 2, 4, 4, '#fff'); p.rett(7 + k, y + 2, 4, 4, '#fff'); p.rett(3 + k, y + 3, 2, 2, '#b0122b'); p.rett(9 + k, y + 3, 2, 2, '#b0122b');
    p.linea(0 + k, y + 1, 5 + k, y + 2, '#3a1f10'); p.linea(7 + k, y + 2, 11 + k, y + 1, '#3a1f10');
    if (umore) { p.rett(1 + k, y + 8, 10, 5, '#3a1220'); for (let q = 0; q < 5; q++) { p.punto(1 + k + q * 2, y + 8, '#fff'); p.punto(2 + k + q * 2, y + 12, '#fff'); } } else p.rett(2 + k, y + 9, 8, 1, '#3a1f10');
    return p.contorno(CONT).sprite();
  };
  return { cammina: [...Array(8)].map((_, i) => fai(i, false)), carica: [fai(null, false, true), fai(2, false, true)], corre: [...Array(8)].map((_, i) => fai(i, true, true)) };
});

export const drone = () => una('drone', () => {
  const fai = (i, allerta) => {
    const p = new Pix(48, 32, 24, 16);
    p.rett(-17, -6, 34, 2, '#59607c');
    for (const s of [-16, 16]) { p.rett(s - 1, -9, 2, 4, '#343a52'); const l = i ? 8 : 4; p.rett(s - l, -10, l * 2, 1, i ? '#c9d2ea' : '#8d95b5'); }
    p.ellisse(0, -2, 11, 7, '#e4e8f4'); p.rett(-9, 1, 18, 2, '#5b84c4');
    p.ellisse(4, -2, 4.4, 4.4, '#2b3350'); p.ellisse(5, -2, 2.2, 2.2, allerta ? '#ffd93a' : '#ff4a4a'); p.punto(4, -4, '#ffffff');
    p.linea(-1, -8, 7, -6, '#2b3350');
    p.rett(-6, 5, 3, 4, '#59607c'); p.rett(5, 5, 3, 4, '#59607c'); if (allerta !== null) { p.rett(-3, 5, 8, 5, '#fff6dc'); p.linea(-3, 5, 1, 8, '#c0885a'); p.linea(4, 5, 1, 8, '#c0885a'); }
    return p.contorno(CONT).sprite();
  };
  return { vola: [fai(0, false), fai(1, false)], carica: [fai(0, true), fai(1, true)] };
});

export const stampante = () => una('stampante', () => {
  const fai = (st) => {
    const p = new Pix(52, 52, 25, 46), dy = st === 2 ? 1 : 0;
    p.blocco(-13, -11, 27, 11, '#4a5272'); p.rett(-11, -8, 23, 1, '#2f3552'); p.rett(-2, -6, 6, 2, '#8d95b5'); // mobiletto
    p.poligono([[-10, -31 + dy], [6, -31 + dy], [4, -39 + dy], [-8, -39 + dy]], '#f8f8ff'); p.linea(-6, -36 + dy, 2, -36 + dy, '#a9b2cb'); p.linea(-6, -34 + dy, 3, -34 + dy, '#a9b2cb');
    p.blocco(-16, -31 + dy, 32, 21, '#d9d3c2'); p.rett(-16, -31 + dy, 32, 5, '#f0ebdc'); p.rett(-16, -13 + dy, 32, 3, '#a39b86');
    p.rett(-3, -29 + dy, 16, 8, '#1f2b3a'); // schermo con occhi
    const o = st ? '#ff5a4a' : '#7dffa8';
    p.rett(1, -27 + dy, 3, 4, o); p.rett(8, -27 + dy, 3, 4, o); if (st) { p.linea(0, -29 + dy, 4, -27 + dy, '#1f2b3a'); p.linea(8, -27 + dy, 12, -29 + dy, '#1f2b3a'); }
    p.rett(-13, -28 + dy, 5, 2, '#5b84c4'); p.rett(-13, -25 + dy, 5, 2, '#5b84c4'); p.punto(-11, -22 + dy, st ? '#ff3b3b' : '#35c46c');
    p.rett(4, -19 + dy, 13, 4, '#2a2436'); p.rett(5, -18 + dy, 12, 1, '#524a66'); // fessura
    if (st === 2) p.rett(10, -18 + dy, 11, 2, '#ffffff');
    return p.contorno(CONT).sprite();
  };
  return { ferma: [fai(0)], carica: [fai(1), fai(0)], spara: [fai(2)] };
});

/* ---------- Mezzo: la sedia da ufficio corazzata ---------- */
export const sedia = () => una('sedia', () => {
  const dietro = (() => {
    const p = new Pix(64, 64, 32, 56);
    p.capsula(-13, -16, -15, -40, 3, 3.4, '#2f7a8a'); p.capsula(-11, -20, -12, -37, 2, 2, '#49a9b8');
    return p.contorno(CONT).sprite();
  })();
  const ruote = [0, 1, 2, 3].map((i) => {
    const p = new Pix(64, 64, 32, 56);
    for (const [k, wx] of [-14, -5, 5, 14].entries()) { p.ellisse(wx, -3, 3, 3, '#343a52'); p.punto(wx + Math.cos(i * 0.8 + k) * 2, -3 + Math.sin(i * 0.8 + k) * 2, '#c9d2ea'); }
    p.poligono([[-15, -6], [15, -6], [4, -10], [-4, -10]], '#8d95b5'); p.rett(-2, -14, 5, 5, '#59607c');
    return p.contorno(CONT).sprite();
  });
  const davanti = (() => {
    const p = new Pix(64, 64, 32, 56);
    p.blocco(-16, -25, 32, 12, '#8d95b5'); // corazza
    for (let q = -14; q < 14; q += 7) p.poligono([[q, -15], [q + 3, -15], [q + 7, -19], [q + 4, -19]], '#ffcf3a');
    p.rett(-15, -20, 30, 1, '#59607c'); for (const q of [-13, -5, 4, 12]) p.punto(q, -23, '#e4e8f4');
    p.blocco(11, -30, 6, 8, '#6b7393'); p.capsula(-9, -27, 1, -27, 1.8, 1.8, '#2f7a8a');
    return p.contorno(CONT).sprite();
  })();
  const cannone = {};
  for (const d in DIREZIONI) cannone[d] = [0, 1].map((fr) => {
    const p = new Pix(64, 64, 32, 32), a = DIREZIONI[d] * RAD, q = fr ? -2 : 0;
    p.asta(0, 0, a, 0 + q, -4, 16, 8, '#6b7393'); p.asta(0, 0, a, 0 + q, -4, 16, 1, '#c9d2ea'); p.asta(0, 0, a, q, 3, 16, 1, '#454b66'); p.asta(0, 0, a, 15 + q, -5, 4, 10, '#e8393b'); p.asta(0, 0, a, 15 + q, -5, 4, 2, '#ff9c86');
    p.ellisse(0, 0, 5, 5, '#8d95b5'); p.ellisse(0, 0, 2, 2, '#ffcf3a');
    return p.contorno(CONT).sprite();
  });
  return { dietro, davanti, ruote, cannone };
});

/* ---------- Oggetti e scenario distruttibile ---------- */
export const COLORI_ARMA = { postit: '#ffd93a', laser: '#37e0ff', toner: '#ec3f9b', puntine: '#f08a2c' };
export const oggetto = (tipo) => una('ogg' + tipo, () => {
  const p = new Pix(30, 30, 15, 24);
  switch (tipo) {
    case 'postit': case 'laser': case 'toner': case 'puntine': {
      p.blocco(-11, -17, 22, 17, mescola(COLORI_ARMA[tipo], '#2a1a4a', 0.35)); p.rett(-9, -15, 18, 13, '#241a33');
      p.rett(-11, -17, 22, 2, COLORI_ARMA[tipo]);
      const q = new Pix(40, 24, 14, 12); arma(q, tipo, 0, 0, 0, 0);
      // arma rimpicciolita al centro
      for (let y = -7; y < 8; y++) for (let x = -9; x < 9; x++) { const v = q.leggi(x * 1.5 + 2, y * 1.5); if (v) p.punto(x, y - 9, v); }
      break;
    }
    case 'granate': p.blocco(-9, -5, 18, 5, '#8a5a30'); tazza(p, -4, -8); tazza(p, 4, -8); p.rett(-9, -5, 18, 1, '#c98a4b'); break;
    case 'brioche': p.ellisse(0, -5, 8, 5, '#e8a04a'); p.linea(-4, -9, -5, -2, '#a85f22'); p.linea(0, -10, 0, -1, '#a85f22'); p.linea(4, -9, 5, -2, '#a85f22'); break;
    case 'fattura': p.blocco(-6, -16, 13, 16, '#fbfaf2'); p.rett(-4, -13, 9, 1, '#8d95b5'); p.rett(-4, -11, 6, 1, '#8d95b5'); p.rett(-4, -9, 8, 1, '#8d95b5'); p.rett(-3, -6, 8, 4, '#35a45c'); p.rett(-2, -5, 6, 2, '#c8ffd8'); break;
    case 'moneta': p.ellisse(0, -5, 5, 5, '#ffcf3a'); p.rett(-1, -8, 2, 6, '#a86a10'); p.rett(-2, -7, 4, 1, '#a86a10'); break;
    case 'vita': p.poligono([[0, -1], [-8, -9], [-8, -13], [-5, -15], [0, -12], [5, -15], [8, -13], [8, -9]], '#ff5a78'); p.rett(-6, -13, 3, 2, '#ffd0d8'); break;
  }
  return p.contorno(CONT).sprite();
});

// Colori delle casse in ogni ambiente: base, luce, ombra, nastro
const CASSE = {
  cartone: ['#c68f56', '#e8b87c', '#96642f', '#dfc08c'], regalo: ['#e8559b', '#ff9cc8', '#a02c68', '#ffe14a'],
  ghiaccio: ['#6fb4e8', '#c4ecff', '#3a78b4', '#ffffff'], baule: ['#4a5068', '#8a92b0', '#2a2e42', '#c9d2ea'],
};
export const arredo = (tipo, danno = 0, casse = 'cartone') => una('arr' + tipo + danno + casse, () => {
  let p; const [CB, CL, CO, CN] = CASSE[casse];
  const r = caso(danno * 7 + 3);
  if (tipo === 'scatolone' || tipo === 'scatola') {
    const g = tipo === 'scatolone' ? 32 : 16;
    p = new Pix(g + 4, g + 4, g / 2 + 2, g + 2);
    p.blocco(-g / 2, -g, g, g, CB); p.rett(-g / 2, -g, g, 2, CL); p.rett(-2, -g, 4, g, CN); p.rett(-g / 2, -Math.round(g * 0.62), g, 1, CO);
    if (g > 16) { p.rett(4, -10, 9, 6, '#fbf4e2'); p.rett(5, -8, 6, 1, CO); p.rett(5, -6, 4, 1, CO); p.poligono([[-12, -6], [-9, -10], [-6, -6]], CO); p.rett(-10, -6, 3, 3, CO); } else { p.rett(3, -5, 4, 2, '#fbf4e2'); }
    for (let i = 0; i < danno * 4; i++) { const x = -g / 2 + 2 + r() * (g - 5), y = -g + 3 + r() * (g - 6); p.rett(x, y, 3, 2, mescola(CO, '#17111f', 0.35)); p.punto(x + 1, y, '#17111f'); }
  } else if (tipo === 'scrivania') {
    p = new Pix(52, 22, 26, 18);
    p.blocco(-24, -16, 48, 4, '#d99a58'); p.rett(-22, -12, 3, 12, '#8a5a30'); p.rett(19, -12, 3, 12, '#8a5a30'); p.blocco(6, -12, 13, 12, '#b3773f'); p.rett(10, -9, 5, 1, '#f0d9a0'); p.rett(10, -4, 5, 1, '#f0d9a0'); p.rett(-19, -12, 25, 4, '#a56f3a');
    for (let i = 0; i < danno * 4; i++) { const x = -22 + r() * 40; p.linea(x, -16, x + 3, -13, '#5a3416'); }
  } else {
    p = new Pix(22, 20, 11, 17);
    p.blocco(-9, -15, 18, 12, '#59607c'); p.rett(-7, -13, 14, 8, danno ? '#1b2233' : '#2f8fc4'); p.rett(-1, -3, 3, 2, '#343a52'); p.rett(-5, -1, 11, 1, '#59607c');
    if (!danno) { p.rett(-6, -12, 6, 1, '#c8f4ff'); p.rett(-4, -10, 7, 1, '#8ae0ff'); p.rett(-6, -8, 5, 1, '#8ae0ff'); } else { p.linea(-5, -12, 0, -8, '#9ad0e8'); p.linea(0, -8, 5, -12, '#9ad0e8'); p.linea(0, -8, 1, -6, '#9ad0e8'); }
  }
  return p.contorno(CONT).sprite();
});

/** Trampolino "Mi piace": 0 schiacciato, 1 a riposo, 2 allungato. */
export const molla = (i) => una('molla' + i, () => {
  const p = new Pix(36, 34, 18, 30), h = [5, 9, 15][i];
  p.blocco(-12, -3, 24, 3, '#59607c'); for (let y = -4; y > -h + 1; y -= 3) { p.linea(-7, y, 6, y - 1, '#c9d2ea'); p.linea(-7, y - 1, 6, y - 2, '#8d95b5'); }
  p.blocco(-14, -h - 3, 28, 5, '#ff4a7a'); p.rett(-14, -h - 3, 28, 1, '#ffc0d4'); p.rett(-4, -h - 2, 2, 2, '#fff'); p.rett(1, -h - 2, 2, 2, '#fff'); p.rett(-4, -h, 7, 1, '#fff'); p.rett(-2, -h + 1, 3, 1, '#fff');
  return p.contorno(CONT).sprite();
});

/** Totem "BACKUP": il checkpoint. */
export const backup = (attivo, i = 0) => una('bk' + attivo + i, () => {
  const p = new Pix(36, 60, 18, 56);
  p.blocco(-9, -4, 18, 4, '#59607c'); p.rett(-2, -20, 4, 16, '#8d95b5');
  p.blocco(-13, -46, 26, 27, attivo ? '#2f8fe0' : '#5a617e'); p.rett(-7, -46, 14, 9, '#d6dcec'); p.rett(2, -45, 3, 7, '#343a52'); p.rett(-9, -33, 18, 12, '#fbfaf2');
  if (attivo) { p.linea(-5, -27, -2, -24, '#20a050'); p.linea(-5, -26, -2, -23, '#20a050'); p.linea(-2, -24, 5, -31, '#20a050'); p.linea(-2, -23, 5, -30, '#20a050'); } else { p.rett(-6, -30, 12, 1, '#a9b2cb'); p.rett(-6, -27, 12, 1, '#a9b2cb'); p.rett(-6, -24, 8, 1, '#a9b2cb'); }
  p.rett(-1, -51, 2, 4, '#8d95b5'); p.ellisse(0, -52, 2, 2, attivo ? (i ? '#c8ffd8' : '#35e07c') : '#a33');
  return p.contorno(CONT).sprite();
});

/* ---------- Proiettili ---------- */
export const colpo = (tipo) => una('col' + tipo, () => {
  const p = new Pix(24, 24, 12, 12);
  switch (tipo) {
    case 'graffetta': p.rett(-4, -2, 8, 1, '#ffffff'); p.rett(-4, -1, 8, 1, '#c9d2ea'); p.rett(-4, -2, 1, 4, '#c9d2ea'); p.rett(3, -2, 1, 4, '#ffffff'); break;
    case 'graffettaV': p.rett(-2, -4, 1, 8, '#ffffff'); p.rett(-1, -4, 1, 8, '#c9d2ea'); p.rett(-2, -4, 4, 1, '#c9d2ea'); p.rett(-2, 3, 4, 1, '#ffffff'); break;
    case 'graffettaD': p.linea(-3, 3, 3, -3, '#ffffff'); p.linea(-3, 2, 2, -3, '#c9d2ea'); p.punto(-2, 4, '#fff'); p.punto(4, -2, '#fff'); break;
    case 'postit0': p.rett(-3, -3, 7, 7, '#ffe14a'); p.rett(-3, 3, 7, 1, '#d8a820'); p.rett(-2, -1, 4, 1, '#a8781c'); break;
    case 'postit1': p.rett(-3, -3, 7, 7, '#ff86b8'); p.rett(-3, 3, 7, 1, '#c84a82'); p.rett(-2, -1, 4, 1, '#8c2f58'); break;
    case 'postit2': p.rett(-3, -3, 7, 7, '#8ae67a'); p.rett(-3, 3, 7, 1, '#4aa648'); p.rett(-2, -1, 4, 1, '#2f6f33'); break;
    case 'puntina': p.rett(-2, -2, 3, 4, '#ff4a4a'); p.punto(-2, -2, '#ffb0a0'); p.rett(1, 0, 3, 1, '#e4e8f4'); break;
    case 'granata': tazza(p, 0, 0); break;
    case 'cannonata': p.ellisse(0, 0, 4, 4, '#ffcf3a'); p.ellisse(0, 0, 2, 2, '#ffffff'); break;
    case 'busta': p.blocco(-6, -4, 12, 9, '#fff6dc'); p.linea(-6, -4, 0, 1, '#c0885a'); p.linea(5, -4, 0, 1, '#c0885a'); p.rett(3, -6, 4, 4, '#ff3b3b'); break;
    case 'foglio': p.blocco(-6, -4, 12, 8, '#ffffff'); p.rett(-4, -2, 8, 1, '#8d95b5'); p.rett(-4, 0, 6, 1, '#8d95b5'); break;
    case 'notifica': p.ellisse(0, 0, 6, 6, '#ff3b4a'); p.rett(-1, -4, 2, 5, '#ffffff'); p.rett(-1, 2, 2, 2, '#ffffff'); break;
    case 'minore': for (const o of [0, 1]) { p.linea(4, -6 + o, -3, 0 + o, '#ff9ad0'); p.linea(-3, 0 + o, 4, 6 + o, '#ff9ad0'); } p.linea(4, -5, -2, 0, '#fff'); break;
    case 'maggiore': for (const o of [0, 1]) { p.linea(-4, -6 + o, 3, 0 + o, '#8ad8ff'); p.linea(3, 0 + o, -4, 6 + o, '#8ad8ff'); } p.linea(-4, -5, 2, 0, '#fff'); break;
  }
  return p.contorno(CONT).sprite();
});

export const razzo = (dir) => una('razzo' + dir, () => {
  const p = new Pix(32, 32, 16, 16), a = DIREZIONI[dir] * RAD;
  p.asta(0, 0, a, -9, -3, 14, 6, '#2d2f42'); p.asta(0, 0, a, -9, -3, 14, 1, '#7d84a8'); p.asta(0, 0, a, 5, -2, 3, 4, '#ec3f9b'); p.asta(0, 0, a, -5, -3, 2, 6, '#22c3e6'); p.asta(0, 0, a, -2, -3, 2, 6, '#ffd93a'); p.asta(0, 0, a, -11, -5, 3, 10, '#59607c');
  return p.contorno(CONT).sprite();
});

/* ---------- Esplosioni, sbuffi, fuoco ---------- */
function scoppio(raggio, seme, colori, n = 12) {
  const r = caso(seme), palle = [...Array(n)].map((_, i) => ({ a: r() * 6.28, d: i ? r() * 0.62 : 0, g: 0.34 + r() * 0.3, t: r() * 0.25 }));
  const FR = 10, G = Math.ceil(raggio * 1.35) * 2 + 4;
  return [...Array(FR)].map((_, f) => {
    const p = new Pix(G, G, G / 2, G / 2), t = f / (FR - 1);
    const strato = (k) => {
      for (const b of palle) {
        const e = Math.max(0, Math.min(1, (t - b.t * 0.5) / 0.9));
        const dim = raggio * b.g * (e < 0.35 ? 0.5 + (e / 0.35) * 0.62 : 1.12 * (1 - (e - 0.35) / 0.65)) * (1 - k * 0.27);
        if (dim < 1) continue;
        const d = b.d * raggio * (0.35 + 0.75 * Math.sqrt(e)), x = Math.cos(b.a) * d, y = Math.sin(b.a) * d - e * raggio * 0.35;
        const c = colori[Math.max(0, Math.min(colori.length - 1, Math.floor(e * colori.length * 0.9) + (1 - k)))];
        p.ellisse(x, y, dim, dim, { s: c, m: c, l: c });
      }
    };
    strato(0); strato(1); strato(2);
    if (t > 0.55) { const q = caso(seme + f); for (let i = 0; i < p.d.length; i++) if (p.d[i] && q() < (t - 0.55) * 1.6) p.d[i] = 0; }
    return { c: p.tela(), ox: G / 2, oy: G / 2, w: G, h: G };
  });
}
const FUOCO = ['#ffffff', '#fff0a0', '#ffc93a', '#ff8a24', '#dd4a1e', '#7a3340', '#4a3148'];
const FUMO = ['#ffffff', '#f0e8f4', '#d6cce0', '#b0a4c0', '#8a7d9c'];
const TONER = ['#ffffff', '#7de8ff', '#ec3f9b', '#5a4a80', '#3b3358', '#2a2440', '#1f1a30'];
const CAFFE = ['#ffffff', '#ffe6b0', '#d99a58', '#9a5a30', '#6b3c22', '#4a2a1c', '#3a2430'];
export const esplosione = (tipo, i) => una('esp' + tipo + i, () => {
  switch (tipo) {
    case 'piccola': return scoppio(13, 11 + i * 5, FUOCO, 7);
    case 'media': return scoppio(24, 21 + i * 5, FUOCO, 11);
    case 'grande': return scoppio(40, 31 + i * 5, FUOCO, 16);
    case 'fumo': return scoppio(14, 41 + i * 5, FUMO, 7);
    case 'toner': return scoppio(34, 51 + i * 5, TONER, 15);
    case 'caffe': return scoppio(34, 61 + i * 5, CAFFE, 15);
  }
});

/** Fiamme animate: 12 fotogrammi. fuoco() è affiancabile (64x48), falo() è un fuoco singolo (48x48). */
function fiamme(W, H, seme, singolo) {
  const r = caso(seme), v = new Uint8Array(W * H);
  const pal = [null, null, '#4a1a2e', '#6b1f2c', '#8f2a26', '#b83a20', '#dd541e', '#f27a22', '#ff9f2e', '#ffc342', '#ffe27a', '#fff6c8'];
  const passo = () => {
    for (let x = 0; x < W; x++) v[(H - 1) * W + x] = singolo && (x < 5 || x >= W - 5) ? 0 : 11;
    for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) {
      const q = v[y * W + x], k = Math.floor(r() * 3), nx = (x - k + 1 + W) % W;
      const bordo = singolo ? Math.abs(x - W / 2) / (W / 2) : 0;
      v[(y - 1) * W + nx] = Math.max(0, q - (r() < 0.27 + bordo * bordo * 0.75 ? 1 : 0));
    }
  };
  for (let i = 0; i < 160; i++) passo();
  return [...Array(12)].map(() => {
    passo(); passo(); passo();
    const p = new Pix(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let t = 0, n = 0; // media dei vicini: fiamme a macchie, non a puntini
      for (let j = -2; j <= 2; j++) for (let i = -1; i <= 1; i++) { const yy = y + j; if (yy < H && yy >= 0) { t += v[yy * W + ((x + i + W) % W)]; n++; } }
      const c = pal[Math.round(t / n)]; if (c) p.punto(x, y, c);
    }
    return p.tela();
  });
}
export const fuoco = () => una('fuoco', () => fiamme(64, 48, 99, false));
export const falo = () => una('falo', () => fiamme(48, 48, 7, true));

export const ombra = () => una('ombra', () => { const c = nuovaTela(40, 6), x = c.getContext('2d'); x.fillStyle = 'rgba(10,5,20,.38)'; x.fillRect(6, 0, 28, 6); x.fillRect(2, 1, 36, 4); x.fillRect(0, 2, 40, 2); return c; });
