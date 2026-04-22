export type AssetType = "stock" | "crypto" | "etf";
export type DataHealth = "live" | "limited" | "unavailable";
export type MetricValue = number | null;

export type WatchlistItem = {
  symbol: string;
  name: string;
  type: AssetType;
  currency: string;
  exchange?: string;
};

export type Position = {
  symbol: string;
  name: string;
  type: AssetType;
  quantity: number;
  avgPrice: number;
  currency: string;
};

export type MarketSnapshot = {
  symbol: string;
  name: string;
  type: AssetType;
  currency: string;
  price: MetricValue;
  changePct: MetricValue;
  ema20: MetricValue;
  ema50: MetricValue;
  ema200: MetricValue;
  rsi: MetricValue;
  volume: MetricValue;
  avgVolume20: MetricValue;
  score: number | null;
  reasons: string[];
  dataHealth: DataHealth;
  error?: string;
};
