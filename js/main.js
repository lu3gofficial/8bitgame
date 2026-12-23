// AVVIO: ciclo di gioco a passo fisso, schermate, adattamento allo schermo.
import { Input } from './input.js';
import { Mondo } from './mondo.js';
import { PASSO } from './fisica.js';
import { LIVELLI, QUANTI } from './livelli.js';
import { PERSONAGGI, REPARTI } from './dati/personaggi.js';
import { FINE_PARTITA } from './dati/frasi.js';
import { audio } from './audio.js';
import { persona } from './sprite.js';
import { inizia, avanti, aggiungi } from './preparazione.js';
import { salvataggi } from './salvataggi.js';
import { Menu, Carte, hud, carteReparti, cartePersonaggi, carteLivelli, miniatura, schermoTitolo, schermoComandi, schermoReparti, schermoPersonaggi, schermoLivelli, schermoIntro, schermoPausa, schermoFine, schermoVittoria, schermoFinale } from './interfaccia.js';

const $ = (id) => document.getElementById(id);
const canvas = $('schermo'), ctx = canvas.getContext('2d', { alpha: false });
ctx.imageSmoothingEnabled = false;
const corpo = document.body;
const input = new Input({ area: $('area'), canvas, pad: $('pad'), a: $('tasto-a'), b: $('tasto-b') });
const ridotti = matchMedia('(prefers-reduced-motion: reduce)');
const verticale = matchMedia('(orientation: portrait) and (pointer: coarse)');

let livello = 1, chi = PERSONAGGI[salvataggi.chi] ? salvataggi.chi : 'vincenzo', reparto = PERSONAGGI[chi].reparto;
let scena = 'titolo', t = 0, menu = null, mondo = null, esito = null, frase = '', ritorno = 'titolo';

/* ---------- Schermate ---------- */
function vai(nuova) {
  scena = nuova; t = 0;
  input.inGioco = nuova === 'gioco'; input.azzera(); input.prendiTocchi();
  corpo.classList.toggle('in-gioco', nuova === 'gioco');
}
const voceAudio = { testo: () => (audio.muto ? 'Audio: no' : 'Audio: sì'), fai: muto };
const puoSchermoIntero = !!(document.documentElement.requestFullscreen);

function titolo() {
  mondo = null; audio.musica('titolo'); audio.attenua(false);
  const voci = [{ testo: 'Gioca', fai: reparti }, ...(salvataggi.chi ? [{ testo: `Continua con ${PERSONAGGI[chi].nome}`, fai: livelli }] : []), { testo: 'Comandi', fai: () => { ritorno = 'titolo'; vai('comandi'); } }, voceAudio];
  if (puoSchermoIntero) voci.push({ testo: () => (document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero'), fai: schermoIntero });
  menu = new Menu(voci, voci.length > 4 ? { y: 126, passo: 24, l: 190 } : { y: 134, passo: 24, l: 190 }); vai('titolo');
}
function reparti() {
  const ids = Object.keys(REPARTI);
  menu = new Carte(carteReparti((r) => { reparto = r; personaggi(); }), { sel: ids.indexOf(reparto), indietro: titolo }); vai('reparti');
}
function personaggi() {
  const ids = Object.keys(PERSONAGGI).filter((k) => PERSONAGGI[k].reparto === reparto);
  menu = new Carte(cartePersonaggi(reparto, (id) => { chi = id; salvataggi.chi = id; livelli(); }), { l: 130, spazio: 14, sel: Math.max(0, ids.indexOf(chi)), indietro: reparti }); vai('personaggi');
}
function livelli() {
  let ultimo = 1; for (let n = 1; n <= QUANTI; n++) if (salvataggi.sbloccato(n)) ultimo = n;
  if (audio.brano !== 'titolo') audio.musica('titolo');
  menu = new Carte(carteLivelli(intro), { sel: ultimo - 1, indietro: personaggi }); vai('livelli');
}
function intro(n = livello) { livello = n; audio.musica(null); inizia(chi, LIVELLI[n]); vai('intro'); }
function gioca(ripresa = null) {
  mondo = new Mondo(livello, chi, { ridotti: ridotti.matches, ripresa });
  mondo.giocatore.scalda(); audio.attenua(false); audio.musica(LIVELLI[livello].musica); vai('gioco'); margini();
}
function pausa() {
  if (scena !== 'gioco') return;
  audio.attenua(true);
  menu = new Menu([{ testo: 'Riprendi', fai: riprendi }, { testo: 'Dall\'ultimo backup', fai: () => gioca(mondo.salvato || mondo.ripresa) }, voceAudio, { testo: 'Esci', fai: titolo }], { y: 108 });
  vai('pausa');
}
function riprendi() { audio.attenua(false); vai('gioco'); }
function finita() {
  frase = FINE_PARTITA[Math.floor(Math.random() * FINE_PARTITA.length)]; salvataggi.registra(livello, mondo.punti);
  const punto = mondo.salvato || mondo.ripresa;
  menu = new Menu([{ testo: punto ? 'Continua dal backup' : 'Riprova', fai: () => gioca(punto) }, { testo: 'Cambia personaggio', fai: reparti }, { testo: 'Esci', fai: titolo }], { y: 134 }); vai('fine');
}
function vinta() {
  const m = mondo, punti = m.punti + m.liberati.size * 1000 + m.giocatore.vite * 1000;
  esito = { tempo: m.tempo, sconfitti: m.sconfitti, colleghi: m.liberati.size, totale: m.totColleghi, vite: m.giocatore.vite, punti, nuovo: salvataggi.registra(livello, punti) };
  if (livello < QUANTI) salvataggi.sblocca(livello + 1);
  menu = new Menu([livello < QUANTI ? { testo: `Avanti: livello ${livello + 1}`, fai: () => intro(livello + 1) } : { testo: 'Finalmente weekend!', fai: finale }, { testo: 'Rigioca', fai: () => intro() }, { testo: 'Scegli il livello', fai: livelli }], { y: 187, passo: 23 }); vai('vittoria');
}
function finale() { audio.musica('titolo'); vai('finale'); }
function muto() { audio.cambiaMuto(); aggiornaMuto(); }
function aggiornaMuto() { $('muto').classList.toggle('spento', audio.muto); $('muto').setAttribute('aria-pressed', audio.muto); }
async function schermoIntero() {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } } catch { /* il browser può rifiutare */ }
}

/* ---------- Passo fisso ---------- */
function passo() {
  const i = input.leggi(), tocchi = input.prendiTocchi(); t++;
  if (i.mutoP) muto();
  switch (scena) {
    case 'gioco':
      if (i.pausaP) { pausa(); return; }
      mondo.passo(i);
      if (mondo.esito === 'persa') finita(); else if (mondo.esito === 'vittoria') vinta();
      break;
    case 'pausa': if (i.pausaP) riprendi(); else menu.passo_(i, tocchi); break;
    case 'comandi': if (t > 8 && (i.confermaP || i.pausaP || i.saltoP || i.sparoP || tocchi.length)) { audio.suona('menu'); titolo(); } break;
    case 'intro': if (t > 170 || (t > 30 && (i.confermaP || i.saltoP || i.sparoP || tocchi.length))) gioca(); break;
    case 'finale': if (t > 120 && (i.confermaP || i.pausaP || i.saltoP || i.sparoP || tocchi.length)) titolo(); break;
    case 'fine': if (t > 30) menu.passo_(i, tocchi); break;
    case 'vittoria': if (t > 60) menu.passo_(i, tocchi); break;
    default: menu.passo_(i, tocchi);
  }
}
function disegnaTutto() {
  switch (scena) {
    case 'titolo': schermoTitolo(ctx, t, menu); break;
    case 'reparti': schermoReparti(ctx, t, menu); break;
    case 'personaggi': schermoPersonaggi(ctx, t, menu, reparto); break;
    case 'livelli': schermoLivelli(ctx, t, menu, chi); break;
    case 'finale': schermoFinale(ctx, t, chi); break;
    case 'comandi': schermoComandi(ctx, t, input.modoTouch); break;
    case 'intro': schermoIntro(ctx, t, LIVELLI[livello], chi, livello); break;
    case 'vittoria': schermoVittoria(ctx, t, esito, menu, { livello, chi }); break;
    default:
      mondo.disegna(ctx); hud(ctx, mondo, { touch: input.modoTouch, pausa: scena !== 'gioco' });
      if (scena === 'pausa') schermoPausa(ctx, menu); else if (scena === 'fine') schermoFine(ctx, t, menu, mondo, frase);
  }
}

let prima = 0, resto = 0, fermo = false;
function ciclo(ora) {
  requestAnimationFrame(ciclo);
  let d = ora - prima; prima = ora;
  if (fermo) return;
  if (d > 250) d = PASSO; // si torna da un'altra scheda: non recuperare
  if (Math.abs(d - PASSO) < 1.6) d = PASSO; // schermo a 60 Hz: niente micro-scatti
  resto = Math.min(resto + d, PASSO * 5);
  let fatti = 0;
  while (resto >= PASSO - 0.01) { passo(); resto -= PASSO; fatti++; }
  if (fatti) disegnaTutto();
  avanti(scena === 'gioco' ? 2 : 7);
}

/* ---------- Adattamento allo schermo ---------- */
function adatta() {
  const w = innerWidth, h = innerHeight, s = Math.min(w / 480, h / 270);
  // se manca poco a un ingrandimento intero, usalo: pixel tutti uguali
  const dpr = devicePixelRatio || 1, int = Math.floor(s * dpr) / dpr, k = int / s > 0.93 ? int : s;
  canvas.style.width = Math.round(480 * k) + 'px'; canvas.style.height = Math.round(270 * k) + 'px';
  fermo = verticale.matches; corpo.classList.toggle('verticale', fermo);
  if (fermo) { pausa(); audio.sospendi(true); } else audio.sospendi(document.hidden);
  margini();
}
/** Con i comandi touch il personaggio resta fuori dalle zone coperte da pad e pulsanti. */
function margini() {
  if (!mondo) return;
  let sx = 10, dx = 10;
  if (input.modoTouch) {
    const c = canvas.getBoundingClientRect(), k = 480 / c.width;
    const p = $('pad').getBoundingClientRect(), b = $('tasto-b').getBoundingClientRect();
    if (p.width) { sx = Math.min(104, Math.max(10, (p.right - c.left) * k + 9)); dx = Math.min(104, Math.max(10, (c.right - b.left) * k + 9)); }
  }
  mondo.margini = { sx, dx };
}

input.alCambio = (touch) => { corpo.classList.toggle('touch', touch); margini(); };
input.alGesto = () => audio.sblocca();
addEventListener('resize', adatta); verticale.addEventListener?.('change', adatta); addEventListener('orientationchange', () => setTimeout(adatta, 200));
document.addEventListener('visibilitychange', () => { if (document.hidden) { pausa(); audio.sospendi(true); } else audio.sospendi(fermo); });
$('pausa').addEventListener('click', (e) => { e.currentTarget.blur(); audio.sblocca(); if (scena === 'gioco') pausa(); else if (scena === 'pausa') riprendi(); });
$('muto').addEventListener('click', (e) => { e.currentTarget.blur(); audio.sblocca(); muto(); });

aggiornaMuto(); titolo(); adatta();
// mentre si guardano titolo e scelte: ritratti della squadra e anteprime dei livelli
aggiungi(function* () { for (const id of Object.keys(PERSONAGGI)) { const p = persona(id); yield p; yield p.busto('graffettatrice', 'avanti', 0, false); yield p.ritratto(); } for (let n = QUANTI; n > 0; n--) yield miniatura(n); }());
requestAnimationFrame((o) => { prima = o; $('attesa')?.remove(); ciclo(o); });

// ?debug=1 espone il gioco alla console e ai test automatici
if (new URLSearchParams(location.search).has('debug')) window.gioco = { input, audio, passo, disegna: disegnaTutto, get mondo() { return mondo; }, get scena() { return scena; }, ferma: (v) => { fermo = v; }, gioca, titolo, reparti, livelli, finale, scegli(p, n) { chi = p || chi; reparto = PERSONAGGI[chi].reparto; livello = n || livello; }, get livello() { return livello; }, get menu() { return menu; }, avanti };
