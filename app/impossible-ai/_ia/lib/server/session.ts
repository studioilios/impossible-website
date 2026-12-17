import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { env, isProduction } from "./env";
import { safeEqual } from "./security";

export const SESSION_COOKIE = "ia_access";
const SESSION_HOURS = 12;

function sign(value: string): string {
    return createHmac("sha256", env("ACCESS_SECRET")).update(value).digest("base64url");
}

export function createSessionToken(): string {
    const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600 * 1000 })).toString("base64url");
    return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
    if (!token || token.length > 512) return false;
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return false;
    try {
        if (!safeEqual(signature, sign(payload))) return false;
        const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number };
        return typeof data.exp === "number" && data.exp > Date.now();
    } catch {
        return false;
    }
}

export async function hasSession(): Promise<boolean> {
    const store = await cookies();
    return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export const sessionCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict" as const,
    path: "/",
    maxAge: SESSION_HOURS * 3600,
};
