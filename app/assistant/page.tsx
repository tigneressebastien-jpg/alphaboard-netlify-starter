"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { getPositions, getWatchlist } from "@/lib/storage";

const quick = [
  "Quels sont les actifs les plus propres aujourd'hui ?",
  "Quelles sont mes lignes les plus risquees ?",
  "Cree une alerte simple sur BTC si le contexte redevient propre.",
  "Explique-moi si NVDA a encore un setup interessant."
];

export default function AssistantPage() {
  const [message, setMessage] = useState(quick[0]);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const context = useMemo(() => ({ watchlist: getWatchlist(), positions: getPositions() }), []);

  async function ask() {
    setLoading(true);
    setAnswer("");

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, context })
      });
      const json = await res.json();
      setAnswer(json.answer || json.error || "Pas de reponse.");
    } catch {
      setAnswer("Le service IA est indisponible pour le moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="grid-main">
        <div className="card">
          <div style={{ fontSize: 20, fontWeight: 700 }}>Copilote IA</div>
          <div className="small muted" style={{ marginTop: 4 }}>Repond aux questions et propose des alertes simples. Les appels IA passent cote serveur.</div>
          <div className="btn-row" style={{ marginTop: 14 }}>
            {quick.map((item) => <button key={item} className="quick-pill" onClick={() => setMessage(item)}>{item}</button>)}
          </div>
          <textarea className="textarea" style={{ marginTop: 14 }} value={message} onChange={(e) => setMessage(e.target.value)} />
          <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={ask}>{loading ? "Analyse..." : "Demander a l'IA"}</button>
        </div>
        <div className="card">
          <div style={{ fontSize: 20, fontWeight: 700 }}>Reponse</div>
          <div style={{ whiteSpace: "pre-wrap", marginTop: 14 }} className="muted">{answer || "Aucune reponse pour l'instant."}</div>
        </div>
      </div>
    </AppShell>
  );
}
