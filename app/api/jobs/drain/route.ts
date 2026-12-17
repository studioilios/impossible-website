import { drain, prune } from "@ia/lib/server/queue";
import { env } from "@ia/lib/server/env";
import { handleError, json, safeEqual } from "@ia/lib/server/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        const auth = req.headers.get("authorization") || "";
        if (!safeEqual(auth, `Bearer ${env("CRON_SECRET")}`)) {
            return json({ error: "Forbidden" }, 403);
        }
        const result = await drain(25);
        await prune();
        return json({ ok: true, ...result });
    } catch (error) {
        return handleError(error);
    }
}
