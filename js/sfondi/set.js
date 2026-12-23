// Livello 4: il set fotografico, tra fondali, luci e cavi.
import { R, T, sfumatura, cartello, ripeti, bordi, ugello, faseGetto, cerchio, nuovaTela, caso, mescola, scrivi } from './comune.js';

export default function temaSet() {
  const W = 640, H = 270, r = caso(44);
  const fondo = nuovaTela(W, H), f = fondo.getContext('2d');
  sfumatura(f, W, H, [[0, '#0e1c30'], [0.4, '#14344c'], [0.75, '#1f5a68'], [1, '#3a8a86']]);
  for (let x = 0; x < W; x += 32) { R(f, '#0c1828', x, 0, 1, 226); for (let y = 16; y < 220; y += 24) R(f, '#1a3c54', x + ((y / 24) % 2 ? 16 : 0), y, 14, 1); }
  for (const [x, c, l] of [[70, '#ffe9a0', 90], [250, '#ff9cc0', 80], [430, '#9ae4ff', 96], [580, '#ffe9a0', 76]]) { f.globalAlpha = 0.13; for (let k = 0; k < 200; k++) R(f, c, x - k * l / 400 - 5, 26 + k, 10 + k * l / 200, 1); f.globalAlpha = 0.16; for (let k = 0; k < 200; k++) R(f, c, x - k * l / 800 - 3, 26 + k, 6 + k * l / 400, 1); f.globalAlpha = 1; R(f, '#0c1828', x - 9, 10, 18, 16); R(f, c, x - 6, 24, 12, 3); }
  R(f, '#0c1828', 0, 6, W, 5); for (let x = 0; x < W; x += 10) { R(f, '#0c1828', x, 0, 2, 8); }
  // --- medio: fondali di cartone, softbox, cavalletti
  const medio = nuovaTela(W, H), m = medio.getContext('2d');
  const fondale = (x, y, w, h, fai) => { R(m, '#8a5a34', x - 5, y - 6, w + 10, 6); R(m, '#c98a4b', x - 5, y - 6, w + 10, 1); R(m, '#17111f', x - 1, y, w + 2, h + 1); m.save(); m.beginPath(); m.rect(x, y, w, h); m.clip(); fai(x, y, w, h); m.restore(); for (const a of [x - 4, x + w + 1]) R(m, '#5a4a5c', a, y - 6, 3, 230 - y); };
  fondale(20, 70, 124, 142, (x, y, w, h) => { // spiaggia finta
    for (let i = 0; i < 10; i++) R(m, mescola('#4ac0f0', '#d0f4f0', i / 9), x, y + i * 7, w, 7); cerchio(m, '#fff3a0', x + 94, y + 24, 11); R(m, '#2a94c4', x, y + 70, w, 26); for (let i = 0; i < 9; i++) R(m, '#a0e8f0', x + (i * 37) % 110, y + 74 + (i % 4) * 6, 12, 1); R(m, '#f4d898', x, y + 94, w, h);
    for (let k = 0; k < 66; k++) R(m, k % 6 ? '#a8703c' : '#7d4e28', x + 34 + Math.sin(k * 0.03) * 8, y + 106 - k, 6, 1); for (const [a, b] of [[-24, 8], [-16, -6], [6, -10], [18, 2], [14, 12]]) for (let k = 0; k < 10; k++) R(m, k % 3 ? '#35a45c' : '#7ddc8a', x + 44 + a * (k / 9), y + 40 + b * (k / 9) + k * k * 0.08, 7 - k * 0.4, 3); T(m, '#ff5a5a', x + 78, y + 104, 30, 7); R(m, '#fff', x + 84, y + 104, 5, 7); R(m, '#fff', x + 96, y + 104, 5, 7); });
  const luce = (x, y, c) => { R(m, '#5a6078', x + 14, y + 24, 3, 200 - y); for (const a of [-12, 12]) for (let k = 0; k < 24; k++) R(m, '#5a6078', x + 15 + (a * k) / 24, 200 + k, 2, 1); T(m, '#17111f', x - 4, y - 4, 40, 34); T(m, '#3a3e54', x - 3, y - 3, 38, 32); R(m, c, x, y, 32, 26); R(m, '#ffffff', x + 4, y + 4, 24, 18); R(m, mescola(c, '#ffffff', 0.5), x + 15, y, 1, 26); R(m, mescola(c, '#ffffff', 0.5), x, y + 12, 32, 1); };
  luce(172, 88, '#ffe9a0');
  fondale(236, 60, 96, 152, (x, y, w, h) => { R(m, '#e8557a', x, y, w, h); for (let i = 0; i < 7; i++) R(m, i % 2 ? '#e8557a' : '#f47a98', x + i * 14, y, 14, h); R(m, '#c43a60', x, y + h - 16, w, 16); for (const [a, b] of [[14, 20], [60, 34], [30, 66], [70, 84]]) cerchio(m, '#ffd0dc', x + a, y + b, 6); });
  // macchina fotografica sul cavalletto
  for (const a of [-16, 0, 16]) for (let k = 0; k < 74; k++) R(m, '#3a3e54', 372 + (a * k) / 74, 150 + k, 3, 1); T(m, '#17111f', 348, 118, 50, 32); T(m, '#454a62', 349, 119, 48, 30); R(m, '#6b7393', 349, 119, 48, 3); T(m, '#454a62', 362, 111, 20, 10); cerchio(m, '#17111f', 373, 135, 12); cerchio(m, '#2f8fc4', 373, 135, 8); cerchio(m, '#a0e8ff', 370, 132, 2); R(m, '#ff3b4a', 390, 124, 3, 3);
  fondale(420, 78, 110, 134, (x, y, w, h) => { R(m, '#35c46c', x, y, w, h); for (let i = 0; i < 6; i++) R(m, '#2fb060', x, y + i * 24 + 12, w, 10); scrivi(m, 'QUI METTIAMO', x + w / 2, y + 50, { al: 'centro', colore: '#1a6a3c', bordo: null }); scrivi(m, 'LE DOLOMITI', x + w / 2, y + 62, { al: 'centro', colore: '#1a6a3c', bordo: null }); });
  luce(560, 104, '#9ae4ff'); cartello(m, 172, 44, ['SILENZIO', 'SI GIRA'], '#b0283a');
  // sedia da regista
  for (const [a, b, c, d] of [[608, 176, 632, 222], [632, 176, 608, 222]]) for (let k = 0; k < 46; k++) R(m, '#a8703c', a + ((c - a) * k) / 46, b + ((d - b) * k) / 46, 3, 1); R(m, '#17111f', 606, 148, 30, 14); scrivi(m, 'BOSS', 621, 151, { al: 'centro', colore: '#fff', bordo: null }); R(m, '#e8393b', 604, 174, 34, 5); R(m, '#a8703c', 604, 146, 3, 30); R(m, '#a8703c', 634, 146, 3, 30);
  // --- vicino: americana con i fari
  const vicino = nuovaTela(720, H), v = vicino.getContext('2d');
  R(v, '#2a3048', 0, 24, 720, 3); R(v, '#2a3048', 0, 38, 720, 3); R(v, '#59607c', 0, 24, 720, 1); for (let x = 0; x < 720; x += 16) for (let k = 0; k < 14; k++) R(v, '#3a4260', x + (x / 16 % 2 ? k : 14 - k), 26 + k, 2, 1);
  for (const [x, c] of [[60, '#ffe9a0'], [230, '#ff9cc0'], [390, '#9ae4ff'], [560, '#ffe9a0'], [664, '#ff9cc0']]) { R(v, '#17111f', x + 6, 41, 4, 5); T(v, '#17111f', x - 3, 45, 22, 20); T(v, '#3a4260', x - 2, 46, 20, 16); R(v, c, x, 60, 16, 4); R(v, '#fff', x + 3, 60, 10, 2); }
  for (const x of [150, 500]) { R(v, '#1f2a40', x, 0, 20, 226); R(v, '#33425e', x + 2, 0, 4, 226); R(v, '#141c2c', x + 15, 0, 5, 226); for (let y = 90; y < 220; y += 40) { R(v, '#e8c83a', x, y, 20, 3); } }
  for (let i = 0; i < 6; i++) for (let q = 0; q < 120; q++) R(v, '#141c2c', i * 120 + q, 66 + Math.sin((q / 120) * Math.PI) * (12 + (i * 7) % 16), 1, 2);

  return {
    casse: 'baule', velo: 'rgba(12,14,36,0.28)', aria: { colori: ['#ffe9a0', '#c8e4f0'] },
    disegna(ctx, camx, camy, t) {
      ripeti(ctx, fondo, camx, camy, 0.15); ripeti(ctx, medio, camx, camy, 0.45);
      for (let o = -Math.floor((camx * 0.45) % W); o < 480; o += W) if (t % 50 < 26) { cerchio(ctx, '#ff3b4a', o + 391, 125, 2); }
      ripeti(ctx, vicino, camx, camy, 0.8);
    },
    /** Bagno di sviluppo della camera oscura. */
    buca(ctx, x, y, t, tx) {
      R(ctx, '#2a0610', x, y, 16, 46); const o = Math.round(Math.sin(t * 0.07 + tx * 0.8) * 1.5); R(ctx, '#ff5a4a', x, y + 20 + o, 16, 2); R(ctx, '#c4182e', x, y + 22 + o, 16, 24); R(ctx, '#8a0f22', x, y + 34 + o, 16, 12);
      const k = (t + tx * 23) % 60; if (k < 40) { R(ctx, '#ff9c8a', x + ((tx * 7) % 12), y + 42 - k * 0.5, 3, 3); }
      if (tx % 3 === 0) { R(ctx, '#ffe4d8', x + 2, y + 17 + o, 11, 7); R(ctx, '#5a3a4a', x + 3, y + 18 + o, 9, 4); }
    },
    /** Colonna di luce dei flash a terra. */
    getto(ctx, v, x, y, t) {
      ugello(ctx, v, x, y, '#6a5a2a', '#ffe14a'); const [fase, h] = faseGetto(v); if (!fase) return;
      if (fase === 1) { if (v.t % 8 < 4) { R(ctx, '#ffe14a', x - 5, y - 9, 10, 7); R(ctx, '#ffffff', x - 2, y - 12, 4, 10); } return; }
      const q = t % 6 < 3 ? 2 : 0; R(ctx, '#ffcf3a', x - 13 - q, y - h, 26 + q * 2, h - 2); R(ctx, '#fff3a0', x - 10, y - h, 20, h - 2); R(ctx, '#ffffff', x - 5, y - h, 10, h - 2);
    },
    tessera(x, tipo, a, b, vic, seme) {
      if (tipo === '=') { // americana
        R(x, '#17111f', a, b, 16, 9); R(x, '#f4f6ff', a, b + 1, 16, 2); R(x, '#9aa4c4', a, b + 3, 16, 1); R(x, '#6b7393', a, b + 6, 16, 2); for (let k = 0; k < 3; k++) { R(x, '#c9d2ea', a + 2 + k, b + 3 + k, 2, 1); R(x, '#c9d2ea', a + 12 - k, b + 3 + k, 2, 1); } bordi(x, a, b, vic, 9); return;
      }
      if (tipo === 'H') { // flight case
        R(x, '#3f4460', a, b, 16, 16); R(x, '#565c7c', a + 2, b + 2, 12, 5); R(x, '#2a2e42', a, b + 14, 16, 2); R(x, '#c9d2ea', a, b + 7, 16, 1); R(x, '#8d95b5', a, b + 8, 16, 1); if (seme % 2) { R(x, '#ffcf3a', a + 6, b + 5, 4, 6); R(x, '#8a5a10', a + 7, b + 8, 2, 2); }
        if (!vic.su) { R(x, '#17111f', a, b, 16, 1); R(x, '#f4f6ff', a, b + 1, 16, 2); } bordi(x, a, b, vic, 16, '#c9d2ea'); return;
      }
      if (!vic.su) {
        R(x, '#4a4668', a, b, 16, 16); R(x, '#17111f', a, b, 16, 1); R(x, '#f0e6d0', a, b + 1, 16, 2); R(x, '#b8a88c', a, b + 3, 16, 1); R(x, '#5c587c', a, b + 4, 16, 3); R(x, '#35324e', a, b + 13, 16, 3); if (seme % 11 === 0) { R(x, '#ff5a8a', a + 3, b + 1, 9, 2); } R(x, '#35324e', a + ((seme * 7) % 16), b + 4, 1, 9);
      } else {
        R(x, '#26243a', a, b, 16, 16); R(x, '#302e48', a, b + 3, 16, 4); if (seme % 4 === 0) { R(x, '#17111f', a, b + 8, 16, 3); R(x, '#4a4668', a, b + 8, 16, 1); } else if (seme % 7 === 0) R(x, '#e8c83a', a + 4, b + 6, 5, 1);
      }
      bordi(x, a, b, vic, 16, '#8a84ac');
    },
  };
}
