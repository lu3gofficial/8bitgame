// Livello 3, SEO e ADV: "Il crawler affamato" (mini-boss) e "L'Algoritmo" (boss finale).
import { Pix, disegna, mescola } from '../pixel.js';
import { scrivi } from '../font.js';
import { BossBase, verso, scriviSu, occhi, conSprite } from './comune.js';

const memo = {}, una = (k, f) => memo[k] || (memo[k] = f()), CONT = '#17111f';

/* =================== MINI-BOSS: IL CRAWLER AFFAMATO =================== */
const ragno = (fr, furia) => una('ragno' + fr + furia, () => {
  const p = new Pix(150, 96, 75, 88), c = furia ? '#8a2a4c' : '#2f5a8c', z = furia ? '#c43a5a' : '#4a86c4';
  for (const [i, x, a, b] of [[0, 14, 34, 52], [1, 18, 46, 66], [2, 10, 24, 34], [3, 20, 54, 62]]) for (const s of [-1, 1]) {
    const o = Math.sin(fr * 1.57 + i * 1.6 + (s > 0 ? 1 : 0)) * 4, gy = -58 - i * 4 + o; p.capsula(s * x, -36, s * a, gy, 3, 2.4, z); p.capsula(s * a, gy, s * (b + o * 0.5), -2 - (i === 2 ? 0 : Math.max(0, o)), 2.4, 1.6, z); p.ellisse(s * a, gy, 3, 3, '#c9d2ea');
  }
  p.ellisse(0, -36, 31, 24, c); p.ellisse(0, -50, 20, 9, mescola(c, '#ffffff', 0.14)); p.rett(-24, -24, 48, 3, mescola(c, '#17111f', 0.4)); for (const x of [-18, -9, 0, 9, 18]) p.rett(x - 1, -20, 3, 3, furia ? '#ff5a4a' : '#ffcf3a');
  p.ellisse(0, -38, 19, 18, '#8d95b5'); p.ellisse(0, -38, 16, 15, '#17111f'); // lente
  for (const s of [-1, 1]) { p.capsula(s * 9, -14, s * 6, -6, 2.6, 1.4, '#e4e8f4'); }
  p.rett(-3, -66, 6, 8, '#8d95b5'); p.ellisse(0, -68, 4, 4, '#ff4a4a');
  return p.contorno(CONT).sprite();
});
const link = () => una('link', () => { const p = new Pix(24, 20, 12, 10); p.ellisse(-3, 0, 6, 4, '#8ad8ff'); p.ellisse(-3, 0, 3, 1.5, CONT); p.ellisse(4, 0, 6, 4, '#ffffff'); p.ellisse(4, 0, 3, 1.5, CONT); return p.contorno(CONT).sprite(); });
const quattro = () => una('404', () => { const p = new Pix(32, 26, 16, 13); p.blocco(-12, -8, 24, 16, '#ffffff'); p.rett(-12, -8, 24, 4, '#e8393b'); return scriviSu(p.contorno(CONT).sprite(), [['404', 0, -2, { colore: '#c4182e' }]]); });

export class Crawler extends BossBase {
  constructor(m, L, S) { super('crawler', m, L, S, { x: 330, y: S - 250 }); }
  corpo() { return [{ x: this.x, y: this.y - 8, w: 72, h: 62 }]; }
  contatto() { return [{ x: this.x, y: this.y, w: 58, h: 52 }]; }
  bocca() { return { x: this.x, y: this.y - 14 }; }
  attacchi() {
    const b = [{ prim: 'schianto', alto: 136, larg: 46, grido: 'Ti indicizzo!' }, { prim: 'ventaglio', n: 5, raffiche: 2 + this.fase, spr: conSprite(link, 8), grido: 'Segui i link!' }, { prim: 'evoca', chi: 'bug', n: 2, grido: 'Errori di scansione!' }];
    return this.fase ? [...b, { prim: 'pioggia', n: 7, spazio: 64, spr: conSprite(quattro), grido: 'Pagina non trovata!' }] : b;
  }
  arriva() { this.y = verso(this.y, this.suolo - 112, 0.06, 4); }
  riposo(m, g) { this.x = verso(this.x, this.L + 250 + Math.sin(this.t * 0.022 * this.vel) * 140, 0.05, 2); this.y = verso(this.y, this.suolo - 112 + Math.sin(this.t * 0.07) * 7, 0.08, 3); this.dir = g.x < this.x ? -1 : 1; }
  figura(ctx, m, x, y, S) {
    const T = this.t, g = m.giocatore;
    ctx.fillStyle = '#ffffff'; for (let q = -10; q < y - 66; q += 5) ctx.fillRect(x + (q % 2 ? 0 : 1), q, 1, 4);
    disegna(ctx, S(ragno(this.at?.prim === 'schianto' && this.at.giu ? 0 : Math.floor(T / 6) % 4, this.fase)), x, y);
    const px = Math.max(-5, Math.min(5, Math.round((g.x - this.x) / 24))), py = Math.max(-4, Math.min(4, Math.round((g.y - 20 - this.y + 38) / 24))), c = this.fase ? '#ff5a4a' : '#5ae0ff';
    if (this.morto) { occhi(ctx, x, y - 38, 0, 0, { d: 0, r: 9, morto: true, pup: '#8d95b5' }); return; }
    ctx.fillStyle = c; ctx.fillRect(x - 7 + px, y - 45 + py, 14, 14); ctx.fillRect(x - 9 + px, y - 43 + py, 18, 10); ctx.fillStyle = '#17111f'; ctx.fillRect(x - 3 + px * 1.3, y - 41 + py, 7, 7); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 5 + px, y - 43 + py, 3, 3);
    if (this.at && T % 8 < 4) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 13, y - 38 + Math.round(Math.sin(T * 0.2) * 10), 26, 1); }
  }
}
export function* spriteCrawler() { yield link(); yield quattro(); for (const f of [0, 1, 2, 3]) for (const k of [0, 1]) yield ragno(f, k); }

/* =================== BOSS: L'ALGORITMO =================== */
const TINTE = ['#2f8fe0', '#e0344c', '#f0b02a'];
const nucleo = (fase, fr) => una('nuc' + fase + fr, () => {
  const p = new Pix(124, 130, 62, 118), c = TINTE[fase], S = mescola(c, '#17111f', 0.42), l = mescola(c, '#ffffff', 0.45), r = 50, cy = -58;
  const v = [...Array(6)].map((_, i) => { const a = (i * Math.PI) / 3 + Math.PI / 6; return [Math.cos(a) * r, cy + Math.sin(a) * r]; });
  for (let i = 0; i < 6; i++) p.poligono([[0, cy], v[i], v[(i + 1) % 6]], [mescola(c, '#17111f', 0.3), S, mescola(c, '#17111f', 0.22), mescola(c, '#ffffff', 0.12), l, c][i]);
  for (let i = 0; i < 6; i++) { p.linea(v[i][0], v[i][1], v[(i + 1) % 6][0], v[(i + 1) % 6][1], '#ffffff'); p.linea(0, cy, v[i][0], v[i][1], mescola(c, '#ffffff', 0.25)); p.ellisse(v[i][0], v[i][1], 4, 4, '#e4e8f4'); }
  p.ellisse(0, cy, 27, 27, '#8d95b5'); p.ellisse(0, cy, 24, 24, '#17111f');
  for (let i = 0; i < 12; i++) { const a = (i + fr * 0.5) * 0.5236; p.rett(Math.cos(a) * 21 - 1, cy + Math.sin(a) * 21 - 1, 3, 3, i % 3 ? mescola(c, '#17111f', 0.3) : l); }
  if (fase === 2) for (const [x, y, q, z] of [[-34, -80, -20, -70], [24, -96, 34, -84], [30, -30, 40, -42]]) { p.linea(x, y, q, z, '#ffffff'); p.linea(q, z, q + 4, z + 12, '#ffffff'); }
  return p.contorno(CONT).sprite();
});
const scheda = (n, fase) => una('sch' + n + fase, () => { const p = new Pix(40, 30, 20, 15); p.blocco(-16, -10, 32, 20, '#ffffff'); p.rett(-3, -5, 15, 2, '#2444c0'); p.rett(-3, -1, 12, 1, '#8d95b5'); p.rett(-3, 2, 14, 1, '#8d95b5'); p.rett(-14, -8, 9, 16, TINTE[fase]); return scriviSu(p.contorno(CONT).sprite(), [[n, -9, -4, { colore: '#ffffff' }]]); });
const REGOLE = [['CONTANO I LINK!', 'NO, I CONTENUTI!', 'NO, LA VELOCITÀ!'], ['ORA CONTA IL CAFFÈ!', 'VIETATO IL BLU!', 'PIÙ GATTINI!'], ['TUTTI A PAGINA 2!', 'CAMBIO IDEA!', 'NESSUNO SA PERCHÉ!']];

export class Algoritmo extends BossBase {
  constructor(m, L, S) { super('algoritmo', m, L, S, { x: 330, y: S - 260, entrata: 120 }); this.regola = 'CIAO, UMANO'; }
  corpo() { return [{ x: this.x, y: this.y - 8, w: 88, h: 100 }]; }
  contatto() { return [{ x: this.x, y: this.y - 4, w: 66, h: 84 }]; }
  bocca() { return { x: this.x, y: this.y - 48 }; }
  attacchi() {
    const c = TINTE[this.fase], n = this.fase, sp = conSprite((f) => scheda(1 + ((f.k ??= Math.floor(Math.random() * 9)) % 9), n));
    const V = { prim: 'ventaglio', n: 5, raffiche: 3, spr: sp }, C = { prim: 'colonne', colore: c, giri: 2 + (n > 1 ? 1 : 0) }, A = { prim: 'pavimento', testo: 'AGGIORNAMENTO', colore: c }, S = { prim: 'schianto', larg: 46, alto: 148 }, M = { prim: 'muro', n: 5, spr: this.#risultati }, E = { prim: 'evoca', chi: n === 1 ? 'drone' : 'bug', n: 2 }, P = { prim: 'colonne', segue: true, colore: '#ffffff', giri: 5, larg: 24 };
    return [[V, C, A], [S, M, A, C, E], [P, S, C, A, V]][n];
  }
  #risultati(ctx, x, y, f) { const h = f.alto ? 60 : 15, w = 15; ctx.fillStyle = CONT; ctx.fillRect(x - w / 2 - 2, y - h - 2, w + 4, h + 3); ctx.fillStyle = f.alto ? '#ffffff' : '#ffc83a'; ctx.fillRect(x - w / 2 - 1, y - h - 1, w + 2, h + 1); if (f.alto) { ctx.fillStyle = '#2444c0'; for (let i = 0; i < 4; i++) ctx.fillRect(x - 6, y - h + 3 + i * 14, 11, 2); ctx.fillStyle = '#a8b0c4'; for (let i = 0; i < 8; i++) ctx.fillRect(x - 6, y - h + 7 + i * 7, 9 - (i % 3) * 2, 1); } else scrivi(ctx, 'AD', x + 1, y - 11, { al: 'centro', colore: '#7a4a10', bordo: null }); }
  arriva() { this.y = verso(this.y, this.suolo - 96, 0.05, 3); }
  riposo(m, g) { this.x = verso(this.x, this.L + 240 + Math.sin(this.t * 0.016 * this.vel) * 142, 0.05, 1.9); this.y = verso(this.y, this.suolo - 88 + Math.sin(this.t * 0.05) * 8, 0.08, 2.6); this.dir = g.x < this.x ? -1 : 1; if (this.attesa === 2) { const r = REGOLE[this.fase]; this.regola = r[Math.floor(Math.random() * r.length)]; } }
  passo(m) { const a = this.at; if (a && !this.inerte && (a.prim === 'colonne' || a.prim === 'pavimento' || a.prim === 'muro' || a.prim === 'evoca' || a.prim === 'ventaglio')) { this.y = verso(this.y, this.suolo - 92, 0.06, 2.6); if (a.prim === 'muro') { this.dir = this.x > this.L + 240 ? -1 : 1; } } return super.passo(m); }
  figura(ctx, m, x, y, S) {
    const T = this.t, g = m.giocatore, f = this.cambio > 0 && this.cambio < 50 ? Math.min(2, this.fase + 1) : this.fase, cy = y - 58, a = this.at;
    const giro = (dietro) => { for (let i = 0; i < 6; i++) { const an = T * (0.025 + f * 0.012) + i * 1.047, z = Math.sin(an); if (z < 0 !== dietro) continue; const e = this.morto ? 74 + this.fine * 2 : 72 + (this.cambio ? Math.sin(T * 0.3) * 14 : 0); disegna(ctx, scheda(i + 1, f), x + Math.cos(an) * e, cy + z * 20 + (this.morto ? this.fine : 0)); } };
    giro(true); disegna(ctx, S(nucleo(f, Math.floor(T / 10) % 2)), x + (this.cambio && T % 4 < 2 ? 2 : 0), y);
    const px = Math.max(-7, Math.min(7, Math.round((g.x - this.x) / 20))), py = Math.max(-6, Math.min(6, Math.round((g.y - 20 - this.y + 58) / 20)));
    if (this.morto) occhi(ctx, x, cy, 0, 0, { d: 0, r: 11, morto: true, pup: '#ff5a5a' });
    else if (T % 180 < 7) { ctx.fillStyle = TINTE[f]; ctx.fillRect(x - 13, cy - 1, 26, 3); }
    else { ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 13, cy - 8, 26, 16); ctx.fillRect(x - 9, cy - 12, 18, 24); ctx.fillStyle = TINTE[f]; ctx.fillRect(x - 7 + px, cy - 7 + py, 14, 14); ctx.fillStyle = '#17111f'; ctx.fillRect(x - 2 + px * 1.2, cy - 6 + py, 4, 12); ctx.fillStyle = '#fff'; ctx.fillRect(x - 5 + px, cy - 5 + py, 3, 3); }
    giro(false);
    if (!this.morto) { const t = a?.testo ? 'AGGIORNO LE REGOLE' : this.regola, l = t.length * 6 + 10, bx = Math.max(6, Math.min(474 - l, x - l / 2)), by = Math.max(27, y - 128); ctx.fillStyle = CONT; ctx.fillRect(bx - 1, by - 1, l + 2, 15); ctx.fillStyle = TINTE[f]; ctx.fillRect(bx, by, l, 13); scrivi(ctx, t, bx + l / 2, by + 3, { al: 'centro', bordo: null, colore: f === 2 ? '#2a1738' : '#ffffff' }); }
  }
}
export function* spriteAlgoritmo() { for (const f of [0, 1, 2]) { yield nucleo(f, 0); yield nucleo(f, 1); for (let i = 1; i < 10; i++) yield scheda(i, f); } }
