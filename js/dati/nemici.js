// NEMICI COMUNI: resistenza, punti e tempi. Tempi in sessantesimi di secondo.
// preavviso = quanto dura l'animazione che annuncia l'attacco: più è lungo, più è facile schivare.
export const NEMICI = {
  cliente: { hp: 2, punti: 100, velocita: 0.65, preavviso: 38, attesa: 105 },
  bug: { hp: 2, punti: 80, velocita: 0.95, preavviso: 22, attesa: 70 },
  valigetta: { hp: 4, punti: 150, velocita: 0.7, carica: 2.7, preavviso: 36, attesa: 60 },
  drone: { hp: 3, punti: 150, velocita: 1.1, preavviso: 30, attesa: 80 },
  stampante: { hp: 9, punti: 250, velocita: 0, preavviso: 40, attesa: 95 },
};
