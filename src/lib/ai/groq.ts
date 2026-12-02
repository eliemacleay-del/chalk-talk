// Small helper for the Weight Room AI features (server only).
// Uses the GROQ_API_KEY env var that Quiz Mode already uses — never put keys in code.
import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

// GROQ_MODEL lets you switch models in Vercel without a code change.
const MODELS = [process.env.GROQ_MODEL || "llama-3.3-70b-versatile", "llama-3.1-8b-instant"];

let client: Groq | null = null;
const groq = () => (client ||= new Groq({ apiKey: process.env.GROQ_API_KEY }));

/** Ask for a JSON object. Tries the main model, then a fallback. */
export async function askJSON(system: string, user: string, maxTokens: number): Promise<Record<string, unknown>> {
  if (!process.env.GROQ_API_KEY) throw new Error("AI is not set up (GROQ_API_KEY missing).");
  let last: unknown = null;
  for (const model of MODELS) {
    try {
      const res = await groq().chat.completions.create({
        model,
        messages: [{ role: "system", content: system }, { role: "user", content: user }],
        temperature: 0.4,
        max_tokens: maxTokens,
        response_format: { type: "json_object" },
      });
      const text = res.choices[0]?.message?.content || "";
      const m = text.match(/\{[\s\S]*\}/);
      if (!m) throw new Error("No JSON in reply");
      return JSON.parse(m[0]);
    } catch (e) {
      last = e;
    }
  }
  throw last instanceof Error ? last : new Error("AI request failed");
}

// Very simple per-IP limit so nobody can run up the AI bill (resets when the server restarts).
const hits = new Map<string, number[]>();
export function tooMany(req: NextRequest, name: string, max = 20, windowMs = 10 * 60 * 1000) {
  const ip = (req.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const k = name + ":" + ip, now = Date.now();
  const list = (hits.get(k) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(k, list);
  return list.length > max;
}

export async function readBody(req: NextRequest, maxBytes = 40_000): Promise<Record<string, unknown> | null> {
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

export const fail = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });

export const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max).trim() : "");
export const int = (v: unknown, lo: number, hi: number, d: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};
export const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
