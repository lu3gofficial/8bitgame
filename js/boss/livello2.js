// Livello 2, Social e grafica: "Gli abiti da sposa di Magda" (mini-boss) e "Il font sbagliato" (boss finale).
import { Pix, disegna, col } from '../pixel.js';
import { scrivi } from '../font.js';
import { audio } from '../audio.js';
import { BossBase, ATTACCHI, verso, limita, occhi, conSprite } from './comune.js';

const memo = {}, una = (k, f) => memo[k] || (memo[k] = f()), CONT = '#17111f';

/* =================== MINI-BOSS: GLI ABITI DA SPOSA DI MAGDA =================== */
const FIOCCHI = ['#ff7ab0', '#7ad0e8', '#ffcf3a'];
const abito = (i, fr) => una('abito' + i + fr, () => { // nessuno dentro: solo tulle e cattive intenzioni
  const p = new Pix(96, 116, 48, 108), o = [-3, 0, 3, 0][fr], F = FIOCCHI[i];
  p.poligono([[-6, -98], [8, -98], [30 + o, -40], [24 + o, -30], [-22 + o, -30], [-28 + o, -42]], '#c4d4ee'); p.poligono([[-4, -96], [2, -96], [-14 + o, -34], [-22 + o, -36]], '#dce8f8'); // velo
  for (let k = 0; k <= 54; k++) { const q = k / 54, w = 8 + Math.pow(q, 0.8) * 25, x = o * q * q; p.rett(-w + x, -56 + k, w * 2, 1, '#ffffff'); p.rett(-w + x, -56 + k, w * 0.28, 1, '#fff6fb'); p.rett(w * 0.5 + x, -56 + k, w * 0.5, 1, '#d8d4ec'); if (k % 14 > 10) for (let j = -w; j < w; j += 6) p.rett(j + x, -56 + k, 3, 1, '#c8c0e0'); }
  for (let j = -4; j <= 4; j++) p.ellisse(o + j * 7.4, -3, 4.6, 3.6, j % 2 ? '#ffffff' : '#ece6f6');
  p.poligono([[-10, -76], [10, -76], [8, -55], [-8, -55]], '#ffffff'); p.rett(4, -75, 5, 20, '#d8d4ec'); p.rett(-9, -58, 18, 4, F); p.ellisse(-11, -55, 5, 4, F); p.linea(-12, -52, -15 + o, -36, F); p.linea(-11, -52, -12 + o, -34, F);
  p.ellisse(-13, -73, 6, 6, '#ffffff'); p.ellisse(13, -73, 6, 6, '#ece6f6');
  p.capsula(-16, -69, -24, -60 + o, 2.4, 2, '#f4f0fc'); p.capsula(17, -69, 24, -62 - o, 2.4, 2, '#dcd6ee'); p.ellisse(-26, -58 + o, 3.4, 3.4, '#ffffff'); p.ellisse(26, -60 - o, 3.4, 3.4, '#ffffff');
  p.rett(-3, -80, 7, 6, '#c8a06a'); p.ellisse(0, -87, 9, 10, { l: '#fff6e2', m: '#f2e4c8', s: '#e2cda4' }); p.rett(0, -83, 1, 5, '#c8ac7c'); p.rett(-2, -81, 5, 1, '#c8ac7c'); // testa da manichino di sartoria, con la cucitura
  for (const [x, h] of [[-8, 4], [-4, 6], [0, 9], [4, 6], [8, 4]]) p.rett(x, -96 - h, 2, h + 2, '#ffcf3a'); p.rett(-8, -96, 18, 3, '#ffcf3a'); p.punto(0, -103, F); p.punto(1, -103, F);
  return p.contorno(CONT).sprite();
});
const mazzo = () => una('mazzo', () => { const p = new Pix(28, 30, 14, 15); p.capsula(0, 2, 0, 11, 3, 2, '#3f9a58'); p.rett(-3, 6, 7, 2, '#ffffff'); for (const [x, y, c] of [[-5, -2, '#ff7ab0'], [5, -2, '#ffffff'], [0, -7, '#ff4a7a'], [-3, 2, '#ffe4f0'], [4, 3, '#ff9cc8']]) { p.ellisse(x, y, 4.4, 4.4, c); p.punto(x, y, '#ffcf3a'); } return p.contorno(CONT).sprite(); });
const riso = () => una('riso', () => { const p = new Pix(24, 40, 12, 30); for (const [x, y] of [[-5, -4], [1, 0], [6, -7], [-2, -12], [4, -16], [-6, -19], [1, -23]]) { p.rett(x, y, 3, 5, '#fff8e0'); p.punto(x + 2, y + 4, '#d8c890'); } return p.contorno('#5a3a6c').sprite(); });

export class Abiti extends BossBase {
  constructor(m, L, S) { super('abiti', m, L, S, { x: 340, y: S - 40 }); this.abiti = [0, 1, 2].map((i) => ({ i, x: L + 500 + i * 50, y: S - 50, vivo: true, basso: 0, colpo: 0 })); this.casa = this.x; }
  get vivi() { return this.abiti.filter((o) => o.vivo); }
  corpo() { return this.vivi.map((o) => ({ x: o.x, y: o.y, w: 46, h: 98, abito: o, chiave: 'abito' + o.i })); }
  contatto() { return this.vivi.map((o) => ({ x: o.x, y: o.y, w: 34, h: 78 })); }
  pericoli() { if (this.inerte || this.tregua > 0) return []; const a = this.at; return this.contatto().filter((_, i) => (a?.prim === 'tuffi' ? this.vivi[i] === a.o && a.fa : this.vivi[i].y < this.suolo - 60 || this.vivi[i].x > this.L + 270)); }
  bocca(k = 0) { const o = this.vivi[k % Math.max(1, this.vivi.length)] || this.abiti[0]; return { x: o.x - 24, y: o.y - 60 }; }
  attacchi() {
    return [{ prim: 'tuffi', grido: 'Si balla il valzer!' }, { prim: 'lanci', n: 3 + (this.fase === 2 ? 2 : 0), spr: conSprite(mazzo, 8), colori: ['#ff7ab0', '#ffffff', '#ffe4f0', '#3f9a58'], scoppio: 'fumo', grido: 'Il lancio del bouquet!' }, { prim: 'pioggia', n: 7, spazio: 64, spr: conSprite(riso), grido: 'Viva gli sposi!' }, ...(this.fase ? [{ prim: 'raggio', testo: 'SÌ, LO VOGLIO', colore: '#e8559b' }] : [])];
  }
  /** Gli abiti si tuffano uno alla volta sul giocatore. */
  tuffi(b, m, g, a) {
    if (a.t === 1) { a.fila = [...this.vivi, ...(this.fase === 2 ? [this.vivi[0]] : [])]; a.sotto = null; }
    this.#danza(a.o);
    if (!a.sotto) { a.o = a.fila.shift(); if (!a.o) return true; a.sotto = { t: 0, o: a.o, alto: 118, larg: 30, sosta: 40, pre0: Math.round(26 / this.vel) }; }
    a.sotto.t++; const fine = ATTACCHI.schianto(this, m, g, a.sotto); a.fa = a.sotto.fa; a.meta = a.sotto.giu ? null : a.o.x; if (fine) a.sotto = null;
    return false;
  }
  #danza(tranne) { const v = this.vivi; v.forEach((o, k) => { if (o === tranne) return; const an = this.t * 0.03 * this.vel + (k * 6.28) / v.length; o.x = verso(o.x, this.L + 366 + Math.cos(an) * 72, 0.08, 3.4); o.y = verso(o.y, this.suolo - 34 + Math.sin(an) * 26, 0.08, 3.4); }); }
  arriva() { this.#danza(); }
  riposo() { this.#danza(); }
  passo(m) { for (const o of this.abiti) { if (o.colpo > 0) o.colpo--; if (!o.vivo && o.cade < 70) o.cade++; } if (this.at && this.at.prim !== 'tuffi' && !this.inerte) this.#danza(); return super.passo(m); }
  colpito(d, parte, m) { const o = parte?.abito; if (o) { o.colpo = 4; this.ultimoColpito = o; } super.colpito(d, parte, m); if (this.morto) this.#cade(m, this.vivi[0]); }
  alCambio(m) { this.#cade(m, this.ultimoColpito?.vivo ? this.ultimoColpito : this.vivi[0]); this.cambio = 60; }
  #cade(m, o) { if (!o) return; o.vivo = false; o.cade = 0; m.effetti.scoppio('grande', o.x, o.y - 40); m.effetti.schegge(o.x, o.y - 40, 18, ['#ffffff', '#ffd0e4', FIOCCHI[o.i]], 3.2); m.effetti.scritta(['Strappato!', 'Taglia sbagliata!', 'Lavato a 90 gradi!'][o.i], limita(o.x, this.L + 80, this.L + 400), o.y - 110, '#ffd0e4', 90); audio.suona('rottura'); }
  crollo(m) { this.fine++; if (this.fine % 9 === 0 && this.fine < 60) m.effetti.scintille(this.L + 366 + (Math.random() - 0.5) * 100, this.suolo - 60, 8, ['#ffffff', '#ff9cc8']); return this.fine > 84; }
  get svanito() { return false; }
  figura(ctx, m, x, y, S, cx, cy) {
    const T = this.t, g = m.giocatore;
    for (const o of [...this.abiti].sort((a, b) => a.y - b.y)) {
      const ox = Math.round(o.x - cx); let oy = Math.round(o.y - cy);
      if (!o.vivo) { if (o.cade < 60 && o.cade % 4 < 3) { oy = Math.min(this.suolo - cy, oy + o.cade); ctx.drawImage(abito(o.i, 1).c, ox - 48, oy - Math.max(8, 108 - o.cade * 2), 96, Math.max(8, 116 - o.cade * 2)); } continue; }
      const q = abito(o.i, Math.floor(T / 7 + o.i) % 4), gira = this.at?.prim === 'tuffi' && this.at.o === o ? (Math.floor(T / 5) % 2 ? 1 : -1) : g.x < o.x ? 1 : -1;
      disegna(ctx, o.colpo > 1 ? S(q) : q, ox, oy, gira);
      const ch = T % 130 < 6; for (const e of [-1, 1]) { const ex = ox + e * 4 - gira; ctx.fillStyle = this.fase === 2 ? '#d8143a' : '#2a1a44'; ctx.fillRect(ex - 1, oy - (ch ? 85 : 87), 3, ch ? 1 : 4); ctx.fillRect(ex + (e < 0 ? -2 : 0), oy - 90, 3, 1); ctx.fillRect(ex + (e < 0 ? 0 : -1), oy - 89, 3, 1); } // occhi a bottone, molto arrabbiati
    }
    if (this.at?.prim === 'tuffi' && this.at.meta) { const bx = Math.round(this.at.meta - cx), s = this.suolo - cy; if (T % 8 < 5) { ctx.fillStyle = '#ff3b4a'; ctx.fillRect(bx - 28, s - 3, 56, 3); ctx.fillRect(bx - 28, s - 8, 2, 5); ctx.fillRect(bx + 26, s - 8, 2, 5); } scrivi(ctx, '!', bx, s - 20, { colore: '#ffcf3a', al: 'centro', grassetto: true }); }
  }
}
export function* spriteAbiti() { for (const i of [0, 1, 2]) for (const f of [0, 1, 2, 3]) yield abito(i, f); yield mazzo(); yield riso(); }

/* =================== BOSS: IL FONT SBAGLIATO =================== */
const SEGNO = '#ff00fe';
/** Colora una sagoma riga per riga. */
function sfuma(p, fn) { const v = col(SEGNO); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x] === v) p.d[y * p.w + x] = col(fn(x - p.ox, y - p.oy)); }
const ARCO = ['#ff4a4a', '#ff8a2a', '#ffd83a', '#4ad05a', '#3aa0ff', '#8a5aff'];
const LETTERA = [[-46, 0], [-12, -112], [14, -112], [48, 0], [24, 0], [18, -24], [-16, -24], [-22, 0]], BUCO = [[-10, -44], [12, -44], [1, -84]];
const lettera = (stile, fr) => una('font' + stile + fr, () => {
  const p = new Pix(160, 150, 80, 136), d = fr ? 3 : 0;
  if (stile === 0) { // tondo e giocoso, scritto a pennarello
    p.capsula(-32 - d, -8, -3, -100, 10, 9, '#3f9be8'); p.capsula(34 + d, -9, 4, -101, 11, 9, '#3f9be8'); p.capsula(-22, -40, 26, -37, 7, 8, '#3f9be8'); p.capsula(-32 - d, -6, -40 - d, -5, 6, 5, '#ffcf3a'); p.capsula(34 + d, -6, 26 + d, -5, 6, 5, '#ffcf3a');
  } else if (stile === 1) { // gotico, tutto punte
    p.poligono([[-40 - d, 0], [-24, -10], [-6, -112], [-22, -104], [-30, -118], [12, -124], [30, -16], [44 + d, -8], [30, 2], [16, -4], [12, -30], [-10, -34], [-16, -4], [-28, 6]], '#2c2440'); p.poligono([[-34, -2], [-22, -12], [-6, -100], [2, -108], [-10, -36], [-18, -6]], '#4a3e68'); p.poligono([[2, -100], [22, -10], [16, -8], [8, -34], [-8, -44], [6, -46]], '#c4182e');
    for (const [x, y] of [[-48, -50], [-44, -80], [40, -60], [38, -92]]) p.poligono([[x, y], [x + (x < 0 ? 22 : -20), y - 8], [x + (x < 0 ? 24 : -22), y + 6]], '#2c2440'); p.poligono([[-6, -126], [2, -140], [10, -126], [2, -118]], '#c4182e'); p.poligono([[-26, -42], [24, -50], [28, -42], [-22, -32]], '#4a3e68');
  } else { // arcobaleno in 3D con ombra
    for (let k = 12; k > 0; k--) p.poligono(LETTERA.map(([x, y]) => [x + k + (y < -50 ? d : -d), y - k * 0.6]), k > 10 ? '#2a1a5c' : '#5a3aa8');
    p.poligono(LETTERA.map(([x, y]) => [x + (y < -50 ? d : -d), y]), SEGNO); sfuma(p, (x, y) => ARCO[Math.max(0, Math.min(5, Math.floor((y + 114 + Math.sin(x * 0.12) * 5) / 19)))]); p.poligono(BUCO.map(([x, y]) => [x + (y < -50 ? d : 0), y]), '#3a2478');
    for (let y = -110; y < 0; y++) { let x = -60; while (x < 60 && !p.leggi(x, y)) x++; if (x < 60) { p.punto(x, y, '#ffffff'); p.punto(x + 1, y, '#ffffff'); } }
  }
  return p.contorno(CONT).sprite();
});
const COL_STILE = ['#3f9be8', '#c4182e', '#ffd83a'];
const sdraiata = (stile, fr) => una('sdr' + stile + fr, () => { const p = new Pix(110, 44, 55, 38), c = ['#3f9be8', '#2c2440', '#8a5aff'][stile]; p.capsula(-40, -16, 40, -30, 6, 6, c); p.capsula(-40, -16, 40, -5, 6, 5, c); p.capsula(8, -26, 8, -9, 4, 4, stile === 1 ? '#c4182e' : c); if (stile === 2) for (let i = 0; i < 6; i++) p.linea(-30 + i * 12, -21 - i * 2, -24 + i * 12, -22 - i * 2, ARCO[i]); if (fr) p.rett(44, -24, 5, 3, '#ffffff'); return p.contorno(CONT).sprite(); });
const LET = 'ABGQRSK&?';
const carattere = (scala = 1) => (ctx, x, y, f) => { f.l ??= LET[Math.floor(Math.random() * LET.length)]; f.c ??= ['#8ad8ff', '#ffb0a0', '#ffe27a', '#c8ff9a'][Math.floor(Math.random() * 4)]; scrivi(ctx, f.l, x, y - 8 * scala, { al: 'centro', scala, grassetto: true, colore: f.c }); };
const colonnaLettere = (ctx, x, y, f) => { f.s ??= [...Array(4)].map(() => LET[Math.floor(Math.random() * 7)]); const n = f.alto ? 4 : 1; for (let i = 0; i < n; i++) scrivi(ctx, f.s[i], x, y - 16 - i * 16, { al: 'centro', scala: 2, grassetto: true, colore: f.alto ? '#ffb0a0' : '#ffe27a' }); };

export class Font extends BossBase {
  constructor(m, L, S) { super('font', m, L, S, { x: 400, entrata: 110 }); }
  get giu() { return this.at?.prim === 'carica' && this.at.t > 18; }
  corpo() { return this.giu ? [{ x: this.x, y: this.y, w: 88, h: 34 }] : [{ x: this.x, y: this.y, w: 78, h: 116 }]; }
  contatto() { return this.giu ? [{ x: this.x, y: this.y, w: 52, h: 23 }] : [{ x: this.x, y: this.y, w: 56, h: 100 }]; }
  bocca() { return { x: this.x + this.dir * 34, y: this.y - 58 }; }
  attacchi() {
    const V = { prim: 'ventaglio', n: 5, spr: carattere(1), grido: 'Interlinea doppia!' }, K = { prim: 'muro', n: 5 + this.fase, spr: colonnaLettere, grido: 'Kerning!' }, G = { prim: 'schianto', larg: 42, alto: 146, grido: 'Grassetto!' }, C = { prim: 'carica', v: 3.6, grido: 'Corsivo!' }, P = { prim: 'pioggia', n: 7, spazio: 64, spr: carattere(2), grido: 'A capo!' }, R = { prim: 'raggio', testo: 'SOTTOLINEATO', colore: '#ff4a9c', giri: 3 };
    return [[V, K, G], [K, C, G, P], [R, C, V, P, K, G]][this.fase];
  }
  riposo() { if (Math.abs(this.x - this.casa) > 3) { this.x = verso(this.x, this.casa, 0.05, 2.4); this.y = this.suolo - Math.abs(Math.sin(this.t * 0.16)) * 16; } else this.y = verso(this.y, this.suolo, 0.3); }
  dopoCambio() { this.dir = this.x > this.L + 240 ? -1 : 1; }
  figura(ctx, m, x, y, S) {
    const T = this.t, g = m.giocatore, a = this.at, st = this.cambio > 0 && this.cambio < 50 ? this.fase + 1 : this.fase, ent = this.entrata > 0 ? Math.max(0, this.entrata - 40) * 2.6 : 0;
    if (this.cambio > 50 && T % 6 < 3) return disegna(ctx, S(lettera(Math.floor(T / 6) % 3, 0)), x, y); // cambia carattere
    if (this.giu) { disegna(ctx, S(sdraiata(st, T % 6 < 3 ? 1 : 0)), x, y, -this.dir); occhi(ctx, x + this.dir * 24, y - 18, g.x - this.x, 0, { d: 6, r: 4, rabbia: 1, palpebra: COL_STILE[st] }); return; }
    disegna(ctx, S(lettera(st, a || Math.abs(this.x - this.casa) > 4 ? Math.floor(T / 8) % 2 : 0)), x + ent, y);
    const oy = y - (st === 1 ? 92 : 88); occhi(ctx, x + ent, oy, g.x - this.x, g.y - 20 - (this.y - 90), { d: 11, r: st === 1 ? 6 : 8, col: st === 1 ? '#ffe27a' : '#ffffff', rabbia: a || st ? 1 : 0, chiusi: T % 140 < 6, morto: this.morto, palpebra: ['#2a72b4', '#4a3e68', '#5a3aa8'][st] });
    const by = y - (st === 1 ? 72 : 68); ctx.fillStyle = CONT; ctx.fillRect(x + ent - 13, by, 26, a ? 13 : 6); ctx.fillStyle = '#e8393b'; ctx.fillRect(x + ent - 11, by + (a ? 6 : 3), 22, a ? 5 : 2); ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) ctx.fillRect(x + ent - 11 + i * 6, by + 1, 4, a ? 4 : 2);
  }
}
export function* spriteFont() { for (const s of [0, 1, 2]) for (const f of [0, 1]) { yield lettera(s, f); yield sdraiata(s, f); } }
