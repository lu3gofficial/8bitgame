// FISICA: tutto si misura in pixel per passo (60 passi al secondo).
export const PASSO = 1000 / 60;
export const TILE = 16;
export const GRAVITA = 0.27;
export const CADUTA_MAX = 6;

// Tipi di casella: 0 vuoto, 1 pavimento, 2 piattaforma attraversabile, 3 armadio rack, 4 oggetto distruttibile
export const VUOTO = 0, SOLIDO = 1, PIATTAFORMA = 2, RACK = 3, ARREDO = 4;

/** Le entità hanno x al centro e y ai piedi. */
export const tocca = (a, b) => Math.abs(a.x - b.x) * 2 < a.w + b.w && a.y > b.y - b.h && b.y > a.y - a.h;
export const dentro = (px, py, b, m = 0) => px > b.x - b.w / 2 - m && px < b.x + b.w / 2 + m && py > b.y - b.h - m && py < b.y + m;

/** Muove un'entità contro la mappa. Imposta e.terra, e.muro, e.suPiattaforma. */
export function muovi(mappa, e, g = GRAVITA) {
  const mezza = e.w / 2;
  e.x += e.vx; e.muro = 0;
  if (e.vx !== 0) {
    const d = e.vx > 0 ? 1 : -1;
    const tx = Math.floor((e.x + d * mezza - (d > 0 ? 0.01 : 0)) / TILE);
    for (let ty = Math.floor((e.y - e.h + 1) / TILE); ty <= Math.floor((e.y - 1) / TILE); ty++) {
      if (mappa.solido(tx, ty)) { e.x = d > 0 ? tx * TILE - mezza : (tx + 1) * TILE + mezza; e.vx = 0; e.muro = d; break; }
    }
  }
  e.vy = Math.min(CADUTA_MAX, e.vy + g);
  const y0 = e.y;
  e.y += e.vy; e.terra = false; e.suPiattaforma = false;
  const t0 = Math.floor((e.x - mezza + 0.5) / TILE), t1 = Math.floor((e.x + mezza - 0.5) / TILE);
  if (e.vy >= 0) {
    const ty = Math.floor(e.y / TILE);
    let solida = false, piatta = false;
    for (let tx = t0; tx <= t1; tx++) {
      if (mappa.solido(tx, ty)) solida = true;
      else if (mappa.casella(tx, ty) === PIATTAFORMA && y0 <= ty * TILE + 0.01 && !(e.scende > 0)) piatta = true;
    }
    if (solida || piatta) { e.y = ty * TILE; e.vy = 0; e.terra = true; e.suPiattaforma = piatta && !solida; }
  } else {
    const ty = Math.floor((e.y - e.h) / TILE);
    for (let tx = t0; tx <= t1; tx++) if (mappa.solido(tx, ty)) { e.y = (ty + 1) * TILE + e.h; e.vy = 0; break; }
  }
}
