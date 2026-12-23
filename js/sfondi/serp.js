// Livello 3: la montagna dei risultati di ricerca. Lo sfondo cambia salendo: dalla nebbia alle stelle.
import { R, T, sfumatura, ripeti, bordi, ugello, faseGetto, cerchio, nuovaTela, caso, mescola, scrivi } from './comune.js';

export default function temaSerp() {
  const W = 640, H = 270, r = caso(33), ALTO = 460;
  // --- lontano: cielo alto quasi due schermi, con le montagne in basso
  const fondo = nuovaTela(W, ALTO), f = fondo.getContext('2d');
  sfumatura(f, W, ALTO, [[0, '#101a4a'], [0.3, '#2a4a9c'], [0.55, '#4a9ad0'], [0.78, '#a8e0e8'], [1, '#e8f8f0']]);
  for (let i = 0; i < 70; i++) R(f, r() < 0.3 ? '#ffe9b0' : '#ffffff', r() * W, r() * 150, r() < 0.2 ? 2 : 1, 1);
  const B = ALTO - 46;
  for (const [n, h0, c, l] of [[5, 190, '#7ab0d4', '#e8f8ff'], [7, 130, '#5a8cc0', '#d4f0ff']]) for (let i = 0; i < n; i++) {
    const w = W / n, cx = i * w + w / 2, h = h0 - Math.floor(r() * 50);
    for (let k = 0; k < h; k++) { const s = Math.round((k * w * 0.62) / h + Math.sin(k * 0.5) * 2); R(f, k < h * 0.3 + Math.sin(k + i) * 4 ? l : c, cx - s, B - h + k, s * 2, 1); R(f, k < h * 0.3 ? '#ffffff' : mescola(c, '#ffffff', 0.18), cx - s, B - h + k, s * 0.7, 1); }
  }
  R(f, '#cfeef4', 0, B, W, 46);
  // --- medio: risultati di ricerca appesi alla roccia (si ripete anche in verticale)
  const MH = 300, medio = nuovaTela(W, MH), m = medio.getContext('2d');
  const risultato = (x, y, titolo, sito, l = 118) => {
    T(m, '#23407c', x - 1, y - 1, l + 2, 48); T(m, '#ffffff', x, y, l, 46); cerchio(m, '#c4dcf0', x + 10, y + 9, 4); scrivi(m, sito, x + 18, y + 6, { colore: '#3c8a54', bordo: null });
    scrivi(m, titolo, x + 6, y + 18, { colore: '#2444c0', bordo: null }); R(m, '#b4bccc', x + 6, y + 31, l - 16, 2); R(m, '#b4bccc', x + 6, y + 36, l - 40, 2);
  };
  risultato(14, 30, 'COME ESSERE PRIMI', 'GURU.SEO', 126); risultato(172, 96, 'PRIMI SUBITO GRATIS', 'TRUFFA.WEB', 128); risultato(330, 20, 'PAGINA NON TROVATA', '404.IT', 126); risultato(486, 88, '10 TRUCCHI (N. 7!)', 'CLICCAMI.QUI', 124);
  risultato(60, 190, 'KEYWORD KEYWORD', 'KEYWORD.IT', 112); risultato(242, 226, 'IL TUO CONCORRENTE', 'SEMPRE.LUI', 124); risultato(420, 182, 'SITO DEL 2003', 'GIF-ANIMATE.IT', 116);
  for (let i = 0; i < 12; i++) { const x = r() * 600, y = r() * 280; for (const [a, b, l] of [[8, 0, 20], [2, 4, 38], [0, 8, 46]]) { m.fillStyle = 'rgba(255,255,255,.55)'; m.fillRect(Math.round(x + a), Math.round(y + b), l, 4); } }
  // --- vicino: grafici di posizionamento e corde da scalata
  const VH = 320, vicino = nuovaTela(720, VH), v = vicino.getContext('2d');
  for (const x of [96, 470]) { for (let y = 0; y < VH; y += 8) { R(v, '#c87a3a', x, y, 3, 5); R(v, '#8a4a28', x, y + 5, 3, 3); } }
  for (const [x, y, t, c] of [[250, 60, '1°', '#ffcf3a'], [620, 190, '10°', '#8d95b5']]) { R(v, '#5a4a6c', x, y, 3, 74); for (let k = 0; k < 20; k++) R(v, k % 2 ? c : mescola(c, '#ffffff', 0.25), x + 3, y + k, 34 - Math.abs(10 - k) * 0.6, 1); scrivi(v, t, x + 18, y + 7, { al: 'centro', colore: '#2a1738', bordo: null, grassetto: true }); }
  const vert = (ctx, tela, camx, camy, kx, ky) => { const y0 = (((-camy * ky) % tela.height) + tela.height) % tela.height - tela.height; for (let y = Math.floor(y0); y < 270; y += tela.height) if (y + tela.height > 0) { let x = -Math.floor((camx * kx) % tela.width); while (x < 480) { ctx.drawImage(tela, x, y); x += tela.width; } } };

  return {
    casse: 'ghiaccio', velo: 'rgba(16,20,66,0.34)', aria: { colori: ['#ffffff', '#e4f4ff'], scende: true },
    disegna(ctx, camx, camy, t) {
      const salita = Math.min(ALTO - H, -camy * 0.16); let x = -Math.floor((camx * 0.15) % W); while (x < 480) { ctx.drawImage(fondo, x, Math.round(-(ALTO - H) + Math.max(0, salita))); x += W; }
      vert(ctx, medio, camx + t * 0.05, camy, 0.45, 0.4); vert(ctx, vicino, camx, camy, 0.8, 0.7);
    },
    /** La nebbia della "pagina 2": chi ci cade non lo trova più nessuno. */
    buca(ctx, x, y, t, tx) {
      R(ctx, '#1c2a5c', x, y, 16, 46);
      for (let j = 0; j < 6; j++) { const s = Math.sin(t * 0.04 + tx * 0.9 + j * 1.7) * 5; R(ctx, ['#2f4a8c', '#4a6cb0', '#7a9cd4', '#a8c4ec', '#cfe0f8', '#ffffff'][j], x, y + 12 + j * 5 + s, 16, 34 - j * 5); }
      if (tx % 5 === 0) scrivi(ctx, '2', x + 5, y + 30 + Math.sin(t * 0.05) * 3, { colore: '#4a6cb0', bordo: null });
    },
    /** Geyser di clic. */
    getto(ctx, v, x, y) {
      ugello(ctx, v, x, y, '#2a5a8a', '#5ae0ff'); const [fase, h] = faseGetto(v); if (!fase) return;
      if (fase === 2) { R(ctx, '#5ac8ff', x - 8, y - h, 16, h - 2); R(ctx, '#c4f4ff', x - 5, y - h, 9, h - 2); }
      for (let i = 0; i < (fase === 1 ? 2 : 6); i++) { const k = (v.t * 2.2 + i * 11) % h, a = x - 9 + ((i * 7) % 15), b = y - 9 - k; for (let j = 0; j < 7; j++) R(ctx, '#17111f', a, b + j, Math.min(j + 2, 7), 1); for (let j = 1; j < 6; j++) R(ctx, '#ffffff', a + 1, b + j, Math.min(j, 5), 1); }
    },
    tessera(x, tipo, a, b, vic, seme, tx) {
      if (tipo === '=') { // barra di ricerca
        R(x, '#17111f', a, b, 16, 9); R(x, '#ffffff', a, b + 1, 16, 6); R(x, '#a8b8d4', a, b + 6, 16, 2); if (!vic.sx) { R(x, '#4a7ae0', a + 4, b + 2, 3, 3); R(x, '#fff', a + 5, b + 3, 1, 1); R(x, '#4a7ae0', a + 7, b + 5, 1, 1); } else if (vic.dx) R(x, '#c4cede', a, b + 3, 11, 1); else R(x, '#e8393b', a + 9, b + 2, 3, 3);
        bordi(x, a, b, vic, 9); return;
      }
      if (tipo === 'H') { // annuncio sponsorizzato
        R(x, '#ffc83a', a, b, 16, 16); R(x, '#e09a1e', a, b + 13, 16, 3); R(x, '#fff0a8', a + 1, b + 1, 14, 2); T(x, '#ffffff', a + 2, b + 4, 12, 8); scrivi(x, 'AD', a + 8, b + 5, { al: 'centro', colore: '#2a7a4c', bordo: null });
        if (!vic.su) { R(x, '#17111f', a, b, 16, 1); R(x, '#fffbe0', a, b + 1, 16, 2); } bordi(x, a, b, vic, 16, '#fff0a8'); return;
      }
      if (!vic.su) { // neve su roccia
        R(x, '#4a6ab0', a, b, 16, 16); R(x, '#17111f', a, b, 16, 1); R(x, '#ffffff', a, b + 1, 16, 4); for (let i = 0; i < 4; i++) R(x, '#ffffff', a + i * 4, b + 5, 3, 1 + ((seme * 3 + i * 5) % 4)); R(x, '#c4e0f8', a, b + 4, 16, 1); R(x, '#3a5494', a, b + 13, 16, 3);
      } else {
        R(x, '#2f4684', a, b, 16, 16); R(x, '#3a5494', a, b + 2, 16, 3); R(x, '#263a70', a, b + 13, 16, 2);
        const q = seme % 9; if (q === 0) R(x, '#6a8ce0', a + 2, b + 6, 11, 2); else if (q === 1) R(x, '#4a9a74', a + 2, b + 6, 8, 2); else if (q < 5) R(x, '#4f6cb0', a + 1, b + 7 + (q % 3), 12, 1);
      }
      bordi(x, a, b, vic, 16, '#8ab4ec');
    },
  };
}
