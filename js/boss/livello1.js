// Livello 1, Direzione: "La call infinita" (mini-boss) e "La fattura mai pagata" (boss finale).
import { Pix, disegna, nuovaTela } from '../pixel.js';
import { scrivi } from '../font.js';
import { BossBase, verso, scriviSu, occhi, conSprite } from './comune.js';

const memo = {}, una = (k, f) => memo[k] || (memo[k] = f()), CONT = '#17111f';

/* =================== MINI-BOSS: LA CALL INFINITA =================== */
const corpoCall = (fr, furia) => una('call' + fr + furia, () => {
  const p = new Pix(130, 124, 65, 116), y = fr ? -2 : 0;
  for (const [x, d] of [[-34, fr ? -3 : 0], [34, fr ? 3 : 0]]) { p.capsula(x * 0.7, -18 + y, x, -12 + y, 4, 4, '#59607c'); p.capsula(x, -12 + y, x + d, -4, 4, 3.4, '#59607c'); p.rett(x + d - 7, -4, 14, 4, '#e8393b'); }
  p.poligono([[-44, -14 + y], [44, -14 + y], [28, -36 + y], [-28, -36 + y]], '#3b4056'); p.poligono([[-40, -16 + y], [40, -16 + y], [27, -34 + y], [-27, -34 + y]], '#4f5673'); p.rett(-44, -14 + y, 88, 4, '#2a2e42'); p.rett(-27, -36 + y, 54, 2, '#8d95b5');
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6 + j; i++) { p.punto(-34 - j * 3 + i * 3, -30 + j * 5 + y, '#2a2e42'); p.punto(34 + j * 3 - i * 3, -30 + j * 5 + y, '#2a2e42'); }
  p.rett(-4, -46 + y, 8, 11, '#6b7393');
  // schermo con i partecipanti
  p.blocco(-46, -108 + y, 92, 64, '#8d95b5'); p.rett(-43, -105 + y, 86, 58, '#1b1420');
  const q = (x, yy, c) => p.rett(x, yy + y, 41, 23, c);
  q(-42, -104, '#7ac0d8'); p.ellisse(-22, -91 + y, 8, 9, '#f0b48e'); p.rett(-30, -101 + y, 16, 5, '#5a3a2a'); p.rett(-26, -86 + y, 9, 3, '#7a1424'); p.rett(-34, -84 + y, 26, 3, '#c84a5a'); // bloccato a bocca aperta
  q(1, -104, '#f4e0b8'); p.rett(1, -104 + y, 41, 11, '#fff6dc'); p.rett(18, -104 + y, 3, 8, '#8d95b5'); p.ellisse(19, -94 + y, 6, 2, '#ffcf3a'); p.ellisse(22, -80 + y, 9, 5, '#4a3226'); // solo la fronte
  q(-42, -80, '#3a4a6c'); p.ellisse(-22, -69 + y, 9, 9, '#8a5ae0'); // telecamera spenta
  q(1, -80, '#9ad8a0'); p.ellisse(22, -66 + y, 10, 8, '#f0a04a'); p.poligono([[13, -70 + y], [14, -80 + y], [20, -73 + y]], '#f0a04a'); p.poligono([[31, -70 + y], [30, -80 + y], [24, -73 + y]], '#f0a04a'); p.rett(17, -69 + y, 3, 4, '#1b1420'); p.rett(25, -69 + y, 3, 4, '#1b1420'); // il gatto
  if (furia) { p.linea(-20, -106 + y, -8, -92 + y, '#ffffff'); p.linea(-8, -92 + y, -18, -80 + y, '#ffffff'); p.linea(-8, -92 + y, 6, -88 + y, '#ffffff'); }
  return scriviSu(p.contorno(CONT).sprite(), [['G', -22, -72 + y, { colore: '#ffffff', grassetto: true }]]);
});
const muto = () => una('muto', () => { const p = new Pix(20, 20, 10, 10); p.ellisse(0, 0, 6, 6, '#e8393b'); p.rett(-1, -4, 3, 5, '#ffffff'); p.rett(-2, 2, 5, 1, '#ffffff'); p.linea(-4, 3, 4, -5, '#7a1424'); return p.contorno(CONT).sprite(); });
const senzaRete = () => una('rete', () => { const p = new Pix(24, 24, 12, 12); p.blocco(-8, -8, 16, 16, '#3a4a6c'); p.rett(-5, 2, 2, 3, '#8ad8ff'); p.rett(-2, -1, 2, 6, '#8ad8ff'); p.rett(1, -4, 2, 9, '#59607c'); p.rett(4, -6, 2, 11, '#59607c'); p.linea(-6, -6, 5, 5, '#ff4a4a'); return p.contorno(CONT).sprite(); });

export class Call extends BossBase {
  constructor(m, L, S) { super('call', m, L, S, { x: 400 }); }
  corpo() { return [{ x: this.x, y: this.y, w: 88, h: 106 }]; }
  contatto() { return [{ x: this.x, y: this.y, w: 70, h: 84 }]; }
  bocca() { return { x: this.x + this.dir * 44, y: this.y - 66 }; }
  attacchi() {
    const base = [{ prim: 'ventaglio', n: 4, raffiche: 2 + this.fase, spr: conSprite(muto), grido: 'Sei in muto!' }, { prim: 'raggio', testo: 'MI SENTITE?', colore: '#8a5ae0' }, { prim: 'schianto', alto: 140, grido: 'Condivido lo schermo!' }];
    return this.fase ? [...base, { prim: 'pioggia', spr: conSprite(senzaRete), grido: 'Mi è caduta la linea!' }] : base;
  }
  riposo() { if (Math.abs(this.x - this.casa) > 3) { this.x = verso(this.x, this.casa, 0.05, 2.4); this.y = this.suolo - Math.abs(Math.sin(this.t * 0.2)) * 12; } else this.y = this.suolo; }
  figura(ctx, m, x, y, S) {
    const fr = this.at?.prim === 'schianto' && !this.at.giu ? 1 : Math.floor(this.t / 18) % 2, k = fr ? -2 : 0;
    disegna(ctx, S(corpoCall(fr, this.fase)), x, y, 1);
    const g = m.giocatore; occhi(ctx, x, y - 25 + k, g.x - this.x, g.y - 30 - this.y, { d: 13, r: 5, col: this.fase ? '#ff9c86' : '#ffe27a', rabbia: 1, chiusi: this.t % 160 < 6, morto: this.morto, palpebra: '#3b4056' });
    const s = 10033 + Math.floor(this.t / 20); scrivi(ctx, `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, x, y - 56 + k, { al: 'centro', colore: '#ff5a5a', bordo: '#1b1420' });
    if (this.t % 40 < 26) { ctx.fillStyle = '#ff3b4a'; ctx.fillRect(x - 38, y - 102 + k, 4, 4); }
  }
}
export function* spriteCall() { yield muto(); yield senzaRete(); for (const f of [0, 1]) for (const k of [0, 1]) yield corpoCall(f, k); }

/* =================== BOSS: LA FATTURA MAI PAGATA =================== */
const foglio = (fr, stato) => una('fat' + fr + stato, () => {
  const p = new Pix(150, 156, 75, 148), b = '#fffaf0';
  for (const [x, d] of [[-18, fr === 1 ? -4 : fr === 2 ? 4 : 0], [18, fr === 1 ? 4 : fr === 2 ? -4 : 0]]) { p.capsula(x, -22, x + d, -8, 3.6, 3.2, '#e8ddc4'); p.capsula(x + d, -5, x + d - 8, -3, 3.6, 3, '#7a4a2e'); }
  // braccia: una con la valigetta, l'altra puntata
  if (stato === 1) { p.capsula(-40, -72, -58, -88, 4, 3.4, '#e8ddc4'); p.ellisse(-60, -90, 5, 5, '#ffffff'); } else { p.capsula(-40, -72, -58, -62, 4, 3.4, '#e8ddc4'); p.ellisse(-61, -61, 5, 5, '#ffffff'); }
  p.capsula(40, -72, 54, -52, 4, 3.4, '#e8ddc4'); p.ellisse(55, -49, 5, 5, '#ffffff'); p.blocco(42, -47, 26, 18, '#8a5230'); p.rett(42, -40, 26, 2, '#5a3416'); p.rett(52, -42, 6, 5, '#ffcf3a');
  p.blocco(-44, -136, 88, 118, b); p.rett(-44, -20, 88, 3, '#d8ccb0'); p.poligono([[28, -136], [44, -120], [44, -136]], CONT); p.poligono([[28, -135], [43, -120], [28, -120]], '#e0d4b8');
  p.rett(-38, -130, 14, 10, '#3f9be8'); p.rett(-35, -127, 8, 4, '#ffffff');
  for (let i = 0; i < 3; i++) { p.rett(-38, -58 + i * 7, 46, 2, '#b4bccc'); p.rett(22, -58 + i * 7, 16, 2, '#8d95b5'); }
  p.rett(-38, -36, 76, 1, '#8d95b5');
  if (stato === 2) { for (const [x, y] of [[-30, -110], [24, -100], [-20, -44], [32, -64]]) { p.linea(x, y, x + 9, y + 12, '#c0b494'); p.linea(x + 9, y + 12, x + 4, y + 20, '#c0b494'); } }
  return scriviSu(p.contorno(CONT).sprite(), [['FATTURA', 2, -130, { colore: '#3a3a5c', grassetto: true }], ['N. 001', 0, -119, { colore: '#8d95b5' }], ['TOTALE', -18, -31, { colore: '#3a3a5c' }], ['€1200', 22, -31, { colore: '#c4182e', grassetto: true }]]);
});
const aereo = (su) => una('aereo' + su, () => { // piegata ad aeroplanino
  const p = new Pix(140, 80, 70, 60);
  p.poligono([[-62, -24], [54, -52], [40, -14]], '#fffaf0'); p.poligono([[-62, -24], [54, -52], [30, -30]], '#ffffff'); p.poligono([[-62, -24], [40, -14], [20, -2], [6, -18]], '#d8ccb0'); p.poligono([[-62, -24], [6, -18], [20, -2], [-6, -8]], '#b8a988');
  if (su) p.poligono([[-10, -34], [54, -52], [48, -58], [0, -40]], '#ffffff');
  for (let i = 0; i < 3; i++) p.linea(-6 + i * 14, -34 - i * 3, 6 + i * 14, -37 - i * 3, '#b4bccc');
  p.rett(26, -40, 12, 8, '#e8393b');
  return p.contorno(CONT).sprite();
});
const palla = (i) => una('palla' + i, () => { // accartocciata
  const p = new Pix(54, 50, 27, 44); p.ellisse(0, -20, 21, 20, '#f4ecd8');
  const a = i * 0.8; for (let k = 0; k < 7; k++) { const q = a + k * 0.9, x = Math.cos(q) * 13, y = -20 + Math.sin(q) * 12; p.linea(x, y, x * 0.2 + 4, -20 + (y + 20) * 0.3, '#c0b494'); p.linea(x, y, x * 1.3, -20 + (y + 20) * 1.2, '#b0a484'); }
  p.rett(-6 + Math.cos(a) * 9, -22 + Math.sin(a) * 9, 9, 5, '#e8393b');
  return p.contorno(CONT).sprite();
});
const timbro = () => una('timbro', () => { const p = new Pix(64, 90, 32, 84); p.blocco(-24, -12, 48, 12, '#c4182e'); p.rett(-24, -3, 48, 3, '#7a0f1e'); p.blocco(-20, -24, 40, 13, '#a8703c'); p.capsula(0, -26, 0, -54, 7, 5, '#c98a4b'); p.ellisse(0, -62, 12, 11, '#c98a4b'); return scriviSu(p.contorno(CONT).sprite(), [['PAGARE!', 0, -10, { colore: '#ffe4d8' }]]); });
const aeroplanino = (d) => una('aer' + d, () => { const p = new Pix(24, 20, 12, 10); p.poligono([[-9, d ? 3 : 0], [8, -6], [6, 5]], '#ffffff'); p.poligono([[-9, d ? 3 : 0], [6, 5], [0, 6]], '#c0c8dc'); return p.contorno(CONT).sprite(); });
const mora = () => una('mora', () => { const p = new Pix(24, 24, 12, 12); p.ellisse(0, 0, 8, 8, '#ffcf3a'); p.ellisse(0, 0, 6, 6, '#f0a82a'); return scriviSu(p.contorno(CONT).sprite(), [['%', 1, -3, { colore: '#7a4a10', grassetto: false }]]); });

function colonnaTimbro(ctx, x, s, a) { // resta sospeso, poi batte
  const k = a.r / a.pre, y = a.r >= a.pre ? s - Math.max(0, a.r - a.pre - 16) * 9 : k > 0.86 ? s - 120 + (k - 0.86) * 860 : s - 120 - Math.max(0, 0.3 - k) * 300;
  disegna(ctx, timbro(), x, Math.min(s, y));
}

// il timbro "scaduta" sulla fattura
const scadenza = (gg) => una('scad' + gg, () => { const c = nuovaTela(74, 19), x = c.getContext('2d'), k = gg ? '#c4182e' : '#1f8a4c'; x.fillStyle = k; x.fillRect(0, 0, 74, 19); x.fillStyle = '#fff4ec'; x.fillRect(1, 1, 72, 17); x.fillStyle = k; x.fillRect(2, 2, 70, 1); x.fillRect(2, 16, 70, 1); scrivi(x, gg ? `DA ${gg} GIORNI` : 'PAGATA!', 37, 6, { al: 'centro', bordo: null, colore: k, grassetto: !gg }); return c; });

export class Fattura extends BossBase {
  constructor(m, L, S) { super('fattura', m, L, S, { x: 404, entrata: 110 }); }
  get aria() { return this.fase === 1; }
  corpo() { return this.aria && this.at?.prim !== 'carica' ? [{ x: this.x, y: this.y, w: 104, h: 54 }] : this.at?.prim === 'carica' && this.at.t > 20 ? [{ x: this.x, y: this.y, w: 42, h: 42 }] : [{ x: this.x, y: this.y, w: 84, h: 134 }]; }
  contatto() { return this.at?.prim === 'carica' ? [{ x: this.x, y: this.y, w: 30, h: 25 }] : this.aria ? [{ x: this.x, y: this.y, w: 84, h: 36 }] : [{ x: this.x, y: this.y, w: 64, h: 112 }]; }
  bocca() { return this.aria ? { x: this.x, y: this.y - 16 } : { x: this.x + this.dir * 48, y: this.y - 84 }; }
  attacchi() {
    if (!this.fase) return [
      { prim: 'colonne', segue: true, giri: 5, larg: 44, suono: 'timbro', colonna: colonnaTimbro, dura: 12, grido: 'Primo sollecito!' },
      { prim: 'raggio', testo: 'A 90 GIORNI', colore: '#c4182e' },
      { prim: 'ventaglio', n: 5, spr: conSprite((f) => aeroplanino(f.t % 20 < 10 ? 0 : 1)), grido: 'Le rimando il PDF!' },
      { prim: 'carica', v: 3.4, grido: 'Bonifico partito!' },
    ];
    return [
      { prim: 'schianto', larg: 50, sosta: 74, grido: 'Volo a saldare!' },
      { prim: 'pioggia', n: 7, spazio: 64, spr: conSprite(mora), grido: 'Più interessi di mora!' },
      { prim: 'ventaglio', n: 5, raffiche: 3, spr: conSprite((f) => aeroplanino(f.t % 20 < 10 ? 0 : 1)) },
      { prim: 'colonne', segue: true, giri: 6, larg: 44, suono: 'timbro', colonna: colonnaTimbro, dura: 12, grido: 'Ultimo sollecito!' },
    ];
  }
  riposo(m, g) {
    if (this.aria) { this.x = verso(this.x, this.L + 240 + Math.sin(this.t * 0.018) * 140, 0.05, 1.8); this.y = verso(this.y, this.suolo - 118 + Math.sin(this.t * 0.06) * 8, 0.08, 2.4); this.dir = g.x < this.x ? -1 : 1; }
    else { this.y = verso(this.y, this.suolo, 0.3); if (Math.abs(this.x - this.casa) > 3) this.x = verso(this.x, this.casa, 0.05, 2); }
  }
  alCambio() { this.dir = -1; }
  dopoCambio() { this.casa = this.x; }
  figura(ctx, m, x, y, S) {
    const g = m.giocatore, a = this.at, T = this.t, ent = this.entrata > 0 ? Math.max(0, this.entrata - 40) * 2.6 : 0;
    if (a?.prim === 'carica' && a.t > 20) { disegna(ctx, S(palla(Math.floor((T * (a.t > a.pre ? 1 : 0.4)) / 4) % 8)), x, y - (a.t < a.pre ? Math.abs(Math.sin(T * 0.4)) * 5 : 0)); return; }
    if (this.aria && !this.morto) {
      const giu = a?.prim === 'schianto' && a.v; const s = S(aereo(T % 24 < 12 ? 1 : 0)); disegna(ctx, s, x, y, -this.dir);
      occhi(ctx, x + this.dir * 8, y - 28, g.x - this.x, g.y - this.y, { d: 8, r: 5, rabbia: 1, palpebra: '#d8ccb0' }); if (giu) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) ctx.fillRect(x - 40 + i * 20, y - 80 - ((T * 3 + i * 13) % 30), 1, 16); } return;
    }
    if (this.cambio > 0 && this.cambio < 46) { disegna(ctx, S(aereo(0)), x, y - (46 - this.cambio) * 2.4, 1); return; }
    const s = S(foglio(ent || Math.abs(this.x - this.casa) > 4 ? 1 + (Math.floor(T / 7) % 2) : 0, a ? 1 : this.vita[0] < this.d.fasi[0] * 0.5 ? 2 : 0)), im = this.dir < 0 ? s.c : s.f, ox = this.dir < 0 ? s.ox : s.w - 1 - s.ox;
    for (let q = 0; q < s.h; q += 6) { const on = m.ridotti ? 0 : Math.round(Math.sin(T * 0.09 + q * 0.05) * (1 - q / s.h) * 3); ctx.drawImage(im, 0, q, s.w, 6, x - ox + on + ent, y - s.oy + q, s.w, 6); } // la carta ondeggia
    const oy = y - 92; occhi(ctx, x + ent, oy, g.x - this.x, g.y - 20 - (this.y - 90), { d: 14, r: 8, rabbia: a || this.vita[0] < this.d.fasi[0] * 0.5 ? 1 : 0, chiusi: T % 150 < 6, morto: this.morto, palpebra: '#d8ccb0' });
    ctx.fillStyle = '#7a1424'; if (a) { ctx.fillRect(x + ent - 14, oy + 13, 28, 10); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) ctx.fillRect(x + ent - 13 + i * 6, oy + 13, 4, 3); } else ctx.fillRect(x + ent - 10, oy + 16, 20, 3);
const pagata = this.morto && this.fine > 40, tim = scadenza(pagata ? 0 : this.fase ? 120 : this.hp < this.hpMax * 0.75 ? 90 : 60);
    for (let i = 0; i < 74; i += 4) ctx.drawImage(tim, i, 0, 4, 19, x + ent - 34 + i, y - 52 - Math.round((i - 36) * 0.14), 4, 19); // inclinato a gradini, così resta leggibile
  }
}
export function* spriteFattura() { for (const f of [0, 1, 2]) for (const s of [0, 1, 2]) yield foglio(f, s); yield aereo(0); yield aereo(1); for (let i = 0; i < 8; i++) yield palla(i); yield timbro(); yield aeroplanino(0); yield aeroplanino(1); yield mora(); }
