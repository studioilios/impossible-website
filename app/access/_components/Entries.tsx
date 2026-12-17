"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDate } from "./format";

type Row = Record<string, string | null>;

const careerLinks: { key: string; label: string }[] = [
    { key: "resume_url", label: "Resume" },
    { key: "linkedin", label: "LinkedIn" },
    { key: "github", label: "GitHub" },
    { key: "huggingface", label: "Hugging Face" },
    { key: "website", label: "Website" },
];

const Entries = ({ type }: { type: "contact" | "careers" }) => {
    const [rows, setRows] = useState<Row[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [done, setDone] = useState(false);
    const [tick, setTick] = useState(0);

    const fetchPage = useCallback(
        async (before?: string) => {
            const params = new URLSearchParams({ type, limit: "50" });
            if (before) params.set("before", before);
            const res = await fetch(`/api/access/entries?${params}`, { cache: "no-store" });
            if (res.status === 401) {
                window.location.reload();
                return [];
            }
            const data = (await res.json()) as { rows?: Row[]; error?: string };
            if (!res.ok) throw new Error(data.error || "Could not load");
            return data.rows || [];
        },
        [type],
    );

    useEffect(() => {
        let active = true;
        fetchPage()
            .then((next) => {
                if (!active) return;
                setRows(next);
                setDone(next.length < 50);
                setError("");
            })
            .catch((e) => {
                if (active) setError(e instanceof Error ? e.message : "Could not load");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [fetchPage, tick]);

    const refresh = () => {
        setLoading(true);
        setTick((t) => t + 1);
    };

    const loadMore = async () => {
        const before = rows[rows.length - 1]?.created_at || undefined;
        setLoading(true);
        try {
            const next = await fetchPage(before);
            setRows((prev) => [...prev, ...next]);
            setDone(next.length < 50);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Could not load");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section>
            <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">{type === "contact" ? "Messages" : "Career Profiles"}</h2>
                <button
                    type="button"
                    onClick={refresh}
                    className="rounded-full border border-white/15 px-4 py-2 font-display text-xs font-bold uppercase tracking-widest text-white/70 hover:text-white"
                >
                    Refresh
                </button>
            </div>
            {error && <p className="mt-4 font-sans text-sm text-red-400">{error}</p>}
            {!loading && rows.length === 0 && !error && (
                <p className="mt-8 font-sans text-sm text-white/50">Nothing here yet.</p>
            )}
            <div className="mt-6 space-y-3">
                {rows.map((row) => (
                    <article key={row.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-display text-lg font-bold">
                                {type === "contact" ? row.topic : row.name || row.email || "No name"}
                            </p>
                            <p className="font-mono text-xs text-white/40">{row.created_at ? formatDate(row.created_at) : ""}</p>
                        </div>
                        {type === "contact" ? (
                            <>
                                <a href={`mailto:${row.email}`} className="mt-1 inline-block font-sans text-sm text-primary">
                                    {row.email}
                                </a>
                                <p className="mt-3 whitespace-pre-wrap break-words font-sans text-sm leading-6 text-white/75">{row.message}</p>
                            </>
                        ) : (
                            <>
                                <p className="mt-1 font-sans text-sm text-white/60">
                                    {[row.email, row.location, row.role].filter(Boolean).join(" · ") || "No details"}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {careerLinks
                                        .filter((l) => row[l.key])
                                        .map((l) => (
                                            <a
                                                key={l.key}
                                                href={row[l.key] || "#"}
                                                target="_blank"
                                                rel="noopener noreferrer nofollow"
                                                className="rounded-full border border-white/15 px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-widest text-white/80 hover:border-primary hover:text-primary"
                                            >
                                                {l.label}
                                            </a>
                                        ))}
                                </div>
                                {row.note && (
                                    <p className="mt-3 whitespace-pre-wrap break-words font-sans text-sm leading-6 text-white/75">{row.note}</p>
                                )}
                            </>
                        )}
                    </article>
                ))}
            </div>
            {loading && <p className="mt-6 font-sans text-sm text-white/50">Loading</p>}
            {!loading && !done && rows.length > 0 && (
                <button
                    type="button"
                    onClick={loadMore}
                    className="mt-6 w-full rounded-full border border-white/15 py-3 font-display text-xs font-bold uppercase tracking-widest text-white/70 hover:text-white"
                >
                    Load More
                </button>
            )}
        </section>
    );
};

export default Entries;
