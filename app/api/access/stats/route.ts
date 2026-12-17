import { rpc } from "@ia/lib/server/db";
import { analyticsTimezone } from "@ia/lib/server/env";
import { handleError, json } from "@ia/lib/server/security";
import { hasSession } from "@ia/lib/server/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ranges: Record<string, { days: number; bucket: string; buckets: string[] }> = {
    today: { days: 1, bucket: "hour", buckets: ["hour"] },
    "7d": { days: 7, bucket: "day", buckets: ["hour", "day"] },
    "30d": { days: 30, bucket: "day", buckets: ["day", "week"] },
    "90d": { days: 90, bucket: "week", buckets: ["day", "week", "month"] },
    "12m": { days: 365, bucket: "month", buckets: ["week", "month"] },
};

export async function GET(req: Request) {
    try {
        if (!(await hasSession())) return json({ error: "Unauthorized" }, 401);

        const params = new URL(req.url).searchParams;
        const rangeKey = params.get("range") || "7d";
        const range = ranges[rangeKey] || ranges["7d"];
        const requested = params.get("bucket") || range.bucket;
        const bucket = range.buckets.includes(requested) ? requested : range.bucket;

        const to = new Date();
        const from =
            rangeKey === "today"
                ? startOfDayIn(analyticsTimezone)
                : new Date(to.getTime() - range.days * 24 * 3600 * 1000);

        const [overview, today] = await Promise.all([
            rpc("web_analytics_overview", {
                p_from: from.toISOString(),
                p_to: to.toISOString(),
                p_bucket: bucket,
                p_tz: analyticsTimezone,
            }),
            rpc("web_analytics_today", { p_tz: analyticsTimezone }),
        ]);

        return json({
            range: rangeKey,
            bucket,
            buckets: range.buckets,
            timezone: analyticsTimezone,
            from: from.toISOString(),
            to: to.toISOString(),
            overview,
            today,
        });
    } catch (error) {
        return handleError(error);
    }
}

function startOfDayIn(timeZone: string): Date {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
    }).formatToParts(now);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
    const elapsed = (get("hour") * 3600 + get("minute") * 60 + get("second")) * 1000;
    return new Date(now.getTime() - elapsed);
}
