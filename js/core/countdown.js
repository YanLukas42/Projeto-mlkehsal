// Lógica de tempo do domínio. Funções puras, testáveis sem DOM.

/** Fração do caminho percorrida entre start e trip, limitada a [0, 1]. */
export function progressBetween(now, start, trip) {
  const total = trip - start;
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, (now - start) / total));
}

/** Quebra o tempo restante em dias, horas, minutos e segundos. */
export function splitRemaining(remainingMs) {
  const rem = Math.max(0, remainingMs);
  return {
    days: Math.floor(rem / 86_400_000),
    hours: Math.floor(rem / 3_600_000) % 24,
    minutes: Math.floor(rem / 60_000) % 60,
    seconds: Math.floor(rem / 1_000) % 60,
  };
}
