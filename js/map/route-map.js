// Mapa ilustrado em SVG vetorial. Sem tiles, sem Leaflet.
import { sampleRoute } from '../core/route.js';
import { BRAZIL_OUTLINE, TREES } from './brazil-outline.js';
import { LANDMARK_ICONS } from './landmarks.js';

const NS = 'http://www.w3.org/2000/svg';
const OUTLINE = '#1d1d3b';
const PLANE_PX = 64; // tamanho do avião na tela
const PLANE_NOSE_TILT = 22; // a imagem do avião aponta ~22° para baixo da horizontal (assets/img/aviao.png)
const ICON_PX = 60; // tamanho dos marcos na tela
const TREE_PX = 22; // tamanho das árvores na tela
const SHADOW_PX = 6; // deslocamento da sombra da costa
const GALLERY_RESERVE_PX = 170; // faixa inferior ocupada pela galeria

function el(tag, attrs, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent?.appendChild(node);
  return node;
}

function pathData(points, closed = false) {
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(3)} ${y.toFixed(3)}`).join(' ');
  return closed ? d + ' Z' : d;
}

export class RouteMap {
  /**
   * @param {string} elementId contêiner onde o SVG é montado
   * @param {object} opts { origin, destination, steps, region, landmarks }
   *   region: { lat: [sul, norte], lon: [oeste, leste] } — área mínima a enquadrar
   */
  constructor(elementId, { origin, destination, steps, region, landmarks = [] }) {
    this.origin = origin;
    this.destination = destination;
    this.region = region;
    this.landmarks = landmarks;
    // Projeção equiretangular com correção de cos(lat) na longitude
    this.kx = Math.cos((((region.lat[0] + region.lat[1]) / 2) * Math.PI) / 180);
    this.width = (region.lon[1] - region.lon[0]) * this.kx;
    this.height = region.lat[1] - region.lat[0];

    this.points = sampleRoute(origin.coords, destination.coords, steps).map(this._project, this);
    this.container = document.getElementById(elementId);
    this._build();

    window.addEventListener('resize', () => this._layout());
    this._layout();
  }

  /** Posiciona o avião na fração `progress` (0..1) da rota. */
  setProgress(progress) {
    this.progress = progress;
    const last = this.points.length - 1;
    const i = Math.round(progress * last);
    const [x, y] = this.points[i];
    const a = this.points[Math.max(0, i - 1)];
    const b = this.points[Math.min(last, i + 1)];
    // avião de perfil: o nariz segue a direção do voo e a imagem espelha quando vai para a esquerda (sem ficar de cabeça para baixo)
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const flip = dx < 0;
    const angle = (Math.atan2(dy, flip ? -dx : dx) * 180) / Math.PI - PLANE_NOSE_TILT;

    const scale = (PLANE_PX * this.unit) / 24;
    this.plane.setAttribute('transform', `translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) rotate(${angle}) translate(-12 -12)`);
    this.travelled.setAttribute('d', pathData(this.points.slice(0, i + 1)));
  }

  _project([lat, lon]) {
    return [(lon - this.region.lon[0]) * this.kx, this.region.lat[1] - lat];
  }

  _build() {
    this.svg = el('svg', { class: 'map-svg', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid meet' }, this.container);

    // terra: espuma na costa, sombra dura e o continente (estilos em css/app.css)
    const landD = pathData(BRAZIL_OUTLINE.map((ll) => this._project(ll)), true);
    el('path', { d: landD, class: 'map-foam' }, this.svg);
    this.shadow = el('path', { d: landD, class: 'map-shadow' }, this.svg);
    el('path', { d: landD, class: 'map-land' }, this.svg);

    // árvores decorativas
    this.trees = TREES.map((coords) => {
      const [x, y] = this._project(coords);
      const group = el('g', { class: 'map-tree' }, this.svg);
      el('rect', { x: 8.5, y: 14, width: 3, height: 8, class: 'map-tree__trunk' }, group);
      el('circle', { cx: 10, cy: 10, r: 8, class: 'map-tree__crown' }, group);
      el('circle', { cx: 7.5, cy: 7.5, r: 2.4, class: 'map-tree__light' }, group);
      return { group, x, y };
    });

    // marcos
    this.marks = this.landmarks.map(({ name, coords, icon }) => {
      const [x, y] = this._project(coords);
      const group = el('g', { fill: 'none', stroke: OUTLINE, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, this.svg);
      LANDMARK_ICONS[icon](group, el);
      const label = el('text', { class: 'map-label', 'text-anchor': 'middle' }, this.svg);
      label.textContent = name;
      return { group, label, x, y };
    });

    // rota tracejada (fundo) e trecho percorrido
    this.dashed = el('path', {
      d: pathData(this.points), fill: 'none', stroke: OUTLINE, 'stroke-opacity': 0.5, 'stroke-width': 3,
      'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke',
    }, this.svg);
    this.travelled = el('path', {
      fill: 'none', stroke: '#ff6fa3', 'stroke-width': 7,
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke',
    }, this.svg);

    // origem e destino
    this.endpoints = [this.origin, this.destination].map(({ name, coords }) => {
      const [x, y] = this._project(coords);
      const dot = el('circle', {
        cx: x, cy: y, fill: '#ffd23f', stroke: OUTLINE, 'stroke-width': 3, 'vector-effect': 'non-scaling-stroke',
      }, this.svg);
      const label = el('text', { class: 'map-label' }, this.svg);
      label.textContent = name;
      return { dot, label, x, y };
    });

    // avião: imagem CC0 numa caixa 24×24 centrada em (12,12), transformada em setProgress
    this.plane = el('g', {}, this.svg);
    el('image', { href: 'assets/img/aviao.png', x: 0, y: 0, width: 24, height: 24, class: 'sticker' }, this.plane);
  }

  /** Enquadra a região acima da galeria e dimensiona marcos, rótulos e traços em unidades do SVG. */
  _layout() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const fitH = h - GALLERY_RESERVE_PX;
    // a região inteira cabe na área útil; o excedente lateral vira mar
    const unit = Math.max(this.height / fitH, this.width / w) * 1.04; // unidades por pixel
    const vw = w * unit;
    const vh = h * unit;
    // centro da região fica no centro da área útil (acima da galeria)
    const top = this.height / 2 - (fitH / 2) * unit;
    this.svg.setAttribute('viewBox', `${this.width / 2 - vw / 2} ${top} ${vw} ${vh}`);
    this.unit = unit;

    this.dashed.setAttribute('stroke-dasharray', `${2 * unit} ${10 * unit}`);
    this.shadow.setAttribute('transform', `translate(${SHADOW_PX * unit} ${SHADOW_PX * unit})`);

    const treeScale = (TREE_PX * unit) / 20;
    for (const { group, x, y } of this.trees) {
      group.setAttribute('transform', `translate(${x - 10 * treeScale} ${y - 22 * treeScale}) scale(${treeScale})`);
    }

    const iconScale = (ICON_PX * unit) / 40;
    for (const { group, label, x, y } of this.marks) {
      group.setAttribute('transform', `translate(${x - 20 * iconScale} ${y - 38 * iconScale}) scale(${iconScale})`);
      group.setAttribute('stroke-width', 1.6);
      label.setAttribute('x', x);
      label.setAttribute('y', y + 10 * unit);
      label.setAttribute('font-size', 12 * unit);
      label.setAttribute('stroke-width', 3 * unit);
    }
    for (const { dot, label, x, y } of this.endpoints) {
      dot.setAttribute('r', 7 * unit);
      label.setAttribute('x', x + 14 * unit);
      label.setAttribute('y', y - 12 * unit);
      label.setAttribute('font-size', 14 * unit);
      label.setAttribute('stroke-width', 3 * unit);
    }
    if (this.progress !== undefined) this.setProgress(this.progress);
  }
}
