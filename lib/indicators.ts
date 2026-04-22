export function ema(values: number[], period: number) {
  if (values.length < period) return values[values.length - 1] ?? 0;
  const k = 2 / (period + 1);
  let current = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < values.length; i++) {
    current = values[i] * k + current * (1 - k);
  }
  return current;
}

export function rsi(values: number[], period = 14) {
  if (values.length <= period) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }
  let avgGain = gains / period;
  let avgLoss = losses / period;
  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
  }
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

export function avg(values: number[], period = 20) {
  const slice = values.slice(-period);
  if (!slice.length) return 0;
  return slice.reduce((a, b) => a + b, 0) / slice.length;
}

export function computeScore(input: {
  price: number;
  ema20: number;
  ema50: number;
  ema200: number;
  rsi: number;
  volume: number;
  avgVolume20: number;
}) {
  let score = 0;
  const reasons: string[] = [];

  if (input.price > input.ema200) {
    score += 25;
    reasons.push("Prix au-dessus EMA200");
  }
  if (input.ema20 > input.ema50 && input.ema50 > input.ema200) {
    score += 20;
    reasons.push("EMA20 > EMA50 > EMA200");
  }
  if (input.rsi >= 52 && input.rsi <= 72) {
    score += 20;
    reasons.push("RSI constructif");
  }
  if (input.volume > input.avgVolume20) {
    score += 15;
    reasons.push("Volume > moyenne 20");
  }
  if (input.price > input.ema20) {
    score += 10;
    reasons.push("Prix au-dessus EMA20");
  }
  if (input.price > input.ema50) {
    score += 10;
    reasons.push("Prix au-dessus EMA50");
  }

  return { score: Math.min(100, score), reasons };
}
