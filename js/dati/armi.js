// ARMI. cadenza e vita sono in sessantesimi di secondo, velocità in pixel per passo.
export const ARMI = {
  graffettatrice: { nome: 'Graffettatrice', munizioni: Infinity, cadenza: 8, danno: 1, velocita: 8, vita: 60, suono: 'graffetta', bossolo: '#c9d2ea' },
  postit: { nome: 'Mitraglia di post-it', munizioni: 160, cadenza: 5, danno: 1, velocita: 8.5, vita: 55, dispersione: 0.05, suono: 'postit', bossolo: '#ffe14a' },
  laser: { nome: 'Laser del proiettore', munizioni: 45, cadenza: 13, danno: 3, raggio: true, suono: 'laser' },
  toner: { nome: 'Lanciarazzi di toner', munizioni: 20, cadenza: 26, danno: 4, velocita: 5, vita: 90, scoppio: { raggio: 34, danno: 6, tipo: 'toner' }, suono: 'razzo' },
  puntine: { nome: 'Spargi-puntine', munizioni: 26, cadenza: 24, danno: 2, velocita: 7.5, vita: 14, quanti: 7, ventaglio: 0.62, suono: 'puntine', bossolo: '#ff6a4a' },
  cannone: { nome: 'Cannone della sedia', munizioni: Infinity, cadenza: 7, danno: 2, velocita: 8, vita: 60, suono: 'cannone', bossolo: '#ffcf3a' },
};
export const GRANATA = { nome: 'Tazza di caffè', perVita: 10, massimo: 30, scoppio: { raggio: 40, danno: 10, tipo: 'caffe' } };
export const TASTIERA = { danno: 5, portata: 30, durata: 18 };
