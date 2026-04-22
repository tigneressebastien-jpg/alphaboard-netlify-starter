import { NextRequest, NextResponse } from "next/server";
import { avg, computeScore, ema, rsi } from "@/lib/indicators";
import { AssetType, MarketSnapshot } from "@/lib/types";

export const runtime = "nodejs";

type MarketMeta = {
  symbol: string;
  name: string;
  type: AssetType;
  currency: string;
};

type SeriesPoint = {
  close: number;
  volume: number;
};

function parseMeta(itemsParam: string): MarketMeta[] {
  const parsed = JSON.parse(itemsParam || "[]");
  if (!Array.isArray(parsed)) {
    throw new Error("Le parametre items est invalide.");
  }

  return parsed
    .map((item) => ({
      symbol: typeof item?.symbol === "string" ? item.symbol : "",
      name: typeof item?.name === "string" ? item.name : "",
      type: item?.type === "crypto" || item?.type === "etf" ? item.type : "stock",
      currency: typeof item?.currency === "string" && item.currency ? item.currency : "USD"
    } satisfies MarketMeta))
    .filter((item) => item.symbol);
}

function unavailableSnapshot(item: MarketMeta, reason: string): MarketSnapshot {
  return {
    symbol: item.symbol,
    name: item.name,
    type: item.type,
    currency: item.currency,
    price: null,
    changePct: null,
    ema20: null,
    ema50: null,
    ema200: null,
    rsi: null,
    volume: null,
    avgVolume20: null,
    score: null,
    reasons: [reason],
    dataHealth: "unavailable",
    error: reason
  };
}

async function fetchSeries(symbol: string): Promise<SeriesPoint[]> {
  const apiKey = process.env.TWELVE_DATA_API_KEY;
  if (!apiKey) {
    throw new Error("TWELVE_DATA_API_KEY manquante.");
  }

  const params = new URLSearchParams({
    symbol,
    interval: symbol.includes("/") ? "1h" : "1day",
    outputsize: "220",
    order: "asc",
    apikey: apiKey
  });

  const res = await fetch(`https://api.twelvedata.com/time_series?${params.toString()}`, { cache: "no-store" });
  const json = await res.json();

  if (!res.ok || json.status === "error") {
    throw new Error(json?.message || `Erreur marche pour ${symbol}.`);
  }

  const values = Array.isArray(json.values) ? (json.values as Array<{ close?: string; volume?: string }>) : [];

  return values
    .map((row) => ({
      close: Number(row.close),
      volume: Number(row.volume || 0)
    }))
    .filter((row: SeriesPoint) => Number.isFinite(row.close));
}

export async function GET(req: NextRequest) {
  const symbolsParam = req.nextUrl.searchParams.get("symbols") || "";
  const itemsParam = req.nextUrl.searchParams.get("items") || "[]";
  const symbols = symbolsParam.split(",").map((symbol) => symbol.trim()).filter(Boolean);

  let meta: MarketMeta[];
  try {
    meta = parseMeta(itemsParam);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Le parametre items est invalide.";
    return NextResponse.json({ items: [], error: message }, { status: 400 });
  }

  if (!symbols.length || !meta.length) {
    return NextResponse.json({ items: [] });
  }

  const snapshots: MarketSnapshot[] = [];

  for (const symbol of symbols) {
    const item = meta.find((entry) => entry.symbol === symbol);
    if (!item) {
      continue;
    }

    try {
      const series = await fetchSeries(symbol);
      if (!series.length) {
        throw new Error("Aucune donnee disponible pour cet actif.");
      }

      const closes = series.map((point) => point.close);
      const volumes = series.map((point) => point.volume);
      const price = closes[closes.length - 1] ?? 0;
      const prev = closes[closes.length - 2] ?? price;
      const ema20 = ema(closes, 20);
      const ema50 = ema(closes, 50);
      const ema200 = ema(closes, 200);
      const rsiValue = rsi(closes, 14);
      const volume = volumes[volumes.length - 1] ?? 0;
      const avgVolume20 = avg(volumes, 20);
      const scoreData = computeScore({
        price,
        ema20,
        ema50,
        ema200,
        rsi: rsiValue,
        volume,
        avgVolume20
      });

      snapshots.push({
        symbol,
        name: item.name,
        type: item.type,
        currency: item.currency,
        price,
        changePct: prev === 0 ? 0 : ((price - prev) / prev) * 100,
        ema20,
        ema50,
        ema200,
        rsi: rsiValue,
        volume,
        avgVolume20,
        score: scoreData.score,
        reasons: scoreData.reasons,
        dataHealth: closes.length >= 200 ? "live" : "limited"
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Donnees indisponibles.";
      snapshots.push(unavailableSnapshot(item, message));
    }
  }

  return NextResponse.json({ items: snapshots });
}
