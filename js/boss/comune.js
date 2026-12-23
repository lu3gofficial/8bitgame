// BOSS, parte comune. Un boss nuovo estende BossBase e dichiara:
//   attacchi()  elenco degli attacchi della fase in corso, es. { prim: 'raggio', testo: 'URGENTE' }
//   corpo()     zone colpibili           contatto()  zone che fanno male a toccarle
//   riposo(m,g) come si muove tra un attacco e l'altro
//   figura(ctx, m, x, y, S)  il disegno; S(sprite) applica il lampo quando viene colpito
// Le "prim" sono gli attacchi pronti in ATTACCHI: hanno tutti un preavviso visibile prima di fare danno.
import { BOSS } from '../dati/boss.js';
import { disegna, tinta } from '../pixel.js';
import { scrivi, larghezza } from '../font.js';
import { tocca } from '../fisica.js';
import { colpo } from '../sprite.js';
import { creaNemico } from '../nemici.js';
import { audio } from '../audio.js';

export const verso = (a, b, k, max = 99) => a + Math.max(-max, Math.min(max, (b - a) * k));

/** Riga di preavviso tratteggiata + raggio pieno, usata da più boss. */
export function disegnaRaggio(ctx, x0, x1, y, fase, colore, t, testo) {
  const a = Math.round(Math.min(x0, x1)), l = Math.round(Math.abs(x1 - x0));
  if (fase === 'preavviso') {
    ctx.fillStyle = colore;
    for (let x = (t * 2) % 12; x < l; x += 12) ctx.fillRect(a + x, y - 1, 7, 2);
    return;
  }
  ctx.fillStyle = colore; ctx.fillRect(a, y - 7, l, 13); ctx.fillStyle = '#ffffff'; ctx.fillRect(a, y - 5, l, 9);
  const passo = testo ? larghezza(testo) + 16 : 0;
  if (testo) for (let x = a + 8 - ((t * 2) % passo); x < a + l - passo + 12; x += passo) if (x > a) scrivi(ctx, testo, x, y - 4, { colore, bordo: null });
}
export function bersaglio(ctx, x, y, t, l = 14, colore = '#ff3b4a') {
  if (t % 8 < 5) { ctx.fillStyle = colore; ctx.fillRect(x - l, y - 3, l * 2, 3); ctx.fillRect(x - l, y - 8, 2, 5); ctx.fillRect(x + l - 2, y - 8, 2, 5); }
  scrivi(ctx, '!', x, y - 20 - (t % 10 < 5 ? 1 : 0), { colore: '#ffcf3a', al: 'centro', grassetto: true });
}
export const limita = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Attacchi pronti ----------
   b = boss, m = mondo, g = giocatore, a = stato dell'attacco (a.t = passi trascorsi). true = finito. */
export const ATTACCHI = {
  /** Raggio orizzontale: alto (ci si abbassa) o basso (si salta), due volte alternate. */
  raggio(b, m, g, a) {
    if (a.t === 1) { a.alto = Math.random() < 0.5; a.giro = 0; a.r = 0; a.pre = b.pre; }
    a.r++; a.y = b.suolo - (a.alto ? 34 : 9); const bx = b.bocca().x;
    a.x0 = b.dir < 0 ? b.L - 10 : bx; a.x1 = b.dir < 0 ? bx : b.L + 490;
    if (a.r === a.pre) { audio.suona('raggio'); m.scuoti(3); }
    if (a.r > a.pre && a.r < a.pre + 22 && tocca({ x: (a.x0 + a.x1) / 2, y: a.y + 5, w: a.x1 - a.x0, h: 10 }, g)) g.colpisci(m);
    if (a.r > a.pre + 24) { if (++a.giro >= (a.giri || 2)) return true; a.r = 4; a.alto = !a.alto; audio.suona('avviso'); }
    return false;
  },
  /** Oggetti che cadono su punti segnati a terra, sempre con spazio per ripararsi in mezzo. */
  pioggia(b, m, g, a) {
    const n = a.n || 6, sp = a.spazio || 62, ogni = a.ogni || 12;
    if (a.t === 1) { const o = 26 + Math.random() * 34; a.punti = [...Array(n).keys()].map((i) => b.L + o + i * sp).filter((x) => x < b.L + 466); if (Math.random() < 0.5) a.punti.reverse(); a.pre = b.pre; }
    const i = (a.t - a.pre) / ogni;
    if (Number.isInteger(i) && i >= 0 && i < a.punti.length) { m.fumetti.push({ tipo: 'caduta', x: a.punti[i], y: m.cam.y - 6, w: 12, h: 12, vx: 0, vy: 2, g: 0.07, hp: 2, vita: 200, disegna: a.spr }); if (i % 2 === 0) audio.suona('fumetto'); }
    a.via = (k) => a.t > a.pre + ogni * k + 44;
    return a.t > a.pre + ogni * a.punti.length + 46;
  },
  /** Lanci ad arco su tre punti segnati attorno al giocatore, con scoppio all'atterraggio. */
  lanci(b, m, g, a) {
    const n = a.n || 3, T = 48, g0 = 0.16, S = b.suolo;
    if (a.t === 1) { const c = limita(g.x, b.L + 90, b.L + 390); a.punti = [0, -66, 66, -132, 132].slice(0, n).map((d) => limita(c + d, b.L + 26, b.L + 454)); a.pre = b.pre; }
    const i = (a.t - a.pre) / 20;
    if (Number.isInteger(i) && i >= 0 && i < n) {
      const p = b.bocca(i);
      m.fumetti.push({ tipo: 'pacco', x: p.x, y: p.y, w: 16, h: 16, vx: (a.punti[i] - p.x) / T, vy: (S - 2 - p.y) / T - (g0 * T) / 2, g: g0, hp: 4, vita: 200, disegna: a.spr,
        atterra: (mm, f) => { mm.effetti.scoppio(a.scoppio || 'media', f.x, S - 12); mm.effetti.schegge(f.x, S - 8, 8, a.colori || ['#ffffff', '#ffcf3a']); audio.suona('botto'); mm.scuoti(3); if (tocca({ x: f.x, y: S, w: 36, h: 24 }, g)) g.colpisci(mm); } });
      audio.suona('lancio');
    }
    a.via = (k) => a.t > a.pre + 20 * k + T;
    return a.t > a.pre + 20 * n + T;
  },
  /** Ventagli di colpi verso il giocatore: si passa negli spazi. */
  ventaglio(b, m, g, a) {
    if (a.t === 1) a.pre = b.pre;
    const ogni = a.ogni || 36, k = (a.t - a.pre) / ogni, R = a.raffiche || 3, n = a.n || 5, V = (a.v || 1.75);
    if (Number.isInteger(k) && k >= 0 && k < R) {
      const p = b.bocca(k), base = Math.atan2(g.y - 18 - p.y, g.x - p.x), sf = k % 2 ? 0.2 : 0;
      for (let i = 0; i < n; i++) { const an = base + sf + (i - (n - 1) / 2) * (a.apre || 0.4); m.fumetti.push({ tipo: 'notifica', x: p.x + Math.cos(an) * 16, y: p.y + 5 + Math.sin(an) * 16, w: 9, h: 9, vx: Math.cos(an) * V, vy: Math.sin(an) * V, hp: 1, vita: 280, disegna: a.spr }); }
      audio.suona('fumetto');
    }
    return a.t > a.pre + ogni * R + 24;
  },
  /** Salta (o vola) sopra il giocatore, si ferma un attimo e piomba giù con due onde a terra. a.o = chi si muove (di solito il boss). */
  schianto(b, m, g, a) {
    const o = a.o || b, S = b.suolo, giu = S - (o.basso || 0), alto = S - (a.alto || 150), A = Math.round((a.pre0 || b.pre) + 14); a.larg ||= 44; const B = A + 26 + Math.max(0, a.larg - 38); // più è largo, più tempo c'è per scansarsi
    if (a.t === 1) audio.suona('salto');
    if (a.t < A) { o.x = verso(o.x, limita(g.x, b.L + 50, b.L + 430), 0.09, 3.8); o.y = verso(o.y, alto, 0.11, 6); }
    else if (a.t < B) { if (a.t === A) audio.suona('avviso'); o.y -= 0.2; }
    else if (!a.giu) { a.v = (a.v || 0) + 1.1; o.y += a.v; if (o.y >= giu) { o.y = giu; a.giu = a.t; m.scuoti(8); m.gelo(3); audio.suona('bottone'); m.effetti.polvere(o.x - 30, S, 12); m.effetti.polvere(o.x + 30, S, 12); if (a.onde !== false) b.onda(o.x); } }
    a.fa = a.v && (!a.giu || a.t < a.giu + 8);
    return !!a.giu && a.t > a.giu + Math.round((a.sosta || 58) / b.vel);
  },
  /** Attraversa l'arena rasoterra: si salta. */
  carica(b, m, g, a) {
    if (a.t === 1) { a.pre = b.pre + 12; a.da = b.x; a.meta = b.x > b.L + 240 ? b.L + 66 : b.L + 414; a.dir = Math.sign(a.meta - b.x); b.dir = a.dir; }
    b.y = verso(b.y, b.suolo, 0.2, 6);
    if (a.t < a.pre) { if (a.t % 5 === 0) m.effetti.polvere(b.x - a.dir * 24, b.suolo, 3); return false; }
    if (a.t === a.pre) audio.suona('motore');
    a.fa = true; const v = (a.v || 3.5) * Math.min(1, (a.t - a.pre) / 12);
    b.x += a.dir * v; if (a.t % 4 === 0) m.effetti.polvere(b.x - a.dir * 26, b.suolo, 2);
    if ((a.meta - b.x) * a.dir > 0) return false;
    b.x = b.casa = a.meta; b.dir = -a.dir; m.scuoti(4); audio.suona('rottura');
    return true;
  },
  /** Colonne dall'alto: tutte insieme con varchi fissi, oppure una alla volta sul giocatore (a.segue). */
  colonne(b, m, g, a) {
    const larg = a.larg || 26, S = b.suolo;
    if (a.t === 1) { a.giro = 0; a.r = 0; a.pre = a.segue ? Math.max(34, b.pre - 6) : b.pre; a.giri ||= a.segue ? 5 : 2; a.sf = Math.random() < 0.5 ? 0 : 44; }
    if (++a.r === 1) { a.punti = a.segue ? [limita(g.x + g.vx * 14, b.L + 24, b.L + 456)] : [0, 1, 2, 3, 4, 5].map((i) => b.L + 24 + ((a.sf + a.giro * 44) % 88) + i * 88).filter((x) => x < b.L + 470); audio.suona('avviso'); }
    if (a.r === a.pre) { audio.suona(a.suono || 'raggio'); m.scuoti(a.segue ? 5 : 4); if (a.suono) for (const p of a.punti) m.effetti.polvere(p, S, 8); }
    a.fa = a.r >= a.pre && a.r < a.pre + (a.dura || 18);
    if (a.fa) for (const p of a.punti) if (Math.abs(p - g.x) < larg / 2 + 5) g.colpisci(m);
    if (a.r > a.pre + (a.dura || 18) + 8) { a.r = 0; if (++a.giro >= a.giri) return true; }
    return false;
  },
  /** Il pavimento si carica: bisogna salire su una piattaforma prima del 100%. */
  pavimento(b, m, g, a) {
    if (a.t === 1) { a.p = 0; a.fermo = 26 + Math.floor(Math.random() * 40); }
    if (a.t > 24) {
      if (a.p < 99) a.p = Math.min(99, a.p + 1.1 * b.vel); else if (a.fermo-- > 0) { if (a.fermo % 10 === 0) audio.suona('menu'); }
      else if (!a.scarica) { a.scarica = 1; a.p = 100; audio.suona('raggio'); m.scuoti(6); m.lampo(3); }
    }
    if (a.scarica) { if (++a.scarica < 18 && g.y > b.suolo - 12) g.colpisci(m); return a.scarica > 26; }
    return false;
  },
  evoca(b, m, g, a) {
    if (a.t === 1) a.pre = b.pre;
    const k = (a.t - a.pre) / 24, n = a.n || 3;
    if (Number.isInteger(k) && k >= 0 && k < n) { const p = b.bocca(k), tipo = a.chi || 'bug', vola = tipo === 'drone'; m.nemici.push(creaNemico(tipo, p.x, vola ? m.cam.y + 60 : Math.min(p.y, b.suolo - 14), vola ? {} : { vx: b.dir * 2, vy: -3.4, stato: 'salta', dir: b.dir })); audio.suona('fumetto'); m.effetti.scoppio('fumo', p.x, p.y); }
    return a.t > a.pre + 24 * n + 16;
  },
  /** Il mirino insegue il giocatore, si blocca e scatta: bisogna uscire dall'inquadratura. */
  mirino(b, m, g, a) {
    const segue = Math.round(48 / b.vel), blocca = 36; a.w = 86; a.h = 66;
    if (a.t === 1) { a.giro = 0; a.r = 0; a.x = b.bocca().x; a.y = b.suolo - 40; }
    a.r++;
    if (a.r <= segue) { a.x = verso(a.x, limita(g.x, b.L + 40, b.L + 440), 0.12, 6); a.y = verso(a.y, Math.min(b.suolo - 28, g.y - 18), 0.12, 6); if (a.r % 12 === 0) audio.suona('menu'); }
    else if (a.r === segue + 1) audio.suona('avviso');
    a.stato = a.r <= segue ? 'segue' : a.r <= segue + blocca ? 'blocca' : 'scatta';
    if (a.r === segue + blocca + 1) { audio.suona('scatto'); m.lampo(4); m.scuoti(3); if (Math.abs(g.x - a.x) < a.w / 2 + 3 && Math.abs(g.y - g.h / 2 - a.y) < a.h / 2 + 8) g.colpisci(m); }
    if (a.r > segue + blocca + 18) { a.r = 0; if (++a.giro >= (a.giri || 3)) return true; }
    return false;
  },
  /** File di blocchi che attraversano l'arena: bassi da saltare, alti da passare abbassati. */
  muro(b, m, g, a) {
    if (a.t === 1) { a.pre = b.pre; a.serie = [...Array(a.n || 5)].map((_, i) => (i === 0 ? Math.random() < 0.5 : null)); for (let i = 1; i < a.serie.length; i++) a.serie[i] = Math.random() < 0.68 ? !a.serie[i - 1] : a.serie[i - 1]; }
    const ogni = Math.round((a.ogni || 58) / b.vel), k = (a.t - a.pre) / ogni;
    if (Number.isInteger(k) && k >= 0 && k < a.serie.length) {
      const alto = a.serie[k], v = (a.v || 2.3) * b.vel * b.dir, x = b.dir < 0 ? b.L + 500 : b.L - 20;
      m.fumetti.push({ tipo: 'muro', x, y: alto ? b.suolo - 28 : b.suolo, w: 14, h: alto ? 66 : 17, vx: v, vy: 0, vita: 330, libero: true, resta: true, alto, n: k, disegna: a.spr }); audio.suona('fumetto');
    }
    return a.t > a.pre + ogni * a.serie.length + 110 / b.vel;
  },
};

export class BossBase {
  constructor(tipo, m, L, suolo, { x = 398, y = suolo, entrata = 90 } = {}) {
    const d = BOSS[tipo];
    Object.assign(this, { tipo, d, nome: d.nome, L, suolo, x: L + x, y, casa: L + x, dir: -1, t: 0, morto: false, entrata, fase: 0, vita: [...d.fasi], hpMax: d.fasi.reduce((a, v) => a + v, 0), at: null, attesa: 40, ultimo: '', colpo: 0, onde: [], cambio: 0 });
  }
  /* --- da ridefinire --- */
  attacchi() { return []; }
  corpo() { return [{ x: this.x, y: this.y, w: 70, h: 80 }]; }
  contatto() { return this.corpo().map((p) => ({ ...p, w: p.w * 0.72, h: p.h * 0.78 })); }
  bocca() { return { x: this.x + this.dir * 30, y: this.y - 46 }; }
  riposo() {}
  alCambio() {}
  dopoCambio() {}
  /* --- stato --- */
  get hp() { return this.vita.reduce((a, v) => a + Math.max(0, v), 0); }
  get ultima() { return this.fase === this.vita.length - 1; }
  get furia() { return this.ultima && this.vita[this.fase] < this.d.fasi[this.fase] * 0.4; }
  get vel() { return 1 + this.fase * 0.1 + (this.furia ? 0.14 : 0); }
  get pre() { return Math.round(this.d.preavviso / this.vel); }
  get inerte() { return this.entrata > 0 || this.cambio > 0 || this.morto; }
  parti() { return this.inerte ? [] : this.corpo(); }
  pericoli() {
    if (this.inerte || this.tregua > 0) return []; // appena finito un attacco c'è il tempo di allontanarsi
    if (this.at?.fa !== undefined || ['schianto', 'carica'].includes(this.at?.prim)) return this.at.fa && this.at.prim !== 'colonne' ? this.contatto() : this.at.prim === 'colonne' ? this.contatto() : [];
    if (Math.abs(this.x - this.casa) > 26 && this.y > this.suolo - 60) { this.tregua = 40; return []; } // mentre torna al suo posto non fa male, e nemmeno appena arrivato
    return this.contatto();
  }
  onda(x) { this.onde.push({ x: x - 34, vx: -3.4, t: -16 }, { x: x + 34, vx: 3.4, t: -16 }); }
  colpito(danno, parte, m) {
    if (this.inerte) return;
    this.colpo = 4; this.vita[this.fase] -= danno;
    if (this.vita[this.fase] > 0) return;
    this.vita[this.fase] = 0; this.at = null; this.onde = []; m.fumetti = m.fumetti.filter((f) => f.tipo === 'fumetto'); m.gelo(12); m.scuoti(9); m.lampo(6); audio.suona('bottone');
    if (this.ultima) { this.morto = true; this.fine = 0; m.fumetti = []; for (const e of m.nemici) if (!e.morto) m.ferisci(e, 99, e.x, e.y); if (this.d.finale) audio.musica(null); this.allaFine?.(m); return; }
    this.cambio = 104; m.punti += 1000; const t = this.d.annunci?.[this.fase]; if (t) m.annuncio(t, '#ff5a5a', 100); this.alCambio(m, parte);
  }
  passo(m) {
    this.t++; if (this.colpo > 0) this.colpo--; if (this.tregua > 0) this.tregua--;
    const g = m.giocatore;
    if (this.morto) return this.crollo(m);
    if (this.entrata > 0) { if (--this.entrata === 40) { audio.suona('allarme'); m.scuoti(4); } this.arriva?.(m); this.tregua = 40; return false; }
    if (this.cambio > 0) {
      this.cambio--;
      const c = this.corpo()[0];
      if (this.cambio % 8 === 0 && this.cambio > 30) { m.effetti.scoppio(this.cambio % 16 ? 'grande' : 'media', c.x + (Math.random() - 0.5) * c.w, c.y - Math.random() * c.h); audio.suona('botto'); m.scuoti(4); }
      if (this.cambio === 40 && this.d.finale) m.lascia(this.fase ? 'granate' : 'postit', this.L + 200, this.suolo - 120);
      if (!this.cambio) { this.fase++; this.attesa = 26; this.ultimo = ''; this.tregua = 40; this.dopoCambio(m); }
      return false;
    }
    if (this.at) {
      const a = this.at; a.t++;
      if ((this[a.prim] || ATTACCHI[a.prim]).call(this, this, m, g, a)) { this.at = null; this.attesa = Math.round(this.d.pausa / this.vel); this.tregua = 40; }
    } else {
      this.riposo(m, g);
      if (--this.attesa <= 0) {
        const el = this.attacchi().filter((q) => q.prim !== this.ultimo && !(q.prim === 'evoca' && m.nemici.filter((e) => !e.morto).length > 1));
        this.at = { p: 0, ...el[Math.floor(Math.random() * el.length)], t: 0 }; this.ultimo = this.at.prim; audio.suona('avviso');
        if (this.at.grido) m.effetti.scritta(this.at.grido, limita(this.x, this.L + 70, this.L + 410), Math.max(m.cam.y + 40, this.corpo()[0].y - this.corpo()[0].h - 16), '#ffcf3a', 70);
      }
    }
    let k = 0;
    for (const o of this.onde) { // l'onda si forma per un quarto di secondo, poi parte
      if (++o.t < 0) { this.onde[k++] = o; continue; }
      o.x += o.vx; if (o.x < this.L - 10 || o.x > this.L + 490) continue; if (tocca({ x: o.x, y: this.suolo, w: 10, h: 12 }, g)) g.colpisci(m);
      this.onde[k++] = o;
    }
    this.onde.length = k;
    for (const p of this.pericoli()) if (tocca(p, g)) { g.colpisci(m); break; }
    return false;
  }
  crollo(m) {
    const c = this.corpo()[0], n = this.d.finale ? 150 : 80; this.fine++;
    if (this.fine % 8 === 0 && this.fine < n) { m.effetti.scoppio(this.fine % 3 ? 'media' : 'grande', c.x + (Math.random() - 0.5) * c.w, c.y - Math.random() * c.h); audio.suona('botto'); m.scuoti(4); }
    if (this.fine === n) { for (const [a, b] of [[0, 0.5], [-0.3, 0.3], [0.3, 0.7]]) m.effetti.scoppio('grande', c.x + a * c.w, c.y - b * c.h); m.effetti.schegge(c.x, c.y - c.h / 2, 32, this.d.colori || ['#ffffff', '#ffcf3a', '#ff3b4a'], 4.2); m.effetti.fogli(c.x, c.y - c.h / 2, 16); audio.suona('bottone'); m.scuoti(10); m.lampo(7); }
    return this.fine > n + (this.d.finale ? 50 : 14);
  }
  get svanito() { return this.morto && this.fine > (this.d.finale ? 150 : 80); }

  disegna(ctx, m, cx, cy) {
    const s = this.suolo - cy, a = this.at, tr = this.colpo > 2 && !m.ridotti ? 1 : 0, L = this.L - cx;
    const S = (q) => (this.colpo > 1 ? tinta(q, '#ffffff', m.ridotti ? 0.2 : 0.42) : q);
    if (a) this.#dietro(ctx, a, s, L, cx, cy);
    if (!this.svanito) this.figura(ctx, m, Math.round(this.x - cx) + tr, Math.round(this.y - cy), S, cx, cy);
    if (a) this.#davanti(ctx, m, a, s, L, cx, cy);
    for (const o of this.onde) { const x = Math.round(o.x - cx), h = o.t < 0 ? 4 + (o.t & 2) : 12 + (o.t % 6 < 3 ? 2 : 0), [c1, c2] = this.d.onda || ['#ff8a24', '#ffe27a']; ctx.fillStyle = c1; ctx.fillRect(x - 6, s - h, 12, h); ctx.fillStyle = c2; ctx.fillRect(x - 3, s - h - 2, 6, h); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, s - h + 3, 3, h - 3); }
  }
  #dietro(ctx, a, s, L, cx) {
    if (a.prim !== 'colonne' || !a.punti) return;
    const larg = a.larg || 26, c = a.colore || '#ff3b4a';
    for (const p of a.punti) {
      const x = Math.round(p - cx);
      if (a.colonna) { a.colonna(ctx, x, s, a, this); if (a.r < a.pre) bersaglio(ctx, x, s, this.t, larg / 2 + 3); continue; }
      if (a.r < a.pre) { ctx.fillStyle = c; for (let y = (this.t * 2) % 12; y < s; y += 12) ctx.fillRect(x - 1, y, 2, 7); bersaglio(ctx, x, s, this.t, larg / 2 + 1, c); }
      else if (a.fa) { ctx.fillStyle = c; ctx.fillRect(x - larg / 2, 0, larg, s); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - larg / 2 + 4, 0, larg - 8, s); }
    }
  }
  #davanti(ctx, m, a, s, L, cx, cy) {
    if ((a.prim === 'pioggia' || a.prim === 'lanci') && a.punti) a.punti.forEach((p, i) => { if (!a.via?.(i)) bersaglio(ctx, Math.round(p - cx), s, this.t + i * 3, a.prim === 'lanci' ? 16 : 8); });
    if (a.prim === 'raggio' && a.r) disegnaRaggio(ctx, a.x0 - cx, a.x1 - cx, a.y - cy, a.r <= a.pre ? 'preavviso' : 'pieno', a.colore || '#ff4a4a', this.t, a.testo);
    if (a.prim === 'schianto' && !a.giu) bersaglio(ctx, Math.round((a.o || this).x - cx), s, this.t, a.larg || 44);
    if (a.prim === 'carica' && a.t < a.pre && this.t % 10 < 6) { const x = Math.round(this.x - cx + a.dir * 58); for (let i = 0; i < 3; i++) scrivi(ctx, a.dir < 0 ? '←' : '→', x + a.dir * i * 16, s - 26, { colore: '#ff3b4a', al: 'centro', scala: 2 }); }
    if (a.prim === 'mirino' && a.stato) {
      const x = Math.round(a.x - cx), y = Math.round(a.y - cy), w = a.w / 2, h = a.h / 2, c = a.stato === 'segue' ? '#ffffff' : a.stato === 'blocca' ? (this.t % 6 < 3 ? '#ff3b4a' : '#ffcf3a') : '#ffffff';
      if (a.stato === 'scatta' && a.r % 4 < 2 && !m.ridotti) { ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x - w, y - h, a.w, a.h); }
      for (const [col, o] of [['#17111f', 1], [c, 0]]) { ctx.fillStyle = col; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillRect(x + sx * w - (sx > 0 ? 14 : 0) + o, y + sy * h - (sy > 0 ? 3 : 0) + o, 14, 3); ctx.fillRect(x + sx * w - (sx > 0 ? 3 : 0) + o, y + sy * h - (sy > 0 ? 14 : 0) + o, 3, 14); } }
      ctx.fillStyle = c; ctx.fillRect(x - 5, y, 11, 1); ctx.fillRect(x, y - 5, 1, 11); if (this.t % 20 < 12) { ctx.fillStyle = '#ff3b4a'; ctx.fillRect(x - w + 6, y - h + 7, 5, 5); }
      if (a.stato === 'blocca') scrivi(ctx, 'ESCI DAL QUADRO!', x, y - h - 12, { al: 'centro', colore: '#ffcf3a' });
    }
    if (a.prim === 'pavimento') {
      const x = 14, l = 452, y = s + 5, c = a.colore || '#35c46c';
      ctx.fillStyle = '#17111f'; ctx.fillRect(x - 2, y - 2, l + 4, 15); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 1, l + 2, 13); ctx.fillStyle = '#2a1828'; ctx.fillRect(x, y, l, 11);
      ctx.fillStyle = a.scarica ? '#ffffff' : a.p >= 99 ? '#ff5a4a' : c; ctx.fillRect(x, y, Math.round((l * a.p) / 100), 11);
      scrivi(ctx, `${a.testo || 'CARICAMENTO'} ${Math.floor(a.p)}%`, 240, y + 2, { al: 'centro' });
      if (a.scarica && a.scarica < 18) { for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#7ad7ff' : '#ffffff'; ctx.fillRect(i * 12 + ((this.t * 5) % 9), s - 3 - ((i * 7 + this.t * 3) % 11), 3, 8); } }
      else if (this.t % 20 < 13) scrivi(ctx, 'SALI SULLE PIATTAFORME!', 240, s - 30, { al: 'centro', colore: '#ffcf3a' });
    }
  }
}
/** Scrive testi su uno sprite (dritto e specchiato, sempre leggibili). righe = [[testo, dx, dy, opz], ...] */
export function scriviSu(s, righe) {
  for (const [c, sp] of [[s.c, 1], [s.f, -1]]) { const x = c.getContext('2d'); for (const [t, dx, dy, o] of righe) scrivi(x, t, (sp > 0 ? s.ox : s.w - 1 - s.ox) + dx * sp, s.oy + dy, { al: 'centro', bordo: null, ...o }); }
  return s;
}
/** Due occhi che seguono il giocatore. q = {d distanza, r raggio, col, pup, rabbia, chiusi, morto} */
export function occhi(ctx, x, y, dx, dy, { d = 11, r = 6, col = '#ffffff', pup = '#1b1420', rabbia = 0, chiusi = false, morto = false, palpebra = '#17111f' } = {}) {
  const px = limita(Math.round(dx / 40), -2, 2), py = limita(Math.round(dy / 40), -2, 2);
  for (const e of [-1, 1]) {
    const ex = x + e * d;
    if (morto) { ctx.fillStyle = pup; for (let i = -r + 1; i < r; i++) { ctx.fillRect(ex + i, y + i, 2, 2); ctx.fillRect(ex + i, y - i, 2, 2); } continue; }
    if (chiusi) { ctx.fillStyle = palpebra; ctx.fillRect(ex - r, y, r * 2, 2); continue; }
    ctx.fillStyle = '#17111f'; ctx.fillRect(ex - r, y - r - 1, r * 2, r * 2 + 2); ctx.fillRect(ex - r - 1, y - r, r * 2 + 2, r * 2);
    ctx.fillStyle = col; ctx.fillRect(ex - r + 1, y - r, r * 2 - 2, r * 2); ctx.fillRect(ex - r, y - r + 1, r * 2, r * 2 - 2);
    const q = Math.max(2, Math.round(r * 0.55)); ctx.fillStyle = pup; ctx.fillRect(ex - q + px, y - q + 1 + py, q * 2, q * 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(ex - q + px + 1, y - q + 2 + py, 2, 2);
    if (rabbia) { ctx.fillStyle = palpebra; for (let i = 0; i <= r * 2; i++) ctx.fillRect(ex - r + i, y - r - 2, 1, Math.round(e < 0 ? i * 0.55 : (r * 2 - i) * 0.55) + 2); }
  }
}
/** Proiettile disegnato con uno sprite: gira = lo specchia di continuo. */
export const conSprite = (fn, gira = 0, dy = -4) => (ctx, x, y, f) => disegna(ctx, fn(f), x, y + dy, gira && f.t % (gira * 2) < gira ? -1 : 1);
export { colpo };
