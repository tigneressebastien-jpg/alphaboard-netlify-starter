"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { getPositions, savePositions } from "@/lib/storage";
import { Position } from "@/lib/types";

export default function PortfolioPage() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [form, setForm] = useState<Position>({ symbol: "", name: "", type: "stock", quantity: 0, avgPrice: 0, currency: "USD" });
  const [error, setError] = useState("");

  useEffect(() => setPositions(getPositions()), []);

  function submit(e: React.FormEvent) {
    e.preventDefault();

    const nextItem: Position = {
      ...form,
      symbol: form.symbol.trim().toUpperCase(),
      name: form.name.trim()
    };

    if (!nextItem.symbol || !nextItem.name) {
      setError("Renseigne au minimum un symbole et un nom.");
      return;
    }

    if (nextItem.quantity <= 0 || nextItem.avgPrice <= 0) {
      setError("La quantite et le prix moyen doivent etre superieurs a 0.");
      return;
    }

    setError("");
    const withoutCurrent = positions.filter((item) => item.symbol !== nextItem.symbol);
    const next = [...withoutCurrent, nextItem];

    setPositions(next);
    savePositions(next);
    setForm({ symbol: "", name: "", type: "stock", quantity: 0, avgPrice: 0, currency: "USD" });
  }

  function remove(symbol: string) {
    const next = positions.filter((position) => position.symbol !== symbol);
    setPositions(next);
    savePositions(next);
  }

  const totalCost = useMemo(() => positions.reduce((sum, position) => sum + position.quantity * position.avgPrice, 0), [positions]);

  return (
    <AppShell>
      <div className="grid-main">
        <form className="card" onSubmit={submit}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>Ajouter une position</div>
          <div className="grid grid-2" style={{ marginTop: 14 }}>
            <input className="input" placeholder="Symbole" value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} />
            <input className="input" placeholder="Nom" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Position["type"] })}>
              <option value="stock">Action</option>
              <option value="etf">ETF</option>
              <option value="crypto">Crypto</option>
            </select>
            <select className="select" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="CHF">CHF</option>
              <option value="GBP">GBP</option>
            </select>
            <input className="input" type="number" placeholder="Quantite" value={form.quantity || ""} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
            <input className="input" type="number" placeholder="Prix moyen" value={form.avgPrice || ""} onChange={(e) => setForm({ ...form, avgPrice: Number(e.target.value) })} />
          </div>
          {error ? <div className="notice" style={{ marginTop: 14 }}>{error}</div> : null}
          <button className="btn btn-primary" style={{ marginTop: 14 }}>Ajouter</button>
        </form>

        <div className="card">
          <div className="flex between center gap">
            <div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>Positions</div>
              <div className="small muted">Stockees simplement dans ton navigateur pour ce premier deploiement.</div>
            </div>
            <span className="badge">Cout total {totalCost.toFixed(0)}</span>
          </div>
          {positions.length === 0 ? (
            <div className="notice" style={{ marginTop: 12 }}>Aucune position pour l'instant.</div>
          ) : (
            <table className="table" style={{ marginTop: 12 }}>
              <thead>
                <tr>
                  <th>Actif</th>
                  <th>Qte</th>
                  <th>PRU</th>
                  <th>Devise</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {positions.map((row) => (
                  <tr key={row.symbol}>
                    <td><strong>{row.symbol}</strong><div className="small muted">{row.name}</div></td>
                    <td>{row.quantity}</td>
                    <td>{row.avgPrice}</td>
                    <td>{row.currency}</td>
                    <td><button className="btn" type="button" onClick={() => remove(row.symbol)}>Supprimer</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppShell>
  );
}
