import { NextRequest, NextResponse } from "next/server";
import { AssetType, WatchlistItem } from "@/lib/types";

export const runtime = "nodejs";

type SearchResult = {
  symbol?: string;
  instrument_name?: string;
  instrument_type?: string;
  type?: string;
  currency?: string;
  exchange?: string;
  country?: string;
};

function mapType(input: string): AssetType {
  const value = input.toLowerCase();
  if (value.includes("crypto")) return "crypto";
  if (value.includes("etf")) return "etf";
  return "stock";
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  const tab = (req.nextUrl.searchParams.get("tab") || "stock").toLowerCase();

  if (q.length < 2) {
    return NextResponse.json({ items: [] });
  }

  const apiKey = process.env.TWELVE_DATA_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { items: [], error: "TWELVE_DATA_API_KEY manquante. Ajoute-la dans .env.local puis dans Netlify." },
      { status: 503 }
    );
  }

  try {
    const params = new URLSearchParams({ symbol: q, outputsize: "20", apikey: apiKey });
    const res = await fetch(`https://api.twelvedata.com/symbol_search?${params.toString()}`, { cache: "no-store" });
    const json = await res.json();

    if (!res.ok || json.status === "error") {
      throw new Error(json?.message || "La recherche d'actifs est indisponible.");
    }

    const data = Array.isArray(json.data) ? (json.data as SearchResult[]) : [];

    const items: WatchlistItem[] = data
      .map((item) => ({
        symbol: item.symbol || "",
        name: item.instrument_name || item.symbol || "",
        type: mapType(item.instrument_type || item.type || "stock"),
        currency: item.currency || "USD",
        exchange: item.exchange || item.country || ""
      }))
      .filter((item) => item.symbol)
      .filter((item) => {
        if (tab === "crypto") return item.type === "crypto";
        if (tab === "etf") return item.type === "etf";
        return item.type === "stock" || item.type === "etf";
      })
      .slice(0, 20);

    return NextResponse.json({ items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "La recherche d'actifs est indisponible.";
    return NextResponse.json({ items: [], error: message }, { status: 502 });
  }
}
