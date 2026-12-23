// SFONDI A 3 STRATI E TESSERE DEL TERRENO, un "tema" per livello (file nella cartella sfondi/).
// Un tema restituisce: disegna(ctx, camx, camy, t) i tre strati; tessera(...) pavimento '#', piattaforma '=', blocco 'H';
// buca(...) il pericolo in fondo alle buche; getto(...) i getti a intervalli 'F'; facoltativi: velo, aria, casse.
import server from './sfondi/server.js';
import ufficio from './sfondi/ufficio.js';
import feed from './sfondi/feed.js';
import serp from './sfondi/serp.js';
import set from './sfondi/set.js';

const TEMI = { server, ufficio, feed, serp, set };
const pronti = {};
export function tema(nome) { return pronti[nome] || (pronti[nome] = TEMI[nome]()); }
