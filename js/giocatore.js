// GIOCATORE: movimento, mira, attacchi, vite.
import { PERSONAGGI, REPARTI } from './dati/personaggi.js';
import { ARMI, GRANATA, TASTIERA } from './dati/armi.js';
import { COLPITO } from './dati/frasi.js';
import { persona } from './sprite.js';
import { disegna } from './pixel.js';
import { muovi, tocca, TILE } from './fisica.js';
import { spara, lanciaGranata } from './armi.js';
import { audio } from './audio.js';

const CORSA = 1.75, STRISCIA = 0.75, SALTO = -5.45, TAGLIO = -2.1;
const MARGINE = 6; // passi (100 ms) di coyote time e jump buffer
const ALTO = 36, BASSO = 24;

export class Giocatore {
  constructor(id, x, y) {
    this.id = id; this.dati = PERSONAGGI[id]; this.bonus = REPARTI[this.dati.reparto]; this.spr = persona(id);
    Object.assign(this, { x, y, w: 12, h: ALTO, vx: 0, vy: 0, dir: 1, terra: true, basso: false, verso: 'avanti', stato: 'normale', t: 0 });
    this.vite = 3 + (this.bonus.vite || 0);
    this.arma = 'graffettatrice'; this.colpi = Infinity; this.granate = GRANATA.perVita;
    this.invulnerabile = 90; this.coyote = 0; this.buffer = 0; this.raffica = 0; this.rinculo = 0; this.mischia = 0; this.lancio = 0;
    this.scende = 0; this.passi = 0; this.sicuro = { x, y }; this.mezzo = null; this.muro = 0;
  }
  get cadenza() { return this.bonus.cadenza || 1; }

  prendiArma(tipo) {
    const n = Math.round(ARMI[tipo].munizioni * (this.bonus.munizioni || 1));
    this.colpi = this.arma === tipo ? Math.min(n * 2, this.colpi + n) : n;
    this.arma = tipo;
  }

  passo(m, i) {
    this.t++;
    if (this.invulnerabile > 0) this.invulnerabile--;
    if (this.raffica > 0) this.raffica--; if (this.rinculo > 0) this.rinculo--; if (this.lancio > 0) this.lancio--; if (this.scende > 0) this.scende--;
    if (this.stato === 'esulta') { this.vx = 0; muovi(m, this); return; }
    if (this.stato === 'colpito') { this.#passoColpito(m); return; }
    if (this.mezzo) { this.mezzo.guida(m, this, i); return; }

    // --- movimento ---
    const lato = (i.dx ? 1 : 0) - (i.sx ? 1 : 0);
    this.basso = this.terra && i.giu;
    this.h = this.basso ? BASSO : ALTO;
    if (lato && !this.mischia) this.dir = lato;
    const vmax = this.basso ? STRISCIA : CORSA, meta = lato * vmax, acc = this.terra ? 0.4 : 0.24;
    this.vx += Math.max(-acc, Math.min(acc, meta - this.vx));

    // --- salto: coyote time, jump buffer, altezza variabile, discesa dalle piattaforme ---
    if (i.saltoP) this.buffer = MARGINE; else if (this.buffer > 0) this.buffer--;
    if (this.terra) this.coyote = MARGINE; else if (this.coyote > 0) this.coyote--;
    if (this.buffer > 0 && this.coyote > 0) {
      if (i.giu && this.suPiattaforma) { this.scende = 10; this.y += 1; this.terra = false; this.vy = 1; }
      else { this.vy = SALTO; this.terra = false; this.sale = true; audio.suona('salto'); m.effetti.polvere(this.x, this.y, 4); }
      this.buffer = 0; this.coyote = 0; this.basso = false; this.h = ALTO;
    }
    if (this.sale && !i.salto && this.vy < TAGLIO) this.vy = TAGLIO;
    if (this.vy >= 0) this.sale = false;

    const eraTerra = this.terra, vy = this.vy;
    muovi(m, this);
    m.limita(this);
    if (this.terra && !eraTerra && vy > 3) { audio.suona('atterra'); m.effetti.polvere(this.x, this.y, 5); }
    if (this.terra) {
      this.passi += Math.abs(this.vx) * 0.105;
      const tx = Math.floor(this.x / TILE), ty = Math.floor(this.y / TILE);
      const regge = (k) => m.casella(k, ty) > 0 && m.casella(k, ty) !== 4;
      if (m.t % 6 === 0 && regge(tx - 1) && regge(tx) && regge(tx + 1)) this.sicuro = { x: this.x, y: this.y };
    }
    if (this.y > m.fondo(this.x)) { this.y = this.sicuro.y; this.x = this.sicuro.x; this.vx = this.vy = 0; this.#perdiVita(m, true); return; }

    // --- mira ---
    if (i.su) this.verso = lato ? 'diagsu' : 'su';
    else if (!this.terra && i.giu) this.verso = lato ? 'diaggiu' : 'giu';
    else this.verso = 'avanti';

    // --- attacchi ---
    if (this.mischia > 0) this.#passoMischia(m);
    else if (i.sparo) this.#spara(m, i.sparoP);
    if (i.granataP) this.#granata(m);
    if (this.lancio === 9) lanciaGranata(m, this.x + this.dir * 8, this.y - this.h + 6, this.dir, this.vx * 0.5);
  }

  #vita() { return this.basso ? Math.round(this.spr.gambe.accovacciato[0].vita) : Math.round(this.#gambe().vita); }

  #spara(m, appena) {
    // vicinissimo a un nemico: colpo di tastiera
    if (this.verso === 'avanti' && this.lancio < 4) {
      const area = { x: this.x + this.dir * (TASTIERA.portata / 2 + 2), y: this.y + 2, w: TASTIERA.portata, h: 38 };
      if (this.raffica <= 5 && m.nemici.some((e) => !e.morto && !e.volante && tocca(area, e))) { this.mischia = TASTIERA.durata; this.presi = new Set(); audio.suona('tastiera'); return; }
    }
    const a = ARMI[this.arma];
    if (this.raffica > 0 && !(appena && this.raffica < 4 && this.arma === 'graffettatrice')) return;
    this.raffica = Math.round(a.cadenza * this.cadenza); this.rinculo = 5; this.lancio = 0;
    const b = this.spr.busto(this.arma, this.verso, 0, this.basso).bocca;
    const x = this.x + b[0] * this.dir, y = this.y - this.#vita() + b[1];
    m.fiammata(x, y, this.arma);
    // se la canna è dentro un muro, il colpo parte dal corpo
    const dentroMuro = m.casella(Math.floor(x / TILE), Math.floor(y / TILE)); const px = dentroMuro === 1 || dentroMuro === 3 ? this.x : x;
    spara(m, this.arma, px, y, this.verso, this.dir);
    if (this.colpi !== Infinity && --this.colpi <= 0) { this.arma = 'graffettatrice'; this.colpi = Infinity; audio.suona('vuota'); m.effetti.scritta('Munizioni finite', this.x, this.y - 54, '#ffcf3a'); }
  }

  #passoMischia(m) {
    this.mischia--;
    const fase = TASTIERA.durata - this.mischia;
    if (fase < 5 || fase > 12) return;
    const area = { x: this.x + this.dir * (TASTIERA.portata / 2 + 4), y: this.y + 4, w: TASTIERA.portata + 8, h: 46 };
    for (const e of m.nemici) if (!e.morto && !this.presi.has(e) && tocca(area, e)) { this.presi.add(e); m.ferisci(e, TASTIERA.danno, e.x, e.y - e.h / 2, null, true); m.effetti.scintille(e.x, e.y - e.h / 2, 7, ['#ffffff', '#e6dfc8', '#59607c']); m.gelo(4); m.scuoti(2); audio.suona('rottura'); }
  }

  #granata(m) {
    if (this.lancio > 0 || this.mischia > 0) return;
    if (this.granate <= 0) { audio.suona('vuota'); m.effetti.scritta('Caffè finito', this.x, this.y - 54, '#ffcf3a'); return; }
    this.granate--; this.lancio = 14;
  }

  /** Chiamata da qualunque cosa faccia male. Ritorna true se il colpo è andato a segno. */
  colpisci(m) {
    if (this.invulnerabile > 0 || this.stato !== 'normale' || m.finito) return false;
    if (this.mezzo) { this.mezzo.danneggia(m, this); return true; }
    this.#perdiVita(m, false); return true;
  }
  #perdiVita(m, caduta) {
    this.vite--; this.invulnerabile = 9999; this.mischia = this.lancio = 0;
    audio.suona('ferito'); m.gelo(8); m.scuoti(5); m.lampo(4);
    m.effetti.scritta(COLPITO[Math.floor(Math.random() * COLPITO.length)], this.x, this.y - 56, '#ff9c86', 60);
    m.effetti.scintille(this.x, this.y - 20, 12);
    if (this.bonus.flash) m.flash(this.x, this.y);
    this.stato = 'colpito'; this.attesa = caduta ? 24 : 46; this.basso = false; this.h = ALTO;
    if (!caduta) { this.vy = -3.4; this.vx = -this.dir * 1.5; this.terra = false; }
  }
  #passoColpito(m) {
    muovi(m, this); m.limita(this);
    if (this.terra) this.vx *= 0.8;
    if (this.y > m.fondo(this.x)) { this.y = this.sicuro.y; this.x = this.sicuro.x; this.vx = this.vy = 0; }
    if (--this.attesa > 0) return;
    if (this.vite <= 0) { m.finePartita(); return; }
    this.stato = 'normale'; this.invulnerabile = 120; this.granate = Math.max(this.granate, GRANATA.perVita); this.vx = 0;
  }

  #gambe() {
    const g = this.spr.gambe;
    if (this.basso) return g.accovacciato[Math.abs(this.vx) > 0.2 ? Math.floor(this.t / 7) % 4 : 0];
    if (!this.terra) return this.vy < 0 ? g.saltoSu[0] : g.saltoGiu[0];
    return Math.abs(this.vx) > 0.35 ? g.corsa[Math.floor(this.passi) % 8] : g.fermo[0];
  }

  disegna(ctx, cx, cy, ridotti) {
    const x = this.x - cx, y = this.y - cy;
    const lampeggia = this.invulnerabile > 0 && this.stato === 'normale';
    if (lampeggia) { if (ridotti) ctx.globalAlpha = 0.6; else if (this.t % 6 < 2) return; }
    if (this.mezzo) this.mezzo.disegna(ctx, cx, cy, this);
    else if (this.stato === 'esulta') disegna(ctx, this.spr.esulta(Math.floor(this.t / 9)), x, y, this.dir);
    else if (this.stato === 'colpito') { if (this.terra && this.attesa < 20) this.#componi(ctx, x, y); else disegna(ctx, this.spr.colpito(), x, y, this.dir); }
    else this.#componi(ctx, x, y);
    ctx.globalAlpha = 1;
  }
  /** Gambe e busto sono sprite separati, animati ognuno per conto suo. */
  #componi(ctx, x, y) {
    const g = this.#gambe(), s = this.spr;
    disegna(ctx, g, x, y, this.dir);
    let b;
    if (this.mischia > 0) { const f = TASTIERA.durata - this.mischia; b = s.mischia(f < 3 ? 0 : f < 6 ? 1 : f < 12 ? 2 : 3, this.basso); }
    else if (this.lancio > 0) b = s.lancio(this.lancio > 11 ? 0 : this.lancio > 8 ? 1 : 2, this.basso);
    else b = s.busto(this.arma, this.verso, this.rinculo > 3 ? 1 : this.rinculo > 0 ? 2 : 0, this.basso);
    const respiro = this.terra && Math.abs(this.vx) < 0.3 && this.t % 70 < 32 ? 1 : 0;
    disegna(ctx, b, x, y - Math.round(g.vita) + respiro, this.dir);
  }
  /** Prepara in anticipo gli sprite più usati, per non rallentare durante il gioco. */
  scalda() { for (const a of ['graffettatrice', 'postit', 'laser', 'toner', 'puntine']) for (const v of ['avanti', 'diagsu', 'su', 'diaggiu', 'giu']) for (const f of [0, 1, 2]) { this.spr.busto(a, v, f, false); if (v !== 'giu') this.spr.busto(a, v, f, true); } }
}
