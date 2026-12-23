// AUDIO: effetti e musica generati con Web Audio API, nessun file sonoro.
import { MUSICHE } from './dati/musiche.js';
import { salvataggi } from './salvataggi.js';

let ac = null, uscita = null, busMusica = null, busEffetti = null, bufRumore = null, onda25 = null;
let brano = null, prossimo = 0, indice = 0, orologio = null, nomeBrano = null, abbassata = false;
const ultimo = {};

const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const freq = (n) => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * 2 ** ((NOTE[m[1]] + (m[2] - 4) * 12 - 9) / 12); };

function avvia() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ac = new AC();
  uscita = ac.createGain(); uscita.gain.value = salvataggi.muto ? 0 : 0.8;
  const comp = ac.createDynamicsCompressor(); uscita.connect(comp); comp.connect(ac.destination);
  busMusica = ac.createGain(); busMusica.gain.value = 0.34; busMusica.connect(uscita);
  busEffetti = ac.createGain(); busEffetti.gain.value = 0.6; busEffetti.connect(uscita);
  bufRumore = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const d = bufRumore.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const N = 24, re = new Float32Array(N), im = new Float32Array(N);
  for (let n = 1; n < N; n++) im[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * 0.25);
  onda25 = ac.createPeriodicWave(re, im);
  return true;
}

function tono(f0, f1, dur, { tipo = 'square', vol = 0.3, dopo = 0, bus = busEffetti, quando = null } = {}) {
  const t = (quando ?? ac.currentTime) + dopo, o = ac.createOscillator(), g = ac.createGain();
  if (tipo === 'impulso') o.setPeriodicWave(onda25); else o.type = tipo;
  o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * 0.5); g.gain.linearRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
}
function rumore(f0, f1, dur, { vol = 0.4, dopo = 0, tipo = 'lowpass', q = 0.8, bus = busEffetti, quando = null } = {}) {
  const t = (quando ?? ac.currentTime) + dopo, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = bufRumore; s.loop = true; f.type = tipo; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}

const EFFETTI = {
  graffetta: () => { rumore(5200, 1800, 0.05, { vol: 0.28, tipo: 'bandpass' }); tono(880, 220, 0.06, { vol: 0.13 }); },
  postit: () => { rumore(3400, 1200, 0.05, { vol: 0.3, tipo: 'bandpass' }); tono(520, 260, 0.05, { vol: 0.14, tipo: 'triangle' }); },
  laser: () => { tono(1900, 420, 0.16, { vol: 0.15, tipo: 'sawtooth' }); tono(950, 210, 0.16, { vol: 0.12 }); },
  razzo: () => { rumore(700, 2600, 0.24, { vol: 0.35 }); tono(140, 320, 0.2, { vol: 0.16, tipo: 'sawtooth' }); },
  puntine: () => { rumore(4200, 500, 0.14, { vol: 0.5 }); tono(300, 90, 0.1, { vol: 0.2 }); },
  cannone: () => { rumore(2400, 300, 0.1, { vol: 0.38 }); tono(260, 80, 0.1, { vol: 0.24 }); },
  tastiera: () => { for (let i = 0; i < 4; i++) rumore(3800 - i * 500, 1500, 0.03, { vol: 0.35, dopo: i * 0.022, tipo: 'bandpass' }); tono(180, 70, 0.1, { vol: 0.25 }); },
  salto: () => tono(230, 520, 0.12, { vol: 0.15 }),
  molla: () => { tono(180, 760, 0.18, { vol: 0.2, tipo: 'triangle' }); tono(360, 1100, 0.12, { vol: 0.09, dopo: 0.04 }); },
  scatto: () => { rumore(6000, 2500, 0.05, { vol: 0.4, tipo: 'bandpass' }); tono(1600, 900, 0.05, { vol: 0.12 }); rumore(5000, 1500, 0.09, { vol: 0.3, dopo: 0.07, tipo: 'bandpass' }); },
  timbro: () => { rumore(700, 90, 0.2, { vol: 0.7 }); tono(150, 60, 0.18, { vol: 0.4, tipo: 'triangle' }); },
  atterra: () => rumore(500, 160, 0.07, { vol: 0.2 }),
  lancio: () => tono(420, 760, 0.1, { vol: 0.13, tipo: 'triangle' }),
  botto: () => { rumore(1800, 90, 0.42, { vol: 0.75 }); tono(130, 34, 0.36, { vol: 0.42, tipo: 'triangle' }); },
  bottone: () => { rumore(2400, 60, 1.1, { vol: 0.9 }); tono(110, 24, 0.9, { vol: 0.5, tipo: 'triangle' }); rumore(900, 60, 0.9, { vol: 0.5, dopo: 0.18 }); },
  rottura: () => { rumore(2600, 400, 0.16, { vol: 0.4 }); rumore(1200, 200, 0.12, { vol: 0.3, dopo: 0.05 }); },
  colpo: () => { rumore(2800, 900, 0.035, { vol: 0.18, tipo: 'bandpass' }); tono(330, 180, 0.04, { vol: 0.08 }); },
  sconfitto: () => { tono(520, 130, 0.2, { vol: 0.17 }); tono(390, 98, 0.2, { vol: 0.1, dopo: 0.03 }); },
  ferito: () => { tono(620, 110, 0.4, { vol: 0.28, tipo: 'sawtooth' }); rumore(1500, 200, 0.22, { vol: 0.4 }); },
  raccolto: () => { [523, 659, 784, 1047].forEach((f, i) => tono(f, f, 0.08, { vol: 0.16, dopo: i * 0.05 })); },
  moneta: () => { tono(988, 988, 0.05, { vol: 0.14 }); tono(1319, 1319, 0.16, { vol: 0.14, dopo: 0.05 }); },
  liberato: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tono(f, f, 0.11, { vol: 0.15, dopo: i * 0.07, tipo: 'impulso' })); },
  backup: () => { [660, 880, 660, 1320].forEach((f, i) => tono(f, f, 0.09, { vol: 0.15, dopo: i * 0.09 })); },
  fumetto: () => { tono(300, 420, 0.07, { vol: 0.14 }); tono(420, 340, 0.09, { vol: 0.14, dopo: 0.07 }); },
  avviso: () => { tono(880, 880, 0.07, { vol: 0.14 }); tono(880, 880, 0.07, { vol: 0.14, dopo: 0.12 }); },
  allarme: () => { for (let i = 0; i < 4; i++) { tono(660, 440, 0.24, { vol: 0.2, dopo: i * 0.3, tipo: 'sawtooth' }); } },
  raggio: () => { tono(90, 60, 0.42, { vol: 0.34, tipo: 'sawtooth' }); rumore(3200, 700, 0.4, { vol: 0.32 }); },
  stampa: () => { for (let i = 0; i < 3; i++) tono(240 + i * 40, 200, 0.03, { vol: 0.13, dopo: i * 0.04 }); },
  motore: () => { tono(70, 150, 0.3, { vol: 0.24, tipo: 'sawtooth' }); },
  menu: () => tono(660, 660, 0.05, { vol: 0.13 }),
  conferma: () => { tono(660, 660, 0.06, { vol: 0.15 }); tono(990, 990, 0.12, { vol: 0.15, dopo: 0.06 }); },
  vuota: () => { rumore(2000, 900, 0.04, { vol: 0.2, tipo: 'bandpass' }); },
  fineCorsa: () => { [392, 349, 311, 262].forEach((f, i) => tono(f, f * 0.98, 0.26, { vol: 0.2, dopo: i * 0.24, tipo: 'impulso' })); },
};
// distanza minima (s) tra due suoni uguali, per non impastare il volume
const PAUSA = { colpo: 0.05, graffetta: 0.05, postit: 0.045, botto: 0.06, sconfitto: 0.05, stampa: 0.1, avviso: 0.12 };

function prepara(nome) {
  const m = MUSICHE[nome];
  if (!m) return null;
  if (m.eventi) return m;
  const canale = (s) => {
    const ev = []; let i = 0;
    for (const k of s.replace(/\|/g, ' ').trim().split(/\s+/)) {
      if (k === '-') { if (ev.length) ev.at(-1).d++; } else if (k !== '.') ev.push({ i, d: 1, k });
      i++;
    }
    return { ev, n: i };
  };
  const c = { solista: canale(m.solista), arpeggio: canale(m.arpeggio), basso: canale(m.basso), batteria: canale(m.batteria) };
  m.passi = Math.max(...Object.values(c).map((q) => q.n));
  m.eventi = [...Array(m.passi)].map(() => []);
  for (const nome of Object.keys(c)) for (let r = 0; r < m.passi; r += c[nome].n) for (const e of c[nome].ev) if (r + e.i < m.passi) m.eventi[r + e.i].push({ canale: nome, d: e.d, f: nome === 'batteria' ? e.k : freq(e.k) });
  return m;
}

function pianifica() {
  if (!brano || !ac || ac.state !== 'running') return;
  const s = 60 / brano.bpm / 4;
  if (prossimo < ac.currentTime - 0.3) prossimo = ac.currentTime + 0.05;
  while (prossimo < ac.currentTime + 0.18) {
    for (const e of brano.eventi[indice]) {
      const o = { bus: busMusica, quando: prossimo };
      if (e.canale === 'solista') { tono(e.f, e.f, s * e.d * 0.92, { ...o, tipo: 'impulso', vol: 0.34 }); }
      else if (e.canale === 'arpeggio') tono(e.f, e.f, s * e.d * 0.7, { ...o, tipo: 'square', vol: 0.075 });
      else if (e.canale === 'basso') tono(e.f, e.f, s * e.d * 0.9, { ...o, tipo: 'triangle', vol: 0.52 });
      else if (e.f === 'K') { tono(150, 42, 0.11, { ...o, tipo: 'triangle', vol: 0.75 }); }
      else if (e.f === 'S') { rumore(3200, 900, 0.11, { ...o, vol: 0.36 }); }
      else rumore(8000, 6000, 0.03, { ...o, vol: 0.12, tipo: 'highpass' });
    }
    prossimo += s; indice++;
    if (indice >= brano.passi) { indice = 0; if (brano.unaVolta) { brano = null; nomeBrano = null; return; } }
  }
}

export const audio = {
  /** Da chiamare a ogni gesto dell'utente: i browser bloccano l'audio finché non si tocca qualcosa. */
  sblocca() {
    if (!ac && !avvia()) return;
    if (ac.state !== 'running') ac.resume?.().catch(() => {});
    if (!orologio) orologio = setInterval(pianifica, 40);
  },
  suona(nome) {
    if (!ac || ac.state !== 'running' || salvataggi.muto) return;
    const t = ac.currentTime;
    if (ultimo[nome] && t - ultimo[nome] < (PAUSA[nome] || 0.03)) return;
    ultimo[nome] = t;
    EFFETTI[nome]?.();
  },
  musica(nome) {
    if (nome === nomeBrano) return;
    nomeBrano = nome; brano = nome ? prepara(nome) : null; indice = 0; prossimo = ac ? ac.currentTime + 0.06 : 0;
  },
  /** Volume basso in pausa. */
  attenua(v) { if (v === abbassata) return; abbassata = v; if (busMusica) busMusica.gain.setTargetAtTime(v ? 0.1 : 0.34, ac.currentTime, 0.05); },
  sospendi(v) { if (!ac) return; if (v) ac.suspend?.().catch(() => {}); else ac.resume?.().catch(() => {}); },
  get brano() { return nomeBrano; },
  get muto() { return salvataggi.muto; },
  cambiaMuto() { salvataggi.muto = !salvataggi.muto; if (uscita) uscita.gain.setTargetAtTime(salvataggi.muto ? 0 : 0.8, ac.currentTime, 0.02); return salvataggi.muto; },
};
