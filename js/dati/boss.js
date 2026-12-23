// BOSS: nomi, resistenza e ritmo. Tempi in sessantesimi di secondo.
// fasi = punti vita di ogni fase; preavviso = quanto dura l'annuncio di un attacco (più è lungo, più è facile);
// pausa = respiro tra un attacco e l'altro; annunci = scritta al cambio di fase; onda = colori delle onde a terra.
export const BOSS = {
  // livello 1
  call: { nome: 'La call infinita', fasi: [46, 44], preavviso: 52, pausa: 76, punti: 1500, annunci: ['UN ULTIMO PUNTO...'], colori: ['#59607c', '#e8393b', '#7ac0d8', '#ffffff'], onda: ['#8a5ae0', '#d0c0ff'] },
  fattura: { nome: 'La fattura mai pagata', fasi: [120, 120], preavviso: 52, pausa: 72, punti: 4000, finale: true, annunci: ['SCADUTA DA 120 GIORNI'], colori: ['#fffaf0', '#c4182e', '#d8ccb0', '#3f9be8'], onda: ['#c4182e', '#ffb0a0'] },
  // livello 2: ogni fase è un abito
  abiti: { nome: 'Gli abiti da sposa di Magda', fasi: [38, 38, 40], preavviso: 48, pausa: 66, punti: 1700, annunci: ['NE RESTANO DUE', 'L\'ULTIMO È FURIOSO'], onda: ['#e8559b', '#ffd0e4'] },
  font: { nome: 'Il font sbagliato', fasi: [90, 90, 90], preavviso: 48, pausa: 66, punti: 4300, finale: true, annunci: ['ORA IN GOTICO!', 'ORA CON L\'ARCOBALENO!'], colori: ['#3f9be8', '#ffcf3a', '#ff4a4a', '#8a5aff'], onda: ['#8a5aff', '#ffd83a'] },
  // livello 3
  crawler: { nome: 'Il crawler affamato', fasi: [50, 52], preavviso: 46, pausa: 62, punti: 1900, annunci: ['SCANSIONE PROFONDA'], colori: ['#2f5a8c', '#4a86c4', '#c9d2ea', '#ff4a4a'], onda: ['#4a86c4', '#c4ecff'] },
  algoritmo: { nome: 'L\'Algoritmo', fasi: [100, 105, 105], preavviso: 48, pausa: 62, punti: 4600, finale: true, annunci: ['SONO CAMBIATE LE REGOLE', 'SONO CAMBIATE DI NUOVO'], colori: ['#2f8fe0', '#e0344c', '#f0b02a', '#ffffff'], onda: ['#f0b02a', '#fff0a8'] },
  // livello 4
  giraffa: { nome: 'La giraffa impazzita', fasi: [58, 60], preavviso: 44, pausa: 60, punti: 2000, annunci: ['MICROFONO APERTO!'], colori: ['#f0b83a', '#a85f22', '#8d8a94', '#343a52'], onda: ['#ff8a24', '#ffe27a'] },
  cugino: { nome: 'Il cugino col telefonino', fasi: [110, 115, 110], preavviso: 46, pausa: 60, punti: 4800, finale: true, annunci: ['ORA ANCHE COL DRONE!', 'BATTERIA QUASI SCARICA!'], colori: ['#e8434a', '#2fa87c', '#ffe27a', '#2a2e42'], onda: ['#f0c81e', '#ffffff'] },
  // livello 5
  merge: { nome: 'Il conflitto di merge', hpTesta: 62, preavviso: 44, pausa: 62, punti: 2000, frase: '<<<<<<< HEAD' },
  deploy: { nome: 'Il deploy del venerdì', hp: 230, hp2: 200, preavviso: 50, pausa: 58, punti: 5000, frase: 'Tanto è una modifica piccola!' },
};
