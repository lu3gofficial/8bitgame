// Livello 5: "Il conflitto di merge" (mini-boss) e "Il deploy del venerdì" (boss finale).
import { BOSS } from '../dati/boss.js';
import { mergeCorpo, mergeTesta, mergeCollo, deployTorre, deployFaccia, pacco, COLORI_MERGE } from './sprite5.js';
import { verso, disegnaRaggio, bersaglio } from './comune.js';
import { disegna, tinta } from '../pixel.js';
import { scrivi } from '../font.js';
import { tocca } from '../fisica.js';
import { falo } from '../sprite.js';
import { creaNemico } from '../nemici.js';
import { audio } from '../audio.js';

/* =================== MINI-BOSS: IL CONFLITTO DI MERGE =================== */
export class Merge {
  constructor(m, L, suolo) {
    this.d = BOSS.merge; this.nome = this.d.nome; this.L = L; this.suolo = suolo; this.x = L + 398; this.t = 0; this.morto = false; this.entrata = 70;
    this.teste = ['head', 'main'].map((q, i) => ({ q, hp: this.d.hpTesta, x: this.x - 20, y: suolo - 50, w: 34, h: 30, stato: 'riposo', t: i * 40, lampo: 0, bocca: 0, i }));
    this.hpMax = this.d.hpTesta * 2; this.attesa = 60; this.raggio = null; this.ultimo = '';
  }
  get hp() { return this.teste.reduce((a, t) => a + Math.max(0, t.hp), 0); }
  get furia() { return this.teste.some((t) => t.hp <= 0); }
  vive() { return this.teste.filter((t) => t.hp > 0); }
  parti() { return this.entrata > 0 ? [] : [...this.vive().map((t) => ({ x: t.x, y: t.y + 15, w: 36, h: 32, testa: t, chiave: t.q })), { x: this.x, y: this.suolo, w: 66, h: 68, testa: null, chiave: 'corpo' }]; }
  pericoli() { return this.entrata > 0 ? [] : [...this.vive().map((t) => ({ x: t.x, y: t.y + 9, w: 22, h: 18 })), { x: this.x, y: this.suolo, w: 52, h: 60 }]; }
  colpito(danno, parte, m) {
    let t = parte?.testa;
    if (!t || t.hp <= 0) { t = this.vive().sort((a, b) => b.hp - a.hp)[0]; danno *= 0.6; }
    if (!t) return;
    t.hp -= danno; t.lampo = 4;
    if (t.hp > 0) return;
    m.effetti.scoppio('grande', t.x, t.y); m.effetti.schegge(t.x, t.y, 16, [COLORI_MERGE[t.q].m, COLORI_MERGE[t.q].f, '#fff'], 3.4); m.gelo(10); m.scuoti(8); m.lampo(5); audio.suona('bottone'); m.punti += 500;
    this.raggio = null; for (const o of this.teste) { o.stato = 'riposo'; o.t = 0; }
    this.attesa = 80; m.fumetti = m.fumetti.filter((f) => f.tipo === 'fumetto');
    if (this.vive().length) { m.annuncio('FORCE PUSH!', '#ff5a5a'); m.lascia('postit', this.L + 200, this.suolo - 120); }
    else { this.morto = true; this.fine = 0; }
  }
  passo(m) {
    this.t++;
    const g = m.giocatore;
    if (this.morto) { this.fine++; if (this.fine % 9 === 0 && this.fine < 80) { m.effetti.scoppio(this.fine % 2 ? 'grande' : 'media', this.x - 30 + Math.random() * 60, this.suolo - Math.random() * 66); audio.suona('botto'); m.scuoti(5); } return this.fine > 90; }
    if (this.entrata > 0) { this.entrata--; for (const t of this.teste) this.#riposa(t); return false; }
    const vel = this.furia ? 1.35 : 1;
    if (this.raggio) {
      const r = this.raggio; r.t++;
      for (const t of this.vive()) { t.x = verso(t.x, this.x - 62 - t.i * 6, 0.12); t.y = verso(t.y, r.y + (t.i ? 8 : -8), 0.12); t.bocca = r.t > r.pre - 14 ? 2 : 1; }
      if (r.t === r.pre) { audio.suona('raggio'); m.scuoti(3); }
      if (r.t > r.pre && r.t < r.pre + 24 && tocca({ x: this.L + 168, y: r.y + 5, w: 360, h: 10 }, g)) g.colpisci(m);
      if (r.t > r.pre + 26) { this.raggio = null; this.attesa = this.d.pausa; }
      return false;
    }
    let occupata = false;
    for (const t of this.vive()) { t.t++; if (t.lampo > 0) t.lampo--; if (t.stato === 'riposo') this.#riposa(t); else { occupata = true; this.#attacca(m, t, g, vel); } }
    if (!occupata && --this.attesa <= 0) {
      const scelte = (this.furia ? ['morso', 'sputo', 'pioggia', 'raggio'] : ['sputo', 'morso', 'raggio']).filter((s) => s !== this.ultimo);
      const s = scelte[Math.floor(Math.random() * scelte.length)], v = this.vive(), t = v[Math.floor(Math.random() * v.length)];
      this.ultimo = s; this.attesa = Math.round(this.d.pausa / vel); audio.suona('avviso');
      if (s === 'raggio') this.raggio = { t: 0, pre: Math.round(56 / vel), y: this.suolo - (Math.random() < 0.5 ? 9 : 34) };
      else { t.stato = s; t.t = 0; t.meta = g.x; }
    }
    for (const p of this.pericoli()) if (tocca(p, g)) g.colpisci(m);
    return false;
  }
  #riposa(t) {
    const a = this.t * 0.045 + t.i * 2.4;
    t.x = verso(t.x, this.x - (t.i ? 66 : 56) + Math.sin(a) * 9, 0.09, 4); t.y = verso(t.y, this.suolo - (t.i ? 44 : 92) + Math.cos(a * 1.3) * 9, 0.09, 4); t.bocca = 0;
  }
  #attacca(m, t, g, vel) {
    const pre = Math.round(this.d.preavviso / vel);
    if (t.stato === 'sputo') {
      t.bocca = t.t < pre ? 1 : 2; t.x = verso(t.x, this.x - 84, 0.08); t.y = verso(t.y, this.suolo - 70 + t.i * 14, 0.08);
      if (t.t >= pre && (t.t - pre) % 18 === 0 && t.t < pre + 54) {
        const dx = g.x - t.x, dy = g.y - 16 - t.y, d = Math.hypot(dx, dy) || 1, v = 2 * vel;
        m.fumetti.push({ tipo: t.q === 'head' ? 'minore' : 'maggiore', x: t.x - 16, y: t.y + 5, w: 9, h: 9, vx: (dx / d) * v, vy: (dy / d) * v, hp: 1, vita: 240 }); audio.suona('fumetto');
      }
      if (t.t > pre + 62) { t.stato = 'riposo'; t.t = 0; }
    } else if (t.stato === 'morso') {
      const giu = pre + 14, su = giu + 46;
      if (t.t < pre) { t.x = verso(t.x, this.x - 40, 0.1); t.y = verso(t.y, this.suolo - 112, 0.1); t.bocca = 2; if (t.t < pre - 22) t.meta = verso(t.meta, g.x, 0.2); t.meta = Math.max(this.L + 40, Math.min(this.x - 60, t.meta)); }
      else if (t.t < giu) { t.x = verso(t.x, t.meta, 0.32); t.y = verso(t.y, this.suolo - 14, 0.32); t.bocca = 2; if (t.t === giu - 4) { m.scuoti(5); audio.suona('rottura'); m.effetti.polvere(t.meta, this.suolo, 14); } }
      else if (t.t < su) { t.bocca = 0; t.y = this.suolo - 13; } else { t.stato = 'riposo'; t.t = 0; }
    } else if (t.stato === 'pioggia') {
      t.x = verso(t.x, this.x - 50, 0.08); t.y = verso(t.y, this.suolo - 120, 0.08); t.bocca = 2;
      if (t.t === 1) { const o = 20 + Math.random() * 30; t.punti = [0, 1, 2, 3, 4].map((i) => this.L + 50 + o + i * 58); }
      if (t.t > pre && (t.t - pre) % 13 === 0) { const i = (t.t - pre) / 13 - 1; if (i < 5) m.fumetti.push({ tipo: i % 2 ? 'minore' : 'maggiore', x: t.punti[i], y: m.cam.y - 6, w: 11, h: 12, vx: 0, vy: 2, g: 0.07, hp: 2, vita: 200 }); }
      if (t.t > pre + 90) { t.stato = 'riposo'; t.t = 0; }
    }
  }
  disegna(ctx, m, cx, cy) {
    const s = this.suolo - cy, px = this.x - cx + (this.entrata > 0 ? this.entrata * 1.6 : 0);
    if (this.morto && this.fine > 80) return;
    const f = this.furia ? 1 : 0;
    disegna(ctx, mergeCorpo(f), px, s, 1);
    if (!this.morto) for (const t of this.vive()) {
      const ax = px + (t.i ? -18 : 8), ay = s - (t.i ? 40 : 70), bx = t.x - cx + 14, by = t.y - cy;
      const col = mergeCollo(t.q), mx = (ax + bx) / 2 + 6, my = Math.min(ay, by) - 14;
      for (let i = 0; i <= 7; i++) { const k = i / 7, u = 1 - k; disegna(ctx, col, u * u * ax + 2 * u * k * mx + k * k * bx, u * u * ay + 2 * u * k * my + k * k * by); }
      const carica = t.stato !== 'riposo' && t.t < this.d.preavviso && t.t % 6 < 3 && !m.ridotti;
      const sp = mergeTesta(t.q, t.bocca, f), tr = carica ? 1 : 0;
      disegna(ctx, t.lampo > 1 ? tinta(sp, '#ffffff', m.ridotti ? 0.25 : 0.5) : sp, t.x - cx + tr, t.y - cy);
      if (t.stato === 'morso' && t.t < this.d.preavviso) bersaglio(ctx, Math.round(t.meta - cx), s, this.t, 18);
      if (t.stato === 'pioggia' && t.punti && t.t < this.d.preavviso + 60) t.punti.forEach((p, i) => { if (t.t < this.d.preavviso + 13 * (i + 1) + 20) bersaglio(ctx, Math.round(p - cx), s, this.t + i * 3, 8); });
    }
    const r = this.raggio;
    if (r) disegnaRaggio(ctx, this.L - cx - 10, this.x - cx - 84, r.y - cy, r.t < r.pre ? 'preavviso' : 'pieno', '#c86bff', this.t, '=======');
  }
}

/* =================== BOSS: IL DEPLOY DEL VENERDÌ =================== */
export class Deploy {
  constructor(m, L, suolo) {
    this.d = BOSS.deploy; this.nome = this.d.nome; this.L = L; this.suolo = suolo; this.x = L + 398; this.t = 0; this.morto = false; this.entrata = 110; this.fase = 1;
    this.hp1 = this.d.hp; this.hp2 = this.d.hp2; this.hpMax = this.d.hp + this.d.hp2; this.attesa = 40; this.at = null; this.ultimo = ''; this.colpo = 0;
    this.f = { x: this.x + 2, y: suolo - 130 }; this.scritta = 'DEPLOY?'; this.onde = [];
  }
  get hp() { return Math.max(0, this.hp1) + Math.max(0, this.hp2); }
  get furia() { return this.fase === 2 && this.hp2 < this.d.hp2 * 0.4; }
  parti() {
    if (this.entrata > 0 || this.fase === 1.5) return [];
    if (this.fase === 1) return [{ x: this.x + 2, y: this.suolo, w: 92, h: 100 }, { x: this.f.x, y: this.f.y + 30, w: 104, h: 66 }, { x: this.x, y: this.suolo, w: 124, h: 24 }];
    return [{ x: this.f.x, y: this.f.y + 36, w: 102, h: 74 }];
  }
  pericoli() {
    if (this.entrata > 0 || this.fase === 1.5 || this.morto) return [];
    if (this.fase === 1) return [{ x: this.x + 2, y: this.suolo, w: 104, h: 96 }];
    const p = this.at?.tipo === 'picchiata' && this.at.v && (!this.at.giu || this.at.t < this.at.giu + 8); // fa male solo mentre piomba giù
    return p ? [{ x: this.f.x, y: this.f.y + 34, w: 84, h: 58 }] : [];
  }
  colpito(danno, parte, m) {
    this.colpo = 4;
    if (this.fase === 1) { this.hp1 -= danno; if (this.hp1 <= 0) this.#cambiaFase(m); }
    else if (this.fase === 2) { const eraFuria = this.furia; this.hp2 -= danno; if (!eraFuria && this.furia && this.hp2 > 0) m.annuncio('99%... ANCORA 99%...', '#ff5a5a'); if (this.hp2 <= 0 && !this.morto) { this.morto = true; this.fine = 0; this.at = null; this.onde = []; m.fumetti = []; for (const e of m.nemici) if (!e.morto) m.ferisci(e, 99, e.x, e.y); m.gelo(18); m.scuoti(10); m.lampo(8); audio.suona('bottone'); audio.musica(null); this.scritta = 'ANNULLATO'; } }
  }
  #cambiaFase(m) {
    this.fase = 1.5; this.cambio = 0; this.at = null; m.fumetti = m.fumetti.filter((f) => f.tipo === 'fumetto'); m.gelo(12); m.scuoti(9); m.lampo(6); audio.suona('bottone'); this.scritta = 'ROLLBACK?'; m.punti += 1000;
    m.annuncio('ROLLBACK NON RIUSCITO', '#ff5a5a');
  }
  passo(m) {
    this.t++; if (this.colpo > 0) this.colpo--;
    const g = m.giocatore, S = this.suolo;
    if (this.morto) {
      this.fine++; this.f.y = Math.min(S - 30, this.f.y + (this.fine > 20 ? 1.1 : 0));
      if (this.fine % 8 === 0 && this.fine < 150) { m.effetti.scoppio(this.fine % 3 ? 'media' : 'grande', this.f.x - 50 + Math.random() * 100, this.f.y - 30 + Math.random() * 60); audio.suona('botto'); m.scuoti(5); m.effetti.fogli(this.f.x, this.f.y, 3); }
      if (this.fine === 150) { m.effetti.scoppio('grande', this.f.x, this.f.y); m.effetti.scoppio('grande', this.f.x - 30, this.f.y + 10); m.effetti.scoppio('grande', this.f.x + 30, this.f.y - 6); m.effetti.schegge(this.f.x, this.f.y, 40, ['#dfe4f2', '#343a52', '#ff3b4a', '#ffcf3a', '#7d90cc'], 4.4); m.effetti.fogli(this.f.x, this.f.y, 24); audio.suona('bottone'); m.scuoti(12); m.lampo(8); }
      return this.fine > 200;
    }
    if (this.entrata > 0) { this.entrata--; if (this.entrata === 70) { audio.suona('allarme'); m.scuoti(4); } if (this.entrata === 0) this.scritta = '17:59'; return false; }
    if (this.fase === 1.5) {
      this.cambio++;
      if (this.cambio % 7 === 0 && this.cambio < 90) { m.effetti.scoppio(this.cambio % 2 ? 'grande' : 'media', this.x - 40 + Math.random() * 80, S - Math.random() * 100); audio.suona('botto'); m.scuoti(5); }
      if (this.cambio === 90) { m.effetti.schegge(this.x, S - 50, 34, ['#5a6ba6', '#7d90cc', '#ffcf3a', '#343a52'], 4); m.effetti.scoppio('grande', this.x, S - 50); audio.suona('bottone'); m.scuoti(9); m.lascia('toner', this.L + 120, S - 130); m.lascia('granate', this.L + 200, S - 130); }
      if (this.cambio > 60) { this.f.x = verso(this.f.x, this.L + 330, 0.05, 2); this.f.y = verso(this.f.y, S - 142, 0.06, 2); }
      if (this.cambio > 140) { this.fase = 2; this.attesa = 30; this.scritta = '18:00'; }
      return false;
    }
    const vel = this.furia ? 1.3 : 1;
    if (this.at) { if (this.fase === 1) this.#fase1(m, g, vel); else this.#fase2(m, g, vel); }
    else {
      if (this.fase === 2) { this.f.x = verso(this.f.x, this.L + 240 + Math.sin(this.t * 0.018) * 130, 0.05, 1.7); this.f.y = verso(this.f.y, S - 146 + Math.sin(this.t * 0.06) * 6, 0.08, 2); }
      if (--this.attesa <= 0) {
        const el = this.fase === 1 ? ['pacchi', 'raggio', ...(m.nemici.filter((e) => !e.morto).length < 2 ? ['bug'] : [])] : ['picchiata', 'notifiche', 'caricamento'];
        const s = el.filter((q) => q !== this.ultimo); const tipo = s[Math.floor(Math.random() * s.length)];
        this.ultimo = tipo; this.at = { tipo, t: 0, p: 0 }; this.attesa = Math.round(this.d.pausa / vel); audio.suona('avviso');
        this.scritta = { pacchi: 'NPM INSTALL', raggio: 'ERRORE 500', bug: 'BUG TROVATI', picchiata: 'CRASH!', notifiche: 'NOTIFICHE', caricamento: 'CARICO...' }[tipo];
      }
    }
    let k = 0;
    for (const o of this.onde) { // l'onda si forma per un quarto di secondo, poi parte
      if (++o.t < 0) { this.onde[k++] = o; continue; }
      o.x += o.vx; if (o.x < this.L - 10 || o.x > this.L + 490) continue; if (tocca({ x: o.x, y: S, w: 10, h: 12 }, g)) g.colpisci(m);
      this.onde[k++] = o;
    }
    this.onde.length = k;
    for (const p of this.pericoli()) if (tocca(p, g)) g.colpisci(m);
    return false;
  }
  #fase1(m, g, vel) {
    const a = this.at, S = this.suolo, pre = Math.round(this.d.preavviso / vel); a.t++;
    if (a.tipo === 'pacchi') {
      if (a.t === 1) { const c = Math.max(this.L + 90, Math.min(this.L + 270, g.x)); a.punti = [c, c - 66, c + 66].map((x) => Math.max(this.L + 26, Math.min(this.L + 316, x))); }
      const i = (a.t - pre) / 20;
      if (Number.isInteger(i) && i >= 0 && i < 3) {
        const T = 48, x0 = this.x - 76, y0 = S - 82, g0 = 0.16;
        m.fumetti.push({ tipo: 'pacco', x: x0, y: y0, w: 18, h: 18, vx: (a.punti[i] - x0) / T, vy: (S - 2 - y0) / T - (g0 * T) / 2, g: g0, hp: 4, vita: 200, disegna: (c, x, y, f) => disegna(c, pacco(), x, y - 9, f.t % 16 < 8 ? 1 : -1),
          atterra: (mm, f) => { mm.effetti.scoppio('media', f.x, S - 12); mm.effetti.schegge(f.x, S - 8, 8, ['#d99a58', '#fbf4e2', '#e8393b']); audio.suona('botto'); mm.scuoti(4); if (tocca({ x: f.x, y: S, w: 36, h: 24 }, g)) g.colpisci(mm); } });
        audio.suona('lancio');
      }
      a.fatti = a.t - pre; if (a.t > pre + 100) this.#fine();
    } else if (a.tipo === 'raggio') {
      if (a.t === 1) { a.alto = Math.random() < 0.5; a.giro = 0; a.r = 0; }
      a.r++; a.y = S - (a.alto ? 34 : 9);
      if (a.r === pre) { audio.suona('raggio'); m.scuoti(3); }
      if (a.r > pre && a.r < pre + 22 && tocca({ x: this.L + 160, y: a.y + 5, w: 356, h: 10 }, g)) g.colpisci(m);
      if (a.r > pre + 24) { if (a.giro++ < 1) { a.r = 6; a.alto = !a.alto; audio.suona('avviso'); } else this.#fine(); }
    } else { // bug in produzione
      if (a.t >= pre && (a.t - pre) % 22 === 0 && a.t < pre + 60) { const e = creaNemico('bug', this.x - 62, S - 14, { vx: -2, vy: -3.4, stato: 'salta', dir: -1 }); m.nemici.push(e); audio.suona('fumetto'); m.effetti.scoppio('fumo', this.x - 60, S - 16); }
      if (a.t > pre + 76) this.#fine();
    }
  }
  #fase2(m, g, vel) {
    const a = this.at, S = this.suolo, f = this.f, pre = Math.round(this.d.preavviso / vel); a.t++;
    if (a.tipo === 'picchiata') {
      const A = pre + 14, B = A + 26;
      if (a.t < A) { f.x = verso(f.x, Math.max(this.L + 60, Math.min(this.L + 420, g.x)), 0.09, 3.6); f.y = verso(f.y, S - 150, 0.1, 2.4); }
      else if (a.t < B) { if (a.t === A) audio.suona('avviso'); f.y = S - 150 - (a.t - A) * 0.2; }
      else if (!a.giu) { a.v = (a.v || 0) + 1.1; f.y += a.v; if (f.y >= S - 38) { f.y = S - 38; a.giu = a.t; m.scuoti(9); m.gelo(4); audio.suona('bottone'); m.effetti.polvere(f.x - 40, S, 14); m.effetti.polvere(f.x + 40, S, 14); this.onde.push({ x: f.x - 46, vx: -3.6, t: -16 }, { x: f.x + 46, vx: 3.6, t: -16 }); } }
      else if (a.t > a.giu + Math.round(62 / vel)) this.#fine();
    } else if (a.tipo === 'notifiche') {
      if (a.t === 1) a.lato = g.x > this.L + 240 ? -1 : 1;
      f.x = verso(f.x, this.L + 240 + a.lato * 130, 0.07, 3); f.y = verso(f.y, S - 140, 0.08, 2.4);
      const k = (a.t - pre) / 34;
      if (Number.isInteger(k) && k >= 0 && k < (this.furia ? 4 : 3)) {
        const base = Math.atan2(g.y - 18 - f.y, g.x - f.x), sfasa = k % 2 ? 0.2 : 0;
        for (let i = -2; i <= 2; i++) { const an = base + sfasa + i * 0.4; m.fumetti.push({ tipo: 'notifica', x: f.x + Math.cos(an) * 30, y: f.y + 5 + Math.sin(an) * 26, w: 9, h: 9, vx: Math.cos(an) * 1.75, vy: Math.sin(an) * 1.75, hp: 1, vita: 260 }); }
        audio.suona('fumetto');
      }
      if (a.t > pre + 128) this.#fine();
    } else { // la barra che si ferma al 99%
      f.x = verso(f.x, this.L + 240, 0.05, 2); f.y = verso(f.y, S - 150, 0.08, 2.4);
      if (a.t === 1) { a.p = 0; a.fermo = 30 + Math.floor(Math.random() * 45); }
      if (a.t > 24) { if (a.p < 99) a.p = Math.min(99, a.p + 1.15 * vel); else if (a.fermo-- > 0) { if (a.fermo % 10 === 0) audio.suona('menu'); } else if (!a.scarica) { a.scarica = 1; a.p = 100; audio.suona('raggio'); m.scuoti(6); m.lampo(3); } }
      this.scritta = `${Math.floor(a.p)}%`;
      if (a.scarica) { if (++a.scarica < 18 && g.y > S - 14 && !(g.y < S - 12)) g.colpisci(m); if (a.scarica > 26) this.#fine(); }
    }
  }
  #fine() { this.at = null; this.scritta = this.fase === 1 ? '17:59' : '18:0' + Math.min(9, 1 + Math.floor((1 - this.hp2 / this.d.hp2) * 9)); }

  disegna(ctx, m, cx, cy) {
    const s = this.suolo - cy, ent = this.entrata > 0 ? Math.round(Math.max(0, this.entrata - 30) * 2.4) : 0, tr = this.colpo > 2 && !m.ridotti ? 1 : 0, S = (q) => (this.colpo > 1 ? tinta(q, '#ffffff', m.ridotti ? 0.2 : 0.4) : q);
    const a = this.at;
    if (this.fase < 2 && !(this.fase === 1.5 && this.cambio > 90)) {
      if (this.t % 14 === 0) m.effetti.scoppio('fumo', this.x + 46, this.suolo - 132);
      disegna(ctx, deployTorre(this.hp1 < this.d.hp * 0.5 ? 1 : 0), this.x - cx + tr, s + ent);
      if (a?.tipo === 'raggio') { const y = s - (a.alto ? 34 : 9); ctx.fillStyle = '#fff'; if (a.r % 6 < 3) ctx.fillRect(Math.round(this.x - cx - 66), y - 4, 8, 8); }
      if (a?.tipo === 'bug' && a.t % 10 < 5) { ctx.fillStyle = '#35c46c'; ctx.fillRect(Math.round(this.x - cx - 62), s - 20, 8, 18); }
    }
    if (!(this.morto && this.fine > 150)) this.#faccia(ctx, m, this.f.x - cx + tr, this.f.y - cy + ent, S);
    if (a?.punti) a.punti.forEach((p, i) => { if (a.t < this.d.preavviso + i * 20 + 46) bersaglio(ctx, Math.round(p - cx), s, this.t + i * 3, 16); });
    if (a?.tipo === 'raggio') disegnaRaggio(ctx, this.L - cx - 10, this.x - cx - 62, s - (a.alto ? 34 : 9), a.r <= Math.round(this.d.preavviso) ? 'preavviso' : 'pieno', '#ff4a4a', this.t, 'ERRORE 500');
    if (a?.tipo === 'picchiata' && !a.giu) { const x = Math.round(this.f.x - cx); bersaglio(ctx, x, s, this.t, 44); }
    if (a?.tipo === 'caricamento') {
      const x = 14, l = 452, y = s + 5, p = a.p / 100;
      ctx.fillStyle = '#17111f'; ctx.fillRect(x - 2, y - 2, l + 4, 15); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, y - 1, l + 2, 13); ctx.fillStyle = '#2a1828'; ctx.fillRect(x, y, l, 11);
      ctx.fillStyle = a.scarica ? '#ffffff' : a.p >= 99 ? '#ff5a4a' : '#35c46c'; ctx.fillRect(x, y, Math.round(l * p), 11);
      scrivi(ctx, a.scarica ? '100%!!!' : `CARICAMENTO... ${Math.floor(a.p)}%`, 240, y + 2, { al: 'centro' });
      if (a.scarica && a.scarica < 18) { for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 2 ? '#7ad7ff' : '#ffffff'; ctx.fillRect(i * 12 + ((this.t * 5) % 9), s - 3 - ((i * 7 + this.t * 3) % 11), 3, 8); } }
      else if (this.t % 20 < 13) scrivi(ctx, 'SALI SULLE PIATTAFORME!', 240, s - 30, { al: 'centro', colore: '#ffcf3a' });
    }
    for (const o of this.onde) { const x = Math.round(o.x - cx), h = o.t < 0 ? 4 + (o.t & 2) : 12 + (o.t % 6 < 3 ? 2 : 0); ctx.fillStyle = '#ff8a24'; ctx.fillRect(x - 6, s - h, 12, h); ctx.fillStyle = '#ffe27a'; ctx.fillRect(x - 3, s - h - 2, 6, h); ctx.fillStyle = '#fff'; ctx.fillRect(x - 1, s - h + 3, 3, h - 3); }
  }
  #faccia(ctx, m, x, y, S) {
    x = Math.round(x); y = Math.round(y);
    const volo = this.fase > 1 ? 1 : 0, g = m.giocatore, a = this.at;
    if (volo && !this.morto) for (const q of [-34, 26]) ctx.drawImage(falo()[Math.floor(this.t / 3 + q + 34) % 12], 12, 18, 24, 30, x + q - 5, y + 40 + 24, 24, -24 - (this.t % 4));
    disegna(ctx, S(deployFaccia(volo)), x, y);
    const rabbia = this.fase > 1 || a, c = this.morto ? '#8d95b5' : this.fase > 1 ? '#ff5a4a' : a ? '#ffcf3a' : '#5dffa8';
    const px = Math.max(-3, Math.min(3, Math.round((g.x - this.f.x) / 40))), py = Math.max(-2, Math.min(2, Math.round((g.y - 20 - this.f.y) / 40)));
    ctx.fillStyle = c;
    if (this.morto) { for (const ex of [-22, 22]) for (let i = -5; i <= 5; i++) { ctx.fillRect(x + ex + i - 1, y - 12 + i, 3, 2); ctx.fillRect(x + ex + i - 1, y - 12 - i, 3, 2); } }
    else {
      const chiusi = this.t % 170 < 7;
      for (const ex of [-22, 22]) { if (chiusi) { ctx.fillRect(x + ex - 9, y - 11, 18, 2); continue; } ctx.fillRect(x + ex - 9, y - 19, 18, 16); ctx.fillStyle = '#1b1420'; ctx.fillRect(x + ex - 3 + px * 1.5, y - 14 + py, 7, 8); ctx.fillStyle = '#fff'; ctx.fillRect(x + ex - 2 + px * 1.5, y - 13 + py, 2, 2); ctx.fillStyle = c; }
      if (rabbia) { ctx.fillStyle = volo ? '#3d1020' : '#13263c'; for (let i = 0; i < 9; i++) { ctx.fillRect(x - 32 + i * 2, y - 21, 2, 1 + i * 0.8 | 0); ctx.fillRect(x + 14 + i * 2, y - 21, 2, 8 - i * 0.8 | 0); } }
    }
    // bocca = barra di avanzamento, con la parola dell'attacco in arrivo
    ctx.fillStyle = c; ctx.fillRect(x - 40, y + 2, 80, 16); ctx.fillStyle = volo ? '#3d1020' : '#13263c'; ctx.fillRect(x - 39, y + 3, 78, 14);
    const testo = this.entrata > 0 ? 'DEPLOY?' : this.scritta;
    scrivi(ctx, testo, x, y + 6, { colore: a && this.t % 10 < 5 ? '#ffffff' : c, bordo: null, al: 'centro' });
    scrivi(ctx, this.morto ? '18:00' : this.fase === 1 ? '17:59' : '18:00', x, y - 44, { colore: this.t % 60 < 40 ? '#ff5a4a' : '#ffb0a0', bordo: null, al: 'centro' });
  }
}

export function* spriteMerge() { for (const f of [false, true]) { yield mergeCorpo(f); for (const q of ['head', 'main']) { yield mergeCollo(q); for (const b of [0, 1, 2]) yield mergeTesta(q, b, f); } } }
export function* spriteDeploy() { yield pacco(); for (const i of [0, 1]) { yield deployTorre(i); const s = deployFaccia(i); yield s; yield tinta(s, '#ffffff', 0.4); } }
