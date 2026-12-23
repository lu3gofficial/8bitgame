// Tavolozza e "tela a pixel": tutti gli sprite nascono qui, senza file immagine.

const cacheColori = new Map();

/** '#rrggbb' -> intero ABGR usato da ImageData. */
export function col(hex) {
  if (typeof hex === 'number') return hex;
  let v = cacheColori.get(hex);
  if (v === undefined) {
    const n = parseInt(hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    cacheColori.set(hex, v);
  }
  return v;
}

const canali = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const aHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/** Miscela due colori: t=0 -> a, t=1 -> b. */
export function mescola(a, b, t) {
  const A = canali(a), B = canali(b);
  return aHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
}

const cacheRampe = new Map();
/** Tre toni (ombra, medio, luce) a partire da un colore. */
export function rampa(hex) {
  if (typeof hex !== 'string') return hex;
  let r = cacheRampe.get(hex);
  if (!r) {
    const [a, b, c] = canali(hex);
    r = { s: mescola(aHex(a * 0.62, b * 0.62, c * 0.66), '#2a1a4a', 0.2), m: hex, l: mescola(hex, '#fff2d6', 0.34) };
    cacheRampe.set(hex, r);
  }
  return r;
}

/** Casuale ripetibile: gli sprite generati sono uguali a ogni avvio. */
export function caso(seme) {
  let s = seme >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function nuovaTela(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

const LX = -0.55, LY = -0.83; // direzione della luce

export class Pix {
  constructor(w, h, ox = 0, oy = 0) {
    this.w = w; this.h = h; this.ox = ox; this.oy = oy;
    this.d = new Uint32Array(w * h);
  }
  punto(x, y, c) {
    x = Math.round(x + this.ox); y = Math.round(y + this.oy);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = c === null ? 0 : col(c);
  }
  leggi(x, y) {
    x = Math.round(x + this.ox); y = Math.round(y + this.oy);
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[y * this.w + x];
  }
  rett(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.punto(x + i, y + j, c);
  }
  /** Rettangolo con luce sopra/sinistra e ombra sotto/destra. */
  blocco(x, y, w, h, r) {
    r = rampa(r);
    this.rett(x, y, w, h, r.m);
    this.rett(x, y, w, 1, r.l); this.rett(x, y, 1, h, r.l);
    this.rett(x, y + h - 1, w, 1, r.s); this.rett(x + w - 1, y, 1, h, r.s);
  }
  linea(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.punto(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
  }
  /** Segmento spesso e ombreggiato: braccia, gambe, tubi. */
  capsula(x0, y0, x1, y1, r0, r1, ramp) {
    ramp = rampa(ramp);
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1e-6;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const nx = x - (x0 + dx * t), ny = y - (y0 + dy * t), r = r0 + (r1 - r0) * t;
        const d = Math.hypot(nx, ny);
        if (d > r) continue;
        const k = (nx * LX + ny * LY) / r;
        this.punto(x, y, k > 0.42 ? ramp.l : k < -0.4 ? ramp.s : ramp.m);
      }
    }
  }
  ellisse(cx, cy, rx, ry, ramp) {
    ramp = rampa(ramp);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1.02) continue;
        const k = nx * LX + ny * LY;
        this.punto(x, y, k > 0.5 ? ramp.l : k < -0.42 ? ramp.s : ramp.m);
      }
    }
  }
  poligono(pts, c) {
    let y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] + 0.49); x++) this.punto(x, y, c);
      }
    }
  }
  /** Rettangolo ruotato attorno a (px,py): serve per le armi puntate in ogni direzione. */
  asta(px, py, ang, x, y, w, h, c) {
    const co = Math.cos(ang), si = Math.sin(ang);
    const f = (a, b) => [px + a * co - b * si, py + a * si + b * co];
    const x0 = Math.floor(px - 40), x1 = Math.ceil(px + 40);
    const p = [f(x, y), f(x + w, y), f(x + w, y + h), f(x, y + h)];
    const minX = Math.max(x0, Math.floor(Math.min(...p.map((q) => q[0])))), maxX = Math.min(x1, Math.ceil(Math.max(...p.map((q) => q[0]))));
    const minY = Math.floor(Math.min(...p.map((q) => q[1]))), maxY = Math.ceil(Math.max(...p.map((q) => q[1])));
    for (let j = minY; j <= maxY; j++) for (let i = minX; i <= maxX; i++) {
      const dx = i - px, dy = j - py, a = dx * co + dy * si, b = -dx * si + dy * co;
      if (a >= x - 0.01 && a < x + w - 0.01 && b >= y - 0.01 && b < y + h - 0.01) this.punto(i, j, c);
    }
  }
  /** Disegno da mappa di caratteri. '.' = trasparente. */
  mappa(x, y, righe, pal) {
    for (let j = 0; j < righe.length; j++) for (let i = 0; i < righe[j].length; i++) {
      const c = pal[righe[j][i]];
      if (c) this.punto(x + i, y + j, c);
    }
  }
  /** Contorno scuro di 1 pixel attorno a tutto il disegno. */
  contorno(c = '#17111f') {
    const v = col(c), { w, h, d } = this, src = d.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (src[i]) continue;
      if ((x > 0 && src[i - 1]) || (x < w - 1 && src[i + 1]) || (y > 0 && src[i - w]) || (y < h - 1 && src[i + w])) d[i] = v;
    }
    return this;
  }
  tela() {
    const c = nuovaTela(this.w, this.h), x = c.getContext('2d');
    x.putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer.slice(0)), this.w, this.h), 0, 0);
    return c;
  }
  /** Sprite pronto all'uso, con versione specchiata e punto d'appoggio. */
  sprite(extra) {
    const c = this.tela(), f = nuovaTela(this.w, this.h), x = f.getContext('2d');
    x.translate(this.w, 0); x.scale(-1, 1); x.drawImage(c, 0, 0);
    return { c, f, ox: this.ox, oy: this.oy, w: this.w, h: this.h, ...extra };
  }
}

/** Disegna uno sprite col suo punto d'appoggio in (x,y). dir<0 = specchiato. */
export function disegna(ctx, s, x, y, dir = 1) {
  if (dir < 0) ctx.drawImage(s.f, Math.round(x) - (s.w - 1 - s.ox), Math.round(y) - s.oy);
  else ctx.drawImage(s.c, Math.round(x) - s.ox, Math.round(y) - s.oy);
}

const bianchi = new WeakMap();
/** Versione schiarita di uno sprite, per il lampo quando viene colpito: `forza` 1 = tinta unita. */
export function tinta(s, colore = '#ffffff', forza = 1) {
  let m = bianchi.get(s);
  if (!m) bianchi.set(s, (m = {}));
  const chiave = colore + forza;
  if (!m[chiave]) {
    const fai = (src) => {
      const c = nuovaTela(s.w, s.h), x = c.getContext('2d');
      x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = forza;
      x.fillStyle = colore; x.fillRect(0, 0, s.w, s.h);
      return c;
    };
    m[chiave] = { ...s, c: fai(s.c), f: fai(s.f) };
  }
  return m[chiave];
}
