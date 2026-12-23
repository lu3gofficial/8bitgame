// Attrezzi comuni a tutti gli sfondi.
import { nuovaTela, caso, mescola } from '../pixel.js';
import { scrivi } from '../font.js';

export const R = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };

/** Sfumatura a fasce con retinatura, senza antialias. */
export function sfumatura(x, w, h, tappe) {
  const N = 26, passo = h / N;
  const cfr = (t) => { for (let i = 1; i < tappe.length; i++) if (t <= tappe[i][0]) { const [a, ca] = tappe[i - 1], [b, cb] = tappe[i]; return mescola(ca, cb, (t - a) / (b - a)); } return tappe.at(-1)[1]; };
  for (let i = 0; i < N; i++) {
    const c = cfr(i / (N - 1)), s = cfr(Math.min(1, (i + 1) / (N - 1))), y = Math.round(i * passo), y2 = Math.round((i + 1) * passo);
    R(x, c, 0, y, w, y2 - y);
    x.fillStyle = s;
    for (let q = 0; q < w; q += 4) { x.fillRect(q, y2 - 2, 2, 1); x.fillRect(q + 1, y2 - 1, 3, 1); x.fillRect(q + 2, y2 - 4, 1, 1); }
  }
}

export function cartello(x, a, b, righe, col, bordo = '#fff6dc') {
  const w = Math.max(...righe.map((r) => r.length * 6)) + 12, h = righe.length * 11 + 9;
  R(x, '#2a1828', a - 1, b - 1, w + 2, h + 2); R(x, bordo, a, b, w, h); R(x, col, a + 2, b + 2, w - 4, h - 4);
  righe.forEach((r, i) => scrivi(x, r, a + w / 2, b + 6 + i * 11, { colore: bordo, bordo: null, al: 'centro' }));
}


/** Disegna uno strato ripetuto in orizzontale; k = velocità rispetto alla telecamera. */
export function ripeti(ctx, tela, camx, camy, k, ky = k * 0.5) { let x = -Math.floor((camx * k) % tela.width); const y = -Math.round(camy * ky); while (x < 480) { ctx.drawImage(tela, x, y); x += tela.width; } }
/** Rettangolo con gli angoli smussati di un pixel. */
export const T = (x, c, a, b, w, h) => { R(x, c, a + 1, b, w - 2, h); R(x, c, a, b + 1, w, h - 2); };
export const cerchio = (x, c, cx, cy, r) => { x.fillStyle = c; for (let y = -r; y <= r; y++) { const l = Math.floor(Math.sqrt(r * r - y * y + r * 0.6)); x.fillRect(cx - l, cy + y, l * 2 + 1, 1); } };
/** Contorno scuro delle tessere verso il vuoto. */
export const bordi = (x, a, b, vic, h = 16, luce = null) => { if (!vic.sx) { R(x, '#17111f', a, b, 1, h); if (luce) R(x, luce, a + 1, b + 3, 1, h - 3); } if (!vic.dx) R(x, '#17111f', a + 15, b, 1, h); };
/** Ugello a terra dei getti a intervalli: si accende poco prima. */
export const ugello = (ctx, v, x, y, spento, acceso) => { ctx.fillStyle = '#17111f'; ctx.fillRect(x - 10, y - 2, 20, 4); ctx.fillStyle = v.t > 88 ? acceso : spento; for (let i = -8; i < 9; i += 4) ctx.fillRect(x + i, y - 1, 2, 2); };
/** Fasi del getto: 0 spento, 1 avviso, 2 attivo; h = altezza in pixel. */
export const faseGetto = (v) => (v.t <= 88 ? [0, 0] : v.t <= 130 ? [1, 9] : [2, v.t < 136 ? 28 : v.t > 170 ? 24 : 50]);
export { nuovaTela, caso, mescola, scrivi };
