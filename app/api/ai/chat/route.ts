import { NextResponse } from "next/server";
import OpenAI from "openai";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { message?: unknown; context?: unknown };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requete JSON invalide." }, { status: 400 });
  }

  const message = String(body.message || "").trim();
  const context = body.context || {};

  if (!message) {
    return NextResponse.json({ error: "Message vide" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY manquante. Configure-la dans .env.local puis dans Netlify." },
      { status: 503 }
    );
  }

  const client = new OpenAI({ apiKey });
  const prompt = `Tu es le copilote d'une app de suivi marche simple. Reponds en francais, clairement, sans faire semblant de trader a la place de l'utilisateur. Si on te demande de creer une alerte, propose une regle simple et utile.\n\nContexte app:\n${JSON.stringify(context, null, 2)}\n\nQuestion utilisateur: ${message}`;

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5.4",
      input: prompt
    });

    return NextResponse.json({ answer: response.output_text || "Pas de reponse." });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Le service IA est indisponible.";
    return NextResponse.json({ error: errorMessage }, { status: 502 });
  }
}
