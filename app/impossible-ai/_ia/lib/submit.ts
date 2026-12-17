export async function submitForm(url: string, data: Record<string, string>): Promise<{ ok: boolean; error?: string }> {
    try {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) return { ok: false, error: body.error || "Something went wrong. Please try again." };
        return { ok: true };
    } catch {
        return { ok: false, error: "Network error. Please check your connection and try again." };
    }
}
