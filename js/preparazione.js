// PREPARAZIONE: gli sprite nascono la prima volta che servono. Qui li creiamo un po' alla volta,
// mentre il giocatore guarda titolo e presentazione, così in partita non ci sono singhiozzi.
import { persona, cliente, bug, valigetta, drone, stampante, sedia, oggetto, arredo, backup, molla, colpo, razzo, esplosione, fuoco, falo, ombra, DIREZIONI, COLORI_ARMA } from './sprite.js';
import { spriteBoss } from './boss.js';
import { tema } from './sfondi.js';
import { colleghiDi } from './livelli.js';
import { tinta } from './pixel.js';

const conta = (n) => [...Array(n).keys()];

function* lavori(chi, dati) {
  const casse = tema(dati.tema).casse; yield casse;
  const g = persona(chi), versi = Object.keys(DIREZIONI);
  for (const f of [falo, fuoco, ombra]) yield f();
  for (const a of ['graffettatrice', ...Object.keys(COLORI_ARMA)]) for (const v of versi) for (const f of conta(3)) { yield g.busto(a, v, f, false); if (v !== 'giu') yield g.busto(a, v, f, true); }
  for (const b of [false, true]) { for (const f of conta(4)) yield g.mischia(f, b); for (const f of conta(3)) yield g.lancio(f, b); }
  yield g.colpito(); yield g.ritratto(); yield g.seduto('avanti', 0); for (const f of conta(4)) yield g.esulta(f);
  for (const v of conta(3)) { const c = cliente(v); yield c; for (const s of Object.values(c).flat()) yield tinta(s); }
  for (const f of [bug, valigetta, drone, stampante, sedia]) yield f();
  yield molla(0); yield molla(1); yield molla(2);
  for (const t of ['piccola', 'media', 'grande', 'fumo', 'toner', 'caffe']) for (const i of conta(3)) yield esplosione(t, i);
  for (const t of ['graffetta', 'graffettaV', 'graffettaD', 'postit0', 'postit1', 'postit2', 'puntina', 'cannonata', 'granata']) yield colpo(t);
  for (const v of versi) yield razzo(v);
  for (const o of [...Object.keys(COLORI_ARMA), 'granate', 'vita', 'moneta', 'brioche', 'fattura']) yield oggetto(o);
  for (const a of ['scatola', 'scatolone', 'scrivania', 'monitor']) for (const d of conta(a === 'monitor' ? 2 : 3)) yield arredo(a, d, casse);
  yield backup(false, 0); yield backup(true, 0); yield backup(true, 1);
  yield* spriteBoss(dati.miniboss); yield* spriteBoss(dati.boss);
  for (const { chi: c } of Object.values(colleghiDi(dati, chi))) { const p = persona(c); yield p; for (const i of conta(2)) yield p.legato(i); for (const i of conta(4)) yield p.esulta(i); for (const i of conta(8)) yield p.scappa(i); }
}

let coda = [];
/** Lavori per la partita che sta per cominciare: passano davanti a tutto. */
export function inizia(chi, dati) { coda = coda.filter((c) => !c.partita); coda.unshift(Object.assign(lavori(chi, dati), { partita: true })); }
/** Altri lavori, in fondo alla fila. */
export function aggiungi(generatore) { coda.push(generatore); }
/** Va avanti per circa `ms` millisecondi. */
export function avanti(ms) {
  const fine = performance.now() + ms;
  while (coda.length && performance.now() < fine) if (coda[0].next().done) coda.shift();
}
