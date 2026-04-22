import { Position, WatchlistItem } from "./types";

export const defaultWatchlist: WatchlistItem[] = [
  { symbol: "BTC/USD", name: "Bitcoin", type: "crypto", currency: "USD", exchange: "Crypto" },
  { symbol: "ETH/USD", name: "Ethereum", type: "crypto", currency: "USD", exchange: "Crypto" },
  { symbol: "NVDA", name: "NVIDIA", type: "stock", currency: "USD", exchange: "NASDAQ" },
  { symbol: "MC.PAR", name: "LVMH", type: "stock", currency: "EUR", exchange: "Euronext Paris" }
];

export const defaultPositions: Position[] = [
  { symbol: "BTC/USD", name: "Bitcoin", type: "crypto", quantity: 0.15, avgPrice: 62000, currency: "USD" },
  { symbol: "NVDA", name: "NVIDIA", type: "stock", quantity: 8, avgPrice: 118, currency: "USD" }
];
