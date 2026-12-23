// Livello 2: dentro il feed dei social.
import { R, T, sfumatura, ripeti, bordi, ugello, faseGetto, cerchio, nuovaTela, caso, mescola, scrivi } from './comune.js';

const cuore = (x, c, a, b, s = 1) => { ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((q, j) => { for (let i = 0; i < 7; i++) if (q[i] === '#') R(x, c, a + i * s, b + j * s, s, s); }); };

export default function temaFeed() {
  const W = 640, H = 270, r = caso(22);
  const fondo = nuovaTela(W, H), f = fondo.getContext('2d');
  sfumatura(f, W, H, [[0, '#3c1a78'], [0.35, '#7a2a9c'], [0.62, '#d8448c'], [0.85, '#ff8a5c'], [1, '#ffc06a']]);
  for (let i = 0; i < 16; i++) { const x = 30 + r() * 580, y = 20 + r() * 150, q = 8 + Math.floor(r() * 22); f.globalAlpha = 0.13; cerchio(f, '#ffffff', Math.round(x), Math.round(y), q); f.globalAlpha = 1; }
  for (let i = 0; i < 13; i++) { // telefoni giganti all'orizzonte
    const x = i * 50 + 4, h = 70 + Math.floor(r() * 5) * 13, y = 226 - h;
    T(f, '#5a2288', x, y, 36, h + 6); T(f, '#8a3aa8', x + 3, y + 7, 30, h); R(f, '#5a2288', x + 14, y + 3, 8, 2);
    for (let k = y + 11; k < 216; k += 20) { T(f, mescola(['#ff7ab0', '#ffb35a', '#7ad7ff', '#b48aff'][Math.floor(r() * 4)], '#8a3aa8', 0.45), x + 6, k, 24, 13); R(f, '#c87acc', x + 6, k + 15, 14, 1); }
  }
  // --- medio: i post
  const medio = nuovaTela(W, H), m = medio.getContext('2d');
  const post = (x, y, nome, colore, cosa, mi) => {
    T(m, '#2a1040', x - 2, y - 2, 92, 128); T(m, '#fff4fa', x, y, 88, 124); cerchio(m, colore, x + 11, y + 10, 6); cerchio(m, '#fff', x + 11, y + 9, 2); R(m, '#fff', x + 8, y + 12, 7, 3);
    scrivi(m, nome, x + 22, y + 7, { colore: '#4a2a60', bordo: null }); R(m, '#e0c8e0', x, y + 20, 88, 1); m.save(); m.beginPath(); m.rect(x, y + 21, 88, 72); m.clip(); cosa(x, y + 21); m.restore();
    cuore(m, '#ff3b6a', x + 6, y + 98); R(m, '#4a2a60', x + 20, y + 98, 8, 6); R(m, '#fff4fa', x + 21, y + 99, 6, 4); R(m, '#4a2a60', x + 22, y + 104, 2, 2); scrivi(m, mi, x + 6, y + 109, { colore: '#4a2a60', bordo: null });
  };
  post(24, 74, 'TRAMONTO_88', '#ff8a3a', (x, y) => { sfumatura2(m, x, y, 88, 72, ['#5a3a9c', '#c84a8a', '#ff8a5a', '#ffd06a']); cerchio(m, '#fff3c4', x + 44, y + 44, 13); R(m, '#3a2a6c', x, y + 50, 88, 22); for (let i = 0; i < 6; i++) R(m, '#ffb87a', x + 32 + (i % 2) * 5, y + 52 + i * 3, 20 - i * 2, 1); }, '12 MI PIACE');
  post(196, 60, 'GATTO.CAPO', '#3f9be8', (x, y) => { R(m, '#7ad0c8', x, y, 88, 72); cerchio(m, '#f0a04a', x + 44, y + 46, 26); for (const s of [-1, 1]) for (let k = 0; k < 12; k++) R(m, '#f0a04a', x + 44 + s * 17 - 6 + k / 2, y + 26 - k, 12 - k, 1); for (const s of [-10, 10]) { cerchio(m, '#fff', x + 44 + s, y + 42, 5); R(m, '#2a1040', x + 43 + s, y + 39, 3, 7); } R(m, '#ff7a9a', x + 42, y + 51, 5, 3); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) R(m, '#fff', x + 44 + (s > 0 ? 9 : -23), y + 50 + i * 4, 14, 1); for (let i = 0; i < 3; i++) R(m, '#c87828', x + 37 + i * 6, y + 21, 3, 8); }, '9.841 MI PIACE');
  post(372, 78, 'PIZZA_VERA', '#35a46c', (x, y) => { R(m, '#d8b88a', x, y, 88, 72); cerchio(m, '#c8823a', x + 44, y + 36, 30); cerchio(m, '#ffd05a', x + 44, y + 36, 26); for (const [a, b] of [[30, 24], [54, 26], [44, 44], [28, 44], [58, 46]]) cerchio(m, '#d8382e', x + a, y + b, 5); for (const [a, b] of [[42, 20], [36, 36], [56, 38]]) R(m, '#3f8a3c', x + a, y + b, 6, 3); }, '3 (TUTTA MAMMA)');
  post(524, 66, 'MAGDA_SPOSE', '#e8559b', (x, y) => { R(m, '#f4c8dc', x, y, 88, 72); for (let i = 0; i < 9; i++) cuore(m, '#ffe4f0', x + 4 + (i % 5) * 18, y + 4 + Math.floor(i / 5) * 40); for (let k = 0; k < 40; k++) R(m, k % 9 === 8 ? '#e8d8ea' : '#ffffff', x + 44 - 4 - k * 0.6, y + 32 + k, 8 + k * 1.2, 1); T(m, '#ffffff', x + 36, y + 18, 16, 16); T(m, '#ffd8c0', x + 39, y + 8, 10, 11); R(m, '#c87a3a', x + 38, y + 6, 12, 5); }, '1 MLN MI PIACE');
  // --- vicino: fumetti e colonne di notifiche
  const vicino = nuovaTela(720, H), v = vicino.getContext('2d');
  const nuvola = (x, y, t, c, d) => { const l = t.length * 6 + 12; T(v, '#2a1040', x - 1, y - 1, l + 2, 19); T(v, c, x, y, l, 17); for (let k = 0; k < 5; k++) R(v, c, x + (d ? l - 14 : 8) + k, y + 17 + k, 6 - k, 1); scrivi(v, t, x + 6, y + 5, { colore: '#ffffff', bordo: null }); };
  nuvola(40, 38, 'BELLOOO', '#6a4ae0', 0); nuvola(300, 44, 'PRIMO!', '#e0408a', 1); nuvola(470, 34, 'INFO IN DM', '#2f8fc4', 0); nuvola(612, 48, 'SEGUIMI', '#e0408a', 1);
  for (const x of [180, 556]) { R(v, '#4a1a70', x, 60, 22, 166); R(v, '#6a2e98', x + 2, 60, 4, 166); T(v, '#4a1a70', x - 7, 46, 36, 24); T(v, '#ff3b6a', x - 5, 48, 32, 20); cuore(v, '#ffffff', x + 1, 55); scrivi(v, '1', x + 18, 55, { colore: '#fff', bordo: null }); }

  const volanti = [...Array(9)].map(() => [r() * 480, r() * 220, 0.3 + r() * 0.5, r() < 0.5 ? 1 : 2]);
  return {
    casse: 'regalo', velo: 'rgba(34,12,58,0.36)', aria: { colori: ['#ff9cc8', '#ffd0e4', '#ff5a8a'] },
    disegna(ctx, camx, camy, t) {
      ripeti(ctx, fondo, camx, camy, 0.15);
      for (const [x, y, k, s] of volanti) cuore(ctx, s > 1 ? '#ff7ab0' : '#ffb0d0', Math.round((((x - camx * 0.25) % 500) + 500) % 500) - 14, Math.round(224 - ((y + t * k) % 224)), s);
      ripeti(ctx, medio, camx, camy, 0.45); ripeti(ctx, vicino, camx, camy, 0.8);
    },
    /** Pixel impazziti sul fondo delle buche. */
    buca(ctx, x, y, t, tx) {
      R(ctx, '#1a0830', x, y, 16, 46); const k = t >> 2;
      for (let j = 0; j < 8; j++) { const n = (tx * 31 + j * 17 + k * 7) % 23, c = ['#ff2a8a', '#2af0ff', '#ffe14a', '#8a3aff'][(n + j) % 4], h = j < 3 ? (n % 3 ? 0 : 3) : 4; if (h) R(ctx, c, x + (n * 5) % 12, y + 10 + j * 5, 3 + (n % 9), h); }
      R(ctx, k % 3 ? '#ff2a8a' : '#2af0ff', x, y + 42, 16, 4);
    },
    /** Fontana di cuori. */
    getto(ctx, v, x, y) {
      ugello(ctx, v, x, y, '#8a2a5c', '#ff5a8a'); const [fase, h] = faseGetto(v); if (!fase) return;
      if (fase === 2) { R(ctx, '#ff9cc8', x - 6, y - h, 12, h - 2); R(ctx, '#ffe4f0', x - 3, y - h, 6, h - 2); }
      for (let i = 0; i < (fase === 1 ? 1 : 6); i++) { const k = (v.t * 2 + i * 9) % h; cuore(ctx, i % 2 ? '#ff2a6a' : '#ff5a8a', x - 7 + (fase === 1 ? 3 : (i % 3) * 5 - 3), y - 7 - k, fase === 1 ? 1 : 2); }
    },
    tessera(x, tipo, a, b, vic, seme) {
      if (tipo === '=') { // barra delle storie
        R(x, '#17111f', a, b, 16, 9); R(x, '#ffffff', a, b + 1, 16, 2); R(x, '#ff5a9c', a, b + 3, 16, 4); R(x, '#c02a70', a, b + 7, 16, 1); R(x, '#ffb35a', a + 3, b + 4, 7, 2); bordi(x, a, b, vic, 9); return;
      }
      if (tipo === 'H') { // icona di un'app
        const c = ['#2fa8c4', '#ff8a3a', '#6a5ae0', '#35b46c'][seme % 4]; R(x, '#3a1a58', a, b, 16, 16); T(x, c, a + 1, b + 1, 14, 14); R(x, mescola(c, '#ffffff', 0.4), a + 2, b + 1, 12, 2);
        if (seme % 4 === 0) { R(x, '#fff', a + 5, b + 6, 7, 6); R(x, c, a + 7, b + 8, 3, 2); } else if (seme % 4 === 1) cuore(x, '#fff', a + 5, b + 6); else if (seme % 4 === 2) { for (let k = 0; k < 7; k++) R(x, '#fff', a + 6, b + 5 + k, 4 - Math.abs(3 - k) + 1, 1); } else { R(x, '#fff', a + 4, b + 6, 9, 5); R(x, '#fff', a + 6, b + 11, 2, 2); }
        if (!vic.su) { R(x, '#17111f', a, b, 16, 1); R(x, '#ffffff', a + 1, b + 1, 14, 1); } bordi(x, a, b, vic); return;
      }
      if (!vic.su) {
        R(x, '#7a3aa8', a, b, 16, 16); R(x, '#17111f', a, b, 16, 1); R(x, '#ffe4f4', a, b + 1, 16, 2); R(x, '#ff8ac0', a, b + 3, 16, 2); R(x, '#5a2888', a, b + 12, 16, 4); if (seme % 3 === 0) cuore(x, '#c86ae0', a + 5, b + 6); else R(x, '#9a54c8', a + 3, b + 8, 9, 2);
      } else {
        R(x, '#3a1a60', a, b, 16, 16); R(x, '#482478', a, b + 2, 16, 4); if (seme % 5 === 0) { R(x, '#6a3a9c', a + 3, b + 8, 10, 2); R(x, '#6a3a9c', a + 3, b + 11, 6, 2); } else if (seme % 6 === 0) cuore(x, '#8a2a7c', a + 4, b + 8);
      }
      bordi(x, a, b, vic, 16, '#c86ae0');
    },
  };
}
function sfumatura2(x, a, b, w, h, col) { const n = 12; for (let i = 0; i < n; i++) { const k = (i / (n - 1)) * (col.length - 1), j = Math.min(col.length - 2, Math.floor(k)); R(x, mescola(col[j], col[j + 1], k - j), a, b + (i * h) / n, w, h / n + 1); } }
