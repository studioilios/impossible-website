import { createHash, timingSafeEqual } from "node:crypto";
import { rpc } from "./db";
import { env, isProduction, optionalEnv } from "./env";

export class HttpError extends Error {
    constructor(public status: number, message: string) {
        super(message);
    }
}

export function json(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
        },
    });
}

export function clientIp(req: Request): string {
    const direct = req.headers.get("x-nf-client-connection-ip");
    if (direct) return direct.trim();
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    return req.headers.get("x-real-ip")?.trim() || "0.0.0.0";
}

export function hashIp(ip: string): string {
    const salt = optionalEnv("IP_HASH_SALT") || "impossible-ai";
    return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

export function safeEqual(a: string, b: string): boolean {
    const ha = createHash("sha256").update(a).digest();
    const hb = createHash("sha256").update(b).digest();
    return timingSafeEqual(ha, hb);
}

export function assertSameOrigin(req: Request): void {
    const origin = req.headers.get("origin");
    if (!origin) {
        if (isProduction) throw new HttpError(403, "Forbidden");
        return;
    }
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    let originHost = "";
    try {
        originHost = new URL(origin).host;
    } catch {
        throw new HttpError(403, "Forbidden");
    }
    if (!host || originHost !== host) {
        throw new HttpError(403, "Forbidden");
    }
}

export async function readJson(req: Request, maxBytes: number): Promise<Record<string, unknown>> {
    const length = Number(req.headers.get("content-length") || "0");
    if (length > maxBytes) throw new HttpError(413, "Request too large");
    const text = await req.text();
    if (text.length > maxBytes) throw new HttpError(413, "Request too large");
    try {
        const data = JSON.parse(text);
        if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("bad");
        return data as Record<string, unknown>;
    } catch {
        throw new HttpError(400, "Invalid request");
    }
}

export function cleanText(value: unknown, max: number): string {
    if (typeof value !== "string") return "";
    return value
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .trim()
        .slice(0, max);
}

const emailPattern = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/;

export function cleanEmail(value: unknown): string {
    const email = cleanText(value, 254).toLowerCase();
    if (!email) return "";
    if (!emailPattern.test(email)) throw new HttpError(400, "Please enter a valid email address");
    return email;
}

export function cleanUrl(value: unknown, label: string): string {
    let raw = cleanText(value, 300);
    if (!raw) return "";
    if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
    try {
        const url = new URL(raw);
        if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("bad");
        if (!url.hostname.includes(".")) throw new Error("bad");
        return url.toString();
    } catch {
        throw new HttpError(400, `Please enter a valid ${label} link`);
    }
}

export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<void> {
    const allowed = await rpc<boolean>("web_hit_rate_limit", {
        p_key: key,
        p_max: max,
        p_window_seconds: windowSeconds,
    });
    if (!allowed) throw new HttpError(429, "Too many requests. Please try again later.");
}

export async function verifyTurnstile(token: unknown, ip: string): Promise<void> {
    const secret = optionalEnv("TURNSTILE_SECRET_KEY");
    if (!secret) {
        if (isProduction) throw new HttpError(500, "Verification is not configured");
        return;
    }
    if (typeof token !== "string" || token.length < 10 || token.length > 4096) {
        throw new HttpError(400, "Verification failed. Please refresh and try again.");
    }
    const body = new URLSearchParams({ secret, response: token, remoteip: ip });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body,
        cache: "no-store",
    });
    const data = (await res.json().catch(() => null)) as { success?: boolean } | null;
    if (!data?.success) {
        throw new HttpError(400, "Verification failed. Please refresh and try again.");
    }
}

export function handleError(error: unknown): Response {
    if (error instanceof HttpError) {
        return json({ error: error.message }, error.status);
    }
    console.error(error);
    return json({ error: "Something went wrong. Please try again." }, 500);
}

export function requireEnv(): void {
    env("SUPABASE_URL");
    env("SUPABASE_SERVICE_ROLE_KEY");
}
