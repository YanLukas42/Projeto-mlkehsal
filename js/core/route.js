// Geometria do trajeto. Funções puras, sem dependência de DOM ou mapa.

/**
 * Ponto em t ∈ [0, 1] na curva quadrática entre origem e destino.
 * A curva bulge levemente para o norte-leste, como uma rota de avião.
 */
export function pointOnRoute(origin, destination, t) {
  const midLat = (origin[0] + destination[0]) / 2;
  const midLon = (origin[1] + destination[1]) / 2;
  const dLat = destination[0] - origin[0];
  const dLon = destination[1] - origin[1];
  const control = [midLat - 0.2 * dLon, midLon + 0.2 * dLat];
  const u = 1 - t;
  return [
    u * u * origin[0] + 2 * u * t * control[0] + t * t * destination[0],
    u * u * origin[1] + 2 * u * t * control[1] + t * t * destination[1],
  ];
}

/** Amostra a rota inteira em `steps + 1` pontos. */
export function sampleRoute(origin, destination, steps) {
  return Array.from({ length: steps + 1 }, (_, i) =>
    pointOnRoute(origin, destination, i / steps),
  );
}
