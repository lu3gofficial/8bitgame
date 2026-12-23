// NEMICI COMUNI. Ogni attacco passa dallo stato "carica": è l'annuncio che permette di schivare.
import { NEMICI } from './dati/nemici.js';
import { FUMETTI, SCONFITTA_CLIENTE } from './dati/frasi.js';
import { muovi, tocca, TILE } from './fisica.js';
import { cliente, bug, valigetta, drone, stampante, colpo, ombra } from './sprite.js';
import { disegna, tinta, nuovaTela } from './pixel.js';
import { scrivi, larghezza } from './font.js';
import { audio } from './audio.js';

// w,h = corpo e contatto; lw,lh = area colpibile (più generosa, così anche i nemici bassi si colpiscono stando in piedi)
const MISURE = {
  cliente: { w: 14, h: 36, lw: 20, lh: 38 }, bug: { w: 14, h: 11, lw: 24, lh: 26 }, valigetta: { w: 20, h: 22, lw: 26, lh: 28 },
  drone: { w: 24, h: 14, lw: 34, lh: 20 }, stampante: { w: 30, h: 36, lw: 32, lh: 38 },
};
let conta = 0;

export function creaNemico(tipo, x, y, opz = {}) {
  const s = NEMICI[tipo], n = conta++;
  return { tipo, x, y, ...MISURE[tipo], hp: s.hp, s, vx: 0, vy: 0, dir: -1, stato: 'cammina', t: n * 7, attesa: 30 + ((n * 37) % 60), dist: 95 + ((n * 53) % 85), v: n % 3, lampo: 0, stordito: 0, morto: false, muro: 0, volante: tipo === 'drone', base: y, ...opz };
}

const suoloDavanti = (m, e, d, px = 10) => { const tx = Math.floor((e.x + d * px) / TILE), ty = Math.floor(e.y / TILE); return m.solido(tx, ty) || m.casella(tx, ty) === 2; };
const inVista = (m, e, b = 12) => e.x > m.cam.x + b && e.x < m.cam.x + 480 - b && e.y > m.cam.y + 20 && e.y < m.cam.y + 290;

const MENTE = {
  cliente(m, e, g, dx, d) {
    if (e.stato === 'cammina') {
      e.dir = Math.sign(dx) || e.dir;
      const verso = d > e.dist ? e.dir : d < 55 ? -e.dir : 0;
      e.vx = verso && (!e.terra || suoloDavanti(m, e, verso)) ? verso * e.s.velocita : 0;
      if (--e.attesa <= 0 && inVista(m, e) && d < 260 && e.terra && m.nemici.filter((o) => o.tipo === 'cliente' && o.stato === 'carica' && !o.morto).length < 2) { e.stato = 'carica'; e.attesa = e.s.preavviso; e.vx = 0; m.avviso(e.x, e.y - 50); }
    } else if (e.stato === 'carica') {
      e.dir = Math.sign(dx) || e.dir;
      if (--e.attesa <= 0) { e.stato = 'lancia'; e.attesa = 26; lanciaFumetto(m, e, g); }
    } else if (--e.attesa <= 0) { e.stato = 'cammina'; e.attesa = e.s.attesa + Math.random() * 50; }
    muovi(m, e);
  },
  bug(m, e, g, dx, d) {
    if (e.stato === 'cammina') {
      if (e.terra) {
        if (e.t % 24 === 0 && d > 14) e.dir = Math.sign(dx) || e.dir;
        if (!suoloDavanti(m, e, e.dir, 9) || e.muro) { if (d < 130 && Math.sign(dx) === e.dir) { e.stato = 'carica'; e.attesa = e.s.preavviso; } else e.dir = -e.dir; }
        e.vx = e.dir * e.s.velocita;
        if (--e.attesa <= 0 && d < 95 && inVista(m, e, 0)) { e.dir = Math.sign(dx) || e.dir; e.stato = 'carica'; e.attesa = e.s.preavviso; }
      }
    } else if (e.stato === 'carica') { e.vx = 0; if (--e.attesa <= 0) { e.stato = 'salta'; e.vy = -3.9; e.vx = e.dir * 2.1; e.terra = false; } }
    else if (e.terra) { e.stato = 'cammina'; e.attesa = e.s.attesa + Math.random() * 40; e.vx = 0; }
    else e.vx = e.dir * 2.1;
    muovi(m, e);
  },
  valigetta(m, e, g, dx, d) {
    if (e.stato === 'cammina') {
      e.dir = Math.sign(dx) || e.dir; e.vx = suoloDavanti(m, e, e.dir) ? e.dir * e.s.velocita : 0;
      if (--e.attesa <= 0 && d < 170 && Math.abs(g.y - e.y) < 60 && inVista(m, e)) { e.stato = 'carica'; e.attesa = e.s.preavviso; m.avviso(e.x, e.y - 38); }
    } else if (e.stato === 'carica') { e.vx = 0; if (e.t % 5 === 0) m.effetti.polvere(e.x - e.dir * 10, e.y, 2); if (--e.attesa <= 0) { e.stato = 'corre'; e.attesa = 62; } }
    else if (e.stato === 'corre') { e.vx = e.dir * e.s.carica; if (e.t % 4 === 0) m.effetti.polvere(e.x - e.dir * 8, e.y, 1); if (--e.attesa <= 0 || e.muro) { e.stato = 'frena'; e.attesa = 34; } }
    else { e.vx *= 0.9; if (--e.attesa <= 0) { e.stato = 'cammina'; e.attesa = e.s.attesa; } }
    muovi(m, e);
  },
  drone(m, e, g, dx) {
    const quota = m.cam.y + 74 + Math.sin(e.t * 0.05) * 7;
    e.vy += Math.max(-0.06, Math.min(0.06, (quota - e.y) * 0.02 - e.vy * 0.3)); e.y += e.vy;
    if (e.stato === 'cammina') {
      e.vx += Math.max(-0.05, Math.min(0.05, Math.sign(dx) * e.s.velocita - e.vx)); e.dir = Math.sign(e.vx) || e.dir;
      if (--e.attesa <= 0 && Math.abs(dx) < 16 && inVista(m, e)) { e.stato = 'carica'; e.attesa = e.s.preavviso; m.avviso(e.x, e.y - 22); }
    } else if (e.stato === 'carica') { e.vx *= 0.86; if (--e.attesa <= 0) { m.fumetti.push({ tipo: 'busta', x: e.x, y: e.y + 12, w: 10, h: 9, vx: 0, vy: 0.4, g: 0.09, hp: 1, vita: 200 }); e.stato = 'cammina'; e.attesa = e.s.attesa + Math.random() * 40; audio.suona('fumetto'); } }
    e.x += e.vx;
  },
  stampante(m, e, g, dx, d) {
    e.dir = Math.sign(dx) || e.dir; e.vx = 0;
    if (e.stato === 'cammina') { if (--e.attesa <= 0 && inVista(m, e, 4) && d < 330) { e.stato = 'carica'; e.attesa = e.s.preavviso; e.alto = !e.alto; m.avviso(e.x, e.y - 52); audio.suona('stampa'); } }
    else if (e.stato === 'carica') { if (--e.attesa <= 0) { e.stato = 'spara'; e.colpi = e.alto ? 3 : 1; e.attesa = 1; } }
    else if (--e.attesa <= 0) {
      if (e.colpi-- > 0) { // tre fogli alti (ci si abbassa) oppure uno basso (si salta)
        m.fumetti.push({ tipo: 'foglio', x: e.x + e.dir * 18, y: e.y - 14, w: 9, h: 6, vx: e.dir * 2.1, vy: 0, g: 0, hp: 1, vita: 260, meta: e.alto ? e.y - 30 : e.y - 8 });
        e.attesa = 17; e.scatto = 7; audio.suona('fumetto');
      } else { e.stato = 'cammina'; e.attesa = e.s.attesa; }
    }
    if (e.scatto > 0) e.scatto--;
    muovi(m, e);
  },
};

function lanciaFumetto(m, e, g) {
  const frasi = (m.frasi ||= [...(m.dati.fumetti || []), ...(m.dati.fumetti || []), ...FUMETTI]); // le frasi del livello escono più spesso
  let f = frasi[Math.floor(Math.random() * frasi.length)];
  if (Math.abs(g.y - e.y) > 34) { const archi = frasi.filter((q) => q.modo === 'arco'); f = archi[Math.floor(Math.random() * archi.length)] || f; }
  const righe = f.testo.split('\n'), l = Math.max(...righe.map((r) => larghezza(r)));
  const q = { tipo: 'fumetto', testo: f.testo, modo: f.modo, scala: 1, x: e.x + e.dir * 26, y: e.y - 29, w: l * 0.62, h: 10, vx: e.dir * 1.8, vy: 0, g: 0, hp: 2, vita: 330, dir: e.dir };
  if (f.modo === 'veloce') q.vx = e.dir * 2.9;
  if (f.modo === 'cresce') { q.vx = e.dir * 1.35; q.hp = 4; }
  if (f.modo === 'arco') { const T = 62; q.g = 0.12; q.vx = Math.max(-2.8, Math.min(2.8, (g.x - q.x) / T)); q.vy = -q.g * T * 0.5 + Math.max(-1.4, Math.min(1.4, (g.y - 14 - q.y) / T)); q.w = 26; }
  m.fumetti.push(q); audio.suona('fumetto');
}

export function passoNemici(m) {
  const g = m.giocatore; let k = 0;
  for (const e of m.nemici) {
    e.t++; if (e.lampo > 0) e.lampo--;
    if (e.morto) { if (!passoSconfitto(m, e)) continue; m.nemici[k++] = e; continue; }
    if (e.stordito > 0) { e.stordito--; e.vx = 0; if (!e.volante) muovi(m, e); } else { const dx = g.x - e.x; MENTE[e.tipo](m, e, g, dx, Math.abs(dx)); }
    if (e.y > m.fondo(e.x) || e.y > m.cam.y + 640) continue;
    if (e.x < m.cam.x - 260 && !m.blocco) continue; // rimasto troppo indietro
    if (e.tipo !== 'cliente' && e.tipo !== 'stampante' && !e.stordito && g.mischia === 0 && tocca(e, g)) g.colpisci(m);
    m.nemici[k++] = e;
  }
  m.nemici.length = k;
}

export function sconfiggi(m, e) {
  e.morto = true; e.fine = 0; e.base = e.y; m.punti += e.s.punti; m.sconfitti++;
  m.effetti.scritta('+' + e.s.punti, e.x, e.y - e.h - 12, '#ffe27a', 36); audio.suona('sconfitto');
  if (e.tipo === 'cliente') { e.vy = -2.8; e.vx = -e.dir * 1.8; e.fuga = Math.sign(e.x - m.giocatore.x) || 1; if (Math.random() < 0.5) m.effetti.scritta(SCONFITTA_CLIENTE[Math.floor(Math.random() * SCONFITTA_CLIENTE.length)], e.x, e.y - 58, '#ffffff', 60); if (Math.random() < 0.3) m.lascia('moneta', e.x, e.y - 20); }
  else if (e.tipo === 'bug') { m.effetti.scoppio('fumo', e.x, e.y - 8); m.effetti.schegge(e.x, e.y - 8, 6, ['#35c46c', '#c8ff8a', '#1d5a4a']); }
  else if (e.tipo === 'valigetta') { m.effetti.scoppio('piccola', e.x, e.y - 14); m.effetti.fogli(e.x, e.y - 14, 9); m.effetti.schegge(e.x, e.y - 12, 5, ['#b8743a', '#e8c25a']); if (Math.random() < 0.4) m.lascia('fattura', e.x, e.y - 14); audio.suona('rottura'); }
  else if (e.tipo === 'stampante') { m.effetti.scoppio('media', e.x, e.y - 18); m.effetti.fogli(e.x, e.y - 24, 14); m.effetti.schegge(e.x, e.y - 18, 10, ['#d9d3c2', '#4a5272', '#a39b86'], 3); audio.suona('botto'); m.scuoti(4); m.gelo(3); }
}

function passoSconfitto(m, e) {
  e.fine++;
  if (e.tipo === 'cliente') {
    if (e.fine < 24) { e.vy += 0.24; e.x += e.vx; e.y += e.vy; if (e.y > e.base) { e.y = e.base; e.vy = 0; } return true; }
    e.dir = e.fuga; e.vx = e.fuga * 2.6; muovi(m, e); if (e.terra && e.muro) e.vy = -4.5;
    return e.x > m.cam.x - 40 && e.x < m.cam.x + 520 && e.fine < 260 && e.y < m.fondo(e.x);
  }
  if (e.tipo === 'drone') {
    e.vy += 0.16; e.y += e.vy; e.x += e.vx; if (e.fine % 4 === 0) m.effetti.scoppio('fumo', e.x, e.y);
    if (e.fine > 90 || m.solido(Math.floor(e.x / TILE), Math.floor(e.y / TILE))) { m.effetti.scoppio('media', e.x, e.y - 6); m.effetti.schegge(e.x, e.y - 6, 7, ['#e4e8f4', '#59607c', '#ff4a4a']); audio.suona('botto'); return false; }
    return true;
  }
  return false;
}

/* ---------- Fumetti e altri proiettili nemici ---------- */
export function passoFumetti(m) {
  const g = m.giocatore; let k = 0;
  for (const f of m.fumetti) {
    f.vita--; f.t = (f.t || 0) + 1; f.vy += f.g || 0; f.x += f.vx; f.y += f.vy;
    if (f.meta !== undefined) f.y += (f.meta - f.y) * 0.16;
    if (f.modo === 'cresce' && f.t === 40) { f.scala = 2; f.w *= 1.8; f.h = 30; audio.suona('fumetto'); m.effetti.polvere(f.x, f.y, 5); }
    let via = f.vita <= 0 || f.x < m.cam.x - 70 || f.x > m.cam.x + 550;
    if (via) continue;
    if (f.hp <= 0) { m.effetti.scintille(f.x, f.y - 5, 6, ['#ffffff', '#c9d2ea']); if (f.tipo === 'fumetto' || f.tipo === 'foglio') m.effetti.fogli(f.x, f.y - 5, 3); if (f.tipo === 'pacco') m.effetti.scoppio('media', f.x, f.y - 10); m.punti += 10; continue; }
    if ((f.g || f.attrito) && f.vy > 0 && m.solido(Math.floor(f.x / TILE), Math.floor(f.y / TILE))) { if (f.atterra) f.atterra(m, f); else { m.effetti.polvere(f.x, f.y, 6); audio.suona('atterra'); } continue; }
    if (!f.g && !f.libero && m.solido(Math.floor(f.x / TILE), Math.floor((f.y - f.h / 2) / TILE))) { m.effetti.polvere(f.x, f.y, 4); continue; }
    if (tocca(f, g) && g.colpisci(m)) { if (!f.resta) { m.effetti.polvere(f.x, f.y, 5); continue; } }
    m.fumetti[k++] = f;
  }
  m.fumetti.length = k;
}

const cacheFumetti = new Map();
function telaFumetto(testo, dir) {
  const ch = testo + dir; let c = cacheFumetti.get(ch); if (c) return c;
  const righe = testo.split('\n'), l = Math.max(...righe.map((r) => larghezza(r))) + 11, a = righe.length * 11 + 5;
  c = nuovaTela(l + 2, a + 7); const x = c.getContext('2d');
  const box = (col, d) => { x.fillStyle = col; x.fillRect(2 + d, d, l - 2 - 2 * d, a - 2 * d); x.fillRect(d, 2 + d, l + 2 - 2 * d, a - 4 - 2 * d); x.fillRect(1 + d, 1 + d, l - 2 * d, a - 2 - 2 * d); };
  box('#17111f', 0);
  const cx = dir > 0 ? 12 : l - 12;
  x.fillStyle = '#17111f'; for (let i = 0; i < 6; i++) x.fillRect(dir > 0 ? cx - i - 1 : cx - 4 + i, a - 1 + i, 7 - i, 1);
  box('#ffffff', 1);
  x.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) x.fillRect(dir > 0 ? cx - i : cx - 3 + i, a - 2 + i, 5 - i, 1);
  righe.forEach((r, i) => scrivi(x, r, (l + 2) / 2, 5 + i * 11, { colore: '#b0142c', bordo: null, al: 'centro' }));
  cacheFumetti.set(ch, c); return c;
}

export function disegnaFumetti(ctx, m, cx, cy) {
  for (const f of m.fumetti) {
    const x = Math.round(f.x - cx), y = Math.round(f.y - cy);
    if (f.disegna) f.disegna(ctx, x, y, f, m);
    else if (f.tipo === 'fumetto') { const c = telaFumetto(f.testo, f.dir), w = c.width * f.scala, h = c.height * f.scala; ctx.drawImage(c, x - (w >> 1), y + 2 + 6 * f.scala - h, w, h); }
    else disegna(ctx, colpo(f.tipo), x, y - (f.h >> 1), f.vx < 0 ? -1 : 1);
  }
}

export function disegnaNemico(ctx, m, e, cx, cy) {
  const x = e.x - cx, y = e.y - cy;
  if (x < -60 || x > 540) return;
  let s; const T = e.t;
  if (e.tipo === 'cliente') {
    const c = cliente(e.v);
    if (e.morto) s = e.fine < 24 ? c.colpito[0] : c.scappa[Math.floor(T / 4) % 8];
    else s = e.stato === 'carica' ? c.carica[Math.floor(T / 5) % 2] : e.stato === 'lancia' ? c.lancia[0] : e.vx ? c.cammina[Math.floor(T / 7) % 8] : c.cammina[2];
  } else if (e.tipo === 'bug') { const c = bug(); s = e.stato === 'cammina' ? c.cammina[Math.floor(T / 5) % 4] : e.stato === 'carica' ? c.carica[0] : c.salta[0]; }
  else if (e.tipo === 'valigetta') { const c = valigetta(); s = e.stato === 'corre' ? c.corre[Math.floor(T / 3) % 8] : e.stato === 'carica' ? c.carica[Math.floor(T / 4) % 2] : c.cammina[Math.floor(T / 6) % 8]; }
  else if (e.tipo === 'drone') { const c = drone(); s = (e.stato === 'carica' && T % 8 < 4 ? c.carica : c.vola)[Math.floor(T / 2) % 2]; }
  else { const c = stampante(); s = e.scatto > 0 ? c.spara[0] : e.stato === 'carica' ? c.carica[Math.floor(T / 5) % 2] : c.ferma[0]; }
  if (!e.morto && !e.volante && e.terra) ctx.drawImage(ombra(), Math.round(x) - 16, Math.round(y) - 2, 32, 5);
  const tr = e.stato === 'carica' && !e.volante && !e.morto && !m.ridotti ? (T % 4 < 2 ? 1 : 0) : 0;
  disegna(ctx, e.lampo > 0 && !m.ridotti ? tinta(s) : e.lampo > 0 ? tinta(s, '#ffd0c0') : s, x + tr, y, e.dir);
  if (e.stordito > 0 && !e.morto) for (let i = 0; i < 3; i++) { const a = T * 0.12 + i * 2.1; ctx.fillStyle = '#ffe27a'; ctx.fillRect(Math.round(x + Math.cos(a) * 11), Math.round(y - e.h - 8 + Math.sin(a) * 3), 2, 2); }
}
