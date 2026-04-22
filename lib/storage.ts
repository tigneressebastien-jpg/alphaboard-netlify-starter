import { defaultPositions, defaultWatchlist } from "./defaults";
import { Position, WatchlistItem } from "./types";

const WATCHLIST_KEY = "alphaboard_watchlist";
const POSITIONS_KEY = "alphaboard_positions";

export function getWatchlist(): WatchlistItem[] {
  if (typeof window === "undefined") return defaultWatchlist;
  const raw = window.localStorage.getItem(WATCHLIST_KEY);
  if (!raw) {
    window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(defaultWatchlist));
    return defaultWatchlist;
  }
  try {
    return JSON.parse(raw) as WatchlistItem[];
  } catch {
    return defaultWatchlist;
  }
}

export function saveWatchlist(items: WatchlistItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(WATCHLIST_KEY, JSON.stringify(items));
}

export function getPositions(): Position[] {
  if (typeof window === "undefined") return defaultPositions;
  const raw = window.localStorage.getItem(POSITIONS_KEY);
  if (!raw) {
    window.localStorage.setItem(POSITIONS_KEY, JSON.stringify(defaultPositions));
    return defaultPositions;
  }
  try {
    return JSON.parse(raw) as Position[];
  } catch {
    return defaultPositions;
  }
}

export function savePositions(items: Position[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(POSITIONS_KEY, JSON.stringify(items));
}
