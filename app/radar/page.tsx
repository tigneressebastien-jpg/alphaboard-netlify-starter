"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { TooltipHelp } from "@/components/TooltipHelp";
import { getWatchlist } from "@/lib/storage";
import { MarketSnapshot } from "@/lib/types";

function formatValue(value: number | null, digits = 2) {
  return typeof value === "number" ? value.toFixed(digits) : "Indispo";
}

export default function RadarPage() {
  const [items, setItems] = useState<MarketSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [watchlistCount, setWatchlistCount] = useState(0);

  async function refresh() {
    const watchlist = getWatchlist();
    setWatchlistCount(watchlist.length);

    if (watchlist.length === 0) {
      setItems([]);
      setError("");
      return;
    }

    const symbols = watchlist.map((item) => item.symbol).join(",");
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/market/snapshot?symbols=${encodeURIComponent(symbols)}&items=${encodeURIComponent(JSON.stringify(watchlist))}`, { cache: "no-store" });
      const json = await res.json();

      setItems(Array.isArray(json.items) ? json.items : []);
      if (!res.ok || json.error) {
        setError(json.error || "Les donnees marche sont indisponibles.");
      }
    } catch {
      setItems([]);
      setError("Les donnees marche sont indisponibles pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    window.addEventListener("alphaboard:watchlist-updated", refresh);
    return () => window.removeEventListener("alphaboard:watchlist-updated", refresh);
  }, []);

  return (
    <AppShell>
      <div className="card">
        <div className="flex between center gap">
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>Radar marche</div>
            <div className="small muted">Watchlist, score de confluence simple et transparence sur la donnee.</div>
          </div>
          <button className="btn" onClick={refresh}>{loading ? "Chargement..." : "Rafraichir"}</button>
        </div>
        {watchlistCount === 0 ? <div className="notice" style={{ marginTop: 14 }}>Ajoute d'abord des actifs a la watchlist pour alimenter le radar.</div> : null}
        {error ? <div className="notice" style={{ marginTop: 14 }}>{error}</div> : null}
        <table className="table" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Actif</th>
              <th>Prix</th>
              <th>Var</th>
              <th>
                <div className="flex gap center">RSI <TooltipHelp title="RSI" text="Au-dessus de 50, le momentum redevient plus constructif. Sous 30, l'actif est survendu, mais pas forcement pret a repartir." /></div>
              </th>
              <th>Score</th>
              <th>Donnee</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.symbol}>
                <td><strong>{row.symbol}</strong><div className="small muted">{row.name}</div></td>
                <td>{typeof row.price === "number" ? `${row.price.toFixed(2)} ${row.currency}` : "Indispo"}</td>
                <td>{typeof row.changePct === "number" ? `${row.changePct.toFixed(2)}%` : "Indispo"}</td>
                <td>{formatValue(row.rsi, 1)}</td>
                <td>
                  <div><strong>{typeof row.score === "number" ? row.score : "Indispo"}</strong></div>
                  <div className="small muted">{row.reasons.slice(0, 2).join(" | ")}</div>
                </td>
                <td><span className="badge">{row.dataHealth === "live" ? "live" : row.dataHealth === "limited" ? "partiel" : "indispo"}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !error && watchlistCount > 0 && items.length === 0 ? <div className="notice" style={{ marginTop: 14 }}>Aucune donnee radar disponible pour l'instant.</div> : null}
      </div>
    </AppShell>
  );
}
