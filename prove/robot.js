// Robot di prova: legge lo stato del gioco e preme gli stessi tasti di un giocatore.
// 1) decide dove vuole andare; 2) simula mezzo secondo di futuro e, se la mossa voluta fa male, sceglie quella che schiva.
import { rotta } from './rotta.js';
import { leggiLivello } from '../js/livelli.js';

const G0 = 0.27, FUTURO = 50;
export function creaRobot(G) {
  const premi = (c, v) => { const s = G.input.tasti; if (v && !s.has(c)) dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true })); else if (!v && s.has(c)) dispatchEvent(new KeyboardEvent('keyup', { code: c, bubbles: true })); };
  const T = { sx: 'KeyA', dx: 'KeyD', su: 'KeyW', giu: 'KeyS', salto: 'Space', sparo: 'KeyJ', granata: 'KeyL' };
  const st = { colpi: [], fermoDa: 0, impaziente: 0, xPrec: 0, tieni: 0, meta: null };
  let g0 = null, mappa = null, dati = null; const rotte = new Map();

  /* ---------- annota da cosa viene colpito ---------- */
  function spia(m) {
    const g = m.giocatore; if (g === g0) return; g0 = g;
    const f = g.colpisci.bind(g);
    g.colpisci = (mm, ...r2) => { const hp = g.mezzo?.hp, vicini = mm.fumetti.filter((q) => Math.abs(q.x - g.x) < q.w / 2 + 14 && Math.abs(q.y - g.y + 18) < 40).map((q) => q.tipo + (q.modo ? ':' + q.modo : '')).join('+') + (g.basso ? ' basso' : '') + (g.terra ? '' : ' in volo'), r = f(mm, ...r2);
      if (r) { const da = new Error().stack.split('\n').slice(2, 4).map((x) => x.trim().replace(/.*js\//, '')).join(' < '), at = mm.boss?.at; st.colpi.push({ x: Math.round(g.x / 16), t: Math.round(mm.tempo / 60), da, boss: mm.boss?.nome, fase: mm.boss?.fase, at: (hp ? 'SEDIA ' : '') + (at?.prim || at?.tipo || (mm.boss?.raggio && 'raggio') || mm.boss?.teste?.map((z) => z.stato).join() || '') + (mm.boss?.onde?.some((o) => Math.abs(o.x - g.x) < 14) ? ' onda' : ''), mezzo: hp, vicini, dove: at?.sotto ? `sotto t${at.sotto.t} giu${at.sotto.giu || '-'} dx${Math.round(g.x - at.sotto.o.x)} L${Math.round(g.x - mm.boss.L)} v${at.sotto.v}` : mm.boss ? `t${at?.t} giu${at?.giu || '-'} dx${Math.round(g.x - mm.boss.x)} L${Math.round(g.x - mm.boss.L)} y${Math.round(g.y - mm.boss.suolo)}` : '' }); }
      return r; };
  }

  /* ---------- pericoli dei prossimi istanti: funzioni (t, x, y, w, h) -> colpito? ---------- */
  function pericoli(m) {
    const g = m.giocatore, b = m.boss, H = [], box = (bx, by, bw, bh, x, y, w, h, z = 2) => Math.abs(bx - x) * 2 < bw + w + z * 2 && by + z > y - h && y > by - bh - z;
    for (const f of m.fumetti) {
      const via = Math.abs(f.x - g.x) - Math.abs(f.vx) * FUTURO - f.w > 110; if (via) continue;
      const S = f.atterra && b ? b.suolo : 1e9;
      H.push((t, x, y, w, h) => { let fy = f.y + f.vy * t + ((f.g || 0) * t * (t + 1)) / 2, fx = f.x + f.vx * t; if (f.meta !== undefined) fy = f.meta + (f.y - f.meta) * Math.pow(0.84, t);
        if (f.atterra && fy >= S) { const ta = (-f.vy + Math.sqrt(Math.max(0, f.vy * f.vy + 2 * f.g * (S - f.y)))) / f.g; return t < ta + 3 && box(f.x + f.vx * ta, S, 38, 26, x, y, w, h); }
        const gr = f.modo === 'cresce' && (f.t || 0) + t >= 40 && f.scala !== 2; if (f.t + t > 10000 || t > f.vita) return false; return box(fx, fy, f.w * (gr ? 1.8 : 1), gr ? 30 : f.h, x, y, w, h); });
    }
    for (const v of m.vampe) if (Math.abs(v.x - g.x) < 120) H.push((t, x, y) => { const q = (v.t + t) % 180; return q > 126 && q < 174 && Math.abs(v.x - x) < 17 && y > v.y - 40 && y <= v.y + 4; });
    for (const e of m.nemici) if (!e.morto && e.tipo !== 'cliente' && e.tipo !== 'stampante' && Math.abs(e.x - g.x) < 170) H.push((t, x, y, w, h) => {
      let ex = e.x + e.vx * t, ey = e.y; if (e.tipo === 'bug' && e.stato === 'salta') { ey = Math.min(e.terra ? e.y : m.sezione(e.x).fondo - 48, e.y + e.vy * t + (G0 * t * t) / 2); }
      if (e.stato === 'carica' && t > e.attesa) { const k = t - e.attesa; if (e.tipo === 'valigetta') ex = e.x + e.dir * e.s.carica * k; if (e.tipo === 'bug') { ex = e.x + e.dir * 2.1 * Math.min(k, 29); ey = Math.min(e.y, e.y - 3.9 * k + (G0 * k * k) / 2); } if (e.tipo === 'drone') return Math.abs(e.x - x) < 14 && y > e.y; }
      return box(ex, ey, e.w, e.h, x, y, w, h); });
    if (!b || b.morto) return H;
    for (const o of b.onde || []) H.push((t, x, y, w, h) => { const k = Math.max(0, t - Math.max(0, -(o.t ?? 0))); return (o.t ?? 1) + t >= 0 && box(o.x + (o.vx || 0) * k, b.suolo, 12, 14, x, y, w, h); });
    const a = b.at, S = b.suolo;
    const schianto = (o, a2, larg, alt) => { // il tonfo dall'alto
      if (a2.giu) return a2.t < a2.giu + 10 ? H.push((t, x, y, w, h) => t < a2.giu + 10 - a2.t && box(o.x, S, larg, alt, x, y, w, h)) : 0;
      const A = Math.round((a2.pre0 || b.pre) + 14), B = A + 26 + Math.max(0, (a2.larg || 44) - 38) - a2.t; if (B < FUTURO) H.push((t, x, y, w, h) => t >= B - 3 && t < B + 26 && box(a2.t > A ? o.x : o.x + (Math.max(b.L + 50, Math.min(b.L + 430, g.x)) - o.x) * 0.7, S, larg, alt, x, y, w, h));
      if (B < FUTURO && a2.onde !== false) H.push((t, x, y, w, h) => { const k = t - B - 28; return k > 0 && (box(o.x - 34 - 3.4 * k, S, 12, 14, x, y, w, h) || box(o.x + 34 + 3.4 * k, S, 12, 14, x, y, w, h)); });
    };
    if (a?.prim === 'raggio' && a.r) H.push((t, x, y, w, h) => { const k = a.r + t; return k > a.pre - 2 && k < a.pre + 24 && x > a.x0 - 6 && x < a.x1 + 6 && a.y + 7 > y - h && y > a.y - 7; });
    if (a?.prim === 'colonne' && a.punti) H.push((t, x) => { const k = a.r + t; return k > a.pre - 2 && k < a.pre + (a.dura || 18) + 2 && a.punti.some((p) => Math.abs(p - x) < (a.larg || 26) / 2 + 9); });
    if (a?.prim === 'pioggia' && a.punti) a.punti.forEach((p, i) => H.push((t, x) => { const k = a.t + t - a.pre - (a.ogni || 12) * i; return k > 26 && k < 48 && Math.abs(p - x) < 17; }));
    if (a?.prim === 'lanci' && a.punti) a.punti.forEach((p, i) => H.push((t, x, y) => { const k = a.t + t - a.pre - 20 * i; return k > 43 && k < 53 && Math.abs(p - x) < 27 && y > S - 28; }));
    if (a?.prim === 'schianto') { const c = b.contatto()[0]; schianto(a.o || b, a, c.w + 8, c.h); }
    if (a?.sotto?.o) schianto(a.sotto.o, a.sotto, 50, 80);
    if (a?.prim === 'testate') { const c = b.contatto()[0]; H.push((t, x, y, w, h) => box(c.x, c.y, c.w, c.h, x, y, w, h)); }
    if (a?.prim === 'carica' && a.t >= 1) { const c = b.contatto()[0], fermo = Math.max(0, a.pre - a.t); H.push((t, x, y, w, h) => { const k = t - fermo; if (k < 0) return false; const bx = b.x + a.dir * (a.v || 3.5) * k; return (a.meta - bx) * a.dir > -10 && box(bx, S, c.w, c.h, x, y, w, h); }); }
    if (a?.prim === 'mirino' && a.stato && a.stato !== 'segue') { const k = Math.round(48 / b.vel) + 37 - a.r; if (k >= 0) H.push((t, x, y, w, h) => t >= k - 1 && t <= k + 1 && Math.abs(x - a.x) < a.w / 2 + 6 && Math.abs(y - h / 2 - a.y) < a.h / 2 + 10); }
    if (a?.prim === 'pavimento' && a.scarica) H.push((t, x, y) => a.scarica + t < 20 && y > S - 12);
    if (b.raggio) H.push((t, x, y, w, h) => { const k = b.raggio.t + t; return k > b.raggio.pre - 2 && k < b.raggio.pre + 26 && b.raggio.y + 7 > y - h && y > b.raggio.y - 7; });
    if (a?.tipo === 'raggio') H.push((t, x, y, w, h) => { const k = a.r + t, ry = S - (a.alto ? 34 : 9); return k > 48 && k < 76 && x < b.x - 40 && ry + 7 > y - h && y > ry - 7; });
    if (b.pericoli) { const P = b.pericoli(); if (!['schianto', 'carica'].includes(a?.prim) && !a?.sotto) for (const p of P) H.push((t, x, y, w, h) => box(p.x, p.y, p.w, p.h, x, y, w, h, 1)); }
    return H;
  }

  /* ---------- simula una mossa: {d: -1|0|1, s: passi prima del salto o null, giu, tieni} ---------- */
  function prova(m, H, q) {
    const g = m.giocatore, corpo = g.mezzo || g, vmax = g.mezzo ? 2 : 1.75, w = g.w; let { x, y } = g, vx = corpo.vx, vy = corpo.vy || 0, terra = g.terra, bas = false, saltato = false; const b0 = m.boss?.L ?? null;
    for (let t = 1; t <= FUTURO; t++) {
      const d = q.fino && t > q.fino ? 0 : q.d; bas = !!q.giu && terra && t <= (q.giu === true ? 99 : q.giu);
      const v = d * (bas ? 0.75 : vmax), acc = terra ? 0.4 : 0.24; vx += Math.max(-acc, Math.min(acc, v - vx));
      if (q.s !== null && q.s !== undefined && terra && !saltato && t > q.s) { vy = -5.45; terra = false; saltato = true; }
      if (!terra && !saltato && !q.tieni && vy < -2.1) vy = -2.1; if (saltato && q.corto && vy < -2.1 && t > q.s + q.corto) vy = -2.1;
      const nx = x + vx, tx = Math.floor((nx + Math.sign(vx) * 6) / 16); if (vx && (m.solido(tx, Math.floor((y - 2) / 16)) || m.solido(tx, Math.floor((y - 20) / 16)))) vx = 0; else x = nx;
      const a = m.cam.x + 10, z = m.cam.x + 470; if (x < a) x = a; if (x > z) x = z; if (b0 !== null) x = Math.max(b0 + 10, Math.min(b0 + 470, x));
      vy = Math.min(6, vy + G0); const y0 = y; y += vy; terra = false;
      if (vy >= 0) { const ty = Math.floor(y / 16); for (const k of [x - w / 2 + 0.5, x + w / 2 - 0.5]) { const c = m.casella(Math.floor(k / 16), ty); if (c && (c !== 2 || y0 <= ty * 16 + 0.01) && y0 <= ty * 16 + 6) { y = ty * 16; vy = 0; terra = true; } } }
      if (y > m.fondo(x) - 30) return { t: t - 0.5, x, y, buca: true };
      if (t < g.invulnerabile) continue;
      const h = bas ? 24 : 36; for (const f of H) if (f(t, x, y, w, h)) return { t, x, y };
    }
    return { t: FUTURO + 1, x, y };
  }

  function pensa() {
    const m = G.mondo, g = m.giocatore, a = { sx: 0, dx: 0, su: 0, giu: 0, salto: 0, sparo: 0, granata: 0 };
    spia(m);
    if (dati !== m.dati) { dati = m.dati; mappa = leggiLivello(m.dati, m.chi); rotte.clear(); }
    const b = m.boss, arena = m.blocco, y = g.y, terra = g.terra, sez = m.sezione(g.x), S = b ? b.suolo : arena ? arena.y ?? sez.fondo - 48 : sez.fondo - 48;
    const vivi = m.nemici.filter((e) => !e.morto && Math.abs(e.x - g.x) < 300 && e.x > m.cam.x - 10 && e.x < m.cam.x + 490 && Math.abs(e.y - y) < 190);
    let vuoleX = null, salta = false, abbassa = false, cade = false;

    /* --- boss: distanza, varchi, piattaforme --- */
    if (b && !b.morto) {
      const L = b.L, P = b.parti()[0];
      if (b.nome.includes('merge')) vuoleX = L + 215; else if (b.f) vuoleX = b.fase === 1 ? L + 190 : L + 200;
      else { const bx = P ? P.x : b.x; const lato = bx > L + 240 ? -1 : 1; vuoleX = Math.max(L + 70, Math.min(L + 410, bx + lato * 160)); if (P && P.y < S - 60 && Math.abs(bx - g.x) > 60) vuoleX = Math.max(L + 90, Math.min(L + 390, g.x)); }
      const t = b.teste?.find((q) => q.stato === 'morso' && q.hp > 0 && q.t < 112);
      if (t && t.meta && Math.abs(t.meta - g.x) < 75) vuoleX = t.meta < L + 110 ? t.meta + 70 : t.meta - 60;
      const p = b.teste?.find((q) => q.punti && q.stato === 'pioggia')?.punti || b.at?.punti;
      if (p && b.at?.prim !== 'colonne' && (b.at ? b.at.t < 190 : true)) { let best = null; for (let x = L + 30; x < L + 440; x += 6) { const d = Math.min(...p.map((q) => Math.abs(q - x))), bd = P ? Math.abs(P.x - x) : 99; const k = Math.min(d, 34) - Math.abs(x - g.x) * 0.02 - (bd < 90 && P.y > S - 60 ? 30 : 0); if (!best || k > best.k) best = { k, x }; } vuoleX = best.x; }
      if (b.at?.tipo === 'picchiata') { const A = 64; if (b.at.t > A - 14 && !b.at.giu) vuoleX = b.f.x > L + 230 ? L + 60 : L + 420; else if (b.at.giu) vuoleX = Math.abs(b.f.x - g.x) < 80 ? g.x + Math.sign(g.x - b.f.x) * 40 : g.x; }
      if (b.at?.prim === 'mirino') vuoleX = b.at.stato === 'segue' ? Math.max(L + 120, Math.min(L + 300, g.x)) : g.x;
      if (b.at?.tipo === 'caricamento' || (b.at?.prim === 'pavimento' && !(b.at.scarica > 18))) {
        const riga = Math.round(S / 16) - 3; let best = 1e9, xx = g.x;
        for (let tx = Math.floor(L / 16) + 1; tx < Math.floor(L / 16) + 29; tx++) if (m.casella(tx, riga) === 2 && m.casella(tx + 1, riga) === 2 && m.casella(tx - 1, riga) === 2) { const x = tx * 16 + 8, d = Math.abs(x - g.x); if (d < best) { best = d; xx = x; } }
        vuoleX = xx; if (y > riga * 16 && best < 26) salta = true;
      }
    }

    /* --- salite: segue la rotta calcolata sulla mappa --- */
    let segue = false;
    if (!arena) {
      const ripida = (s) => s && s.camGiu - s.camSu > 60; const i = m.sezioni.indexOf(sez);
      if (ripida(sez)) {
        const x1 = Math.min(mappa.L - 1, (sez.x >> 4) + sez.l); if (!rotte.has(i)) rotte.set(i, rotta(mappa, (sez.x >> 4) - 6, x1));
        const R = rotte.get(i), tx = Math.floor(g.x / 16), ty = Math.round(y / 16); segue = true;
        if (terra) { let k = null; for (const o of [0, g.x % 16 > 8 ? 1 : -1, g.x % 16 > 8 ? -1 : 1]) if (R.poi.has(tx + o + ',' + ty)) { k = tx + o + ',' + ty; break; }
          if (k) { const [nx, ny] = R.poi.get(k).split(',').map(Number), cx = +k.split(',')[0] * 16 + 8; st.meta = { x: nx * 16 + 8, y: ny * 16 };
            if (ny < ty || Math.abs(nx - tx) > 1) { const molla = R.molle.has(k); if (molla) vuoleX = cx; else if (ny <= ty || Math.abs(nx - tx) > 1) { if (Math.abs(g.x - cx) < 9 || (ny === ty && Math.sign(nx - tx) === Math.sign(g.x - cx))) salta = ny <= ty; else vuoleX = cx; } }
            if (ny > ty && Math.abs(nx - tx) < 1) cade = true; } }
        if (!terra && (g.mezzo || g).vy < -5.6) for (const k of R.molle) { const [mx, my] = k.split(',').map(Number); if (Math.abs(mx - g.x / 16 + 0.5) < 1.8 && Math.abs(my - y / 16) < 3 && R.poi.has(k)) { const [nx, ny] = R.poi.get(k).split(',').map(Number); st.meta = { x: nx * 16 + 8, y: ny * 16 }; } } // appena rimbalzato
        if (vuoleX === null && st.meta) vuoleX = !terra && y > st.meta.y + 2 && g.vy < 0 && Math.abs(st.meta.x - g.x) < 20 && m.solido(Math.floor(st.meta.x / 16), Math.floor((y - 8) / 16)) ? g.x : st.meta.x;
      } else st.meta = null;
    }

    /* --- movimento --- */
    const coperto = (e) => { const k = Math.floor((y - 20) / 16); for (let q = Math.floor(Math.min(e.x, g.x) / 16) + 1; q < Math.floor(Math.max(e.x, g.x) / 16); q++) if ([1, 3].includes(m.casella(q, k))) return true; return false; };
    const bersagli = vivi.filter((e) => Math.abs(e.y - y) < 40 && Math.abs(e.x - g.x) < 210 && !coperto(e));
    const vicino = bersagli.sort((p, q) => Math.abs(p.x - g.x) - Math.abs(q.x - g.x))[0];
    if (vuoleX !== null) { if (vuoleX > g.x + (segue ? 2 : 5)) a.dx = 1; else if (vuoleX < g.x - (segue ? 2 : 5)) a.sx = 1; if (segue && vicino && Math.abs(vicino.x - g.x) < 90 && terra && st.fermoDa < 90 && !salta) { a.dx = a.sx = 0; } }
    else if (arena) { if (!vicino) { const e = vivi[0]; if (e && Math.abs(e.x - g.x) > 30) a[e.x > g.x ? 'dx' : 'sx'] = 1; else if (g.x > m.cam.x + 300) a.sx = 1; else if (g.x < m.cam.x + 150) a.dx = 1; } }
    else if (!vicino || Math.abs(vicino.x - g.x) > 120 || vicino.x < g.x - 20 || st.impaziente > 0) a.dx = 1;
    if (st.impaziente > 0) st.impaziente--; else if (st.fermoDa > 150) st.impaziente = 90;
    const d = a.dx ? 1 : a.sx ? -1 : 0;
    if (d && terra && !segue) { // ostacoli e buche nella direzione di marcia
      const ty = Math.floor((y - 2) / 16), tx = Math.floor((g.x + d * 16) / 16);
      if (m.solido(tx, ty) || m.solido(tx, ty - 1)) { if (m.casella(tx, ty) === 4 && !g.mezzo) { a.sparo = 1; if (st.fermoDa > 40) salta = true; } else salta = true; }
      const q = Math.floor((g.x + d * 9) / 16), righe = m.righe, regge = (k) => { for (let j = Math.floor(y / 16); j < righe; j++) if (m.casella(k, j)) return true; return false; };
      if (!regge(q)) { if (vuoleX !== null && !b) { a.dx = a.sx = 0; } else salta = true; }
    } else if (d && terra && segue) { const ty = Math.floor((y - 2) / 16), tx = Math.floor((g.x + d * 12) / 16); if (m.casella(tx, ty) === 4 || m.casella(tx, ty - 1) === 4) a.sparo = 1; }
    if (!terra && !g.mezzo && !segue) { const sotto = [...Array(m.righe).keys()].some((j) => j * 16 >= y - 1 && m.casella(Math.floor(g.x / 16), j)); if (!sotto && !a.sx) a.dx = 1; }
    st.fermoDa = Math.abs(g.x - st.xPrec) < 0.3 ? st.fermoDa + 1 : 0; st.xPrec = g.x;
    if (st.fermoDa > 100 && !arena && !segue) salta = true;

    /* --- schivata: la mossa voluta va bene? altrimenti la migliore fra quelle possibili --- */
    const H = pericoli(m), D = a.dx ? 1 : a.sx ? -1 : 0, sale = !terra && (g.mezzo || g).vy < 0; let giuFisso = false;
    const voluta = { d: D, s: salta && terra ? 0 : null, giu: abbassa, tieni: st.tieni > 0 }, r0 = prova(m, H, voluta);
    if (r0.t <= FUTURO && !(r0.buca && segue)) {
      const mosse = []; const pref = vuoleX ?? g.x + 40;
      for (const dd of [D, 0, -1, 1]) { mosse.push({ d: dd, s: null, tieni: true }, { d: dd, s: null, tieni: false }); if (terra) for (const s of [0, 4, 9, 15, 22]) mosse.push({ d: dd, s }, { d: dd, s, corto: 5 }); for (const f of [8, 16, 26]) mosse.push({ d: dd, s: null, fino: f, tieni: st.tieni > 0 }); }
      if (terra) mosse.push({ d: 0, s: null, giu: true }, { d: 0, s: null, giu: 24 }, { d: 1, s: null, giu: true }, { d: -1, s: null, giu: true }, { d: 0, s: 26, giu: 26 });
      let best = null;
      for (const q of mosse) { const r = prova(m, H, q); const k = Math.min(r.t, FUTURO + 1) * 10 - (r.buca ? 60 : 0) - Math.abs(r.x - pref) * 0.03 - (q.s !== null ? 2 : 0) - (q.d === D ? 0 : 1); if (!best || k > best.k) best = { k, q, r }; }
      const q = best.q; a.dx = q.d > 0 ? 1 : 0; a.sx = q.d < 0 ? 1 : 0; salta = q.s === 0; if (q.giu && q.s !== 0) { a.giu = 1; giuFisso = true; } if (sale && !terra) st.tieni = q.tieni ? Math.max(2, st.tieni) : 0; st.corto = q.corto && salta ? q.corto : 0; cade = false;
    }

    /* --- mira e fuoco --- */
    const mosso = a.dx || a.sx, libero = r0.t > FUTURO;
    const mira = (dx, dy) => { const an = Math.atan2(-dy, Math.abs(dx)); if (an > 1.15) { a.su = 1; if (Math.abs(dx) < 24 && libero && !segue && (vuoleX === null || Math.abs(vuoleX - g.x) < 12)) a.dx = a.sx = 0; } else if (an > 0.45) { a.su = 1; if (!mosso && libero) a[dx > 0 ? 'dx' : 'sx'] = 1; } else if (!mosso && libero && g.dir !== Math.sign(dx) && dx) a[dx > 0 ? 'dx' : 'sx'] = 1; };
    if (!a.giu) {
      if (b && !b.morto && b.parti().length) { const p = b.parti().sort((u, v) => Math.abs(u.x - g.x) - Math.abs(v.x - g.x))[0]; mira(p.x - g.x, p.y - p.h / 2 - (y - 20)); a.sparo = 1; if (m.t % 95 === 0) a.granata = 1; }
      else if (vicino) { if (Math.sign(vicino.x - g.x) !== g.dir && !mosso && libero) a[vicino.x > g.x ? 'dx' : 'sx'] = 1; a.sparo = 1; }
      else { const v = vivi.find((e) => e.y < y - 30 && Math.abs(e.x - g.x) < 170); if (v) { mira(v.x - g.x, v.y - 8 - (y - 24)); a.sparo = 1; } }
    } else a.sparo = 1;
    a.sparo = a.sparo || (m.t % 50 < 6 ? 1 : 0);
    if (cade && terra && !giuFisso) { a.giu = 1; a.dx = a.sx = 0; salta = true; }
    if (salta && terra && !st.tieni) { st.tieni = st.corto || 22; st.corto = 0; }
    if (st.tieni > 0) { a.salto = 1; st.tieni--; if (st.tieni === 0) a.salto = 0; }
    if (g.mezzo && a.salto && a.giu) a.giu = 0; // sulla sedia giù + salto fa scendere
    return a;
  }
  return {
    stato: st,
    passo() { const a = pensa(); for (const k in T) premi(T[k], !!a[k]); G.passo(); },
    lascia() { for (const k in T) premi(T[k], false); },
  };
}
