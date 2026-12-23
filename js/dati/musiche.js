// MUSICHE ORIGINALI in formato testo. Ogni simbolo dura un sedicesimo:
//   nota (es. E5, F#4)   -  prolunga la nota precedente   .  pausa   |  solo per leggere meglio
// Batteria: K cassa, S rullante, h piatto, . niente
const x = (n, s) => Array(n).fill(s).join(' ');
const passo = (r, o = 2) => `${r}${o} . ${r}${o} ${r}${o + 1} . ${r}${o} ${r}${o + 1} . ${r}${o} . ${r}${o} ${r}${o + 1} . ${r}${o + 1} ${r}${o} .`;
// arpeggio di una battuta su tre note; basso a ottave, "a rimbalzo" e camminato
const arp = (a, b, c) => x(4, `${a} ${b} ${c} ${b}`);
const ottave = (r, o = 2) => x(4, `${r}${o} . ${r}${o + 1} .`);
const rimbalzo = (a, b, c) => `${a} . . ${a} . . ${b} . ${c} . . ${c} . ${b} ${a} .`;
const cammina = (a, b, c, d) => `${a} - - . ${b} - - . ${c} - - . ${d} - - .`;
const unisci = (...r) => r.join(' ');

export const MUSICHE = {
  titolo: {
    bpm: 112,
    solista: `E4 - . G4 - . A4 - . B4 - . D5 - B4 - | A4 - . G4 - . E4 - - - . . D4 - E4 - |
              G4 - . B4 - . D5 - . E5 - . D5 - B4 - | A4 - - - . . G4 - F#4 - - - . . . . |`,
    arpeggio: `E3 B3 E4 B3 G4 B3 E4 B3 E3 B3 E4 B3 G4 B3 E4 B3 | C3 G3 C4 G3 E4 G3 C4 G3 C3 G3 C4 G3 E4 G3 C4 G3 |
               G3 D4 G4 D4 B4 D4 G4 D4 G3 D4 G4 D4 B4 D4 G4 D4 | D3 A3 D4 A3 F#4 A3 D4 A3 D3 A3 D4 A3 F#4 A3 D4 A3 |`,
    basso: `E2 - - . E2 . . E2 - . G2 - . . B1 . | C2 - - . C2 . . C2 - . E2 - . . G1 . |
            G2 - - . G2 . . G2 - . B2 - . . D2 . | D2 - - . D2 . . D2 - . F#2 - . . A1 . |`,
    batteria: x(4, 'K . h . S . h K . K h . S . h h'),
  },
  // Direzione: mattina in ufficio, allegra e un po' funk
  livello1: {
    bpm: 132,
    solista: `E5 - G5 - . E5 - C5 - - D5 - E5 - - . | C5 - - A4 - - . A4 C5 - D5 - C5 - - . |
              A4 - C5 - . F5 - E5 - - D5 - C5 - - . | D5 - - B4 - - G4 - - - . . G4 A4 B4 . |
              E5 - G5 - . E5 - C5 - - D5 - E5 - G5 - | A5 - - G5 - - E5 - C5 - D5 - E5 - - . |
              F5 - E5 - D5 - . A4 - - D5 - F5 - - . | E5 - D5 - B4 - G4 - B4 - - - - - . . |
              A4 . A4 . C5 - - . A4 . C5 . F5 - - . | B4 . B4 . D5 - - . B4 . D5 . G5 - - . |
              G5 - F#5 - G5 - E5 - - - B4 - E5 - - . | C5 - B4 - A4 - - - E5 - - - C5 - - . |
              D5 - F5 - A5 - F5 - D5 - - . D5 E5 F5 . | G5 - F5 - D5 - B4 - G4 - A4 - B4 - D5 - |
              C5 - - . E5 - - . G5 - - . E5 - - . | C5 - - - - - - - . . . . G4 - B4 - |`,
    arpeggio: unisci(arp('C4', 'E4', 'G4'), arp('A3', 'C4', 'E4'), arp('F3', 'A3', 'C4'), arp('G3', 'B3', 'D4'), arp('C4', 'E4', 'G4'), arp('A3', 'C4', 'E4'), arp('D4', 'F4', 'A4'), arp('G3', 'B3', 'D4'),
      arp('F3', 'A3', 'C4'), arp('G3', 'B3', 'D4'), arp('E3', 'G3', 'B3'), arp('A3', 'C4', 'E4'), arp('D4', 'F4', 'A4'), arp('G3', 'B3', 'D4'), arp('C4', 'E4', 'G4'), arp('C4', 'E4', 'G4')),
    basso: unisci(rimbalzo('C2', 'E2', 'G2'), rimbalzo('A1', 'C2', 'E2'), rimbalzo('F1', 'A1', 'C2'), rimbalzo('G1', 'B1', 'D2'), rimbalzo('C2', 'E2', 'G2'), rimbalzo('A1', 'C2', 'E2'), rimbalzo('D2', 'F2', 'A2'), rimbalzo('G1', 'B1', 'D2'),
      rimbalzo('F1', 'A1', 'C2'), rimbalzo('G1', 'B1', 'D2'), rimbalzo('E2', 'G2', 'B2'), rimbalzo('A1', 'C2', 'E2'), rimbalzo('D2', 'F2', 'A2'), rimbalzo('G1', 'B1', 'D2'), rimbalzo('C2', 'E2', 'G2'), rimbalzo('C2', 'E2', 'G2')),
    batteria: unisci(x(7, 'K . h . S . h K . K h . S . h h'), 'K . h . S . h K S . S . S S K S', x(7, 'K . h h S . h . K K h . S . h h'), 'K . . . S . . . K . S . S S S S'),
  },
  // Social: cassa dritta da discoteca
  livello2: {
    bpm: 138,
    solista: `A4 - - C5 - - E5 - - - D5 - C5 - - . | A4 - - C5 - - F5 - - - E5 - C5 - - . |
              G4 - - C5 - - E5 - - - G5 - E5 - - . | D5 - - B4 - - G4 - - - B4 - D5 - - . |
              E5 . E5 . E5 - D5 - C5 - - . A4 - C5 - | F5 . F5 . F5 - E5 - C5 - - . A4 - C5 - |
              E5 . E5 . G5 - E5 - C5 - - . E5 - G5 - | D5 - - - B4 - - - D5 - G5 - - - - . |
              A5 - - G5 - - F5 - - - E5 - F5 - - . | B5 - - A5 - - G5 - - - F5 - G5 - - . |
              G5 - E5 - B4 - E5 - G5 - - - B5 - - . | A5 - - - E5 - - - C5 - - - A4 - - . |
              C5 - A4 - C5 - F5 - A5 - - - F5 - - . | D5 - B4 - D5 - G5 - B5 - - - G5 - - . |
              A5 - E5 - C5 - E5 - A5 - E5 - C5 - E5 - | G5 - D5 - B4 - D5 - G5 - - - . . . . |`,
    arpeggio: unisci(arp('A3', 'C4', 'E4'), arp('F3', 'A3', 'C4'), arp('G3', 'C4', 'E4'), arp('G3', 'B3', 'D4'), arp('A3', 'C4', 'E4'), arp('F3', 'A3', 'C4'), arp('G3', 'C4', 'E4'), arp('G3', 'B3', 'D4'),
      arp('F3', 'A3', 'C4'), arp('G3', 'B3', 'D4'), arp('E3', 'G3', 'B3'), arp('A3', 'C4', 'E4'), arp('F3', 'A3', 'C4'), arp('G3', 'B3', 'D4'), arp('A3', 'C4', 'E4'), arp('G3', 'B3', 'D4')),
    basso: unisci(...['A', 'F', 'C', 'G', 'A', 'F', 'C', 'G', 'F', 'G', 'E', 'A', 'F', 'G', 'A', 'G'].map((n) => ottave(n, 'CE'.includes(n) ? 2 : 1))),
    batteria: unisci(x(7, 'K . h . K S h . K . h . K S h h'), 'K . h . K S h . K S K S S S S S', x(7, 'K h h . K S h h K h h . K S h .'), 'K . K . K . K . S S S S S S S S'),
  },
  // SEO: marcia eroica in salita
  livello3: {
    bpm: 152,
    solista: `D5 - - - A4 - - - D5 - E5 - F#5 - - . | G5 - - - E5 - - - C5 - - - E5 - - . |
              D5 - - - B4 - - - G4 - B4 - D5 - - . | F#5 - - - E5 - D5 - A4 - - - - - . . |
              B4 - D5 - F#5 - - - B5 - A5 - F#5 - - . | G5 - F#5 - E5 - D5 - B4 - - - D5 - - . |
              E5 - - C#5 - - A4 - C#5 - E5 - A5 - - . | G5 - F#5 - E5 - C#5 - A4 - B4 - C#5 - E5 - |
              F#5 . F#5 . A5 - - . F#5 . D5 . F#5 - - . | E5 . E5 . G5 - - . E5 . C5 . E5 - - . |
              D5 . D5 . G5 - - . B5 . G5 . D5 - - . | C#5 - E5 - A5 - - - G5 - E5 - C#5 - - . |
              D5 - - - - - F#5 - B5 - - - - - A5 - | G5 - - - - - D5 - B4 - - - - - D5 - |
              E5 - F#5 - G5 - A5 - B5 - A5 - G5 - E5 - | D5 - - - - - - - . . A4 . D5 . F#5 . |`,
    arpeggio: unisci(arp('D4', 'F#4', 'A4'), arp('C4', 'E4', 'G4'), arp('G3', 'B3', 'D4'), arp('D4', 'F#4', 'A4'), arp('B3', 'D4', 'F#4'), arp('G3', 'B3', 'D4'), arp('A3', 'C#4', 'E4'), arp('A3', 'C#4', 'E4'),
      arp('D4', 'F#4', 'A4'), arp('C4', 'E4', 'G4'), arp('G3', 'B3', 'D4'), arp('A3', 'C#4', 'E4'), arp('B3', 'D4', 'F#4'), arp('G3', 'B3', 'D4'), arp('A3', 'C#4', 'E4'), arp('D4', 'F#4', 'A4')),
    basso: unisci(...['D', 'C', 'G', 'D', 'B', 'G', 'A', 'A', 'D', 'C', 'G', 'A', 'B', 'G', 'A', 'D'].map((n) => passo(n, 'DC'.includes(n) ? 2 : 1))),
    batteria: unisci(x(7, 'K . h S K . S h K . h S K S h h'), 'K . S . K . S . S S K S S S K S', x(7, 'K h S h K K S h K h S h K K S S'), 'K . . . K . . . S S S S S S S S'),
  },
  // Foto e video: passo felpato da film di spie
  livello4: {
    bpm: 128,
    solista: `C5 - . D#5 - . C5 - G4 - - - - . F#4 G4 | C5 - . D#5 - . F#5 - F5 - D#5 - C5 - - . |
              F5 - . G#5 - . F5 - C5 - - - - . B4 C5 | D5 - . F5 - . D5 - B4 - G4 - - - - . |
              G5 - - F#5 G5 - D#5 - C5 - - . D#5 - F5 - | G#5 - - G5 F5 - D#5 - C5 - - . C5 - D5 - |
              F5 - D#5 - C5 - G#4 - F4 - G#4 - C5 - D#5 - | D5 - - - B4 - - - G4 - - - . . . . |
              C5 . . C5 . . D#5 . . D5 . . C5 - - . | A#4 . . A#4 . . D5 . . C5 . . A#4 - - . |
              G#4 . . G#4 . . C5 . . A#4 . . G#4 - - . | G4 - A4 - B4 - C5 - D5 - D#5 - F5 - F#5 - |
              G5 - - - - - C6 - - - G5 - D#5 - - . | F5 - - - - - G#5 - - - F5 - C5 - - . |
              D5 - F5 - G5 - B5 - G5 - F5 - D5 - B4 - | C5 - - - - - - - G4 - F#4 - G4 - - . |`,
    arpeggio: unisci(...[['C4', 'D#4', 'G4'], ['C4', 'D#4', 'G4'], ['F3', 'G#3', 'C4'], ['G3', 'B3', 'F4'], ['C4', 'D#4', 'G4'], ['G#3', 'C4', 'D#4'], ['F3', 'G#3', 'C4'], ['G3', 'B3', 'F4'], ['C4', 'D#4', 'G4'], ['A#3', 'D4', 'F4'], ['G#3', 'C4', 'D#4'], ['G3', 'B3', 'F4'], ['C4', 'D#4', 'G4'], ['F3', 'G#3', 'C4'], ['G3', 'B3', 'F4'], ['C4', 'D#4', 'G4']]
      .map(([a, b, c]) => `. . ${b} . ${c} . . ${b} . . ${a} . ${c} . ${b} .`)),
    basso: unisci(cammina('C2', 'D#2', 'G2', 'A#2'), cammina('C2', 'A#1', 'A1', 'G#1'), cammina('F1', 'G#1', 'C2', 'D#2'), cammina('G1', 'B1', 'D2', 'F2'), cammina('C2', 'D#2', 'G2', 'D#2'), cammina('G#1', 'C2', 'D#2', 'C2'), cammina('F1', 'G1', 'G#1', 'A1'), cammina('G1', 'D2', 'B1', 'G1'),
      cammina('C2', 'G1', 'C2', 'D2'), cammina('A#1', 'F1', 'A#1', 'C2'), cammina('G#1', 'D#2', 'G#1', 'A1'), cammina('G1', 'A1', 'B1', 'D2'), cammina('C2', 'D#2', 'G2', 'C3'), cammina('F1', 'C2', 'G#1', 'F1'), cammina('G1', 'B1', 'D2', 'B1'), cammina('C2', 'G1', 'F#1', 'G1')),
    batteria: unisci(x(7, 'K . h . S . h h K . h K S . h .'), 'K . h . S . h . K S . S S . S .', x(7, 'K . h h S . h . K K h . S . h h'), 'K . S . K . S . K S S . S S S .'),
  },
  livello5: {
    bpm: 158,
    solista: `E5 - - B4 - - G4 - A4 - B4 - D5 - B4 - | E5 - - B4 - - G4 - F#4 - G4 - A4 - - . |
              G4 - C5 - E5 - - D5 - . C5 - B4 - G4 - | A4 - D5 - F#5 - - E5 - . D5 - C5 - A4 - |
              E5 - - G5 - - E5 - D5 - B4 - D5 - E5 - | D5 - - B4 - - G4 - B4 - D5 - G5 - - . |
              E5 - C5 - A4 - C5 - E5 - D5 - C5 - B4 - | D#5 - - B4 - - F#4 - B4 - D#5 - F#5 - - . |
              B4 - - - - - E5 - - - D5 - B4 - - - | C5 - - - - - G4 - - - A4 - B4 - - - |
              A4 - - - - - C5 - - - E5 - D5 - C5 - | B4 - - - - - - - . . F#4 G4 A4 B4 D5 D#5 |
              E5 . E5 . G5 . E5 . D5 . D5 . B4 - - . | C5 . C5 . E5 . C5 . B4 . G4 . A4 - - . |
              A4 - B4 - C5 - D5 - E5 - F#5 - G5 - A5 - | B5 - - - A5 - F#5 - D#5 - - - B4 - - . |`,
    arpeggio: `${x(2, 'E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4')} C4 E4 G4 E4 C4 E4 G4 E4 C4 E4 G4 E4 C4 E4 G4 E4 D4 F#4 A4 F#4 D4 F#4 A4 F#4 D4 F#4 A4 F#4 D4 F#4 A4 F#4
               E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 G3 B3 D4 B3 G3 B3 D4 B3 G3 B3 D4 B3 G3 B3 D4 B3 A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4
               E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 C4 E4 G4 E4 C4 E4 G4 E4 C4 E4 G4 E4 C4 E4 G4 E4 A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4
               E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 C4 E4 G4 E4 C4 E4 G4 E4 C4 E4 G4 E4 C4 E4 G4 E4 A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 A3 C4 E4 C4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4 B3 D#4 F#4 D#4`,
    basso: ['E', 'E', 'C', 'D', 'E', 'G', 'A', 'B', 'E', 'C', 'A', 'B', 'E', 'C', 'A', 'B'].map((n) => passo(n, 'AB'.includes(n) ? 1 : 2)).join(' '),
    batteria: x(3, x(3, 'K . h h S . h . K K h . S . h h') + ' K . h h S . h K . K S . S S h S') + ' ' + x(3, 'K h K h S h K h K h K h S h K h') + ' K . S . K . S . S S S S K S S S',
  },
  boss: {
    bpm: 172,
    solista: `E4 . E4 . F4 - E4 . B4 - A#4 - G4 - F4 - | E4 . E4 . F4 - E4 . D#4 - E4 - G4 - A#4 - |
              B4 . B4 . C5 - B4 . E5 - D#5 - C5 - B4 - | A#4 - - - B4 - - - C5 - - - D#5 - - - |
              E5 - - . E5 - - . G5 - F5 - E5 - D#5 - | C5 - - . C5 - - . E5 - D#5 - C5 - B4 - |
              A4 - C5 - E5 - A5 - G5 - E5 - C5 - A4 - | B4 - D#5 - F#5 - A5 - B5 - - - . . . . |`,
    arpeggio: `${x(4, 'E4 B3 F4 B3 E4 B3 G4 B3 E4 B3 F4 B3 A#4 B3 G4 B3')} E4 G4 B4 E5 B4 G4 E4 G4 E4 G4 B4 E5 B4 G4 E4 G4 C4 E4 G4 C5 G4 E4 C4 E4 C4 E4 G4 C5 G4 E4 C4 E4 A3 C4 E4 A4 E4 C4 A3 C4 A3 C4 E4 A4 E4 C4 A3 C4 B3 D#4 F#4 B4 F#4 D#4 B3 D#4 B3 D#4 F#4 B4 F#4 D#4 B3 D#4`,
    basso: `${x(4, 'E2 E2 . E2 F2 . E2 E2 . E2 A#1 . B1 . D2 .')} E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E2 E3 E2 E3 E2 E3 C2 C2 C3 C2 C2 C3 C2 C2 C3 C2 C2 C3 C2 C3 C2 C3 A1 A1 A2 A1 A1 A2 A1 A1 A2 A1 A1 A2 A1 A2 A1 A2 B1 B1 B2 B1 B1 B2 B1 B1 B2 B1 B1 B2 B1 B2 B1 B2`,
    batteria: x(7, 'K . K h S . K h K . K h S . h h') + ' K S K S K S K S S S S S S S S S',
  },
  vittoria: {
    bpm: 140, unaVolta: true,
    solista: 'G4 . G4 . G4 . C5 - - - E5 - G5 - - - | F5 - D5 - B4 - D5 - G5 - - - - - - - | C5 - E5 - G5 - C6 - - - - - - - . . |',
    arpeggio: 'C4 E4 G4 E4 C4 E4 G4 E4 C4 E4 G4 E4 C4 E4 G4 E4 | G3 B3 D4 B3 G3 B3 D4 B3 G3 B3 D4 B3 G3 B3 D4 B3 | C4 E4 G4 E4 C4 E4 G4 E4 C4 - - - - - - - |',
    basso: 'C2 . C3 . C2 . C3 . C2 . C3 . E2 . G2 . | G1 . G2 . G1 . G2 . B1 . B2 . D2 . F2 . | C2 . E2 . G2 . C3 - - - - - . . . . |',
    batteria: 'K . h . S . h . K . h . S . h . | K . h . S . h . K . h . S . S S | K . S . K . S K . . . . . . . . |',
  },
};
