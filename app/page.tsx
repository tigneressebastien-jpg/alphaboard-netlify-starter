"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { TooltipHelp } from "@/components/TooltipHelp";
import { getPositions, getWatchlist } from "@/lib/storage";
import { MarketSnapshot } from "@/lib/types";

type ScoredSnapshot = MarketSnapshot & { score: number };

export default function HomePage() {
  const [snapshots, setSnapshots] = useState<MarketSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [watchlistCount, setWatchlistCount] = useState(0);

  async function refresh() {
    const watchlist = getWatchlist();
    setWatchlistCount(watchlist.length);

    if (watchlist.length === 0) {
      setSnapshots([]);
      setError("");
      return;
    }

    const symbols = watchlist.map((item) => item.symbol).join(",");
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/market/snapshot?symbols=${encodeURIComponent(symbols)}&items=${encodeURIComponent(JSON.stringify(watchlist))}`, { cache: "no-store" });
      const json = await res.json();

      setSnapshots(Array.isArray(json.items) ? json.items : []);
      if (!res.ok || json.error) {
        setError(json.error || "Les donnees marche sont indisponibles.");
      }
    } catch {
      setSnapshots([]);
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

  const portfolio = useMemo(() => {
    const positions = getPositions();
    let positionsUsingCost = 0;

    const total = positions.reduce((sum, position) => {
      const latestPrice = snapshots.find((item) => item.symbol === position.symbol)?.price;
      const price = typeof latestPrice === "number" ? latestPrice : position.avgPrice;
      if (typeof latestPrice !== "number") {
        positionsUsingCost += 1;
      }
      return sum + price * position.quantity;
    }, 0);

    const pnl = positions.reduce((sum, position) => {
      const latestPrice = snapshots.find((item) => item.symbol === position.symbol)?.price;
      const price = typeof latestPrice === "number" ? latestPrice : position.avgPrice;
      return sum + (price - position.avgPrice) * position.quantity;
    }, 0);

    return { total, pnl, positionsCount: positions.length, positionsUsingCost };
  }, [snapshots]);

  const topSetups = [...snapshots]
    .filter((item): item is ScoredSnapshot => typeof item.score === "number")
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const unavailableCount = snapshots.filter((item) => item.dataHealth === "unavailable").length;

  return (
    <AppShell>
      <div className="grid grid-4">
        <div className="card"><div className="small muted">Valeur portefeuille</div><div className="kpi">{portfolio.total.toFixed(0)}</div></div>
        <div className="card"><div className="small muted">PnL latent</div><div className="kpi">{portfolio.pnl.toFixed(0)}</div></div>
        <div className="card"><div className="small muted">Actifs suivis</div><div className="kpi">{watchlistCount}</div></div>
        <div className="card"><div className="small muted">Setups propres</div><div className="kpi">{snapshots.filter((item) => typeof item.score === "number" && item.score >= 75).length}</div></div>
      </div>

      <div className="grid-main" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="flex between center gap">
            <div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>Top setups</div>
              <div className="small muted">Ce qui merite ton attention maintenant.</div>
            </div>
            <button className="btn" onClick={refresh}>{loading ? "Chargement..." : "Rafraichir"}</button>
          </div>
          {watchlistCount === 0 ? <div className="notice" style={{ marginTop: 14 }}>Ajoute d'abord un actif avec le bouton en haut a droite pour alimenter la watchlist.</div> : null}
          {error ? <div className="notice" style={{ marginTop: 14 }}>{error}</div> : null}
          <div className="grid" style={{ marginTop: 14 }}>
            {topSetups.map((item) => (
              <div key={item.symbol} className="row-card">
                <div className="flex between center gap">
                  <div>
                    <strong>{item.symbol}</strong>
                    <div className="small muted" style={{ marginTop: 4 }}>{item.name}</div>
                  </div>
                  <span className="badge">score {item.score}</span>
                </div>
                <div className="small muted" style={{ marginTop: 8 }}>{item.reasons.join(" | ") || "Pas de signal propre"}</div>
              </div>
            ))}
            {!loading && watchlistCount > 0 && topSetups.length === 0 ? <div className="notice">Aucun setup exploitable pour l'instant.</div> : null}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: 20, fontWeight: 700 }}>Lecture rapide</div>
          <div className="grid" style={{ marginTop: 14 }}>
            <div className="row-card">
              <div className="flex gap center">
                <strong>RSI</strong>
                <TooltipHelp title="RSI" text="Mesure la force recente du mouvement. Au-dessus de 50, le momentum redevient generalement plus haussier." />
              </div>
              <div className="small muted" style={{ marginTop: 8 }}>Utile pour voir si le mouvement est faible, neutre ou constructif.</div>
            </div>
            <div className="row-card">
              <div className="flex gap center">
                <strong>EMA200</strong>
                <TooltipHelp title="EMA200" text="Repere de tendance de fond. Au-dessus, le contexte reste generalement plus propre." />
              </div>
              <div className="small muted" style={{ marginTop: 8 }}>Un actif sous EMA200 merite souvent plus de prudence.</div>
            </div>
            <div className="notice">
              Cette version est faite pour etre deployee facilement. Les alertes automatiques, le vrai push et les backtests viendront ensuite.
            </div>
            {portfolio.positionsUsingCost > 0 ? (
              <div className="notice">
                {portfolio.positionsUsingCost} position(s) sont valorisees au PRU car aucune cote recente n'est disponible.
              </div>
            ) : null}
            {unavailableCount > 0 ? (
              <div className="notice">
                {unavailableCount} actif(s) de la watchlist sont actuellement affiches comme indisponibles au lieu de montrer des chiffres approximatifs.
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
