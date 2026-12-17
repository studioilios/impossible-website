import { env } from "./env";

function headers(extra: Record<string, string> = {}): Record<string, string> {
    const key = env("SUPABASE_SERVICE_ROLE_KEY");
    return {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...extra,
    };
}

function base(): string {
    return `${env("SUPABASE_URL").replace(/\/$/, "")}/rest/v1`;
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
        const res = await fetch(`${base()}${path}`, { ...init, cache: "no-store", signal: controller.signal });
        const text = await res.text();
        if (!res.ok) {
            throw new Error(`Database error ${res.status}: ${text.slice(0, 300)}`);
        }
        return (text ? JSON.parse(text) : null) as T;
    } finally {
        clearTimeout(timer);
    }
}

export function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
    return request<T>(`/rpc/${fn}`, { method: "POST", headers: headers(), body: JSON.stringify(args) });
}

export async function insert<T>(table: string, row: Record<string, unknown>): Promise<T> {
    const rows = await request<T[]>(`/${table}`, {
        method: "POST",
        headers: headers({ Prefer: "return=representation" }),
        body: JSON.stringify(row),
    });
    return rows[0];
}

export function insertMany(table: string, rows: Record<string, unknown>[]): Promise<null> {
    return request<null>(`/${table}`, {
        method: "POST",
        headers: headers({ Prefer: "return=minimal" }),
        body: JSON.stringify(rows),
    });
}

export function select<T>(table: string, query: string): Promise<T[]> {
    return request<T[]>(`/${table}?${query}`, { method: "GET", headers: headers() });
}
