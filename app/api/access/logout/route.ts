import { cookies } from "next/headers";
import { json } from "@ia/lib/server/security";
import { SESSION_COOKIE, sessionCookieOptions } from "@ia/lib/server/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
    const store = await cookies();
    store.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 });
    return json({ ok: true });
}
