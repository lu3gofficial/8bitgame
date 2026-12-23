// INTERFACCIA: HUD, menu e schermate. Tutto disegnato sul canvas 480x270.
import { scrivi, larghezza } from './font.js';
import { persona, oggetto, COLORI_ARMA, stampante, cliente } from './sprite.js';
import { disegna } from './pixel.js';
import { ARMI } from './dati/armi.js';
import { REPARTI, PERSONAGGI } from './dati/personaggi.js';
import { LIVELLI, QUANTI } from './livelli.js';
import { tema } from './sfondi.js';
import { nuovaTela } from './pixel.js';
import { salvataggi } from './salvataggi.js';
import { audio } from './audio.js';

const GIALLO = '#ffcf3a', CHIARO = '#fff6dc';
const rett = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a, b, w, h); };

/** Elenco di voci navigabile con tastiera, clic o tocco. */
export class Menu {
  constructor(voci, { x = 240, y = 150, passo = 24, l = 170 } = {}) { Object.assign(this, { voci, x, y, passo, l, sel: 0, t: 0 }); }
  passo_(i, tocchi) {
    this.t++;
    const n = this.voci.length;
    if (i.giuP) { this.sel = (this.sel + 1) % n; audio.suona('menu'); }
    if (i.suP) { this.sel = (this.sel + n - 1) % n; audio.suona('menu'); }
    for (const t of tocchi) for (let k = 0; k < n; k++) { const y = this.y + k * this.passo; if (Math.abs(t.x - this.x) < this.l / 2 + 10 && Math.abs(t.y - y - 4) <= this.passo / 2) { this.sel = k; this.#scegli(); return; } }
    if (this.t > 8 && (i.confermaP || i.saltoP || i.sparoP)) this.#scegli();
  }
  #scegli() { audio.suona('conferma'); this.voci[this.sel].fai(); }
  disegna(ctx) {
    this.voci.forEach((v, k) => {
      const y = this.y + k * this.passo, s = k === this.sel, l = this.l;
      rett(ctx, '#17111f', this.x - l / 2 - 1, y - 6, l + 2, 20); rett(ctx, s ? GIALLO : '#3b2a52', this.x - l / 2, y - 5, l, 18); rett(ctx, s ? '#fff0a8' : '#5a4378', this.x - l / 2, y - 5, l, 1);
      scrivi(ctx, typeof v.testo === 'function' ? v.testo() : v.testo, this.x, y + 1, { al: 'centro', grassetto: s, colore: s ? '#2a1738' : CHIARO, bordo: null });
      if (s) scrivi(ctx, '→', this.x - l / 2 - 14 + (this.t % 30 < 15 ? 0 : 2), y + 1, { colore: GIALLO });
    });
  }
}

/** File di carte da scegliere: frecce e conferma, oppure un tocco sulla carta. */
export class Carte {
  /** voci = [{ disegna(ctx, x, y, l, h, scelta), fai, bloccata }] */
  constructor(voci, { y = 44, h = 168, l = 88, spazio = 6, sel = 0, indietro } = {}) { Object.assign(this, { voci, y, h, l, spazio, sel, indietro, t: 0, no: 0, x0: 240 - (voci.length * (l + spazio) - spazio) / 2 }); }
  #x(k) { return this.x0 + k * (this.l + this.spazio); }
  passo_(i, tocchi) {
    this.t++; if (this.no > 0) this.no--;
    const n = this.voci.length;
    if (i.dxP || i.giuP) { this.sel = (this.sel + 1) % n; audio.suona('menu'); }
    if (i.sxP || i.suP) { this.sel = (this.sel + n - 1) % n; audio.suona('menu'); }
    if (i.pausaP) { audio.suona('menu'); this.indietro(); return; }
    for (const t of tocchi) {
      if (t.x < 92 && t.y < 34) { audio.suona('menu'); this.indietro(); return; }
      for (let k = 0; k < n; k++) if (t.x >= this.#x(k) - 2 && t.x <= this.#x(k) + this.l + 2 && t.y >= this.y - 4 && t.y <= this.y + this.h + 4) { this.sel = k; this.#scegli(); return; }
    }
    if (this.t > 8 && (i.confermaP || i.saltoP || i.sparoP)) this.#scegli();
  }
  #scegli() { const v = this.voci[this.sel]; if (v.bloccata) { this.no = 16; audio.suona('vuota'); return; } audio.suona('conferma'); v.fai(); }
  disegna(ctx) {
    this.voci.forEach((v, k) => {
      const s = k === this.sel, x = Math.round(this.#x(k)) + (s && this.no ? (this.no % 4 < 2 ? 2 : -2) : 0), y = this.y - (s ? 3 : 0);
      rett(ctx, '#17111f', x - 3, y - 3, this.l + 6, this.h + 6); rett(ctx, s ? GIALLO : '#6a5488', x - 2, y - 2, this.l + 4, this.h + 4); rett(ctx, s ? '#46305f' : '#2f2142', x, y, this.l, this.h);
      v.disegna(ctx, x, y, this.l, this.h, s, this.t);
    });
    rett(ctx, '#17111f', 7, 9, 78, 20); rett(ctx, '#3b2a52', 8, 10, 76, 18); rett(ctx, '#5a4378', 8, 10, 76, 1); scrivi(ctx, '← INDIETRO', 46, 16, { al: 'centro', colore: CHIARO, bordo: null });
  }
}

/** Personaggio intero, fermo o di corsa, con i piedi in (x, y). */
export function figura(ctx, id, x, y, t, corre) {
  const p = persona(id), g = corre ? p.gambe.corsa[Math.floor(t / 5) % 8] : p.gambe.fermo[0];
  disegna(ctx, g, x, y); disegna(ctx, p.busto('graffettatrice', 'avanti', 0, false), x, y - Math.round(g.vita) + (!corre && t % 70 < 32 ? 1 : 0));
}
/** Testo su più righe centrato. Ritorna quante righe ha usato. */
function aCapo(ctx, testo, x, y, l, opz) {
  const righe = ['']; for (const p of testo.split(' ')) { const i = righe.length - 1, q = righe[i] ? righe[i] + ' ' + p : p; if (righe[i] && larghezza(q) > l) righe.push(p); else righe[i] = q; }
  righe.forEach((r, i) => scrivi(ctx, r, x, y + i * 10, { al: 'centro', bordo: null, ...opz })); return righe.length;
}
function sfondoScelta(ctx, t, titolo) {
  rett(ctx, '#1f1330', 0, 0, 480, 270); ctx.fillStyle = '#281a3d'; const o = Math.floor(t / 3) % 32;
  for (let y = -32; y < 270; y += 32) for (let x = -32; x < 480; x += 32) if (((x + y) / 32) % 2 === 0) ctx.fillRect(x + o, y + o, 16, 16);
  scrivi(ctx, titolo, 262, 13, { al: 'centro', scala: 2, grassetto: true, colore: GIALLO });
}
const COL_REPARTO = { direzione: '#5a7ae0', social: '#e8559b', seo: '#35b46c', video: '#f0a82a', sviluppo: '#e8553a' };

export const carteReparti = (fai) => Object.entries(REPARTI).map(([id, r]) => { const gente = Object.keys(PERSONAGGI).filter((k) => PERSONAGGI[k].reparto === id);
  return { fai: () => fai(id), disegna(ctx, x, y, l, h, s, t) {
    rett(ctx, COL_REPARTO[id], x, y, l, 26); aCapo(ctx, r.nome, x + l / 2, y + (larghezza(r.nome) > l - 6 ? 4 : 9), l - 6, { colore: '#fff', bordo: '#17111f' });
    rett(ctx, 'rgba(23,17,31,.45)', x, y + 26, l, 62); gente.forEach((g, i) => figura(ctx, g, x + l / 2 + (i - (gente.length - 1) / 2) * (gente.length > 2 ? 26 : 32) - 3, y + 82, t + i * 9, s));
    aCapo(ctx, r.bonus, x + l / 2, y + 98, l - 8, { colore: s ? '#fff6dc' : '#c9b6d8' });
    gente.forEach((g, i) => scrivi(ctx, PERSONAGGI[g].nome, x + l / 2, y + h - 12 - (gente.length - 1 - i) * 10, { al: 'centro', colore: s ? GIALLO : '#a290c4', bordo: null }));
  } }; });

export const cartePersonaggi = (reparto, fai) => Object.keys(PERSONAGGI).filter((k) => PERSONAGGI[k].reparto === reparto).map((id) => ({ fai: () => fai(id), disegna(ctx, x, y, l, h, s, t) {
  rett(ctx, mescolaScuro(reparto), x, y, l, h - 34); ctx.save(); ctx.translate(x + l / 2 - 4, y + 118); ctx.scale(2.5, 2.5); figura(ctx, id, 0, 0, t, s); ctx.restore();
  rett(ctx, 'rgba(23,17,31,.35)', x + 18, y + 118, l - 36, 4); scrivi(ctx, PERSONAGGI[id].nome, x + l / 2, y + h - 23, { al: 'centro', scala: 2, grassetto: true, colore: s ? GIALLO : CHIARO });
} }));
const mescolaScuro = (r) => ({ direzione: '#2c3a78', social: '#7a2a5c', seo: '#1d5a40', video: '#7a5218', sviluppo: '#7a2c24' })[r];

// anteprime dei livelli: gli sfondi veri, rimpiccioliti
const miniature = {};
export function miniatura(n) {
  if (miniature[n]) return miniature[n];
  const g = nuovaTela(480, 270), c = nuovaTela(82, 62), x = c.getContext('2d'), q = g.getContext('2d'), T = tema(LIVELLI[n].tema);
  T.disegna(q, [0, 40, 60, 250, 20, 180][n], 0, 60); for (let i = 0; i < 30; i++) { T.tessera(q, '#', i * 16, 224, { su: false, sx: true, dx: true }, i * 7); T.tessera(q, '#', i * 16, 240, { su: true, sx: true, dx: true }, i * 5); }
  x.imageSmoothingQuality = 'high'; x.drawImage(g, 90, 46, 270, 204, 0, 0, 82, 62); return (miniature[n] = c);
}
export const carteLivelli = (fai) => Object.keys(LIVELLI).map(Number).map((n) => { const d = LIVELLI[n], bloccata = !salvataggi.sbloccato(n);
  return { bloccata, fai: () => fai(n), disegna(ctx, x, y, l, h, s) {
    rett(ctx, '#17111f', x + 2, y + 2, 84, 64); if (!bloccata) ctx.drawImage(miniatura(n), x + 3, y + 3);
    else { rett(ctx, '#241836', x + 3, y + 3, 82, 62); rett(ctx, '#8d95b5', x + 34, y + 30, 20, 17); for (const a of [37, 47]) rett(ctx, '#c9d2ea', x + a, y + 20, 4, 11); rett(ctx, '#c9d2ea', x + 38, y + 17, 12, 4); rett(ctx, '#17111f', x + 42, y + 35, 4, 7); }
    rett(ctx, s ? GIALLO : '#6a5488', x + 3, y + 3, 17, 17); scrivi(ctx, n, x + 12, y + 8, { al: 'centro', grassetto: true, colore: s ? '#2a1738' : '#fff', bordo: null });
    aCapo(ctx, d.nome, x + l / 2, y + 74, l - 4, { colore: bloccata ? '#8a78a8' : '#fff', grassetto: false });
    aCapo(ctx, bloccata ? `Finisci il livello ${n - 1}` : d.titolo, x + l / 2, y + 98, l - 4, { colore: bloccata ? '#8a78a8' : '#c9b6d8' });
    if (!bloccata) { const r = salvataggi.record(n); scrivi(ctx, r ? 'Record' : 'Da giocare', x + l / 2, y + h - 26, { al: 'centro', colore: r ? '#c8ffd8' : '#a290c4', bordo: null }); if (r) scrivi(ctx, r, x + l / 2, y + h - 14, { al: 'centro', colore: GIALLO, bordo: null }); }
  } }; });

export function schermoReparti(ctx, t, carte) { sfondoScelta(ctx, t, 'Scegli il reparto'); carte.disegna(ctx); scrivi(ctx, 'Ogni reparto ha un vantaggio', 240, 240, { al: 'centro', colore: CHIARO }); }
export function schermoPersonaggi(ctx, t, carte, reparto) { sfondoScelta(ctx, t, 'Chi gioca?'); carte.disegna(ctx); const r = REPARTI[reparto]; scrivi(ctx, `${r.nome}: ${r.bonus}`, 240, 240, { al: 'centro', colore: '#c8ffd8' }); }
export function schermoLivelli(ctx, t, carte, chi) { sfondoScelta(ctx, t, 'Scegli il livello'); disegna(ctx, persona(chi).ritratto(), 452, 10); carte.disegna(ctx); scrivi(ctx, LIVELLI[carte.sel + 1].orario, 240, 240, { al: 'centro', colore: CHIARO }); }

export function pannello(ctx, x, y, w, h, colore = '#2a1738', bordo = CHIARO) { rett(ctx, '#17111f', x - 3, y - 3, w + 6, h + 6); rett(ctx, bordo, x - 2, y - 2, w + 4, h + 4); rett(ctx, colore, x, y, w, h); }

/* ---------- HUD ---------- */
export function hud(ctx, m, { touch, pausa }) {
  const g = m.giocatore, T = m.t, sx = 6;
  const r = persona(g.id).ritratto();
  rett(ctx, 'rgba(23,17,31,.55)', 0, 0, 480, 23);
  disegna(ctx, r, sx, 2);
  for (let i = 0; i < Math.min(6, g.vite); i++) { const x = sx + 22 + i * 10; rett(ctx, '#17111f', x, 5, 9, 9); rett(ctx, '#ff5a78', x + 1, 6, 3, 4); rett(ctx, '#ff5a78', x + 5, 6, 3, 4); rett(ctx, '#ff5a78', x + 2, 8, 5, 4); rett(ctx, '#ff5a78', x + 3, 11, 3, 2); rett(ctx, '#ffd0d8', x + 2, 7, 1, 1); }
  if (g.vite <= 0) scrivi(ctx, '×0', sx + 23, 6, { colore: '#ff5a78' });
  // arma e munizioni
  const ax = 98 + Math.max(0, g.vite - 4) * 10;
  if (g.mezzo) { scrivi(ctx, 'Sedia', ax, 7, { colore: GIALLO }); for (let i = 0; i < 3; i++) { rett(ctx, '#17111f', ax + 36 + i * 9, 6, 8, 10); rett(ctx, i < g.mezzo.hp ? '#8fd0ff' : '#4a3a5c', ax + 37 + i * 9, 7, 6, 8); } }
  else { const c = COLORI_ARMA[g.arma] || '#e8393b'; rett(ctx, '#17111f', ax - 1, 4, 5, 14); rett(ctx, c, ax, 5, 3, 12); scrivi(ctx, ARMI[g.arma].nome.split(' ')[0], ax + 8, 4, { colore: c === '#e8393b' ? '#ff9c86' : c }); scrivi(ctx, g.colpi === Infinity ? '∞' : g.colpi, ax + 8, 13, { colore: g.colpi < 10 && T % 20 < 10 ? '#ff5a5a' : '#fff' }); }
  const gx = ax + 104; disegna(ctx, oggetto('granate'), gx, 20); scrivi(ctx, '×' + g.granate, gx + 13, 8, { colore: g.granate ? '#fff' : '#ff5a5a' });
  scrivi(ctx, String(m.punti).padStart(6, '0'), 404, 5, { al: 'dx', grassetto: true, colore: CHIARO });
  scrivi(ctx, `Colleghi ${m.liberati.size}/${m.totColleghi}`, 404, 14, { al: 'dx', colore: '#c8ffd8' });
  if (m.boss && !m.boss.morto) {
    const l = 230, x = 125, y = 257, p = Math.max(0, m.boss.hp / m.boss.hpMax);
    m.boss.vista = m.boss.vista === undefined ? p : m.boss.vista + (p - m.boss.vista) * 0.08;
    scrivi(ctx, m.boss.nome, 240, 246, { al: 'centro', colore: '#ffb0a0' });
    rett(ctx, '#17111f', x - 2, y - 1, l + 4, 9); rett(ctx, CHIARO, x - 1, y, l + 2, 7); rett(ctx, '#3a1422', x, y + 1, l, 5); rett(ctx, '#ffcf3a', x, y + 1, Math.round(l * m.boss.vista), 5); rett(ctx, '#ff3b4a', x, y + 1, Math.round(l * p), 5); rett(ctx, '#ff9c86', x, y + 1, Math.round(l * p), 1);
  }
  if (m.avanti > 0 && T % 40 < 26) { scrivi(ctx, 'VIA!', 440, 92, { al: 'centro', grassetto: true, colore: GIALLO, scala: 2 }); scrivi(ctx, '→', 440 + (T % 20 < 10 ? 0 : 3), 114, { al: 'centro', colore: GIALLO, scala: 3 }); }
  const c = m.cartello;
  if (c) { const s = 2, l = larghezza(c.testo, true) * s, k = Math.min(1, c.t / 8), h = Math.round(26 * k); const scala = l > 440 ? 1 : 2; rett(ctx, 'rgba(23,17,31,.8)', 0, 78 - h / 2, 480, h); if (k === 1) scrivi(ctx, c.testo, 240, scala === 2 ? 71 : 75, { al: 'centro', grassetto: true, colore: c.colore, scala }); }
  const q = m.consiglio;
  if (q && !c && !m.boss && !pausa) {
    const parole = (touch ? q.touch : q.tasti).split('   '), righe = [''];
    for (const p of parole) { const i = righe.length - 1; if (righe[i] && larghezza(righe[i] + '   ' + p) > 300) righe.push(p); else righe[i] += (righe[i] ? '   ' : '') + p; }
    const l = Math.max(...righe.map((z) => larghezza(z))) + 16, h = righe.length * 11 + 7, y = 30;
    pannello(ctx, Math.round(240 - l / 2), y, l, h); righe.forEach((z, i) => scrivi(ctx, z, 240, y + 5 + i * 11, { al: 'centro', colore: CHIARO, bordo: null }));
  }
}

/* ---------- Schermate ---------- */
export function logo(ctx, y, t = 0) {
  const s1 = 'OPERAZIONE', s2 = 'VENERDÌ';
  const riga = (s, y, scala, c1, c2) => {
    for (let k = 5; k > 0; k--) scrivi(ctx, s, 240, y + k, { al: 'centro', grassetto: true, scala, colore: '#5a1428', bordo: '#17111f' });
    scrivi(ctx, s, 240, y, { al: 'centro', grassetto: true, scala, colore: c1 });
    ctx.save(); ctx.beginPath(); ctx.rect(0, y + 3.5 * scala, 480, 4 * scala); ctx.clip(); scrivi(ctx, s, 240, y, { al: 'centro', grassetto: true, scala, colore: c2, bordo: null }); ctx.restore();
  };
  riga(s1, y, 3, '#fff0a8', '#ffb52e'); riga(s2, y + 43, 5, '#ffffff', '#ff7a4a');
}

const SQUADRA = Object.keys(PERSONAGGI);
export function schermoTitolo(ctx, t, menu) {
  tema('server').disegna(ctx, t * 0.5, 0, t);
  rett(ctx, 'rgba(23,10,30,.45)', 0, 0, 480, 270); rett(ctx, '#241836', 0, 232, 480, 38); rett(ctx, '#e4d6f4', 0, 232, 480, 2);
  // la squadra si dà il cambio inseguendo i clienti
  const k = Math.floor(t / 170), q = t % 170, x = q < 30 ? -30 + q * 4 : q > 150 ? 88 + (q - 150) * -7 : 88;
  figura(ctx, SQUADRA[k % SQUADRA.length], x, 232, t, true); if (q > 30 && q < 150) scrivi(ctx, PERSONAGGI[SQUADRA[k % SQUADRA.length]].nome, x + 2, 180, { al: 'centro', colore: CHIARO });
  disegna(ctx, cliente(0).scappa[Math.floor(t / 4) % 8], 396, 232, 1); disegna(ctx, cliente(1).scappa[Math.floor(t / 4 + 3) % 8], 436, 232, 1);
  logo(ctx, 14, t);
  menu.disegna(ctx);
  scrivi(ctx, 'LU3G Web Agency', 240, 255, { al: 'centro', colore: CHIARO });
}

export function schermoComandi(ctx, t, touch) {
  rett(ctx, '#1f1330', 0, 0, 480, 270); pannello(ctx, 40, 26, 400, 190);
  scrivi(ctx, 'Comandi', 240, 12, { al: 'centro', grassetto: true, colore: GIALLO });
  const righe = touch
    ? [['Pad a croce', 'corri, mira, abbassati'], ['A', 'salta (tieni premuto: più in alto)'], ['B', 'spara, tieni premuto per la raffica'], ['A + B insieme', 'lancia la tazza di caffè'], ['Giù + A', 'scendi da piattaforme e sedia'], ['Giù in aria', 'spara verso il basso'], ['Vicino a un nemico', 'B dà un colpo di tastiera']]
    : [['Frecce o WASD', 'corri, mira in alto, abbassati'], ['Spazio o K', 'salta (tieni premuto: più in alto)'], ['J o X', 'spara, tieni premuto per la raffica'], ['L o G', 'lancia la tazza di caffè'], ['Giù + salto', 'scendi da piattaforme e sedia'], ['Giù in aria', 'spara verso il basso'], ['Vicino a un nemico', 'lo sparo diventa tastierata'], ['P o Esc / M', 'pausa / muto']];
  righe.forEach(([a, b], i) => { scrivi(ctx, a, 54, 40 + i * 21, { colore: GIALLO, bordo: null }); scrivi(ctx, b, 188, 40 + i * 21, { colore: CHIARO, bordo: null }); });
  if (t % 50 < 34) scrivi(ctx, touch ? 'Tocca per tornare' : 'Invio per tornare', 240, 238, { al: 'centro', colore: '#fff' });
}

export function schermoIntro(ctx, t, dati, chi, numero) {
  rett(ctx, '#170d24', 0, 0, 480, 270); rett(ctx, '#b0283a', 0, 66, Math.min(480, t * 40), 92); rett(ctx, '#8f1f2b', 0, 150, Math.min(480, t * 40), 8);
  if (t < 10) return;
  const p = PERSONAGGI[chi], v = persona(chi);
  scrivi(ctx, dati.orario, 240, 46, { al: 'centro', colore: '#ffb0a0' });
  scrivi(ctx, `Livello ${numero}: ${dati.nome}`, 240, 78, { al: 'centro', grassetto: true, scala: 2, colore: '#fff' });
  scrivi(ctx, dati.titolo, 240, 106, { al: 'centro', colore: GIALLO, grassetto: true });
  scrivi(ctx, dati.missione || 'Salva il weekend, libera i colleghi', 240, 128, { al: 'centro', colore: CHIARO });
  const g = v.gambe.corsa[Math.floor(t / 5) % 8], x = 120; disegna(ctx, g, x, 226); disegna(ctx, v.busto('graffettatrice', 'avanti', 0, false), x, 226 - Math.round(g.vita));
  scrivi(ctx, p.nome, 160, 190, { grassetto: true, colore: '#fff' }); scrivi(ctx, `Reparto ${REPARTI[p.reparto].nome}: ${REPARTI[p.reparto].bonus}`, 160, 206, { colore: '#c8ffd8' });
}

export function schermoPausa(ctx, menu) { rett(ctx, 'rgba(23,10,30,.72)', 0, 0, 480, 270); scrivi(ctx, 'Pausa caffè', 240, 50, { al: 'centro', scala: 3, grassetto: true, colore: GIALLO }); menu.disegna(ctx); }

export function schermoFine(ctx, t, menu, m, frase) {
  rett(ctx, `rgba(23,10,30,${Math.min(0.82, t * 0.03)})`, 0, 0, 480, 270);
  scrivi(ctx, 'Fine partita', 240, 48, { al: 'centro', scala: 3, grassetto: true, colore: '#ff5a5a' });
  scrivi(ctx, frase, 240, 84, { al: 'centro', colore: CHIARO }); scrivi(ctx, `Punti ${m.punti}`, 240, 104, { al: 'centro', colore: GIALLO, grassetto: true });
  if (t > 30) menu.disegna(ctx);
}

export function schermoVittoria(ctx, t, e, menu, { livello, chi }) {
  tema(LIVELLI[livello].tema).disegna(ctx, 0, 0, t); rett(ctx, 'rgba(31,19,48,.8)', 0, 0, 480, 270);
  scrivi(ctx, livello < QUANTI ? 'Livello superato!' : 'Venerdì salvo!', 240, 14, { al: 'centro', scala: 3, grassetto: true, colore: GIALLO });
  pannello(ctx, 110, 48, 260, 108);
  const s = (n) => `${Math.floor(n / 3600)}:${String(Math.floor(n / 60) % 60).padStart(2, '0')}`;
  const righe = [['Tempo', s(e.tempo)], ['Seccature sconfitte', e.sconfitti], [`Colleghi liberati ${e.colleghi}/${e.totale}`, '+' + e.colleghi * 1000], ['Vite rimaste', '+' + e.vite * 1000], ['Totale', e.punti]];
  righe.forEach(([a, b], i) => { if (t < 20 + i * 16) return; const ul = i === 4; scrivi(ctx, a, 122, 57 + i * 19, { colore: ul ? GIALLO : CHIARO, bordo: null, grassetto: ul }); scrivi(ctx, b, 358, 57 + i * 19, { al: 'dx', colore: ul ? GIALLO : '#fff', bordo: null, grassetto: ul }); });
  if (e.nuovo && t > 100 && t % 40 < 28) scrivi(ctx, 'Nuovo record!', 240, 166, { al: 'centro', colore: '#c8ffd8', grassetto: true });
  disegna(ctx, persona(chi).esulta(Math.floor(t / 9)), 66, 236);
  if (t > 60) menu.disegna(ctx);
}

/** Finale: tutta la squadra festeggia mentre scende la sera. */
export function schermoFinale(ctx, t, chi) {
  tema('ufficio').disegna(ctx, 120, 0, t); rett(ctx, `rgba(90,30,70,${Math.min(0.5, t * 0.004)})`, 0, 0, 480, 270); for (let x = 0; x < 480; x += 16) { tema('ufficio').tessera(ctx, '#', x, 224, { su: false, sx: true, dx: true }, x); tema('ufficio').tessera(ctx, '#', x, 240, { su: true, sx: true, dx: true }, x >> 2); tema('ufficio').tessera(ctx, '#', x, 256, { su: true, sx: true, dx: true }, x >> 3); }
  rett(ctx, 'rgba(23,17,31,.72)', 0, 14, 480, 92);
  scrivi(ctx, 'Buon weekend!', 240, 26, { al: 'centro', scala: 4, grassetto: true, colore: GIALLO });
  const righe = ['La fattura è pagata, il font è corretto,', 'siete primi su tutto, il cugino è a casa sua', 'e il deploy si fa lunedì.'];
  righe.forEach((r, i) => { if (t > 50 + i * 40) scrivi(ctx, r, 240, 66 + i * 12, { al: 'centro', colore: CHIARO }); });
  const fila = [...SQUADRA.filter((p) => p !== chi)]; fila.splice(5, 0, chi);
  fila.forEach((p, i) => { const arrivo = 36 + i * 45.5, x = Math.min(arrivo, -40 - (9 - i) * 30 + t * 3.2), y = 224; if (x < arrivo) disegna(ctx, persona(p).scappa(Math.floor(t / 4 + i) % 8), x, y); else disegna(ctx, persona(p).esulta(Math.floor((t + i * 5) / 9)), x, y); if (t > 230) scrivi(ctx, PERSONAGGI[p].nome, arrivo, 164 + (i % 2) * 9, { al: 'centro', colore: p === chi ? GIALLO : '#fff' }); });
  const C = ['#ff5a8a', '#ffcf3a', '#5ae0ff', '#8ae67a', '#ffffff']; for (let i = 0; i < 46; i++) { const y = (t * (0.7 + (i % 5) * 0.16) + i * 47) % 250; rett(ctx, C[i % 5], Math.round((i * 83 + Math.sin(t * 0.04 + i) * 14) % 480), Math.round(y - 8), 3, 1 + (Math.floor(t / 6 + i) % 3)); }
  if (t > 200 && t % 50 < 34) scrivi(ctx, 'Invio o un tocco per tornare al titolo', 240, 246, { al: 'centro', colore: '#fff' });
}
