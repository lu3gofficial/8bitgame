// MONDO: tiene insieme livello, telecamera, entità, arene, checkpoint. Un passo = 1/60 di secondo.
import { LIVELLI, leggiLivello } from './livelli.js';
import { PIATTAFORMA, ARREDO, SOLIDO, RACK, TILE, muovi, tocca, dentro } from './fisica.js';
import { Giocatore } from './giocatore.js';
import { Sedia } from './mezzo.js';
import { Effetti } from './effetti.js';
import { creaNemico, passoNemici, passoFumetti, disegnaNemico, disegnaFumetti, sconfiggi } from './nemici.js';
import { passoColpi, disegnaColpi } from './armi.js';
import { creaBoss } from './boss.js';
import { tema } from './sfondi.js';
import { arredo, oggetto, backup, persona, molla, COLORI_ARMA } from './sprite.js';
import { ARMI, GRANATA } from './dati/armi.js';
import { BOSS } from './dati/boss.js';
import { GRAZIE, AIUTO } from './dati/frasi.js';
import { REPARTI } from './dati/personaggi.js';
import { disegna, nuovaTela } from './pixel.js';
import { scrivi, larghezza } from './font.js';
import { audio } from './audio.js';

export const SCHERMO = { w: 480, h: 270 };
const RACCOLTA = 14;

export class Mondo {
  /** ripresa = dati del checkpoint (o null per iniziare da capo). */
  constructor(numero, chi, { ridotti = false, ripresa = null } = {}) {
    this.numero = numero; this.dati = LIVELLI[numero]; this.chi = chi; this.ridotti = ridotti; this.ripresa = ripresa;
    const l = leggiLivello(this.dati, chi);
    Object.assign(this, { L: l.L, caselle: l.caselle, cose: l.cose, sezioni: l.sezioni, righe: l.righe, largo: l.L * TILE, alto: l.righe * TILE });
    this.tema = tema(this.dati.tema); this.effetti = new Effetti(ridotti);
    this.nemici = []; this.colpi = []; this.raggi = []; this.fumetti = []; this.oggetti = []; this.colleghi = []; this.arredi = []; this.mezzi = []; this.fiammate = []; this.vampe = []; this.molle = []; this.checkpoint = [];
    this.mappaArredi = new Map(); this.boss = null; this.blocco = null; this.t = 0; this.punti = 0; this.sconfitti = 0; this.fermo = 0; this.scossa = 0; this.bianco = 0; this.avanti = 0; this.cartello = null; this.consiglio = null;
    this.finito = false; this.esito = null; this.tempo = ripresa?.tempo || 0; this.liberati = new Set(ripresa?.liberati || []); this.margini = { sx: 10, dx: 10 };
    const inizio = ripresa || l.partenza;
    this.giocatore = new Giocatore(chi, inizio.x, inizio.y);
    this.cam = { x: 0, y: 0, min: 0 }; this.cam.x = this.#limiteCam(inizio.x - 190); this.cam.min = Math.max(0, this.cam.x - 60); this.cam.y = this.#metaY(inizio);
    this.base = this.sezioni[0].camGiu; // quota di partenza: lo sfondo si sposta rispetto a questa
    this.totColleghi = l.cose.filter((c) => c.cosa === 'collega').length;
    this.consigli = (this.dati.consigli || []).filter((c) => !ripresa || c.x * TILE > ripresa.x).map((c) => ({ ...c, x: c.x * TILE }));
    // scenario fisso: subito; nemici ed eventi: quando la telecamera si avvicina
    this.coda = [];
    for (const c of l.cose) {
      if (c.cosa === 'arredo') this.#aggiungiArredo(c);
      else if (c.cosa === 'checkpoint') this.checkpoint.push({ x: c.x, y: c.y, attivo: !!ripresa && c.x <= ripresa.x + 4 });
      else if (c.cosa === 'collega') { if (!this.liberati.has(c.id)) this.colleghi.push({ id: c.id, chi: c.chi, dono: c.dono, x: c.x, y: c.y, w: 34, h: 32, stato: 'legato', t: 0, vx: 0, vy: 0 }); }
      else if (c.cosa === 'mezzo') { if (!ripresa || c.x > ripresa.x - 200) this.mezzi.push(new Sedia(c.x, c.y)); }
      else if (c.cosa === 'oggetto') { if (!ripresa || c.x > ripresa.x - 40) this.oggetti.push({ tipo: c.tipo, x: c.x, y: c.y, w: 16, h: 16, vx: 0, vy: 0, t: 0, fisso: true }); }
      else if (c.cosa === 'molla') this.molle.push({ x: c.x, y: c.y, t: 99 });
      else if (c.cosa === 'fiammata') this.vampe.push({ x: c.x, y: c.y, w: 16, h: 40, t: c.sfasa });
      else if (!ripresa || c.x > ripresa.x + 60) this.coda.push(c);
    }
    this.pezzi = new Map();
    if (ripresa) this.oggetti.push({ tipo: 'postit', x: ripresa.x + 46, y: ripresa.y, w: 16, h: 16, vx: 0, vy: 0, t: 0, fisso: true }); // incoraggiamento dopo un "continua"
  }

  /* ---- mappa ---- */
  sezione(x) { let s = this.sezioni[0]; for (const q of this.sezioni) if (q.x <= x) s = q; else break; return s; }
  /** Sotto questa altezza si è caduti in una buca. */
  fondo(x) { return this.sezione(x).fondo + 50; }
  #metaY(g) { const s = this.sezione(g.x); return Math.max(s.camSu, Math.min(s.camGiu, g.y - 166)); }
  casella(tx, ty) { return tx < 0 || tx >= this.L ? SOLIDO : ty < 0 || ty >= this.righe ? 0 : this.caselle[ty * this.L + tx]; }
  solido(tx, ty) { const c = this.casella(tx, ty); return c === SOLIDO || c === RACK || c === ARREDO; }

  #aggiungiArredo(c) {
    const a = { tipo: c.tipo, tx: c.tx, ty: c.ty, l: c.l, a: c.a, x: c.x, y: c.y, hp: c.hp, max: c.hp, scossa: 0 };
    this.arredi.push(a);
    for (let j = 0; j < c.a; j++) for (let i = 0; i < c.l; i++) this.mappaArredi.set((c.ty + j) * this.L + c.tx + i, a);
  }
  colpisciArredo(tx, ty, danno, unaVolta = false) {
    const a = this.mappaArredi.get(ty * this.L + tx);
    if (!a || (unaVolta && a.colpito)) return;
    if (unaVolta) a.colpito = true;
    a.hp -= danno; a.scossa = 5;
    if (a.hp > 0) { audio.suona('colpo'); return; }
    for (let j = 0; j < a.a; j++) for (let i = 0; i < a.l; i++) { const k = (a.ty + j) * this.L + a.tx + i; this.mappaArredi.delete(k); this.caselle[k] = 0; }
    this.arredi.splice(this.arredi.indexOf(a), 1);
    const legno = a.tipo === 'scrivania', mon = a.tipo === 'monitor';
    this.effetti.schegge(a.x, a.y - a.a * 8, 6 + a.l * 5, mon ? ['#59607c', '#8ae0ff', '#c8f4ff'] : legno ? ['#d99a58', '#8a5a30', '#f0d9a0'] : ['#c68f56', '#e8b87c', '#96642f']);
    this.effetti.scoppio('fumo', a.x, a.y - 8); if (!mon) this.effetti.fogli(a.x, a.y - 14, 4); audio.suona('rottura'); this.punti += 20;
    if (a.tipo === 'scatolone') this.lascia(Math.random() < 0.35 ? 'granate' : Math.random() < 0.5 ? 'brioche' : 'moneta', a.x, a.y - 14); else if (Math.random() < 0.3) this.lascia('moneta', a.x, a.y - 8);
    for (let i = 0; i < a.l; i++) this.colpisciArredo(a.tx + i, a.ty - 1, 99); // quello che c'era sopra crolla
  }
  fineColpoArredi() { for (const a of this.arredi) a.colpito = false; }

  /* ---- servizi per gli altri moduli ---- */
  scuoti(n) { if (!this.ridotti) this.scossa = Math.max(this.scossa, n); }
  gelo(n) { this.fermo = Math.max(this.fermo, n); }
  lampo(n) { if (!this.ridotti) this.bianco = Math.max(this.bianco, n); }
  avviso(x, y) { this.effetti.scritta('!', x, y, '#ffcf3a', 30); audio.suona('avviso'); }
  annuncio(testo, colore = '#ffffff', vita = 110) { this.cartello = { testo, colore, t: 0, vita }; }
  fiammata(x, y, arma) { this.fiammate.push({ x, y, t: 0, c: COLORI_ARMA[arma] || '#ffcf3a' }); }
  lascia(tipo, x, y) { this.oggetti.push({ tipo, x, y, w: 16, h: 16, vx: 0, vy: -2.6, t: 0 }); }
  flash(x, y) { this.lampo(6); for (const e of this.nemici) if (!e.morto && Math.hypot(e.x - x, e.y - y) < 170) e.stordito = 150; }
  limita(e) { const a = this.cam.x + this.margini.sx, b = this.cam.x + 480 - this.margini.dx; if (e.x < a) { e.x = a; if (e.vx < 0) e.vx = 0; } else if (e.x > b) { e.x = b; if (e.vx > 0) e.vx = 0; } if (e.x < 8) e.x = 8; }
  bersagliIn(px, py, r, f) {
    for (const e of this.nemici) if (!e.morto && Math.abs(px - e.x) < e.lw / 2 + r && py > e.y - e.lh - r && py < e.y + r) f(e, null);
    if (this.boss && !this.boss.morto) for (const p of this.boss.parti()) if (dentro(px, py, p, r)) { f(this.boss, p); break; }
  }
  ferisci(e, danno, x, y, parte) {
    this.effetti.scintille(x, y, 3);
    if (e === this.boss) { audio.suona('colpo'); this.punti += danno; e.colpito(danno, parte, this); return; }
    if (e.morto) return;
    e.hp -= danno; e.lampo = 4; audio.suona('colpo');
    if (e.hp <= 0) sconfiggi(this, e);
  }
  libera(c) {
    if (c.stato !== 'legato') return;
    c.stato = 'festa'; c.t = 0; this.liberati.add(c.id); this.punti += 500; audio.suona('liberato');
    this.effetti.scritta(GRAZIE[Math.floor(Math.random() * GRAZIE.length)], c.x, c.y - 56, '#c8ffd8', 80); this.effetti.schegge(c.x, c.y - 14, 8, ['#f0d9a0', '#a98a4c']);
    this.lascia(c.dono, c.x + 26, c.y - 30);
  }
  finePartita() { if (this.finito) return; this.finito = true; this.attesaFine = 40; this.esito = null; this.persa = true; audio.musica(null); audio.suona('fineCorsa'); }

  #limiteCam(x) { return Math.max(0, Math.min(this.largo - 480, x)); }

  /* ---- un passo di gioco ---- */
  passo(i) {
    if (this.scossa > 0) this.scossa *= 0.86; if (this.scossa < 0.4) this.scossa = 0;
    if (this.bianco > 0) this.bianco--;
    // durante il fermo-immagine dei colpi i tasti premuti non si perdono: valgono appena si riparte
    if (this.fermo > 0) { this.fermo--; const c = (this.conservati ||= {}); for (const a of ['salto', 'sparo', 'granata']) if (i[a + 'P']) c[a + 'P'] = true; return; }
    if (this.conservati) { Object.assign(i, this.conservati); this.conservati = null; if (i.saltoP) i.salto = true; }
    this.t++; if (!this.finito) this.tempo++;
    const g = this.giocatore;
    g.passo(this, i);
    for (const z of this.mezzi) if (z.stato === 'libera') z.passo(this);
    this.#telecamera(); this.#comparse(); this.#arena();
    passoNemici(this); passoColpi(this); passoFumetti(this);
    if (this.boss && this.boss.passo(this)) this.#finitoBoss();
    this.#cose(); this.effetti.passo(this);
    if (this.t % 14 === 0 && !this.ridotti) { const a = this.tema.aria || {}; this.effetti.brace(this.cam.x + Math.random() * 480, this.cam.y + (a.scende ? 20 : 230), a.colori, a.scende); }
    let k = 0; for (const f of this.fiammate) if (++f.t < 4) this.fiammate[k++] = f; this.fiammate.length = k;
    if (this.cartello && ++this.cartello.t > this.cartello.vita) this.cartello = null;
    if (this.avanti > 0) this.avanti--;
    for (const c of this.consigli) if (!c.fatto && g.x > c.x) { c.fatto = true; this.consiglio = { ...c, t: 0 }; }
    if (this.consiglio && ++this.consiglio.t > (this.consiglio.durata || 260)) this.consiglio = null;
    if (this.finito && --this.attesaFine === 0) this.esito = this.persa ? 'persa' : 'vittoria';
    if (this.finito && !this.persa && this.attesaFine === 170 && g.stato !== 'esulta') { if (g.mezzo) { g.mezzo.scendi(this, g); } g.stato = 'esulta'; g.t = 0; g.basso = false; audio.musica('vittoria'); this.annuncio(this.dati.vittoria || 'Livello finito!', '#ffe27a', 170); }
  }

  #telecamera() {
    const g = this.giocatore, c = this.cam, q = this.#metaY(g);
    if (g.stato !== 'colpito' || q > c.y) c.y += Math.max(-6, Math.min(6.5, (q - c.y) * 0.12)); if (Math.abs(q - c.y) < 0.6) c.y = q;
    if (this.blocco) { c.x += Math.max(-3, Math.min(3, (this.blocco.x - c.x) * 0.08)); if (Math.abs(this.blocco.x - c.x) < 0.6) c.x = this.blocco.x; }
    else {
      const meta = g.x - (g.dir > 0 ? 190 : 250);
      c.x += Math.max(-4.5, Math.min(4.5, (meta - c.x) * 0.075));
      c.min = Math.max(c.min, c.x - 220); c.x = this.#limiteCam(Math.max(c.min, c.x));
    }
  }
  #comparse() {
    const bordo = this.cam.x + 480 + 26; let k = 0;
    for (const c of this.coda) {
      const x = c.cosa === 'nemico' ? c.x : c.x + 480 - 206; // gli eventi scattano quando ci arriva il giocatore
      if (c.cosa === 'nemico' ? x < bordo && !this.blocco && Math.abs(c.y - this.cam.y - 135) < 210 : this.giocatore.x > c.x && !this.blocco) {
        if (c.cosa === 'nemico') this.nemici.push(creaNemico(c.tipo, c.x, c.y));
        else if (c.cosa === 'arena') { this.blocco = { x: this.#limiteCam(c.x - 200), y: c.y, arena: c.dati, onda: -1, t: 0 }; this.annuncio(c.dati.titolo || 'Riunione improvvisa!', '#ffcf3a'); audio.suona('allarme'); }
        else { const finale = c.cosa === 'boss', tipo = finale ? this.dati.boss : this.dati.miniboss, X = this.#limiteCam(c.x - 200); this.blocco = { x: X, boss: true, finale }; this.boss = creaBoss(tipo, this, X, c.y); this.annuncio(BOSS[tipo].nome, '#ff5a5a', 150); audio.musica('boss'); audio.suona('allarme'); }
      } else this.coda[k++] = c;
    }
    this.coda.length = k;
  }
  #arena() {
    const b = this.blocco;
    if (!b?.arena || this.finito) return;
    b.t++;
    const vivi = this.nemici.filter((e) => !e.morto && e.daArena).length;
    if (b.inArrivo?.length) { b.inArrivo = b.inArrivo.filter((n) => { if (b.t < n.quando) return true; const dx = n.lato !== 'sx'; this.nemici.push(creaNemico(n.tipo, dx ? this.cam.x + 500 : this.cam.x - 20, n.tipo === 'drone' ? this.cam.y + 70 : b.y, { daArena: true, attesa: 50 + Math.random() * 40 })); return false; }); return; }
    if (vivi > 0 || (b.onda < 0 && b.t < 50)) return;
    b.onda++;
    const onda = b.arena.onde[b.onda];
    if (onda) { b.t = 0; b.inArrivo = onda.map((n, i) => ({ ...n, quando: n.dopo ?? i * 34 })); }
    else { this.blocco = null; this.cam.min = this.cam.x; this.avanti = 260; this.punti += 300; if (b.arena.premio) this.lascia(b.arena.premio, this.giocatore.x + 40, b.y - 74); }
  }
  #finitoBoss() {
    const finale = this.blocco?.finale; this.punti += this.boss.d.punti; this.boss = null;
    if (finale) { this.finito = true; this.attesaFine = 200; return; }
    this.blocco = null; this.cam.min = this.cam.x; this.avanti = 300; audio.musica(this.dati.musica); this.lascia('vita', this.cam.x + 300, this.cam.y + 120); this.annuncio(this.dati.minibossVinto || 'Risolto!', '#c8ffd8');
  }

  #cose() {
    const g = this.giocatore; let k = 0;
    // oggetti da raccogliere
    const raggio = this.effettoRaccolta ??= RACCOLTA + (REPARTI[g.dati.reparto].raccolta || 0);
    for (const o of this.oggetti) {
      o.t++;
      if (!o.fisso) muovi(this, o, 0.2);
      if (o.y > this.fondo(o.x)) continue;
      if (g.stato === 'normale' && o.t > 12 && Math.abs(o.x - g.x) < raggio + g.w / 2 && Math.abs(o.y - 8 - (g.y - g.h / 2)) < raggio + g.h / 2) { this.#raccogli(o); continue; }
      this.oggetti[k++] = o;
    }
    this.oggetti.length = k; k = 0;
    for (const c of this.colleghi) {
      c.t++;
      if (c.stato === 'legato') { if (g.stato === 'normale' && tocca(c, g)) this.libera(c); } else if (c.stato === 'festa') { if (c.t > 56) { c.stato = 'via'; c.w = 12; c.h = 34; } }
      else { c.vx = -1.7; muovi(this, c); if (c.muro && c.terra) c.vy = -5; if (c.x < this.cam.x - 40 || c.y > this.fondo(c.x)) continue; }
      this.colleghi[k++] = c;
    }
    this.colleghi.length = k;
    for (const o of this.molle) { // trampolini: ci si atterra sopra e si vola in alto
      o.t++;
const q = g.mezzo || g; // rimbalza anche la sedia corazzata
      if (g.stato === 'normale' && q.vy >= 0 && Math.abs(o.x - q.x) < 15 && q.y > o.y - 9 && q.y <= o.y + 2) { q.vy = -7.7; q.sale = false; q.terra = false; q.coyote = 0; q.y = o.y - 9; g.terra = false; g.y = q.y; o.t = 0; audio.suona('molla'); this.effetti.polvere(o.x, o.y - 6, 6); }
    }
    for (const v of this.vampe) { v.t = (v.t + 1) % 180; if (v.t === 128 && v.x > this.cam.x && v.x < this.cam.x + 480 && Math.abs(v.y - this.cam.y - 135) < 160) audio.suona('razzo'); if (v.t > 130 && v.t < 172 && Math.abs(v.x - g.x) < 14 && g.y > v.y - 38 && g.y <= v.y + 4) g.colpisci(this); }
    for (const c of this.checkpoint) if (!c.attivo && g.x > c.x && g.stato === 'normale') {
      c.attivo = true; this.salvato = { x: c.x, y: c.y, tempo: this.tempo, liberati: [...this.liberati] }; audio.suona('backup'); this.effetti.scritta('Backup fatto!', c.x, c.y - 66, '#c8ffd8', 80); this.effetti.scintille(c.x, c.y - 40, 10, ['#35e07c', '#c8ffd8']);
    }
    for (const a of this.arredi) if (a.scossa > 0) a.scossa--;
  }
  #raccogli(o) {
    const g = this.giocatore, su = (t, c = '#ffffff') => this.effetti.scritta(t, o.x, o.y - 26, c, 60);
    if (ARMI[o.tipo]) { g.prendiArma(o.tipo); audio.suona('raccolto'); su(ARMI[o.tipo].nome + '!', COLORI_ARMA[o.tipo]); }
    else if (o.tipo === 'granate') { g.granate = Math.min(GRANATA.massimo, g.granate + 5); audio.suona('raccolto'); su('+5 caffè', '#ffe6b0'); }
    else if (o.tipo === 'vita') { g.vite++; audio.suona('raccolto'); su('Una vita in più!', '#ff9cb0'); }
    else { const p = { moneta: 100, brioche: 200, fattura: 500 }[o.tipo] || 100; this.punti += p; audio.suona('moneta'); su((o.tipo === 'fattura' ? 'Fattura pagata! +' : '+') + p, '#ffe27a'); }
    this.effetti.scintille(o.x, o.y - 8, 6, ['#ffffff', '#ffe27a']);
  }

  /* ---- disegno ---- */
  #pezzo(n, q) { // la mappa è pre-disegnata a blocchi di 16x17 caselle
    const chiave = n * 100 + q; let c = this.pezzi.get(chiave);
    if (!c) {
      c = nuovaTela(256, 272); const x = c.getContext('2d');
      for (let j = 0; j < 17; j++) for (let i = 0; i < 16; i++) {
        const tx = n * 16 + i, ty = q * 17 + j, k = tx < this.L ? this.casella(tx, ty) : 0;
        if (k !== SOLIDO && k !== PIATTAFORMA && k !== RACK) continue;
        const ug = (a, b) => (a < 0 || a >= this.L || b >= this.righe ? true : this.casella(a, b) === k || (k === SOLIDO && this.casella(a, b) === RACK && b >= ty));
        this.tema.tessera(x, k === SOLIDO ? '#' : k === RACK ? 'H' : '=', i * 16, j * 16, { su: ug(tx, ty - 1), sx: ug(tx - 1, ty), dx: ug(tx + 1, ty) }, (tx * 7 + ty * 13) % 97, tx, ty);
      }
      this.pezzi.set(chiave, c);
      if (this.pezzi.size > 14) this.pezzi.delete(this.pezzi.keys().next().value);
    }
    return c;
  }

  disegna(ctx) {
    const s = this.scossa, cx = Math.round(this.cam.x + (s ? (Math.random() - 0.5) * s : 0)), cy = Math.round(this.cam.y + (s ? (Math.random() - 0.5) * s : 0)), T = this.t;
    this.tema.disegna(ctx, Math.max(0, cx), cy - this.base, T);
    ctx.fillStyle = this.tema.velo || 'rgba(24,10,38,0.3)'; ctx.fillRect(0, 0, 480, 270); // velo sullo sfondo: ciò che conta resta davanti
    // buche: ogni tema disegna il proprio pericolo sul fondo
    for (const z of this.sezioni) if (z.x < cx + 480 && z.x + z.l * 16 > cx && z.fondo - 48 < cy + 270) for (let k = Math.max(0, Math.floor((cx - z.x) / 16)); k < Math.min(z.l, Math.ceil((cx + 481 - z.x) / 16)); k++) {
      const tx = z.x / 16 + k; if (!this.casella(tx, z.fondo / 16 - 1)) this.tema.buca(ctx, tx * 16 - cx, z.fondo - 46 - cy, T, tx);
    }
    for (let q = Math.max(0, Math.floor(cy / 272)); q <= Math.floor((cy + 270) / 272); q++) for (let n = Math.max(0, Math.floor(cx / 256)); n <= Math.floor((cx + 480) / 256); n++) ctx.drawImage(this.#pezzo(n, q), n * 256 - cx, q * 272 - cy);
    const vis = (x, m = 50) => x > cx - m && x < cx + 480 + m;

    for (const v of this.vampe) if (vis(v.x)) this.tema.getto(ctx, v, Math.round(v.x - cx), v.y - cy, T);
    for (const o of this.molle) if (vis(o.x)) disegna(ctx, molla(o.t < 4 ? 0 : o.t < 12 ? 2 : 1), o.x - cx, o.y - cy);
    for (const c of this.checkpoint) if (vis(c.x)) disegna(ctx, backup(c.attivo, c.attivo ? Math.floor(T / 20) % 2 : 0), c.x - cx, c.y - cy);
    for (const a of this.arredi) if (vis(a.x)) disegna(ctx, arredo(a.tipo, a.hp > a.max * 0.66 ? 0 : a.tipo === 'monitor' ? 1 : a.hp > a.max * 0.33 ? 1 : 2, this.tema.casse), a.x - cx + (a.scossa % 2), a.y - cy);
    for (const c of this.colleghi) if (vis(c.x)) {
      const p = persona(c.chi);
      if (c.stato === 'legato') { disegna(ctx, p.legato(Math.floor(c.t / 24) % 2), c.x - cx, c.y - cy); if (c.t % 150 < 95) this.#nuvoletta(ctx, AIUTO, c.x - cx, c.y - 50 - cy); }
      else if (c.stato === 'festa') disegna(ctx, p.esulta(Math.floor(c.t / 7)), c.x - cx, c.y - cy); else disegna(ctx, p.scappa(Math.floor(c.t / 4)), c.x - cx, c.y - cy, -1);
    }
    for (const z of this.mezzi) if (z.stato === 'libera' && vis(z.x)) z.disegna(ctx, cx, cy, null);
    for (const o of this.oggetti) if (vis(o.x)) disegna(ctx, oggetto(o.tipo), o.x - cx, o.y - cy + (o.terra || o.fisso ? Math.round(Math.sin(T * 0.09 + o.x) * 1.5) - 2 : 0));
    if (this.boss) this.boss.disegna(ctx, this, cx, cy);
    for (const e of this.nemici) disegnaNemico(ctx, this, e, cx, cy);
    this.giocatore.disegna(ctx, cx, cy, this.ridotti);
    disegnaColpi(ctx, this, cx, cy);
    for (const f of this.fiammate) { const r = 6 - f.t, x = Math.round(f.x - cx), y = Math.round(f.y - cy); ctx.fillStyle = f.c; ctx.fillRect(x - r, y - 1, r * 2, 3); ctx.fillRect(x - 1, y - r, 3, r * 2); ctx.fillStyle = '#fff'; ctx.fillRect(x - r + 3, y - 1, Math.max(1, r * 2 - 6), 3); ctx.fillRect(x - 2, y - 2, 5, 5); }
    disegnaFumetti(ctx, this, cx, cy);
    this.effetti.disegna(ctx, cx, cy); this.effetti.disegnaTesti(ctx, cx, cy);
    if (this.bianco > 0) { ctx.globalAlpha = Math.min(0.55, this.bianco * 0.1); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 480, 270); ctx.globalAlpha = 1; }
  }
  #nuvoletta(ctx, t, x, y) { const l = larghezza(t) + 8; x = Math.round(x - l / 2); y = Math.round(y - 4); ctx.fillStyle = '#17111f'; ctx.fillRect(x - 1, y, l + 2, 12); ctx.fillRect(x, y - 1, l, 14); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, l, 12); ctx.fillRect(x + l / 2 - 2, y + 12, 4, 2); scrivi(ctx, t, x + 4, y + 3, { colore: '#b0142c', bordo: null }); }
}
