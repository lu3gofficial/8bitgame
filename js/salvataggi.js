// Record, livelli sbloccati e preferenze in localStorage. Se il browser lo blocca, il gioco va avanti lo stesso.
const CHIAVE = 'lu3g-operazione-venerdi';
const base = () => ({ versione: 2, record: {}, sbloccati: [1], muto: false, chi: null });
let dati = base();
try {
  const letti = JSON.parse(localStorage.getItem(CHIAVE) || '{}');
  if (letti.versione !== 2) { delete letti.sbloccati; delete letti.versione; } // salvataggi dell'anteprima: restano solo i record
  dati = { ...base(), ...letti };
} catch { /* salvataggio non disponibile */ }
// aprendo il gioco con ?livelli=tutti si possono provare tutti i livelli (senza salvarlo)
const tutti = new URLSearchParams(location.search).get('livelli') === 'tutti';

function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(dati)); } catch { /* idem */ } }

export const salvataggi = {
  record: (livello) => dati.record[livello] || 0,
  /** Registra i punti; ritorna true se è un nuovo record. */
  registra(livello, punti) {
    const nuovo = punti > (dati.record[livello] || 0);
    if (nuovo) { dati.record[livello] = punti; salva(); }
    return nuovo;
  },
  sbloccato: (livello) => tutti || dati.sbloccati.includes(livello),
  sblocca(livello) { if (!dati.sbloccati.includes(livello)) { dati.sbloccati.push(livello); salva(); } },
  /** Ultimo personaggio scelto. */
  get chi() { return dati.chi; },
  set chi(v) { dati.chi = v; salva(); },
  get muto() { return !!dati.muto; },
  set muto(v) { dati.muto = !!v; salva(); },
};
