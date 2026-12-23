// Livello 5: sala macchine in fiamme.
import { R, sfumatura, cartello, ripeti, ugello, faseGetto, nuovaTela, caso, mescola } from './comune.js';
import { fuoco, falo } from '../sprite.js';

export default function temaServer() {
  const W = 640, H = 270, r = caso(5);
  const fondo = nuovaTela(W, H), f = fondo.getContext('2d');
  sfumatura(f, W, H, [[0, '#2a1738'], [0.35, '#5a2246'], [0.62, '#a03c3c'], [0.82, '#e0713a'], [1, '#ffb35a']]);
  for (let i = 0; i < 16; i++) { // file lontane di armadi
    const x = i * 40 + 4, h = 84 + Math.floor(r() * 4) * 9;
    R(f, '#55203f', x, 214 - h, 32, h); R(f, '#6d2a48', x, 214 - h, 32, 2); R(f, '#6d2a48', x, 214 - h, 2, h);
    for (let y = 214 - h + 8; y < 206; y += 9) { R(f, '#451a38', x + 5, y, 23, 5); if (r() < 0.6) R(f, r() < 0.5 ? '#ffb35a' : '#ff7a5a', x + 7 + Math.floor(r() * 16), y + 2, 2, 1); }
  }
  for (let x = 0; x < W; x += 80) { R(f, '#3a1838', x, 26, 80, 7); R(f, '#4d2145', x, 26, 80, 1); R(f, '#3a1838', x + 34, 0, 4, 26); }

  const medio = nuovaTela(W, H), m = medio.getContext('2d'), led = [], roghi = [];
  const armadio = (x, h) => {
    const y = 224 - h;
    R(m, '#241634', x - 1, y - 1, 50, h + 1); R(m, '#5b4672', x, y, 48, h); R(m, '#7a6096', x, y, 48, 2); R(m, '#7a6096', x, y, 2, h); R(m, '#43325a', x + 45, y, 3, h);
    for (let q = y + 7; q < 214; q += 12) {
      R(m, '#36274a', x + 5, q, 38, 9); R(m, '#4c3a64', x + 5, q, 38, 1);
      for (let k = 0; k < 6; k++) R(m, '#4c3a64', x + 17 + k * 4, q + 3, 2, 4);
      led.push([x + 8, q + 3, Math.floor(r() * 90), ['#7dffa8', '#ffcf3a', '#ff5a5a', '#7ad7ff'][Math.floor(r() * 4)]]);
      led.push([x + 12, q + 3, Math.floor(r() * 90), r() < 0.7 ? '#7dffa8' : '#ff5a5a']);
    }
  };
  [[10, 128], [62, 128], [190, 140], [242, 118], [390, 128], [442, 142], [494, 128]].forEach(([x, h]) => armadio(x, h));
  roghi.push([64, 96], [244, 106], [492, 96]);
  // scrivania del sistemista e cartelli
  cartello(m, 118, 92, ['VIETATO', 'IL DEPLOY', 'DI VENERDÌ'], '#b0283a');
  cartello(m, 300, 104, ['SUL MIO PC', 'FUNZIONA'], '#2a5a8a');
  cartello(m, 556, 100, ['GIORNI SENZA', 'INCIDENTI: 0'], '#2f7a52');
  R(m, '#4a3560', 0, 40, W, 9); R(m, '#6d5488', 0, 40, W, 1); for (let x = 0; x < W; x += 12) R(m, '#33234a', x + 3, 43, 7, 3); // passerella cavi
  for (const [x, l, c] of [[164, 26, '#3f9be8'], [170, 34, '#e8559b'], [376, 40, '#ffcf3a'], [382, 28, '#35c46c'], [600, 44, '#3f9be8']]) { R(m, c, x, 49, 2, l); R(m, mescola(c, '#241634', 0.4), x + 1, 49, 1, l); R(m, '#c9d2ea', x - 1, 49 + l, 4, 5); }

  const vicino = nuovaTela(720, H), v = vicino.getContext('2d');
  for (const x of [80, 440]) { // pilastri
    R(v, '#1f1330', x, 0, 26, 226); R(v, '#33224a', x + 2, 0, 4, 226); R(v, '#170d24', x + 20, 0, 6, 226);
    R(v, '#ffcf3a', x, 176, 26, 14); v.fillStyle = '#1f1330'; for (let i = 0; i < 4; i++) for (let k = 0; k < 14; k++) v.fillRect(x + i * 8 + (13 - k) / 2 | 0, 176 + k, 4, 1);
  }
  for (let i = 0; i < 9; i++) { const x = i * 80, a = 8 + r() * 14; for (let q = 0; q < 80; q++) { const y = 6 + Math.sin((q / 80) * Math.PI) * a; R(v, '#1f1330', x + q, y, 1, 3); } }

  const fiamme = fuoco(), alte = falo();
  return {
    casse: 'cartone',
    /** Fuoco sul fondo delle buche. */
    buca(ctx, x, y, t, tx) { R(ctx, '#2a0f1e', x, y, 16, 46); ctx.drawImage(alte[(Math.floor(t / 5) + tx * 5) % 12], 16, 8, 16, 40, x, y + 8, 16, 40); },
    getto(ctx, v, x, y) {
      ugello(ctx, v, x, y, '#8a5524', '#ff8a24');
      const f = alte[Math.floor(v.t / 3) % 12], [fase, h] = faseGetto(v);
      if (fase === 1) ctx.drawImage(f, x - 8, y - 9 - (v.t % 6 < 3 ? 2 : 0), 16, 11); else if (fase) ctx.drawImage(f, x - 17, y - h + 1, 34, h);
    },
    disegna(ctx, camx, camy, t) {
      ripeti(ctx, fondo, camx, camy, 0.15);
      const fr = Math.floor(t / 5) % 12;
      for (let x = -Math.floor((camx * 0.25) % 64) - 64; x < 480; x += 64) ctx.drawImage(fiamme[(fr + 5) % 12], x, 184);
      const ox = -Math.floor((camx * 0.45) % W);
      ripeti(ctx, medio, camx, camy, 0.45);
      for (let o = ox; o < 480; o += W) {
        for (const l of led) { const x = o + l[0]; if (x > -4 && x < 480 && (t + l[2]) % 90 < 52) { ctx.fillStyle = l[3]; ctx.fillRect(x, l[1], 2, 2); } }
        for (const g of roghi) { const x = o + g[0]; if (x > -64 && x < 480) ctx.drawImage(alte[(fr + g[0]) % 12], x, g[1] - 47); }
      }
      ripeti(ctx, vicino, camx, camy, 0.8);
    },
    tessera(x, tipo, a, b, vic, seme) {
      if (tipo === '=') {
        R(x, '#17111f', a, b, 16, 9); R(x, '#ffe0a0', a, b + 1, 16, 2); R(x, '#d99a3a', a, b + 3, 16, 4); R(x, '#8a5524', a, b + 7, 16, 1);
        R(x, '#5a3416', a + 2, b + 4, 4, 2); R(x, '#5a3416', a + 10, b + 4, 4, 2);
        if (!vic.sx) R(x, '#17111f', a, b, 1, 9); if (!vic.dx) R(x, '#17111f', a + 15, b, 1, 9);
        return;
      }
      if (tipo === 'H') {
        R(x, '#7388cc', a, b, 16, 16); R(x, '#26315a', a + 1, b + 3, 14, 4); R(x, '#26315a', a + 1, b + 10, 14, 4); R(x, seme % 3 ? '#7dffa8' : '#ff5a5a', a + 3, b + 4, 2, 2); R(x, seme % 2 ? '#ffcf3a' : '#7dffa8', a + 3, b + 11, 2, 2); R(x, '#93a6e6', a + 8, b + 4, 5, 1); R(x, '#93a6e6', a + 8, b + 11, 5, 1);
        if (!vic.su) { R(x, '#17111f', a, b, 16, 1); R(x, '#f2f5ff', a, b + 1, 16, 2); }
        if (!vic.sx) { R(x, '#17111f', a, b, 1, 16); R(x, '#b4c4fa', a + 1, b + 1, 1, 15); } if (!vic.dx) R(x, '#17111f', a + 15, b, 1, 16);
        return;
      }
      if (!vic.su) {
        R(x, '#5e5280', a, b, 16, 16); R(x, '#17111f', a, b, 16, 1); R(x, '#e4d6f4', a, b + 1, 16, 2); R(x, '#a290c4', a, b + 3, 16, 1);
        R(x, '#483d68', a, b + 12, 16, 4); R(x, '#362c52', a + (seme % 2 ? 15 : 7), b + 4, 1, 12); R(x, '#7a6ca0', a + 3, b + 7, 2, 2); R(x, '#7a6ca0', a + 11, b + 7, 2, 2);
      } else {
        R(x, '#2c2346', a, b, 16, 16); R(x, '#382d56', a, b + 3, 16, 4); R(x, '#241c3a', a, b + 12, 16, 2);
        if (seme % 4 === 0) { R(x, '#3f9be8', a, b + 9, 16, 1); } else if (seme % 4 === 1) R(x, '#b8487c', a, b + 1, 16, 1); else if (seme % 7 === 0) R(x, '#ffcf3a', a + 6, b + 4, 2, 2);
      }
      if (!vic.sx) { R(x, '#17111f', a, b, 1, 16); R(x, '#8f7fb4', a + 1, b + 3, 1, 13); }
      if (!vic.dx) { R(x, '#17111f', a + 15, b, 1, 16); }
    },
  };
}
