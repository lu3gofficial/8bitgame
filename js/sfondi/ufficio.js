// Livello 1: sala riunioni e corridoi, venerdì mattina.
import { R, T, sfumatura, cartello, ripeti, bordi, ugello, faseGetto, cerchio, nuovaTela, caso, scrivi } from './comune.js';

export default function temaUfficio() {
  const W = 640, H = 270, r = caso(11);
  // --- lontano: la città dalle finestre
  const fondo = nuovaTela(W, H), f = fondo.getContext('2d');
  sfumatura(f, W, H, [[0, '#4f9fdc'], [0.45, '#8fd0ee'], [0.72, '#ffe6b8'], [1, '#ffd09a']]);
  cerchio(f, '#fff3c4', 470, 84, 17); cerchio(f, '#ffffff', 470, 84, 12);
  for (const [x, y, l] of [[60, 60, 44], [210, 90, 60], [360, 52, 50], [560, 104, 46]]) { R(f, '#d8f0fa', x, y, l, 6); R(f, '#ffffff', x + 8, y - 5, l - 20, 6); R(f, '#ffffff', x + 16, y - 9, l - 34, 5); }
  for (const [strato, col, luce, base] of [[0, '#8fb0cc', '#b4d0e2', 132], [1, '#6d8fb4', '#ffe9b0', 104]]) for (let x = -6; x < W; ) {
    const w = 24 + Math.floor(r() * 26), h = base - 60 + Math.floor(r() * 56);
    R(f, col, x, 224 - h, w, h); R(f, luce, x, 224 - h, w, 1);
    for (let y = 224 - h + 6; y < 214; y += 8) for (let q = 4; q < w - 4; q += 6) if (r() < (strato ? 0.42 : 0.25)) R(f, luce, x + q, y, 3, 4);
    x += w + (strato ? 3 : 1);
  }
  // --- medio: parete dell'agenzia con vetrate
  const medio = nuovaTela(W, H), m = medio.getContext('2d');
  R(m, '#e6cfa8', 0, 0, W, 34); R(m, '#c9a97c', 0, 32, W, 3); R(m, '#e6cfa8', 0, 168, W, 56); R(m, '#fff0d2', 0, 168, W, 2); R(m, '#b98f62', 0, 212, W, 12); R(m, '#d8b184', 0, 212, W, 1);
  for (let x = 0; x < W; x += 80) { R(m, '#f3e2c2', x, 34, 7, 134); R(m, '#b98f62', x + 7, 34, 2, 134); R(m, '#f3e2c2', x, 96, 80, 4); R(m, '#b98f62', x, 100, 80, 1); }
  const parete = (x, w) => { R(m, '#dcc096', x, 34, w, 134); R(m, '#efd9b2', x, 34, 2, 134); R(m, '#b98f62', x + w - 2, 34, 2, 134); };
  parete(80, 162); parete(330, 150); parete(558, 82);
  // sala riunioni di vetro
  R(m, '#8a6a4c', 92, 60, 138, 108); R(m, '#9adbe4', 96, 64, 130, 104); R(m, '#c4f0f2', 96, 64, 130, 3); for (let i = 0; i < 5; i++) for (let k = 0; k < 40; k++) R(m, '#b4e6ea', 108 + i * 26 + k, 164 - k * 2, 6, 2);
  R(m, '#5e4a5c', 112, 146, 98, 5); R(m, '#7a627a', 112, 145, 98, 1); for (const x of [120, 196]) R(m, '#5e4a5c', x, 151, 4, 17);
  for (const [x, c] of [[122, '#e8555b'], [146, '#3f9be8'], [170, '#35a46c'], [194, '#ffb52e']]) { T(m, c, x, 130, 14, 16); T(m, '#4a3a4c', x + 3, 119, 8, 9); }
  R(m, '#ffffff', 134, 76, 54, 32); R(m, '#8a6a4c', 134, 108, 54, 2); for (let i = 0; i < 6; i++) R(m, i === 5 ? '#e8555b' : '#3f9be8', 140 + i * 8, 102 - [6, 10, 9, 15, 18, 4][i], 5, [6, 10, 9, 15, 18, 4][i]); // il fatturato
  cartello(m, 252, 60, ['QUESTA CALL', 'POTEVA ESSERE', 'UNA MAIL'], '#3a5f9c');
  // bacheca, orologio, macchina del caffè
  R(m, '#8a5a34', 342, 56, 74, 50); R(m, '#d9a566', 345, 59, 68, 44); for (const [x, y, c] of [[350, 64, '#ffe14a'], [366, 62, '#ff9cc8'], [383, 66, '#9ae6a0'], [354, 82, '#ffffff'], [374, 84, '#8ad8ff'], [394, 80, '#ffe14a']]) { R(m, c, x, y, 13, 13); R(m, '#e8393b', x + 6, y, 2, 2); R(m, '#8a6a4c', x + 2, y + 5, 8, 1); R(m, '#8a6a4c', x + 2, y + 8, 6, 1); }
  cerchio(m, '#5e4a5c', 446, 76, 15); cerchio(m, '#fff8e6', 446, 76, 13); R(m, '#5e4a5c', 445, 66, 2, 11); R(m, '#5e4a5c', 446, 76, 8, 2); for (const [a, b] of [[0, -11], [10, 0], [0, 10], [-11, 0]]) R(m, '#e8393b', 446 + a, 76 + b, 1, 2);
  R(m, '#7d4a3a', 432, 172, 42, 40); R(m, '#a8674c', 432, 172, 42, 2); R(m, '#3a3648', 438, 138, 30, 34); R(m, '#565268', 438, 138, 30, 3); R(m, '#e8393b', 441, 145, 24, 5); R(m, '#17111f', 444, 156, 18, 12); R(m, '#fff', 449, 162, 7, 6);
  for (const x of [300, 500]) { R(m, '#a8532e', x, 194, 20, 18); R(m, '#d0703e', x, 194, 20, 4); for (const [a, b, l] of [[-8, 150, 9], [4, 138, 10], [16, 148, 9], [-3, 164, 8], [14, 170, 9]]) { for (let k = 0; k < l * 2; k++) R(m, k % 5 ? '#3f9a58' : '#7dd48a', x + a + Math.abs(k - l) * 0.4, b + k, l - Math.abs(k - l) * 0.7, 1); } R(m, '#2f6f43', x + 9, 160, 2, 34); }
  cartello(m, 566, 62, ['PAGAMENTI', 'A 90 GIORNI'], '#b0283a');
  R(m, '#7d5a3c', 574, 118, 48, 94); R(m, '#a87c52', 577, 121, 42, 91); R(m, '#7d5a3c', 580, 126, 36, 30); R(m, '#bfeaf0', 582, 128, 32, 26); R(m, '#ffcf3a', 612, 170, 4, 5); scrivi(m, 'CEO', 598, 137, { al: 'centro', colore: '#3a5f9c', bordo: null });
  // --- vicino: colonne e lampade
  const vicino = nuovaTela(720, H), v = vicino.getContext('2d');
  for (const x of [120, 500]) { R(v, '#7a5a78', x, 0, 28, 226); R(v, '#9c7a98', x + 2, 0, 5, 226); R(v, '#5c4260', x + 21, 0, 7, 226); R(v, '#5c4260', x - 4, 0, 36, 12); R(v, '#5c4260', x - 3, 212, 34, 14); }
  scrivi(v, 'LU3G', 514, 120, { al: 'centro', colore: '#ffe9b0', bordo: '#5c4260', grassetto: true });
  for (const x of [30, 270, 400, 640]) { R(v, '#5c4260', x + 13, 0, 2, 30); for (let k = 0; k < 9; k++) R(v, k < 2 ? '#c87848' : '#e89a54', x + 9 - k, 30 + k, 10 + k * 2, 1); R(v, '#fff3c4', x + 2, 39, 24, 3); }

  return {
    casse: 'cartone', velo: 'rgba(38,22,62,0.3)', aria: { colori: ['#fff3c4', '#ffffff'] },
    disegna(ctx, camx, camy, t) {
      ripeti(ctx, fondo, camx, camy, 0.15); ripeti(ctx, medio, camx, camy, 0.45);
      for (let o = -Math.floor((camx * 0.45) % W); o < 480; o += W) for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i * 9) % 36; R(ctx, '#ffffff', o + 451 + Math.sin(k * 0.3) * 2, 158 - k * 0.5, 2, 2); } // il caffè fuma
      ripeti(ctx, vicino, camx, camy, 0.8);
    },
    /** Tritadocumenti in fondo alle buche. */
    buca(ctx, x, y, t, tx) {
      R(ctx, '#2a1c38', x, y, 16, 46); R(ctx, '#4a3a5c', x, y + 30, 16, 16);
      const k = (t >> 1) % 8; for (let i = 0; i < 2; i++) for (let j = 0; j < 7; j++) { const a = (i * 8 + (i % 2 ? k : 8 - k) + tx * 3) % 16; R(ctx, i % 2 ? '#c9d2ea' : '#8d95b5', x + Math.min(a, 15 - (j >> 1)), y + 36 - j, Math.max(1, (7 - j) >> 1), 1); }
      R(ctx, '#e8393b', x, y + 36, 16, 2);
      for (let i = 0; i < 3; i++) { const q = (t * 0.6 + i * 17 + tx * 11) % 34; R(ctx, '#fff8e6', x + ((i * 6 + tx * 5) % 13), y + 32 - q * 0.8, 2, 6); }
    },
    /** Vapore della macchina del caffè. */
    getto(ctx, v, x, y) {
      ugello(ctx, v, x, y, '#7d4a3a', '#ffffff'); const [fase, h] = faseGetto(v); if (!fase) return;
      const n = fase === 1 ? 3 : 14;
      for (let i = 0; i < n; i++) { const k = ((v.t * 2.4 + i * 13) % h) / h, l = fase === 1 ? 3 : 6 + k * 11, a = x + Math.sin(v.t * 0.5 + i * 2.3) * (1 + k * 5); R(ctx, k > 0.7 ? '#c4e4f4' : i % 3 ? '#ffffff' : '#e4f4ff', a - l / 2, y - 3 - k * h, l, 5); }
    },
    tessera(x, tipo, a, b, vic, seme) {
      if (tipo === '=') {
        R(x, '#17111f', a, b, 16, 9); R(x, '#fff0c8', a, b + 1, 16, 2); R(x, '#c8834a', a, b + 3, 16, 4); R(x, '#8a5230', a, b + 7, 16, 1); R(x, '#a8683a', a + (seme % 9), b + 5, 6, 1);
        bordi(x, a, b, vic, 9); return;
      }
      if (tipo === 'H') { // schedario
        R(x, '#3f8a94', a, b, 16, 16); R(x, '#2b626c', a, b + 14, 16, 2); R(x, '#62b4ba', a + 1, b + 1, 14, 1); R(x, '#fff8e6', a + 5, b + 4, 6, 3); R(x, '#17111f', a + 4, b + 9, 8, 2); R(x, '#c9d2ea', a + 4, b + 9, 8, 1);
        if (!vic.su) { R(x, '#17111f', a, b, 16, 1); R(x, '#c4f0ee', a, b + 1, 16, 2); } bordi(x, a, b, vic, 16, '#8ad4d8'); return;
      }
      if (!vic.su) { // parquet
        R(x, '#b06c40', a, b, 16, 16); R(x, '#17111f', a, b, 16, 1); R(x, '#ffdca4', a, b + 1, 16, 2); R(x, '#d8945a', a, b + 3, 16, 3); R(x, '#8a4e30', a, b + 11, 16, 5); R(x, '#8a4e30', a + ((seme * 5) % 16), b + 3, 1, 8); R(x, '#c47c4a', a + 2, b + 8, 9, 1);
      } else {
        R(x, '#5c3a48', a, b, 16, 16); R(x, '#6e4854', a, b + 2, 16, 4); R(x, '#4a2e3e', a, b + 12, 16, 2);
        if (seme % 5 === 0) R(x, '#8a5a5c', a + 4, b + 7, 8, 3); else if (seme % 7 === 0) { R(x, '#c9a97c', a, b + 9, 16, 2); }
      }
      bordi(x, a, b, vic, 16, '#d8945a');
    },
  };
}
