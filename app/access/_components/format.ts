const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDuration(ms: number): string {
    if (!ms || ms < 1000) return "0s";
    const total = Math.round(ms / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
}

export function formatNumber(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 10_000) return `${(n / 1000).toFixed(1)}K`;
    return n.toLocaleString("en-IN");
}

export function delta(current: number, previous: number): { text: string; up: boolean | null } {
    if (!previous) return { text: current ? "New" : "No change", up: current ? true : null };
    const change = ((current - previous) / previous) * 100;
    if (Math.abs(change) < 0.5) return { text: "No change", up: null };
    return { text: `${change > 0 ? "+" : ""}${change.toFixed(0)}%`, up: change > 0 };
}

export function bucketLabel(t: string, bucket: string): string {
    const year = Number(t.slice(0, 4));
    const month = Number(t.slice(5, 7)) - 1;
    const day = Number(t.slice(8, 10));
    const hour = t.slice(11, 13);
    if (bucket === "hour") return `${day} ${months[month]} ${hour}:00`;
    if (bucket === "day") return `${day} ${months[month]}`;
    if (bucket === "week") return `Week of ${day} ${months[month]}`;
    return `${months[month]} ${year}`;
}

export function pageLabel(path: string): string {
    const clean = path.replace(/^\/impossible-ai/, "");
    if (!clean || clean === "/") return "Home";
    return clean
        .replace(/^\//, "")
        .split("/")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" / ");
}

export function formatDate(value: string): string {
    const d = new Date(value);
    return d.toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}
