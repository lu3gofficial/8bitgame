// MEZZO: la "Sedia da ufficio corazzata". Si sale toccandola, si scende con Giù + A.
// Con Giù il pistone a gas si abbassa e si schivano i colpi alti.
import { muovi, tocca, ARREDO } from './fisica.js';
import { sedia, DIREZIONI, persona } from './sprite.js';
import { disegna, tinta } from './pixel.js';
import { scrivi } from './font.js';
import { ARMI } from './dati/armi.js';
import { spara, lanciaGranata, esplodi } from './armi.js';
import { audio } from './audio.js';

export class Sedia {
  constructor(x, y) { Object.assign(this, { x, y, w: 30, h: 36, vx: 0, vy: 0, dir: 1, hp: 3, stato: 'libera', t: 0, verso: 'avanti', raffica: 0, lampo: 0, giro: 0, pausa: 0, muro: 0 }); }

  passo(m) { // solo quando è libera
    this.t++; if (this.lampo > 0) this.lampo--;
    if (this.stato !== 'libera') return;
    muovi(m, this); this.vx *= 0.8;
    const g = m.giocatore, vicino = tocca(this, g);
    if (this.pausa) { if (!vicino) this.pausa = 0; return; }
    if (vicino && g.stato === 'normale') {
      this.stato = 'guidata'; g.mezzo = this; g.basso = false; this.dir = g.dir; this.abbassa = 0; audio.suona('motore');
      m.effetti.scritta('Sedia corazzata!', this.x, this.y - 66, '#ffcf3a', 70); m.effetti.polvere(this.x, this.y, 10);
    }
  }

  guida(m, g, i) {
    if (this.lampo > 0) this.lampo--;
    this.t++; if (this.raffica > 0) this.raffica--; if (this.scende > 0) this.scende--;
    const lato = (i.dx ? 1 : 0) - (i.sx ? 1 : 0);
    if (lato) this.dir = lato;
    const eraGiu = this.giu; this.giu = this.terra && i.giu; this.h = this.giu ? 24 : 36;
    if (this.giu && !eraGiu) audio.suona('atterra');
    this.abbassa = (this.abbassa || 0) + ((this.giu ? 10 : 0) - (this.abbassa || 0)) * 0.35;
    this.vx += Math.max(-0.2, Math.min(0.2, lato * (this.giu ? 1 : 2) - this.vx)); this.giro += Math.abs(this.vx) * 0.25;
    if (i.saltoP) this.buffer = 6; else if (this.buffer > 0) this.buffer--;
    if (this.terra) this.coyote = 6; else if (this.coyote > 0) this.coyote--;
    if (this.buffer > 0 && this.coyote > 0) {
      this.buffer = this.coyote = 0;
      if (i.giu) { this.scendi(m, g); return; }
      this.vy = -5.45; this.sale = true; this.terra = false; audio.suona('salto');
    }
    if (this.sale && !i.salto && this.vy < -2.1) this.vy = -2.1; if (this.vy >= 0) this.sale = false;
    const vx = this.vx;
    muovi(m, this); m.limita(this);
    if (this.muro && Math.abs(vx) > 0.5) { // sfonda scatoloni e scrivanie
      const tx = Math.floor((this.x + this.muro * (this.w / 2 + 3)) / 16);
      let preso = false; for (let ty = Math.floor((this.y - this.h) / 16); ty <= Math.floor((this.y - 2) / 16); ty++) if (m.casella(tx, ty) === ARREDO) { m.colpisciArredo(tx, ty, 99); preso = true; }
      if (preso) { this.vx = vx * 0.7; m.scuoti(2); }
    }
    if (Math.abs(this.vx) > 1.2) for (const e of m.nemici) if (!e.morto && !e.volante && e.tipo !== 'stampante' && tocca(this, e)) { m.ferisci(e, 6, e.x, e.y - 8); m.scuoti(2); }
    if (this.y > m.fondo(this.x)) { this.scendi(m, g, true); this.stato = 'persa'; g.y = this.y; return; }
    this.verso = i.su ? (lato ? 'diagsu' : 'su') : !this.terra && i.giu ? (lato ? 'diaggiu' : 'giu') : 'avanti';
    if (i.sparo && !this.raffica) {
      const a = (DIREZIONI[this.verso] * Math.PI) / 180, x = this.x + (14 + Math.cos(a) * 20) * this.dir, y = this.y - 27 + this.abbassa + Math.sin(a) * 20;
      this.raffica = Math.round(ARMI.cannone.cadenza * g.cadenza); this.rinculo = 4; m.fiammata(x, y, 'cannone'); spara(m, 'cannone', x, y, this.verso, this.dir);
    }
    if (this.rinculo > 0) this.rinculo--;
    if (i.granataP && !this.attesaG) { if (g.granate > 0) { g.granate--; this.attesaG = 18; lanciaGranata(m, this.x + this.dir * 14, this.y - 42, this.dir, this.vx * 0.5); } else audio.suona('vuota'); }
    if (this.attesaG > 0) this.attesaG--;
    if (this.terra && m.solido(Math.floor(this.x / 16) - 1, Math.floor(this.y / 16)) && m.solido(Math.floor(this.x / 16) + 1, Math.floor(this.y / 16)) && m.casella(Math.floor(this.x / 16), Math.floor(this.y / 16)) === 1) g.sicuro = { x: this.x, y: this.y };
    g.x = this.x; g.y = this.y; g.dir = this.dir; g.vx = this.vx; g.h = this.h; g.w = 20; g.terra = this.terra;
  }

  scendi(m, g, forzato) {
    g.mezzo = null; g.w = 12; g.h = 36; g.x = this.x; g.y = this.y - 14; g.vy = forzato ? 0 : -4; g.vx = -this.dir; g.terra = false; g.coyote = 0;
    this.stato = 'libera'; this.pausa = 1; this.vx = 0; this.h = 36; this.giu = false; this.abbassa = 0;
  }
  danneggia(m, g) {
    this.hp--; g.invulnerabile = 70; this.lampo = 8; m.gelo(5); m.scuoti(4); audio.suona('rottura'); m.effetti.scintille(this.x, this.y - 24, 12);
    if (this.hp > 0) return;
    this.scendi(m, g); this.stato = 'persa'; g.invulnerabile = 120; g.vy = -5;
    esplodi(m, this.x, this.y - 14, { raggio: 44, danno: 8, tipo: 'grande' }); m.effetti.schegge(this.x, this.y - 20, 18, ['#8d95b5', '#2f7a8a', '#ffcf3a', '#343a52'], 3.4);
  }

  disegna(ctx, cx, cy, g) {
    if (this.stato === 'persa') return;
    const s = sedia(), x = this.x - cx, y = this.y - cy + (this.terra && Math.abs(this.vx) > 1 && this.t % 8 < 4 ? -1 : 0), d = this.dir;
    const k = (q) => (this.lampo > 4 ? tinta(q) : q);
    const b = y + Math.round(g ? this.abbassa || 0 : 0);
    disegna(ctx, k(s.ruote[Math.floor(this.giro) % 4]), x, y, d);
    disegna(ctx, k(s.dietro), x, b, d);
    if (g) disegna(ctx, persona(g.id).seduto(0, 0), x - 2 * d, b - 22, d);
    disegna(ctx, k(s.davanti), x, b, d);
    disegna(ctx, k(s.cannone[this.verso][this.rinculo > 1 ? 1 : 0]), x + 14 * d, b - 27, d);
    if (this.stato === 'libera' && !this.pausa) { const su = this.t % 40 < 20 ? 0 : 2; scrivi(ctx, '↓', x, y - 62 + su, { colore: '#ffcf3a', al: 'centro', grassetto: true }); }
    if (this.stato === 'guidata' && this.hp === 1 && this.t % 12 < 6) { ctx.fillStyle = '#ff8a24'; ctx.fillRect(Math.round(x - 10), Math.round(y - 30 - (this.t % 12)), 3, 3); }
  }
}
