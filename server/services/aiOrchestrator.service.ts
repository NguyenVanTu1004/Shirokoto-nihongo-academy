/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

export interface ProviderAttempt {
  tier: "gemini" | "openai-compat" | "heuristic";
  model: string;
  keyIndex?: number;
  status: "ok" | "skipped_cooldown" | "failed";
  error?: string;
  latencyMs?: number;
}

export interface OrchestratorResult<T = string> {
  data: T;
  provider: "gemini" | "openai-compat" | "heuristic";
  model: string;
  attempts: ProviderAttempt[];
}

interface CooldownEntry {
  until: number;
  reason: string;
  code?: number;
}

const DEFAULT_GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-2.5-pro",
];

const NOT_FOUND_COOLDOWN_MS = 30 * 60 * 1000; // 30 minutes
const RATE_LIMIT_COOLDOWN_MS = 60 * 1000; // 60 seconds

export class AiOrchestratorService {
  private static cooldowns = new Map<string, CooldownEntry>();
  private static clientCache = new Map<string, GoogleGenAI>();
  private static lastSuccess: {
    provider: string;
    model: string;
    at: string;
  } | null = null;

  public static getGeminiModels(): string[] {
    const raw = process.env.AI_GEMINI_MODELS;
    if (raw && raw.trim().length > 0) {
      const parsed = raw
        .split(",")
        .map((m) => m.trim())
        .filter(Boolean);
      if (parsed.length > 0) return parsed;
    }
    return DEFAULT_GEMINI_MODELS;
  }

  public static getGeminiKeys(): string[] {
    const multi = process.env.GEMINI_API_KEYS || "";
    const single = process.env.GEMINI_API_KEY || "";
    const rawList = [...multi.split(","), single]
      .map((k) => k.trim())
      .filter((k) => k.length > 0 && k !== "MY_GEMINI_API_KEY" && k !== "MOCK_KEY_FOR_COMPILATION_OR_DUMMY");
    return Array.from(new Set(rawList));
  }

  private static getClientForKey(apiKey: string): GoogleGenAI {
    let client = this.clientCache.get(apiKey);
    if (!client) {
      client = new GoogleGenAI({ apiKey });
      this.clientCache.set(apiKey, client);
    }
    return client;
  }

  private static cooldownKey(model: string, keyIndex: number): string {
    return `${model}#k${keyIndex}`;
  }

  private static isCoolingDown(model: string, keyIndex: number): CooldownEntry | null {
    const entry = this.cooldowns.get(this.cooldownKey(model, keyIndex));
    if (!entry) return null;
    if (Date.now() >= entry.until) {
      this.cooldowns.delete(this.cooldownKey(model, keyIndex));
      return null;
    }
    return entry;
  }

  private static markCooldown(model: string, keyIndex: number, err: any) {
    const msg = String(err?.message || err || "");
    const status = Number(err?.status || err?.code || 0);
    if (status === 404 || msg.includes("404") || msg.toLowerCase().includes("not found")) {
      this.cooldowns.set(this.cooldownKey(model, keyIndex), {
        until: Date.now() + NOT_FOUND_COOLDOWN_MS,
        reason: "Model not found (404)",
        code: 404,
      });
    } else if (status === 429 || msg.includes("429") || msg.toLowerCase().includes("quota") || msg.toLowerCase().includes("resource_exhausted")) {
      this.cooldowns.set(this.cooldownKey(model, keyIndex), {
        until: Date.now() + RATE_LIMIT_COOLDOWN_MS,
        reason: "Rate limit / quota (429)",
        code: 429,
      });
    }
  }

  /**
   * Optional Tier-2 OpenAI-compatible fallback (Groq, OpenRouter, Together, etc.)
   */
  private static async callOpenAiCompat(params: {
    systemInstruction: string;
    messages: { role: "user" | "assistant"; content: string }[];
    jsonMode?: boolean;
    temperature?: number;
  }): Promise<{ text: string; model: string } | null> {
    const baseUrl = process.env.AI_FALLBACK_BASE_URL?.trim();
    const apiKey = process.env.AI_FALLBACK_API_KEY?.trim();
    const model = process.env.AI_FALLBACK_MODEL?.trim() || "llama-3.3-70b-versatile";

    if (!baseUrl || !apiKey) return null;

    const endpoint = `${baseUrl.replace(/\/$/, "")}/chat/completions`;
    const body: any = {
      model,
      temperature: params.temperature ?? 0.4,
      messages: [
        { role: "system", content: params.systemInstruction },
        ...params.messages,
      ],
    };
    if (params.jsonMode) {
      body.response_format = { type: "json_object" };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        throw new Error(`HTTP ${res.status}: ${errText.slice(0, 200)}`);
      }
      const json: any = await res.json();
      const text = json?.choices?.[0]?.message?.content || "";
      if (!text.trim()) throw new Error("Empty response from OpenAI-compatible provider");
      return { text, model };
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Tier 1 -> Tier 2 Chat orchestration for AI Sensei
   */
  public static async runTutorChat(params: {
    prompt: string;
    history?: { role: string; text: string }[];
    systemInstruction: string;
    temperature?: number;
  }): Promise<OrchestratorResult<string>> {
    const attempts: ProviderAttempt[] = [];
    const keys = this.getGeminiKeys();
    const models = this.getGeminiModels();

    const formattedHistory = Array.isArray(params.history)
      ? params.history.map((msg) => ({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        }))
      : [];

    for (const modelName of models) {
      for (let keyIdx = 0; keyIdx < keys.length; keyIdx++) {
        const cd = this.isCoolingDown(modelName, keyIdx);
        if (cd) {
          attempts.push({
            tier: "gemini",
            model: modelName,
            keyIndex: keyIdx,
            status: "skipped_cooldown",
            error: cd.reason,
          });
          continue;
        }
        const started = Date.now();
        try {
          const ai = this.getClientForKey(keys[keyIdx]);
          const chat = ai.chats.create({
            model: modelName,
            config: {
              systemInstruction: params.systemInstruction,
              temperature: params.temperature ?? 0.7,
            },
            history: formattedHistory,
          });
          const response = await chat.sendMessage({ message: params.prompt });
          const text = response.text?.trim();
          if (!text) throw new Error("Empty Gemini text response");
          attempts.push({
            tier: "gemini",
            model: modelName,
            keyIndex: keyIdx,
            status: "ok",
            latencyMs: Date.now() - started,
          });
          this.lastSuccess = { provider: "gemini", model: modelName, at: new Date().toISOString() };
          return { data: text, provider: "gemini", model: modelName, attempts };
        } catch (err: any) {
          this.markCooldown(modelName, keyIdx, err);
          attempts.push({
            tier: "gemini",
            model: modelName,
            keyIndex: keyIdx,
            status: "failed",
            latencyMs: Date.now() - started,
            error: String(err?.message || err).slice(0, 180),
          });
        }
      }
    }

    // Tier 2: Optional OpenAI-compatible provider
    if (process.env.AI_FALLBACK_BASE_URL && process.env.AI_FALLBACK_API_KEY) {
      const started = Date.now();
      try {
        const compatMessages = [
          ...(Array.isArray(params.history)
            ? params.history.map((m) => ({
                role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant",
                content: m.text,
              }))
            : []),
          { role: "user" as const, content: params.prompt },
        ];
        const fallback = await this.callOpenAiCompat({
          systemInstruction: params.systemInstruction,
          messages: compatMessages,
          temperature: params.temperature ?? 0.7,
        });
        if (fallback) {
          attempts.push({
            tier: "openai-compat",
            model: fallback.model,
            status: "ok",
            latencyMs: Date.now() - started,
          });
          this.lastSuccess = { provider: "openai-compat", model: fallback.model, at: new Date().toISOString() };
          return {
            data: fallback.text,
            provider: "openai-compat",
            model: fallback.model,
            attempts,
          };
        }
      } catch (err: any) {
        attempts.push({
          tier: "openai-compat",
          model: process.env.AI_FALLBACK_MODEL || "openai-compat",
          status: "failed",
          latencyMs: Date.now() - started,
          error: String(err?.message || err).slice(0, 180),
        });
      }
    }

    const lastErr = attempts[attempts.length - 1]?.error || "Không có GEMINI_API_KEY hợp lệ nào được cấu hình.";
    throw Object.assign(new Error(lastErr), { attempts });
  }

  /**
   * Tier 1 -> Tier 2 Structured JSON generation (for parseDocument & scanVocabulary)
   */
  public static async runStructuredJson<T = any[]>(params: {
    parts: any[];
    systemInstruction: string;
    responseSchema: any;
    temperature?: number;
    textPromptForTier2?: string;
  }): Promise<OrchestratorResult<T>> {
    const attempts: ProviderAttempt[] = [];
    const keys = this.getGeminiKeys();
    const models = this.getGeminiModels();

    for (const modelName of models) {
      for (let keyIdx = 0; keyIdx < keys.length; keyIdx++) {
        const cd = this.isCoolingDown(modelName, keyIdx);
        if (cd) {
          attempts.push({
            tier: "gemini",
            model: modelName,
            keyIndex: keyIdx,
            status: "skipped_cooldown",
            error: cd.reason,
          });
          continue;
        }
        const started = Date.now();
        try {
          const ai = this.getClientForKey(keys[keyIdx]);
          const response = await ai.models.generateContent({
            model: modelName,
            contents: { parts: params.parts },
            config: {
              systemInstruction: params.systemInstruction,
              responseMimeType: "application/json",
              responseSchema: params.responseSchema,
              temperature: params.temperature ?? 0.2,
            },
          });
          const rawText = (response.text || "[]").trim();
          const parsed = JSON.parse(rawText) as T;
          attempts.push({
            tier: "gemini",
            model: modelName,
            keyIndex: keyIdx,
            status: "ok",
            latencyMs: Date.now() - started,
          });
          this.lastSuccess = { provider: "gemini", model: modelName, at: new Date().toISOString() };
          return { data: parsed, provider: "gemini", model: modelName, attempts };
        } catch (err: any) {
          this.markCooldown(modelName, keyIdx, err);
          attempts.push({
            tier: "gemini",
            model: modelName,
            keyIndex: keyIdx,
            status: "failed",
            latencyMs: Date.now() - started,
            error: String(err?.message || err).slice(0, 180),
          });
        }
      }
    }

    // Tier 2 (text-only prompts)
    if (params.textPromptForTier2 && process.env.AI_FALLBACK_BASE_URL && process.env.AI_FALLBACK_API_KEY) {
      const started = Date.now();
      try {
        const fallback = await this.callOpenAiCompat({
          systemInstruction: `${params.systemInstruction}\nTrả về JSON object có dạng {"items": [...]} hợp lệ.`,
          messages: [{ role: "user", content: params.textPromptForTier2 }],
          jsonMode: true,
          temperature: params.temperature ?? 0.2,
        });
        if (fallback) {
          const rawObj = JSON.parse(fallback.text);
          const list = Array.isArray(rawObj) ? rawObj : Array.isArray(rawObj.items) ? rawObj.items : [];
          attempts.push({
            tier: "openai-compat",
            model: fallback.model,
            status: "ok",
            latencyMs: Date.now() - started,
          });
          this.lastSuccess = { provider: "openai-compat", model: fallback.model, at: new Date().toISOString() };
          return {
            data: list as T,
            provider: "openai-compat",
            model: fallback.model,
            attempts,
          };
        }
      } catch (err: any) {
        attempts.push({
          tier: "openai-compat",
          model: process.env.AI_FALLBACK_MODEL || "openai-compat",
          status: "failed",
          latencyMs: Date.now() - started,
          error: String(err?.message || err).slice(0, 180),
        });
      }
    }

    const lastErr = attempts[attempts.length - 1]?.error || "Không có model AI nào khả dụng.";
    throw Object.assign(new Error(lastErr), { attempts });
  }

  public static getHealthStatus() {
    const keys = this.getGeminiKeys();
    const models = this.getGeminiModels();
    const activeCooldowns: { target: string; reason: string; remainingSec: number }[] = [];
    const now = Date.now();

    for (const [target, entry] of this.cooldowns.entries()) {
      if (entry.until > now) {
        activeCooldowns.push({
          target,
          reason: entry.reason,
          remainingSec: Math.ceil((entry.until - now) / 1000),
        });
      } else {
        this.cooldowns.delete(target);
      }
    }

    return {
      status: keys.length > 0 ? "configured" : "offline_heuristic_only",
      tiers: {
        tier1_gemini: {
          configuredKeys: keys.length,
          models,
        },
        tier2_openai_compat: {
          configured: Boolean(process.env.AI_FALLBACK_BASE_URL && process.env.AI_FALLBACK_API_KEY),
          model: process.env.AI_FALLBACK_MODEL || null,
        },
        tier3_offline_heuristic: {
          enabled: true,
        },
      },
      activeCooldowns,
      lastSuccess: this.lastSuccess,
      checkedAt: new Date().toISOString(),
    };
  }
}
