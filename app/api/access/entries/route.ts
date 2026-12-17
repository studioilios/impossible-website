import { select } from "@ia/lib/server/db";
import { handleError, json } from "@ia/lib/server/security";
import { hasSession } from "@ia/lib/server/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const tables: Record<string, { table: string; columns: string }> = {
    contact: {
        table: "web_contact_messages",
        columns: "id,created_at,email,topic,message,status",
    },
    careers: {
        table: "web_career_profiles",
        columns: "id,created_at,name,email,location,role,linkedin,github,huggingface,website,resume_url,note,status",
    },
};

export async function GET(req: Request) {
    try {
        if (!(await hasSession())) return json({ error: "Unauthorized" }, 401);

        const params = new URL(req.url).searchParams;
        const source = tables[params.get("type") || ""];
        if (!source) return json({ error: "Unknown type" }, 400);

        const limit = Math.min(Math.max(Number(params.get("limit")) || 50, 1), 100);
        const before = params.get("before");
        const filters = [`select=${source.columns}`, "order=created_at.desc", `limit=${limit}`];
        if (before && !Number.isNaN(Date.parse(before))) {
            filters.push(`created_at=lt.${encodeURIComponent(new Date(before).toISOString())}`);
        }

        const rows = await select(source.table, filters.join("&"));
        return json({ rows });
    } catch (error) {
        return handleError(error);
    }
}
