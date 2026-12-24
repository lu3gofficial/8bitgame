# Operazione Venerdì

Run and gun a scorrimento laterale in pixel art, ambientato in LU3G.
JavaScript, HTML, CSS e Canvas: nessuna libreria, nessun file esterno, nessuna compilazione.

5 livelli (uno per reparto), 10 personaggi, 5 mini-boss e 5 boss finali. Si gioca da computer e da telefono in orizzontale.

## Provarlo sul computer

Il gioco usa i moduli JavaScript, che i browser bloccano se apri `index.html` con un doppio clic.
Serve un piccolo server locale. Dalla cartella del gioco:

```bash
python3 -m http.server 8000
```

poi apri <http://localhost:8000>. In alternativa vanno bene `npx serve` o "Live Server" di VS Code.

## Metterlo online

È un sito statico: niente PHP, Node o database, e tutti i percorsi sono relativi, quindi funziona in qualsiasi sottocartella.
Servono solo `index.html`, `css/` e `js/` (la cartella `prove/` contiene i test e online non serve).

**Con Plesk e Git** (si aggiorna da GitHub):

1. In Plesk apri il dominio su cui vuoi il gioco, poi **Git** > **Aggiungi repository**.
2. Scegli il repository remoto e incolla `https://github.com/lu3gofficial/8bitgame.git`.
3. Scegli il ramo `main` e come cartella di destinazione `httpdocs/game` (o la sottocartella `game` della cartella principale del sito): il gioco risponde su `/game/`.
   Non usare la radice, se lì c'è già un sito.
4. Scegli la pubblicazione automatica, oppure premi **Pull** e **Deploy** a ogni aggiornamento.

**A mano**: carica `index.html`, `css/` e `js/` in una cartella del sito con il File Manager.

In entrambi i casi `index.html` è la pagina che il server mostra da sola aprendo l'indirizzo della cartella.
Dopo un aggiornamento, se vedi la versione vecchia ricarica con Ctrl+F5.

## Comandi

| Azione | Tastiera | Telefono |
| --- | --- | --- |
| Correre | Frecce o A / D | Pad |
| Mirare in alto e in diagonale | Su o W, anche con destra/sinistra | Pad in alto |
| Abbassarsi (in aria: sparare in giù) | Giù o S | Pad in basso |
| Saltare, più a lungo = più in alto | Spazio o K | A |
| Sparare, tenuto = raffica | J o X | B |
| Tazza di caffè (granata) | L o G | A + B insieme |
| Scendere da una piattaforma o dalla sedia | Giù + salto | Giù + A |
| Pausa / muto | P o Esc / M | Pulsanti in alto |

Nei menu: frecce e Invio, Esc per tornare indietro, oppure un tocco.

Vicino a un nemico lo sparo diventa da solo un colpo di tastiera. Tocca un collega per liberarlo,
tocca la sedia corazzata per salirci: con Giù la sedia si abbassa e schiva i colpi alti.

## Reparti e livelli

| Reparto | Personaggi | Vantaggio | Livello | Mini-boss | Boss |
| --- | --- | --- | --- | --- | --- |
| Direzione | Giordano, Luigi | una vita in più | 1. Sala riunioni e corridoi | La call infinita | La fattura mai pagata |
| Social e grafica | Giulia, Arianna, Alessia | raffica più veloce | 2. Dentro il feed | Gli abiti da sposa di Magda | Il font sbagliato |
| SEO e ADV | Giorgio, Andrea | raccoglie da più lontano | 3. Scalata alla prima pagina | Il crawler affamato | L'Algoritmo |
| Foto e video | Cesare | il flash stordisce i vicini quando viene colpito | 4. Il set fotografico | La giraffa impazzita | Il cugino col telefonino |
| Sviluppo | Francesco, Vincenzo | più munizioni speciali | 5. Sala server in fiamme | Il conflitto di merge | Il deploy del venerdì |

Con qualsiasi personaggio si gioca qualsiasi livello. Un livello si apre finendo quello prima; record e livelli aperti restano nel browser.

Per provare subito tutti i livelli aggiungi `?livelli=tutti` all'indirizzo: li apre senza salvarlo.

## Dove si modifica

| Cosa | File |
| --- | --- |
| Aspetto e reparto dei personaggi, bonus, clienti | `js/dati/personaggi.js` |
| Frasi dei clienti, ringraziamenti, fine partita | `js/dati/frasi.js` |
| Livelli: mappa, nome, colleghi, frasi proprie, arene, suggerimenti | `js/dati/livello1.js` ... `livello5.js` |
| Armi e granate (danno, cadenza, munizioni) | `js/dati/armi.js` |
| Resistenza e ritmo dei nemici | `js/dati/nemici.js` |
| Nomi, resistenza e ritmo dei boss | `js/dati/boss.js` |
| Musiche, una per livello | `js/dati/musiche.js` |

### Personaggi

Ogni testa è un disegno di 17x17 caratteri, dove ogni lettera è un colore (la legenda è in cima al file).
Le teste riprendono le foto della pagina team. Sotto ci sono i colori di pelle, capelli, barba, maglia, pantaloni e scarpe. Il viso guarda sempre a destra.
Facoltativi: `ciocca` (capelli lunghi sulla schiena), `cappuccio` e `zip`.

### Livelli

La mappa è un disegno di caratteri, uno per ogni casella di 16x16 pixel: `#` pavimento, `=` piattaforma,
`L` trampolino, `c` cliente, `b` bug, `o` moneta e così via (legenda completa in cima a `livello5.js`).
Tutte le righe di una sezione devono avere la stessa lunghezza.

- `quota` rialza una sezione di quel numero di caselle; una sezione più alta di 17 righe fa salire la telecamera.
- `tema` sceglie lo sfondo: `ufficio`, `feed`, `serp`, `set`, `server` (i disegni sono in `js/sfondi/`).
- `fumetti` sono le frasi dei clienti che escono soprattutto in quel livello.
- Per non creare salti impossibili: gradini di 3 caselle al massimo (7 con il trampolino), buche di 4 al massimo.
  `node prove/percorsi.mjs` controlla che ogni livello si possa percorrere.

### Difficoltà

- Più facile: alza `preavviso` e `attesa` in `nemici.js` e `boss.js`, abbassa `hp`.
- Più munizioni: `munizioni` in `armi.js`.

## Come è fatto

| File in `js/` | Compito |
| --- | --- |
| `main.js` | avvio, ciclo a 60 passi al secondo, passaggi fra schermate |
| `input.js` | tastiera e touch, tradotti nelle stesse azioni |
| `mondo.js`, `livelli.js`, `fisica.js` | partita in corso, lettura delle mappe, urti e gravità |
| `giocatore.js`, `mezzo.js`, `armi.js` | personaggio, sedia corazzata, colpi |
| `nemici.js`, `boss.js`, `boss/` | comportamento degli avversari; `boss/comune.js` contiene gli attacchi pronti da riusare |
| `sprite.js`, `sfondi.js`, `sfondi/`, `pixel.js`, `font.js` | tutta la grafica, disegnata dal codice |
| `preparazione.js` | crea gli sprite in anticipo, per non avere scatti in partita |
| `audio.js` | effetti e musica con Web Audio |
| `interfaccia.js`, `effetti.js` | menu, barre, esplosioni, scritte |
| `salvataggi.js` | record, livelli aperti, personaggio e audio nel browser (`localStorage`) |

Aprendo il gioco con `?debug=1` la partita è disponibile nella console come `gioco`.

## Prove automatiche

Nella cartella `prove/` un robot gioca davvero, premendo gli stessi tasti di una persona. Servono Node e Playwright,
e il gioco servito in locale:

```bash
URLB=http://localhost:8000 node prove/completa.mjs 3 1 giorgio
```

| Prova | Cosa controlla |
| --- | --- |
| `percorsi.mjs`, `musiche.mjs` | livelli percorribili e note valide, senza browser |
| `completa.mjs <livello> [partite] [personaggio]` | il livello si finisce |
| `solo_boss.mjs <livello> <mini o boss> [volte]` | durata degli scontri e colpi presi |
| `telefono.mjs`, `tastiera.mjs`, `avanzamento.mjs` | comandi, multitouch, menu, sblocco dei livelli, salvataggi |
| `visibili.mjs <livello>` | ogni ostacolo si vede |
| `lento.mjs <livello> [fattore]` | fluidità con processore rallentato |
| `panorami.mjs`, `galleria.mjs`, `momenti.mjs`, `schermate.mjs` | fotografano livelli, attacchi dei boss, partite e menu |
