// Configuração do site. Único lugar para ajustar datas e pontos do trajeto.

export const config = {
  // Início do trajeto (avião começa no Rio)
  start: new Date('2026-12-02T00:00:00-03:00'),
  // Data da viagem (chegada em Brasília)  <-- AJUSTE AQUI
  trip: new Date('2026-12-14T10:00:00-03:00'),
  timeZone: 'America/Sao_Paulo',
  origin: { name: 'RIO', coords: [-22.9068, -43.1729] },
  destination: { name: 'BRASÍLIA', coords: [-15.7939, -47.8828] },
  curveSteps: 160,
  photoCount: 15, // assets/fotos/foto-01.jpg ... foto-15.jpg
  photoPattern: (i) => `assets/fotos/foto-${String(i).padStart(2, '0')}.jpg`,
  // Área mínima do mapa ilustrado, em graus: [sul, norte] e [oeste, leste]
  region: { lat: [-36, 7], lon: [-62, -32] },
  // Marcos ilustrativos: posições decorativas, não geográficas. `icon` é a chave em js/map/landmarks.js
  landmarks: [
    { name: 'CRISTO REDENTOR', coords: [-21.0, -48.0], icon: 'cristo' },
    { name: 'PÃO DE AÇÚCAR', coords: [-26.4, -39.8], icon: 'pao' },
    { name: 'PLANALTO', coords: [-15.2, -52.0], icon: 'planalto' },
  ],
};
