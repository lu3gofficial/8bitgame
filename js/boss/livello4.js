// Livello 4, Foto e video: "La giraffa impazzita" (mini-boss, l'asta del microfono) e "Il cugino col telefonino" (boss finale).
import { Pix, disegna, mescola } from '../pixel.js';
import { scrivi } from '../font.js';
import { BossBase, ATTACCHI, verso, occhi, conSprite } from './comune.js';

const memo = {}, una = (k, f) => memo[k] || (memo[k] = f()), CONT = '#17111f';

/* =================== MINI-BOSS: LA GIRAFFA IMPAZZITA =================== */
const GIALLO = '#f0b83a', MACCHIA = '#a85f22';
const baseGiraffa = (fr, furia) => una('gir' + fr + furia, () => {
  const p = new Pix(130, 100, 65, 92), o = fr ? 3 : 0;
  for (const [x, d] of [[-26, -o], [-9, o], [12, -o], [28, o]]) { p.capsula(x, -34, x + d, -7, 4, 3, GIALLO); p.ellisse(x + d, -5, 5, 4.6, '#343a52'); p.ellisse(x + d, -5, 2, 2, '#c9d2ea'); }
  p.blocco(-38, -62, 78, 32, GIALLO); p.ellisse(-36, -46, 7, 15, GIALLO); p.ellisse(38, -46, 8, 16, GIALLO);
  for (const [x, y, r] of [[-24, -52, 6], [-8, -42, 5], [8, -54, 6], [24, -44, 6], [34, -56, 4], [-34, -40, 4]]) p.ellisse(x, y, r, r * 0.8, MACCHIA);
  p.blocco(6, -76, 26, 15, '#4f5673'); p.rett(9, -73, 12, 8, '#17111f'); p.rett(10, -70, 3, 4, '#35e07c'); p.rett(14, -72, 3, 6, '#ffcf3a'); p.rett(18, -71, 2, 5, furia ? '#ff4a4a' : '#35e07c'); p.ellisse(27, -69, 3, 3, furia ? '#ff4a4a' : '#8d95b5');
  p.capsula(44, -50, 54, -36 + o, 2.4, 1.4, MACCHIA); p.ellisse(55, -33 + o, 3, 4, '#3a2a28');
  return p.contorno(CONT).sprite();
});
const testaGiraffa = (bocca, furia) => una('tg' + bocca + furia, () => { // guarda a sinistra
  const p = new Pix(86, 64, 46, 36), a = [2, 7, 12][bocca], c = furia ? '#e07a4a' : '#8d8a94';
  for (const x of [6, 16]) { p.capsula(x, -14, x + 2, -25, 2, 2, GIALLO); p.ellisse(x + 2, -27, 3.4, 3.4, MACCHIA); }
  p.capsula(22, -8, 34, -14, 3, 2, GIALLO);
  p.capsula(12, 4, -20, 4 + a, 8, 6, c); if (bocca) p.capsula(-6, 5 + a * 0.5, -26, 8 + a, 3, 2.4, '#ff5a7a');
  p.capsula(14, -4, -22, -5, 12, 10, c); for (let i = 0; i < 46; i++) { const x = -32 + (i * 17) % 58, y = -15 + (i * 11) % 22; if (p.leggi(x, y)) p.linea(x, y, x - 2, y + 3, i % 2 ? mescola(c, '#ffffff', 0.35) : mescola(c, '#17111f', 0.35)); } // la cuffia pelosa del microfono
  p.rett(-29, -8, 3, 3, CONT); p.rett(-24, -9, 3, 3, CONT);
  return p.contorno(CONT).sprite();
});
const collo = (k) => una('collo' + k, () => { const p = new Pix(22, 22, 11, 11); p.ellisse(0, 0, 7 - k * 0.25, 7 - k * 0.25, GIALLO); if (k % 2) p.ellisse(-1, 1, 3.4, 3, MACCHIA); return p.contorno(CONT).sprite(); });
const nota = (i) => una('nota' + i, () => { const p = new Pix(22, 24, 11, 14), c = ['#ff7ab0', '#7ad0ff'][i]; p.ellisse(-2, 4, 4, 3.4, c); p.rett(1, -8, 2, 12, c); p.rett(1, -8, 6, 3, c); if (i) { p.ellisse(5, 2, 3, 2.6, c); p.rett(6, -8, 2, 10, c); } return p.contorno(CONT).sprite(); });
const faro = () => una('faro', () => { const p = new Pix(32, 34, 16, 22); p.blocco(-9, -12, 18, 16, '#3a4260'); p.rett(-10, 3, 20, 4, '#ffe9a0'); p.rett(-7, 5, 14, 2, '#ffffff'); p.rett(-2, -17, 4, 6, '#8d95b5'); return p.contorno(CONT).sprite(); });

export class Giraffa extends BossBase {
  constructor(m, L, S) { super('giraffa', m, L, S, { x: 404 }); this.testa = { x: L + 360, y: S - 130 }; }
  corpo() { return [{ x: this.testa.x + 2, y: this.testa.y + 18, w: 58, h: 42, chiave: 'testa' }, { x: this.x, y: this.y, w: 84, h: 66, chiave: 'corpo' }]; }
  contatto() { return [{ x: this.x, y: this.y, w: 72, h: 58 }, ...(this.at?.prim === 'testate' && this.at.sotto?.v && (!this.at.sotto.giu || this.at.sotto.t < this.at.sotto.giu + 8) ? [{ x: this.testa.x, y: this.testa.y + 14, w: 44, h: 30 }] : [])]; }
  bocca() { return { x: this.testa.x - 24, y: this.testa.y + 8 }; }
  attacchi() {
    const b = [{ prim: 'testate', giri: 2 + this.fase, grido: 'Prova microfono!' }, { prim: 'raggio', testo: 'FIIIIIIIII', colore: '#ff8a24' }, { prim: 'ventaglio', n: 4 + this.fase, raffiche: 3, spr: conSprite((f) => nota(f.i ??= Math.random() < 0.5 ? 0 : 1)), grido: 'Uno, due, tre, prova!' }];
    return this.fase ? [...b, { prim: 'pioggia', n: 7, spazio: 64, spr: conSprite(faro), grido: 'Cadono i fari!' }] : b;
  }
  colpito(d, parte, m) { super.colpito(parte?.chiave === 'corpo' ? d * 0.7 : d, parte, m); }
  /** Testate a ripetizione sul punto segnato. */
  testate(b, m, g, a) {
    if (a.t === 1) { a.fatte = 0; a.sotto = null; }
    if (!a.sotto) { if (a.fatte++ >= a.giri) return true; a.sotto = { t: 0, o: this.testa, basso: 14, alto: 136, larg: 28, sosta: 40, pre0: Math.round(this.pre * 0.7), onde: this.fase > 0 }; }
    a.sotto.t++; if (ATTACCHI.schianto(this, m, g, a.sotto)) a.sotto = null; this.testa.x = Math.min(this.testa.x, this.x - 58);
    return false;
  }
  passo(m) { const a = this.at, h = this.testa; if (a?.prim !== 'testate') { const r = a?.prim === 'raggio' ? a.y : null; h.x = verso(h.x, this.x - 58 + Math.sin(this.t * 0.04) * 12, 0.09, 4); h.y = verso(h.y, r !== null && r !== undefined ? r - 6 : this.suolo - 118 + Math.cos(this.t * 0.055) * 12, 0.12, 5); } return super.passo(m); }
  figura(ctx, m, x, y, S, cx, cy) {
    const T = this.t, a = this.at, ent = this.entrata > 0 ? Math.max(0, this.entrata - 30) * 2.4 : 0, g = m.giocatore, hx = this.testa.x - cx + ent, hy = this.testa.y - cy + (this.morto ? Math.min(90, this.fine * 1.4) : 0);
    disegna(ctx, S(baseGiraffa(Math.floor(T / 12) % 2, this.fase)), x + ent, y);
    const ax = x + ent - 30, ay = y - 56, mx = (ax + hx) / 2 + 18, my = Math.min(ay, hy) - 26; const N = Math.max(11, Math.ceil((Math.hypot(hx + 26 - ax, hy - ay) + 26) / 9)); for (let k = 0; k <= N; k++) { const t = k / N, u = 1 - t; disegna(ctx, collo(Math.round((k * 11) / N / 2) * 2 + (k % 2 ? 1 : 0)), u * u * ax + 2 * u * t * mx + t * t * (hx + 26), u * u * ay + 2 * u * t * my + t * t * (hy - 4)); }
    disegna(ctx, S(testaGiraffa(a ? (T % 10 < 5 ? 2 : 1) : 0, this.fase)), hx, hy);
    occhi(ctx, Math.round(hx) + 2, Math.round(hy) - 9, g.x - this.testa.x, g.y - 20 - this.testa.y, { d: 7, r: 5, rabbia: 1, chiusi: T % 150 < 6, morto: this.morto, palpebra: '#6a5a5c' });
    if (a?.prim === 'testate' && a.sotto && !a.sotto.giu) { const bx = Math.round(this.testa.x - cx), s = this.suolo - cy; if (T % 8 < 5) { ctx.fillStyle = '#ff3b4a'; ctx.fillRect(bx - 26, s - 3, 52, 3); ctx.fillRect(bx - 26, s - 8, 2, 5); ctx.fillRect(bx + 24, s - 8, 2, 5); } scrivi(ctx, '!', bx, s - 20, { colore: '#ffcf3a', al: 'centro', grassetto: true }); }
  }
}
export function* spriteGiraffa() { for (const f of [0, 1]) for (const k of [0, 1]) yield baseGiraffa(f, k); for (const b of [0, 1, 2]) for (const k of [0, 1]) yield testaGiraffa(b, k); for (let k = 0; k < 14; k++) yield collo(k); yield nota(0); yield nota(1); yield faro(); }

/* =================== BOSS: IL CUGINO COL TELEFONINO =================== */
const cugino = (posa, fr) => una('cug' + posa + fr, () => { // guarda a sinistra; posa 0 telefono avanti, 1 esulta, 2 sul drone
  const p = new Pix(170, 176, 88, 168), PE = '#eab48a', M = '#e8434a', o = fr ? 2 : 0;
  // gambe: bermuda, calzini alti e sandali
  for (const [x, d] of posa === 2 ? [[-12, -8], [14, 10]] : [[-13, -4 - o], [15, 5 + o]]) { p.capsula(x, -52, x + d, -30, 11, 10, '#3f6bb0'); p.capsula(x + d, -28, x + d, -14, 5, 4.6, PE); p.capsula(x + d, -14, x + d, -6, 5, 5, '#ffffff'); p.capsula(x + d + 2, -3, x + d - 11, -3, 4, 3.4, '#8a5230'); p.rett(x + d - 8, -8, 9, 3, '#8a5230'); }
  // braccio dietro
  if (posa === 1) { p.capsula(20, -92, 40, -112, 7, 6, M); p.capsula(40, -112, 38, -134, 5, 4.4, PE); p.ellisse(38, -138, 6, 6, PE); } else { p.capsula(20, -92, 34, -74, 7, 6, M); p.capsula(34, -74, 24, -60, 5, 4.4, PE); p.ellisse(23, -58, 5.4, 5.4, PE); }
  // busto con camicia a fiori
  p.ellisse(2, -74, 27, 27, M); p.ellisse(0, -60, 25, 17, M); p.rett(-7, -100, 15, 12, PE); p.poligono([[-8, -98], [10, -98], [2, -78]], '#fff6dc'); p.linea(2, -78, 1, -48, '#a82430');
  for (const [x, y] of [[-16, -84], [16, -80], [-8, -64], [12, -58], [-19, -60], [22, -66], [2, -52]]) { for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) p.rett(x + a - 1, y + b - 1, 3, 3, '#ffe27a'); p.rett(x - 1, y - 1, 3, 3, '#ff8a24'); }
  p.capsula(-9, -96, 0, -80, 1.2, 1.2, '#ffcf3a'); p.capsula(0, -80, 10, -96, 1.2, 1.2, '#ffcf3a'); p.ellisse(0, -78, 3, 3, '#ffcf3a');
  // testa: cappellino al contrario, occhiali da sole, sorrisone
  p.ellisse(-1, -118, 22, 21, PE); p.ellisse(20, -115, 5, 6, PE); p.rett(-20, -108, 6, 2, '#d0946c');
  for (let k = 0; k < 17; k++) { const w = Math.sqrt(1 - Math.pow((16 - k) / 18, 2)) * 23; p.rett(-1 - w, -141 + k, w * 2, 1, k < 4 ? '#5ad0a0' : '#2fa87c'); } p.rett(-23, -125, 45, 4, '#1f7a5c'); p.capsula(18, -124, 34, -119, 4, 3, '#2fa87c'); p.rett(-6, -138, 12, 9, '#ffffff'); p.rett(-3, -136, 6, 5, '#e8434a');
  p.rett(-24, -119, 40, 3, CONT); p.ellisse(-15, -114, 8, 6.4, CONT); p.ellisse(4, -114, 8, 6.4, CONT); p.rett(-20, -118, 5, 2, '#8a5aff'); p.rett(-1, -118, 5, 2, '#8a5aff'); p.rett(-18, -114, 3, 2, '#ff7ab0'); p.rett(1, -114, 3, 2, '#ff7ab0');
  p.poligono([[-20, -106], [9, -106], [5, -98], [-14, -98]], '#7a1424'); p.rett(-18, -106, 25, 4, '#ffffff'); for (let i = 0; i < 5; i++) p.rett(-14 + i * 5, -106, 1, 4, '#c9d2ea'); p.ellisse(-9, -98, 8, 2, '#5a3a2a');
  // braccio davanti con il telefono gigante
  const by = posa === 1 ? -128 : -84, bx = posa === 1 ? -44 : -50; p.capsula(-20, -92, -34, posa === 1 ? -108 : -78, 8, 6.4, M); p.capsula(-34, posa === 1 ? -108 : -78, bx + 4, by + 2, 5.4, 4.6, PE);
  p.blocco(bx - 13, by - 30, 26, 52, '#2a2e42'); p.rett(bx - 11, by - 28, 22, 48, '#3f4460'); p.blocco(bx - 9, by - 26, 18, 21, '#17111f'); for (const [x, y] of [[-4, -21], [4, -21], [-4, -12]]) { p.ellisse(bx + x, by + y, 3.4, 3.4, '#59607c'); p.ellisse(bx + x, by + y, 1.8, 1.8, '#5ae0ff'); } p.ellisse(bx + 4, by - 12, 2, 2, '#ffe14a'); p.rett(bx - 5, by + 6, 10, 8, '#ff7ab0');
  p.ellisse(bx + 11, by + 6, 6, 6, PE); for (let i = 0; i < 3; i++) p.capsula(bx + 8, by + 1 + i * 5, bx + 13, by + 1 + i * 5, 2, 2, PE);
  return p.contorno(CONT).sprite();
});
const dronone = (fr) => una('dronone' + fr, () => { const p = new Pix(150, 40, 75, 20); p.blocco(-34, -4, 68, 13, '#4f5673'); p.rett(-34, -4, 68, 3, '#c9d2ea'); for (const s of [-1, 1]) { p.capsula(s * 32, 0, s * 56, -4, 3, 3, '#8d95b5'); p.rett(s * 56 - 2, -11, 4, 8, '#343a52'); p.rett(s * 56 - (fr ? 16 : 8), -13, fr ? 32 : 16, 2, '#e4e8f4'); p.ellisse(s * 56, 1, 4, 3, s < 0 ? '#ff4a4a' : '#35e07c'); } p.ellisse(0, 9, 7, 5, '#17111f'); p.ellisse(0, 10, 4, 3, '#5ae0ff'); return p.contorno(CONT).sprite(); });
const cuoricino = () => una('cuoricino', () => { const p = new Pix(22, 22, 11, 11); p.poligono([[0, 7], [-7, 0], [-7, -4], [-4, -6], [0, -3], [4, -6], [7, -4], [7, 0]], '#ff3b6a'); p.rett(-5, -4, 2, 2, '#ffd0e0'); return p.contorno(CONT).sprite(); });
const selfie = () => una('selfie', () => { const p = new Pix(28, 32, 14, 16); p.blocco(-9, -11, 18, 22, '#ffffff'); p.rett(-7, -9, 14, 13, '#7ad0e8'); p.ellisse(0, -2, 4, 5, '#eab48a'); p.rett(-4, -8, 9, 3, '#2fa87c'); p.rett(-4, -3, 8, 2, CONT); return p.contorno(CONT).sprite(); });

export class Cugino extends BossBase {
  constructor(m, L, S) { super('cugino', m, L, S, { x: 396, entrata: 110 }); }
  get vola() { return this.fase > 0 || (this.cambio > 0 && this.cambio < 50); }
  corpo() { return this.vola ? [{ x: this.x + 4, y: this.y + 8, w: 84, h: 142 }] : [{ x: this.x + 2, y: this.y, w: 74, h: 138 }]; }
  contatto() { return this.vola ? [{ x: this.x, y: this.y + 8, w: 78, h: 70 }] : [{ x: this.x + 4, y: this.y, w: 48, h: 116 }]; }
  bocca() { return { x: this.x + this.dir * 56, y: this.y - 98 }; }
  attacchi() {
    const F = { prim: 'mirino', giri: 3 + (this.fase > 1 ? 1 : 0), grido: 'Sorridi!' }, R = { prim: 'raggio', testo: 'FLASH', colore: '#f0c81e', giri: 2 + (this.fase > 1 ? 1 : 0) }, L = { prim: 'lanci', n: 3, spr: conSprite(selfie, 10), colori: ['#ffffff', '#7ad0e8', '#ff7ab0'], grido: 'Te lo faccio gratis!' }, V = { prim: 'ventaglio', n: 5, spr: conSprite(cuoricino), grido: 'Mettimi un cuoricino!' };
    const S = { prim: 'schianto', larg: 50, alto: 96, grido: 'Ripresa col drone!' }, C = { prim: 'colonne', colore: '#f0c81e', giri: 2, larg: 28, grido: 'Più luce!' }, P = { prim: 'pioggia', n: 7, spazio: 64, spr: conSprite(selfie, 8), grido: 'Scarico il rullino!' };
    return [[F, R, L, V], [S, C, F, P], [F, S, C, V, P]][this.fase];
  }
  riposo(m, g) {
    if (this.vola) { this.x = verso(this.x, this.L + 246 + Math.sin(this.t * 0.018) * 130, 0.05, 1.8); this.y = verso(this.y, this.suolo - 54 + Math.sin(this.t * 0.07) * 6, 0.08, 2.4); this.dir = g.x < this.x ? -1 : 1; }
    else { this.y = verso(this.y, this.suolo, 0.3); this.x = verso(this.x, this.casa, 0.05, 2); }
  }
  passo(m) { if (this.at && this.vola && !this.inerte && this.at.prim !== 'schianto') { this.y = verso(this.y, this.suolo - 56, 0.06, 2.6); } return super.passo(m); }
  figura(ctx, m, x, y, S) {
    const T = this.t, a = this.at, ent = this.entrata > 0 ? Math.max(0, this.entrata - 40) * 2.6 : 0, scatta = a?.prim === 'mirino' || a?.prim === 'raggio', posa = this.vola ? 2 : a && !scatta ? 1 : 0, cam = ent > 0 || Math.abs(this.x - this.casa) > 5;
    if (this.vola) disegna(ctx, S(dronone(T % 4 < 2 ? 1 : 0)), x + ent, y + 4);
    if (this.morto && this.fine > 30) { ctx.save(); ctx.translate(x, y - 60); ctx.rotate(Math.min(1.4, (this.fine - 30) * 0.03)); disegna(ctx, cugino(1, 0), 0, 60, 1); ctx.restore(); return; }
    disegna(ctx, S(cugino(this.vola && a && !scatta ? 1 : posa, cam ? Math.floor(T / 7) % 2 : Math.floor(T / 24) % 2)), x + ent, y - (this.vola ? 2 : 0), -this.dir);
    if (scatta && T % 6 < 3) { const bx = x + this.dir * 54; ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 7, y - 97, 14, 3); ctx.fillRect(bx - 1, y - 103, 3, 14); }
    const b = Math.max(1, Math.ceil((this.hp / this.hpMax) * 100)); if (!this.morto && this.entrata <= 0) { scrivi(ctx, `${b}%`, x + 40, y - 150, { colore: b < 20 && T % 20 < 10 ? '#ff5a5a' : '#c8ffd8', al: 'sx' }); ctx.fillStyle = CONT; ctx.fillRect(x + 25, y - 151, 13, 8); ctx.fillStyle = b < 20 ? '#ff5a5a' : '#35e07c'; ctx.fillRect(x + 26, y - 150, Math.ceil(b * 0.11), 6); }
  }
}
export function* spriteCugino() { for (const p of [0, 1, 2]) for (const f of [0, 1]) yield cugino(p, f); yield dronone(0); yield dronone(1); yield cuoricino(); yield selfie(); }
