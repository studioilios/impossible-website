import { cookies } from "next/headers";
import { env } from "@ia/lib/server/env";
import {
    HttpError,
    assertSameOrigin,
    clientIp,
    handleError,
    hashIp,
    json,
    rateLimit,
    readJson,
    safeEqual,
} from "@ia/lib/server/security";
import { SESSION_COOKIE, createSessionToken, sessionCookieOptions } from "@ia/lib/server/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        assertSameOrigin(req);
        const body = await readJson(req, 2_000);
        await rateLimit(`access:ip:${hashIp(clientIp(req))}`, 5, 900);

        const password = typeof body.password === "string" ? body.password : "";
        if (!password || !safeEqual(password, env("ACCESS_PASSWORD"))) {
            throw new HttpError(401, "Wrong password");
        }

        const store = await cookies();
        store.set(SESSION_COOKIE, createSessionToken(), sessionCookieOptions);
        return json({ ok: true });
    } catch (error) {
        return handleError(error);
    }
}
