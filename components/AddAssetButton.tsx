"use client";

import { useState } from "react";
import { getWatchlist, saveWatchlist } from "@/lib/storage";
import { WatchlistItem } from "@/lib/types";

export function AddAssetButton() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"stock" | "etf" | "crypto">("stock");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search() {
    if (query.trim().length < 2) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/assets/search?q=${encodeURIComponent(query)}&tab=${tab}`, { cache: "no-store" });
      const json = await res.json();

      setItems(Array.isArray(json.items) ? json.items : []);
      if (!res.ok || json.error) {
        setError(json.error || "Recherche indisponible.");
      }
    } catch {
      setItems([]);
      setError("Recherche indisponible pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  function addAsset(item: WatchlistItem) {
    const current = getWatchlist();
    if (!current.find((entry) => entry.symbol === item.symbol)) {
      saveWatchlist([...current, item]);
      window.dispatchEvent(new CustomEvent("alphaboard:watchlist-updated"));
    }
  }

  return (
    <>
      <button className="btn btn-primary" onClick={() => setOpen(true)}>+ Ajouter un actif</button>
      {open ? (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="flex between center gap">
              <div>
                <div style={{ fontSize: 22, fontWeight: 700 }}>Ajouter un actif</div>
                <div className="muted small" style={{ marginTop: 4 }}>Recherche backend, ajout direct a la watchlist.</div>
              </div>
              <button className="btn" onClick={() => setOpen(false)}>Fermer</button>
            </div>
            <div className="btn-row" style={{ marginTop: 14 }}>
              {(["stock", "etf", "crypto"] as const).map((value) => (
                <button
                  key={value}
                  className={`btn ${tab === value ? "btn-primary" : ""}`}
                  onClick={() => {
                    setTab(value);
                    setError("");
                    setItems([]);
                  }}
                >
                  {value === "stock" ? "Actions" : value === "etf" ? "ETF" : "Crypto"}
                </button>
              ))}
            </div>
            <div className="flex gap" style={{ marginTop: 14 }}>
              <input
                className="input"
                placeholder={tab === "crypto" ? "BTC, ETH, SOL..." : "NVDA, MC.PAR, SPY..."}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && search()}
              />
              <button className="btn btn-primary" onClick={search}>{loading ? "Recherche..." : "Chercher"}</button>
            </div>
            {error ? <div className="notice" style={{ marginTop: 14 }}>{error}</div> : null}
            <div className="grid" style={{ marginTop: 16 }}>
              {items.map((item) => (
                <div key={`${item.symbol}-${item.exchange || ""}`} className="row-card flex between center gap">
                  <div>
                    <div className="flex gap center" style={{ flexWrap: "wrap" }}>
                      <strong>{item.symbol}</strong>
                      <span className="badge">{item.type}</span>
                      <span className="badge">{item.currency}</span>
                    </div>
                    <div style={{ marginTop: 4 }}>{item.name}</div>
                    <div className="small muted" style={{ marginTop: 4 }}>{item.exchange || ""}</div>
                  </div>
                  <button className="btn" onClick={() => addAsset(item)}>Ajouter</button>
                </div>
              ))}
              {!loading && !error && query.trim().length >= 2 && items.length === 0 ? <div className="notice">Aucun resultat.</div> : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
