// Composição da aplicação: liga configuração, domínio, mapa e UI.
import { config } from './core/config.js';
import { progressBetween, splitRemaining } from './core/countdown.js';
import { RouteMap } from './map/route-map.js';

const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'full',
  timeStyle: 'short',
  timeZone: config.timeZone,
});

const pad = (n) => String(n).padStart(2, '0');

Vue.createApp({
  data() {
    return {
      now: Date.now(),
      tripLabel: dateFormatter.format(config.trip),
      photos: Array.from({ length: config.photoCount }, (_, i) => config.photoPattern(i + 1)),
      lightboxSrc: null,
    };
  },
  computed: {
    remaining() {
      return config.trip - this.now;
    },
    arrived() {
      return this.remaining <= 0;
    },
    parts() {
      const p = splitRemaining(this.remaining);
      return { d: p.days, h: pad(p.hours), m: pad(p.minutes), s: pad(p.seconds) };
    },
    progress() {
      return progressBetween(this.now, config.start, config.trip);
    },
    progressPct() {
      return (this.progress * 100).toFixed(1);
    },
    progressStyle() {
      return { width: (this.progress * 100).toFixed(2) + '%' };
    },
  },
  watch: {
    progress(value) {
      this.routeMap?.setProgress(value);
    },
  },
  mounted() {
    this.routeMap = new RouteMap('map', {
      origin: config.origin,
      destination: config.destination,
      steps: config.curveSteps,
      region: config.region,
      landmarks: config.landmarks,
    });
    this.routeMap.setProgress(this.progress);
    this.timer = setInterval(() => {
      this.now = Date.now();
    }, 1000);
    document.addEventListener('keydown', this.onKeydown);
  },
  beforeUnmount() {
    clearInterval(this.timer);
    document.removeEventListener('keydown', this.onKeydown);
  },
  methods: {
    openPhoto(src) {
      this.lightboxSrc = src;
    },
    closeLightbox() {
      this.lightboxSrc = null;
    },
    onKeydown(e) {
      if (e.key === 'Escape') this.closeLightbox();
    },
  },
}).mount('#app');
