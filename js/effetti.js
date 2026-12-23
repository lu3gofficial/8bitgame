// EFFETTI: particelle, esplosioni, bossoli, scritte volanti. Solo resa, nessuna regola di gioco.
import { esplosione } from './sprite.js';
import { scrivi } from './font.js';
import { mescola } from './pixel.js';

export class Effetti {
  constructor(ridotti) { this.p = []; this.anim = []; this.testi = []; this.ridotti = ridotti; }
  #metti(o) { if (this.p.length < 260) this.p.push(o); }
  scintille(x, y, n = 6, colori = ['#ffffff', '#ffe27a', '#ff9f2e'], forza = 2) {
    if (this.ridotti) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = forza * (0.4 + Math.random()); this.#metti({ t: 0, vita: 10 + Math.random() * 14, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, g: 0.12, c: colori[i % colori.length], w: 2, h: 2 }); }
  }
  schegge(x, y, n, colori, forza = 2.4) {
    for (let i = 0; i < n; i++) this.#metti({ t: 0, vita: 40 + Math.random() * 25, x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 10, vx: (Math.random() - 0.5) * forza * 2, vy: -Math.random() * forza - 1, g: 0.2, c: colori[i % colori.length], w: 2 + (i % 3), h: 2 + (i % 2), rimb: 0.35 });
  }
  fogli(x, y, n) { for (let i = 0; i < n; i++) this.#metti({ t: Math.random() * 20, vita: 90, x, y, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 2, g: 0.045, c: i % 3 ? '#ffffff' : '#ffe9b8', w: 5, h: 4, foglio: true, att: 0.97 }); }
  bossolo(x, y, dir, c) { this.#metti({ t: 0, vita: 46, x, y, vx: -dir * (0.8 + Math.random()), vy: -2 - Math.random(), g: 0.22, c, w: 3, h: 2, rimb: 0.4 }); }
  brace(x, y, colori = ['#ffb35a', '#ff7a3a'], scende = false) { const w = scende ? 2 : 1; this.#metti({ t: 0, vita: 90 + Math.random() * 60 + (scende ? 120 : 0), x, y, vx: (0.2 + Math.random() * 0.4) * (scende ? -1 : 1), vy: (0.5 + Math.random() * 0.6) * (scende ? 1 : -1), g: 0, c: colori[Math.floor(Math.random() * colori.length)], w, h: w, onda: true }); }
  polvere(x, y, n = 3) { for (let i = 0; i < n; i++) this.#metti({ t: 0, vita: 14 + Math.random() * 8, x: x + (Math.random() - 0.5) * 8, y: y - 1, vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 0.6, g: 0, c: '#d9c8ea', w: 2, h: 2 }); }
  scoppio(tipo, x, y) { this.anim.push({ f: esplosione(tipo, Math.floor(Math.random() * 3)), x, y, t: 0, v: tipo === 'grande' ? 4 : 3 }); }
  scritta(testo, x, y, colore = '#ffffff', vita = 50) { if (this.testi.length > 14) this.testi.shift(); this.testi.push({ testo, x, y, colore, t: 0, vita }); }

  passo(mappa) {
    let k = 0;
    for (const p of this.p) {
      p.t++; p.vy += p.g; p.x += p.vx + (p.onda ? Math.sin(p.t * 0.1) * 0.3 : 0); p.y += p.vy;
      if (p.att) { p.vx *= p.att; p.vy = Math.min(p.vy, 0.7); }
      if (p.rimb && p.vy > 0 && mappa.solido(Math.floor(p.x / 16), Math.floor(p.y / 16))) { p.y = Math.floor(p.y / 16) * 16; p.vy *= -p.rimb; p.vx *= 0.6; }
      if (p.t < p.vita) this.p[k++] = p;
    }
    this.p.length = k; k = 0;
    for (const a of this.anim) { a.t++; if (a.t < a.f.length * a.v) this.anim[k++] = a; }
    this.anim.length = k; k = 0;
    for (const t of this.testi) { t.t++; if (t.t < 14) t.y -= 1; else t.y -= 0.2; if (t.t < t.vita) this.testi[k++] = t; }
    this.testi.length = k;
  }
  disegna(ctx, cx, cy) {
    for (const p of this.p) {
      const x = Math.round(p.x - cx), y = Math.round(p.y - cy);
      if (x < -6 || x > 486) continue;
      ctx.fillStyle = p.c;
      if (p.foglio) { const w = Math.max(1, Math.abs(Math.round(Math.cos(p.t * 0.2) * p.w))); ctx.fillRect(x, y, w, p.h); ctx.fillStyle = mescola(p.c, '#5a4a80', 0.35); ctx.fillRect(x, y + p.h - 1, w, 1); } else ctx.fillRect(x, y, p.w, p.h);
    }
    for (const a of this.anim) { const f = a.f[Math.min(a.f.length - 1, Math.floor(a.t / a.v))]; ctx.drawImage(f.c, Math.round(a.x - cx - f.ox), Math.round(a.y - cy - f.oy)); }
  }
  disegnaTesti(ctx, cx, cy) { for (const t of this.testi) if (t.vita - t.t > 12 || t.t % 4 < 2 || this.ridotti) scrivi(ctx, t.testo, t.x - cx, t.y - cy, { colore: t.colore, al: 'centro' }); }
}
