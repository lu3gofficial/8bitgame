// ARMI: spari, granate, raggi, esplosioni e danni.
import { ARMI, GRANATA } from './dati/armi.js';
import { DIREZIONI, colpo, razzo, COLORI_ARMA } from './sprite.js';
import { disegna } from './pixel.js';
import { dentro, tocca, ARREDO } from './fisica.js';
import { audio } from './audio.js';

const RAD = Math.PI / 180;

/** Fa partire un colpo da (x,y) nella direzione data. dir = 1 destra, -1 sinistra. */
export function spara(m, tipo, x, y, verso, dir) {
  const a = ARMI[tipo], ang = DIREZIONI[verso] * RAD;
  audio.suona(a.suono);
  if (a.bossolo) m.effetti.bossolo(x - Math.cos(ang) * dir * 12, y - Math.sin(ang) * 8, dir, a.bossolo);
  if (a.raggio) return raggio(m, a, x, y, Math.cos(ang) * dir, Math.sin(ang));
  const n = a.quanti || 1;
  for (let i = 0; i < n; i++) {
    let g = ang + (n > 1 ? (i / (n - 1) - 0.5) * a.ventaglio : 0);
    if (a.dispersione) g += (Math.random() - 0.5) * 2 * a.dispersione;
    const vx = Math.cos(g) * a.velocita * dir, vy = Math.sin(g) * a.velocita;
    let spr;
    if (tipo === 'graffettatrice') spr = colpo(verso === 'su' || verso === 'giu' ? 'graffettaV' : verso === 'avanti' ? 'graffetta' : 'graffettaD');
    else if (tipo === 'postit') spr = colpo('postit' + (m.contaPostit = ((m.contaPostit || 0) + 1) % 3));
    else if (tipo === 'puntine') spr = colpo('puntina'); else if (tipo === 'toner') spr = razzo(verso); else spr = colpo('cannonata');
    m.colpi.push({ x, y, vx, vy, w: 8, h: 8, danno: a.danno, vita: a.vita, spr, dir: verso === 'diaggiu' && tipo === 'graffettatrice' ? -dir : dir, scoppio: a.scoppio, tipo });
  }
}

function raggio(m, a, x, y, dx, dy) {
  let l = 0; const presi = new Set();
  for (; l < 560; l += 6) {
    const px = x + dx * l, py = y + dy * l;
    if (px < m.cam.x - 10 || px > m.cam.x + 490 || py < m.cam.y - 10 || py > m.cam.y + 280) break;
    const c = m.casella(Math.floor(px / 16), Math.floor(py / 16));
    if (c === ARREDO) { m.colpisciArredo(Math.floor(px / 16), Math.floor(py / 16), a.danno); break; }
    if (c === 1 || c === 3) break;
    m.bersagliIn(px, py, 5, (e, parte) => { const k = parte?.chiave || e; // ogni bersaglio (o testa del boss) una volta sola
      if (!presi.has(k)) { presi.add(k); m.ferisci(e, a.danno, px, py, parte); } });
  }
  m.raggi.push({ x, y, x2: x + dx * l, y2: y + dy * l, t: 0 });
  m.effetti.scintille(x + dx * l, y + dy * l, 5, ['#ffffff', '#37e0ff', '#a8f4ff']);
}

export function lanciaGranata(m, x, y, dir, spinta = 0) {
  audio.suona('lancio');
  m.colpi.push({ x, y, vx: 2.7 * dir + spinta, vy: -3.7, g: 0.2, w: 7, h: 7, danno: 2, vita: 140, spr: colpo('granata'), dir, scoppio: GRANATA.scoppio, gira: true });
}

/** Esplosione amica: danneggia nemici, boss e arredi nel raggio. */
export function esplodi(m, x, y, s) {
  m.effetti.scoppio(s.tipo, x, y - 4); m.effetti.scintille(x, y, 12, undefined, 3);
  audio.suona('botto'); m.scuoti(4); m.gelo(3);
  const area = { x, y: y + s.raggio, w: s.raggio * 2, h: s.raggio * 2 };
  for (const e of m.nemici) if (!e.morto && tocca(area, { x: e.x, y: e.y, w: e.lw || e.w, h: e.lh || e.h })) m.ferisci(e, s.danno, e.x, e.y - e.h / 2);
  if (m.boss && !m.boss.morto) { const p = m.boss.parti().find((q) => tocca(area, q)); if (p) m.ferisci(m.boss, s.danno, x, y, p); }
  for (const f of m.fumetti) if (f.hp && tocca(area, f)) f.hp = 0;
  for (const c of m.colleghi) if (c.stato === 'legato' && tocca(area, c)) m.libera(c);
  const r = s.raggio;
  for (let ty = Math.floor((y - r) / 16); ty <= Math.floor((y + r) / 16); ty++) for (let tx = Math.floor((x - r) / 16); tx <= Math.floor((x + r) / 16); tx++) if (m.casella(tx, ty) === ARREDO) m.colpisciArredo(tx, ty, s.danno, true);
  m.fineColpoArredi();
}

export function passoColpi(m) {
  let k = 0;
  for (const c of m.colpi) {
    if (c.g) c.vy = Math.min(5, c.vy + c.g);
    c.x += c.vx; c.y += c.vy; c.vita--;
    let via = c.vita <= 0;
    if (c.tipo === 'toner' && c.vita % 3 === 0) m.effetti.scintille(c.x - c.vx, c.y, 1, ['#8a7d9c', '#5a4a80'], 0.4);
    if (c.x < m.cam.x - 24 || c.x > m.cam.x + 504 || c.y < m.cam.y - 60 || c.y > m.cam.y + 300) { if (!c.g || c.y > m.cam.y + 300) continue; }
    const tx = Math.floor(c.x / 16), ty = Math.floor(c.y / 16), q = m.casella(tx, ty);
    if (!via && (q === 1 || q === 3 || (q === 2 && c.g && c.vy > 0 && c.y - c.vy <= ty * 16 + 1))) { via = true; if (!c.scoppio) m.effetti.scintille(c.x - c.vx * 0.5, c.y - c.vy * 0.5, 3); }
    else if (!via && q === ARREDO) { via = true; m.colpisciArredo(tx, ty, c.danno); if (!c.scoppio) m.effetti.scintille(c.x, c.y, 3); }
    if (!via) m.bersagliIn(c.x, c.y, 5, (e, parte) => { if (via) return; via = true; m.ferisci(e, c.danno, c.x, c.y, parte); });
    if (!via) for (const f of m.fumetti) if (f.hp > 0 && dentro(c.x, c.y, f, 4)) { via = true; f.hp -= c.danno; m.effetti.scintille(c.x, c.y, 2); break; }
    if (!via) for (const p of m.colleghi) if (p.stato === 'legato' && dentro(c.x, c.y, p, 2)) { via = true; m.libera(p); break; }
    if (via) { if (c.scoppio) esplodi(m, c.x, c.y, c.scoppio); continue; }
    m.colpi[k++] = c;
  }
  m.colpi.length = k;
  k = 0; for (const r of m.raggi) if (++r.t < 8) m.raggi[k++] = r; m.raggi.length = k;
}

export function disegnaColpi(ctx, m, cx, cy) {
  for (const r of m.raggi) {
    const n = Math.ceil(Math.hypot(r.x2 - r.x, r.y2 - r.y) / 2), s = Math.max(1, 5 - Math.floor(r.t * 0.7));
    for (const [c, w] of [[COLORI_ARMA.laser, s + 2], ['#ffffff', s]]) {
      ctx.fillStyle = c;
      if (r.y === r.y2 || Math.abs(r.y2 - r.y) < 1) ctx.fillRect(Math.round(Math.min(r.x, r.x2) - cx), Math.round(r.y - cy - w / 2), Math.round(Math.abs(r.x2 - r.x)), w);
      else for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(r.x + ((r.x2 - r.x) * i) / n - cx - w / 2), Math.round(r.y + ((r.y2 - r.y) * i) / n - cy - w / 2), w, w);
    }
  }
  for (const c of m.colpi) disegna(ctx, c.spr, c.x - cx, c.y - cy, c.gira && c.vita % 12 < 6 ? -c.dir : c.dir);
}
