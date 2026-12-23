// INPUT: tastiera e touch diventano le stesse azioni. Il resto del gioco non sa da dove arrivano.
const TASTI = {
  ArrowLeft: 'sx', KeyA: 'sx', ArrowRight: 'dx', KeyD: 'dx', ArrowUp: 'su', KeyW: 'su', ArrowDown: 'giu', KeyS: 'giu',
  Space: 'salto', KeyK: 'salto', KeyJ: 'sparo', KeyX: 'sparo', KeyL: 'granata', KeyG: 'granata',
  KeyP: 'pausa', Escape: 'pausa', Enter: 'conferma', NumpadEnter: 'conferma', KeyM: 'muto',
};
const AZIONI = ['sx', 'dx', 'su', 'giu', 'salto', 'sparo', 'granata', 'pausa', 'conferma', 'muto'];
const INSIEME = 4; // passi (circa 65 ms) entro cui A e B contano come "insieme"

const vuote = () => Object.fromEntries(AZIONI.map((a) => [a, false]));

export class Input {
  constructor({ area, canvas, pad, a, b }) {
    Object.assign(this, { area, canvas, pad, a, b });
    this.tasti = new Set(); this.touch = vuote(); this.premute = new Set(); this.tocchi = [];
    this.dita = new Map(); this.modoTouch = false; this.inGioco = false;
    this.attesaA = 0; this.daA = 99; this.daB = 99; this.insieme = false;
    this.alCambio = null; this.alGesto = null;
    this.#tastiera(); this.#dita();
  }

  /** Stato per un passo di gioco: azioni tenute + azioni appena premute (…P). */
  leggi() {
    if (this.attesaA > 0 && --this.attesaA === 0 && !this.insieme) { this.premute.add('salto'); }
    this.daA++; this.daB++;
    const t = this.touch, k = (a) => this.#tenuto(a);
    const s = {
      sx: k('sx') || t.sx, dx: k('dx') || t.dx, su: k('su') || t.su, giu: k('giu') || t.giu,
      salto: k('salto') || (t.A && !this.insieme && this.attesaA === 0), sparo: k('sparo') || (t.B && !this.insieme),
    };
    if (s.sx && s.dx) s.sx = s.dx = false;
    for (const a of AZIONI) s[a + 'P'] = this.premute.has(a);
    s.sparo ||= s.sparoP; s.salto ||= s.saltoP;
    this.premute.clear();
    return s;
  }
  /** Ultimi tocchi/clic sul canvas, in coordinate 480x270 (per i menu). */
  prendiTocchi() { const t = this.tocchi; this.tocchi = []; return t; }
  azzera() { this.tasti.clear(); this.premute.clear(); this.dita.clear(); this.touch = vuote(); this.attesaA = 0; this.insieme = false; this.#mostra(); }

  #tenuto(a) { for (const c of this.tasti) if (TASTI[c] === a) return true; return false; }

  #modo(touch) {
    if (this.modoTouch === touch) return;
    this.modoTouch = touch; this.alCambio?.(touch);
  }

  #tastiera() {
    addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      this.#modo(false); // con qualsiasi tasto spariscono i comandi touch
      const a = TASTI[e.code];
      if (!a) return;
      e.preventDefault(); this.alGesto?.();
      if (!e.repeat) { this.tasti.add(e.code); this.premute.add(a); }
    });
    addEventListener('keyup', (e) => { this.tasti.delete(e.code); if (TASTI[e.code]) this.alGesto?.(); });
    addEventListener('blur', () => this.azzera());
    this.canvas.addEventListener('click', (e) => { this.alGesto?.(); if (!this.ultimoTouch || e.timeStamp - this.ultimoTouch > 700) this.#tap(e.clientX, e.clientY); });
  }

  #tap(cx, cy) {
    const r = this.canvas.getBoundingClientRect();
    this.tocchi.push({ x: ((cx - r.left) / r.width) * 480, y: ((cy - r.top) / r.height) * 270 });
  }

  #dita() {
    const opz = { passive: false };
    this.area.addEventListener('touchstart', (e) => {
      if (e.target.closest('button')) { this.#modo(true); return; }
      e.preventDefault(); this.ultimoTouch = e.timeStamp;
      this.#modo(true); this.alGesto?.();
      for (const t of e.changedTouches) {
        if (!this.inGioco) { this.#tap(t.clientX, t.clientY); continue; }
        this.dita.set(t.identifier, { x: t.clientX, y: t.clientY, ruolo: this.#ruolo(t.clientX, t.clientY) });
      }
      this.#ricalcola();
    }, opz);
    this.area.addEventListener('touchmove', (e) => {
      if (e.cancelable) e.preventDefault();
      for (const t of e.changedTouches) { const d = this.dita.get(t.identifier); if (d) { d.x = t.clientX; d.y = t.clientY; } }
      this.#ricalcola();
    }, opz);
    const fine = (e) => {
      if (!e.target.closest?.('button') && e.cancelable) e.preventDefault();
      this.ultimoTouch = e.timeStamp; this.alGesto?.();
      for (const t of e.changedTouches) this.dita.delete(t.identifier);
      this.#ricalcola();
    };
    this.area.addEventListener('touchend', fine, opz); this.area.addEventListener('touchcancel', fine, opz);
    for (const ev of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart', 'dragstart']) document.addEventListener(ev, (e) => e.preventDefault(), opz);
  }

  #ruolo(x, y) {
    const r = this.pad.getBoundingClientRect(), m = r.width * 0.28;
    if (x < r.right + m && y > r.top - m) return 'pad';
    return x > innerWidth / 2 ? 'tasti' : 'nulla';
  }

  #ricalcola() {
    const n = vuote(); n.A = n.B = false;
    for (const d of this.dita.values()) {
      if (d.ruolo === 'pad') {
        const r = this.pad.getBoundingClientRect(), dx = d.x - (r.left + r.width / 2), dy = d.y - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) < r.width * 0.1) continue; // zona morta al centro
        const s = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) & 7; // 0=dx, in senso orario
        if (s === 7 || s === 0 || s === 1) n.dx = true;
        if (s >= 1 && s <= 3) n.giu = true;
        if (s >= 3 && s <= 5) n.sx = true;
        if (s >= 5 && s <= 7) n.su = true;
      } else if (d.ruolo === 'tasti') {
        const dist = (el) => { const r = el.getBoundingClientRect(); return Math.hypot(d.x - r.left - r.width / 2, d.y - r.top - r.height / 2) / (r.width / 2); };
        const da = dist(this.a), db = dist(this.b);
        if (da < 1.42 && db < 1.42) n.A = n.B = true; // pollice a cavallo dei due tasti
        else if (Math.min(da, db) < 1.9) { if (da < db) n.A = true; else n.B = true; }
      }
    }
    const p = this.touch, suA = n.A && !p.A, suB = n.B && !p.B;
    for (const a of ['su', 'giu', 'sx', 'dx']) if (n[a] && !p[a]) this.premute.add(a);
    if (suA) this.daA = 0;
    if (suB) this.daB = 0;
    if ((suA && (suB || (n.B && this.daB <= INSIEME))) || (suB && n.A && this.daA <= INSIEME)) {
      this.premute.add('granata'); this.attesaA = 0; this.insieme = true;
    } else {
      if (suA) this.attesaA = 3; // brevissima attesa: magari sta arrivando anche B
      if (suB) this.premute.add('sparo');
    }
    if (!n.A && !n.B) this.insieme = false;
    this.touch = n; this.#mostra();
  }

  #mostra() {
    const t = this.touch;
    this.a.classList.toggle('attivo', !!t.A); this.b.classList.toggle('attivo', !!t.B);
    for (const d of ['su', 'giu', 'sx', 'dx']) this.pad.classList.toggle(d, !!t[d]);
  }
}
