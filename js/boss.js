// BOSS: elenco. Ogni file in boss/ contiene mini-boss e boss di un livello.
// Interfaccia comune: passo(m), disegna(ctx,m,cx,cy), parti() = zone colpibili, pericoli() = zone che fanno male,
// colpito(danno, parte, m). Ogni attacco ha uno stato di preavviso ben visibile prima di fare danno.
import * as uno from './boss/livello1.js';
import * as due from './boss/livello2.js';
import * as tre from './boss/livello3.js';
import * as quattro from './boss/livello4.js';
import * as cinque from './boss/livello5.js';

// nome usato nei file dei livelli -> [classe, generatore dei suoi sprite]
const TIPI = {
  call: [uno.Call, uno.spriteCall], fattura: [uno.Fattura, uno.spriteFattura],
  abiti: [due.Abiti, due.spriteAbiti], font: [due.Font, due.spriteFont],
  crawler: [tre.Crawler, tre.spriteCrawler], algoritmo: [tre.Algoritmo, tre.spriteAlgoritmo],
  giraffa: [quattro.Giraffa, quattro.spriteGiraffa], cugino: [quattro.Cugino, quattro.spriteCugino],
  merge: [cinque.Merge, cinque.spriteMerge], deploy: [cinque.Deploy, cinque.spriteDeploy],
};
export function creaBoss(tipo, m, L, suolo) { return new TIPI[tipo][0](m, L, suolo); }
export const spriteBoss = (tipo) => TIPI[tipo][1]();
