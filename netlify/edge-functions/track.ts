declare const Netlify: { env: { get(name: string): string | undefined } };

type Geo = {
    city?: string;
    country?: { code?: string; name?: string };
    subdivision?: { code?: string; name?: string };
    timezone?: string;
};

type Context = { ip?: string; geo?: Geo };

const idPattern = /^[a-z0-9]{8,40}$/i;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const botPattern = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pagespeed|monitor|curl|wget|python|axios|node-fetch/i;

function reply(body: unknown, status = 200): Response {
    return new Response(body === null ? null : JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
}

function device(ua: string): string {
    if (/ipad|tablet/i.test(ua)) return "Tablet";
    if (/mobi|android|iphone/i.test(ua)) return "Mobile";
    return "Desktop";
}

function browser(ua: string): string {
    if (/edg\//i.test(ua)) return "Edge";
    if (/opr\/|opera/i.test(ua)) return "Opera";
    if (/samsungbrowser/i.test(ua)) return "Samsung Internet";
    if (/firefox|fxios/i.test(ua)) return "Firefox";
    if (/chrome|crios/i.test(ua)) return "Chrome";
    if (/safari/i.test(ua)) return "Safari";
    return "Other";
}

function os(ua: string): string {
    if (/android/i.test(ua)) return "Android";
    if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
    if (/windows/i.test(ua)) return "Windows";
    if (/mac os/i.test(ua)) return "macOS";
    if (/linux/i.test(ua)) return "Linux";
    return "Other";
}

function referrerHost(value: unknown, ownHost: string): string | null {
    if (typeof value !== "string" || !value) return null;
    try {
        const host = new URL(value).hostname.replace(/^www\./, "");
        if (!host || host === ownHost.replace(/^www\./, "")) return null;
        return host.slice(0, 120);
    } catch {
        return null;
    }
}

async function sha(value: string): Promise<string> {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 32);
}

async function rpc(fn: string, args: Record<string, unknown>): Promise<Response> {
    const url = Netlify.env.get("SUPABASE_URL");
    const key = Netlify.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) throw new Error("Supabase is not configured");
    return fetch(`${url.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
        method: "POST",
        headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(args),
    });
}

const track = async (req: Request, context: Context) => {
    if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

    const ownHost = new URL(req.url).hostname;
    const origin = req.headers.get("origin");
    if (origin) {
        try {
            if (new URL(origin).hostname !== ownHost) return reply({ error: "Forbidden" }, 403);
        } catch {
            return reply({ error: "Forbidden" }, 403);
        }
    }

    const ua = req.headers.get("user-agent") || "";
    if (!ua || botPattern.test(ua)) return reply(null, 204);

    const text = await req.text();
    if (text.length > 2000) return reply({ error: "Too large" }, 413);

    let body: Record<string, unknown>;
    try {
        body = JSON.parse(text);
    } catch {
        return reply({ error: "Invalid" }, 400);
    }

    const visitor = String(body.vid || "");
    if (!idPattern.test(visitor)) return reply({ error: "Invalid" }, 400);

    try {
        if (body.t === "end") {
            const id = String(body.id || "");
            const ms = Math.round(Number(body.ms) || 0);
            if (!uuidPattern.test(id)) return reply({ error: "Invalid" }, 400);
            await rpc("web_track_end", { p_id: id, p_visitor: visitor, p_duration: ms });
            return reply(null, 204);
        }

        if (body.t !== "start") return reply({ error: "Invalid" }, 400);

        const session = String(body.sid || "");
        const path = String(body.path || "");
        if (!idPattern.test(session)) return reply({ error: "Invalid" }, 400);
        if (!path.startsWith("/") || path.length > 200 || path.startsWith("/access") || path.startsWith("/api")) {
            return reply({ error: "Invalid" }, 400);
        }

        const geo = context.geo || {};
        const salt = Netlify.env.get("IP_HASH_SALT") || "impossible-ai";
        const ipHash = await sha(`${salt}:${context.ip || req.headers.get("x-nf-client-connection-ip") || "0.0.0.0"}`);

        const res = await rpc("web_track_start", {
            p_ip_hash: ipHash,
            p_visitor: visitor,
            p_session: session,
            p_path: path,
            p_referrer_host: referrerHost(body.ref, ownHost),
            p_country: geo.country?.name || null,
            p_region: geo.subdivision?.name || null,
            p_city: geo.city || null,
            p_timezone: geo.timezone || null,
            p_device: device(ua),
            p_browser: browser(ua),
            p_os: os(ua),
        });
        if (!res.ok) return reply({ id: null }, 200);
        const id = await res.json();
        return reply({ id: typeof id === "string" ? id : null });
    } catch {
        return reply({ id: null }, 200);
    }
};

export default track;

export const config = {
    path: "/api/track",
    method: ["POST"],
};
