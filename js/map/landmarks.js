// Ícones cartoon dos marcos. Cada desenho cabe numa caixa de 40×40, com a base em y=38.
// Os traços herdam a cor e a espessura do grupo (definidos em route-map.js).

const PAPER = '#fff8e7';
const STONE = '#e8e1cf';
const GLASS = '#8fdcff';

export const LANDMARK_ICONS = {
  // Cristo Redentor: ilustração CC0 (assets/img/cristo.png) sobre um morro desenhado
  cristo(g, el) {
    el('path', { d: 'M3 38 C9 33 13 31 20 31 C27 31 31 33 37 38 Z', fill: '#6fcf86' }, g);
    el('image', { href: 'assets/img/cristo.png', x: 0, y: -6, width: 40, height: 40, class: 'sticker' }, g);
  },

  // Pão de Açúcar: morro da Urca, o Pão e o bondinho
  pao(g, el) {
    el('path', { d: 'M2 38 C2 20 9 11 16 11 C23 11 26 20 26 38 Z', fill: '#c9c3d9' }, g);
    el('path', { d: 'M20 38 C20 29 25 24 31 24 C36 24 38 31 38 38 Z', fill: '#b3abc9' }, g);
    el('path', { d: 'M2 38 C2 33 4 30 6 29 C8 32 9 35 9 38 Z', fill: '#6fcf86', stroke: 'none' }, g); // mata
    el('path', { d: 'M16 11 L31 24', fill: 'none', 'stroke-dasharray': '2 2' }, g); // cabo
    el('rect', { x: 21, y: 15.5, width: 4.4, height: 3.4, rx: 0.8, fill: '#ff6fa3' }, g); // bondinho
  },

  // Palácio do Planalto: colunas curvas, fachada de vidro e bandeira
  planalto(g, el) {
    el('rect', { x: 1, y: 35, width: 38, height: 3, rx: 1, fill: STONE }, g); // rampa/base
    el('rect', { x: 4, y: 20, width: 32, height: 15, fill: GLASS }, g); // vidro
    for (let i = 0; i < 7; i++) {
      const x = 6 + i * 4.7;
      el('path', { d: `M${x - 1.5} 20 Q${x + 0.7} 27 ${x - 0.6} 35 L${x + 0.6} 35 Q${x + 1.9} 27 ${x + 1.5} 20 Z`, fill: PAPER }, g);
    }
    el('rect', { x: 2, y: 16, width: 36, height: 4, rx: 1, fill: PAPER }, g); // laje
    el('rect', { x: 6, y: 12.5, width: 28, height: 3.5, rx: 1, fill: GLASS }, g); // andar superior
    el('path', { d: 'M31 12.5 L31 4', fill: 'none' }, g); // mastro
    el('path', { d: 'M31 4 L38 5.6 L31 7.2 Z', fill: '#4fb36b' }, g); // bandeira
  },
};
