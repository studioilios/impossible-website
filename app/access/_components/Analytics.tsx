"use client";

import { useEffect, useState } from "react";
import {
    Area,
    Bar,
    BarChart,
    CartesianGrid,
    ComposedChart,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { bucketLabel, delta, formatDuration, formatNumber, pageLabel } from "./format";

type Totals = { views: number; visitors: number; sessions: number; avg_ms: number; total_ms: number };
type SeriesPoint = {
    t: string;
    views: number;
    visitors: number;
    avg_ms: number;
    prev_views: number;
    prev_visitors: number;
    prev_avg_ms: number;
};
type Page = { path: string; views: number; visitors: number; avg_ms: number; total_ms: number };
type City = { city: string; region: string; country: string; views: number; visitors: number; avg_ms: number };
type Named = { name: string; views: number; visitors?: number };
type Hour = {
    h: number;
    today_views: number;
    today_visitors: number;
    today_avg_ms: number;
    yesterday_views: number;
    yesterday_visitors: number;
    yesterday_avg_ms: number;
};

type Stats = {
    range: string;
    bucket: string;
    buckets: string[];
    timezone: string;
    overview: {
        totals: Totals;
        previous: Totals;
        series: SeriesPoint[];
        pages: Page[];
        countries: Named[];
        cities: City[];
        referrers: Named[];
        devices: Named[];
        browsers: Named[];
        os: Named[];
    };
    today: { live: number; hours: Hour[] };
};

const ranges = [
    { key: "today", label: "Today" },
    { key: "7d", label: "7 Days" },
    { key: "30d", label: "30 Days" },
    { key: "90d", label: "90 Days" },
    { key: "12m", label: "12 Months" },
];

const bucketNames: Record<string, string> = { hour: "Hourly", day: "Daily", week: "Weekly", month: "Monthly" };

const AMBER = "#f59e0b";
const WHITE = "#e5e5e5";
const GREY = "#737373";

const tooltipStyle = {
    contentStyle: {
        background: "#0a0a0a",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 12,
        fontSize: 12,
    },
    labelStyle: { color: "#a3a3a3" },
};

const Card = ({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) => (
    <section className={`rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 ${className}`}>
        <h3 className="font-display text-sm font-bold uppercase tracking-widest text-white/60">{title}</h3>
        <div className="mt-4">{children}</div>
    </section>
);

const Stat = ({ label, value, current, previous }: { label: string; value: string; current?: number; previous?: number }) => {
    const d = current !== undefined && previous !== undefined ? delta(current, previous) : null;
    return (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="font-display text-[11px] font-semibold uppercase tracking-widest text-white/45">{label}</p>
            <p className="mt-2 font-display text-2xl font-bold sm:text-3xl">{value}</p>
            {d && (
                <p
                    className={`mt-1 font-mono text-[11px] ${
                        d.up === null ? "text-white/40" : d.up ? "text-emerald-400" : "text-red-400"
                    }`}
                >
                    {d.text} vs previous
                </p>
            )}
        </div>
    );
};

const ListBars = ({ items }: { items: Named[] }) => {
    const max = Math.max(1, ...items.map((i) => i.views));
    if (items.length === 0) return <p className="font-sans text-sm text-white/40">No data yet</p>;
    return (
        <ul className="space-y-2">
            {items.map((i) => (
                <li key={i.name} className="relative overflow-hidden rounded-lg px-3 py-2">
                    <span className="absolute inset-y-0 left-0 bg-primary/15" style={{ width: `${(i.views / max) * 100}%` }} />
                    <span className="relative flex items-center justify-between gap-3 font-sans text-sm">
                        <span className="truncate text-white/80">{i.name}</span>
                        <span className="font-mono text-xs text-white/60">{formatNumber(i.views)}</span>
                    </span>
                </li>
            ))}
        </ul>
    );
};

const Analytics = () => {
    const [range, setRange] = useState("7d");
    const [bucket, setBucket] = useState<string | null>(null);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [tick, setTick] = useState(0);

    useEffect(() => {
        let active = true;
        const params = new URLSearchParams({ range });
        if (bucket) params.set("bucket", bucket);
        fetch(`/api/access/stats?${params}`, { cache: "no-store" })
            .then(async (res) => {
                if (res.status === 401) {
                    window.location.reload();
                    return;
                }
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Could not load analytics");
                if (active) {
                    setStats(data as Stats);
                    setError("");
                }
            })
            .catch((e) => {
                if (active) setError(e instanceof Error ? e.message : "Could not load analytics");
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [range, bucket, tick]);

    useEffect(() => {
        const timer = setInterval(() => {
            if (document.visibilityState === "visible") setTick((t) => t + 1);
        }, 60_000);
        return () => clearInterval(timer);
    }, []);

    const load = () => {
        setLoading(true);
        setTick((t) => t + 1);
    };

    const o = stats?.overview;
    const series =
        o?.series.map((p) => ({
            ...p,
            label: bucketLabel(p.t, stats!.bucket),
            avg_s: Math.round(p.avg_ms / 1000),
            prev_avg_s: Math.round(p.prev_avg_ms / 1000),
        })) || [];
    const hours =
        stats?.today.hours.map((h) => ({
            ...h,
            label: `${String(h.h).padStart(2, "0")}:00`,
            today_avg_s: Math.round(h.today_avg_ms / 1000),
            yesterday_avg_s: Math.round(h.yesterday_avg_ms / 1000),
        })) || [];
    const pages = o?.pages.map((p) => ({ ...p, label: pageLabel(p.path) })) || [];
    const countries = o?.countries.map((c) => ({ name: c.name, views: c.visitors ?? c.views })) || [];

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                    {ranges.map((r) => (
                        <button
                            key={r.key}
                            type="button"
                            onClick={() => {
                                setLoading(true);
                                setRange(r.key);
                                setBucket(null);
                            }}
                            className={`rounded-full px-4 py-2 font-display text-xs font-bold uppercase tracking-widest transition-colors ${
                                range === r.key ? "bg-primary text-black" : "border border-white/15 text-white/70 hover:text-white"
                            }`}
                        >
                            {r.label}
                        </button>
                    ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {stats?.buckets.map((b) => (
                        <button
                            key={b}
                            type="button"
                            onClick={() => {
                                setLoading(true);
                                setBucket(b);
                            }}
                            className={`rounded-full px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-widest transition-colors ${
                                stats.bucket === b ? "bg-white text-black" : "border border-white/15 text-white/60 hover:text-white"
                            }`}
                        >
                            {bucketNames[b]}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={load}
                        disabled={loading}
                        className="rounded-full border border-white/15 px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-widest text-white/60 hover:text-white disabled:opacity-50"
                    >
                        {loading ? "Loading" : "Refresh"}
                    </button>
                </div>
            </div>

            {error && <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 font-sans text-sm text-red-300">{error}</p>}

            {o && stats && (
                <>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
                        <Stat label="Live now" value={formatNumber(stats.today.live)} />
                        <Stat label="Page views" value={formatNumber(o.totals.views)} current={o.totals.views} previous={o.previous.views} />
                        <Stat label="Visitors" value={formatNumber(o.totals.visitors)} current={o.totals.visitors} previous={o.previous.visitors} />
                        <Stat label="Sessions" value={formatNumber(o.totals.sessions)} current={o.totals.sessions} previous={o.previous.sessions} />
                        <Stat label="Avg time on page" value={formatDuration(o.totals.avg_ms)} current={o.totals.avg_ms} previous={o.previous.avg_ms} />
                        <Stat label="Total watch time" value={formatDuration(o.totals.total_ms)} current={o.totals.total_ms} previous={o.previous.total_ms} />
                    </div>

                    <Card title={`Traffic, ${bucketNames[stats.bucket].toLowerCase()} vs previous period`}>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={series} margin={{ left: -16, right: 8, top: 8 }}>
                                    <defs>
                                        <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor={AMBER} stopOpacity={0.35} />
                                            <stop offset="100%" stopColor={AMBER} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                                    <XAxis dataKey="label" tick={{ fill: GREY, fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
                                    <YAxis tick={{ fill: GREY, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                                    <Tooltip {...tooltipStyle} />
                                    <Legend wrapperStyle={{ fontSize: 12 }} />
                                    <Area type="monotone" dataKey="views" name="Page views" stroke={AMBER} fill="url(#viewsFill)" strokeWidth={2} />
                                    <Line type="monotone" dataKey="visitors" name="Visitors" stroke={WHITE} strokeWidth={2} dot={false} />
                                    <Line type="monotone" dataKey="prev_views" name="Previous views" stroke={GREY} strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <Card title="Average time on page vs previous period (seconds)">
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={series} margin={{ left: -16, right: 8, top: 8 }}>
                                    <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                                    <XAxis dataKey="label" tick={{ fill: GREY, fontSize: 11 }} tickLine={false} axisLine={false} minTickGap={24} />
                                    <YAxis tick={{ fill: GREY, fontSize: 11 }} tickLine={false} axisLine={false} />
                                    <Tooltip {...tooltipStyle} />
                                    <Legend wrapperStyle={{ fontSize: 12 }} />
                                    <Line type="monotone" dataKey="avg_s" name="This period" stroke={AMBER} strokeWidth={2} dot={false} />
                                    <Line type="monotone" dataKey="prev_avg_s" name="Previous period" stroke={GREY} strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card title={`Today vs yesterday, views by hour (${stats.timezone})`}>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={hours} margin={{ left: -16, right: 8, top: 8 }}>
                                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                                        <XAxis dataKey="label" tick={{ fill: GREY, fontSize: 11 }} tickLine={false} axisLine={false} interval={3} />
                                        <YAxis tick={{ fill: GREY, fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                                        <Tooltip {...tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                                        <Legend wrapperStyle={{ fontSize: 12 }} />
                                        <Bar dataKey="today_views" name="Today" fill={AMBER} radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="yesterday_views" name="Yesterday" fill="#404040" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>
                        <Card title="Today vs yesterday, avg time on page by hour (seconds)">
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={hours} margin={{ left: -16, right: 8, top: 8 }}>
                                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                                        <XAxis dataKey="label" tick={{ fill: GREY, fontSize: 11 }} tickLine={false} axisLine={false} interval={3} />
                                        <YAxis tick={{ fill: GREY, fontSize: 11 }} tickLine={false} axisLine={false} />
                                        <Tooltip {...tooltipStyle} />
                                        <Legend wrapperStyle={{ fontSize: 12 }} />
                                        <Line type="monotone" dataKey="today_avg_s" name="Today" stroke={AMBER} strokeWidth={2} dot={false} />
                                        <Line type="monotone" dataKey="yesterday_avg_s" name="Yesterday" stroke={GREY} strokeDasharray="4 4" strokeWidth={1.5} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </Card>
                    </div>

                    <Card title="Most viewed pages">
                        {pages.length === 0 ? (
                            <p className="font-sans text-sm text-white/40">No data yet</p>
                        ) : (
                            <div className="grid gap-6 lg:grid-cols-2">
                                <div style={{ height: Math.max(160, pages.length * 32) }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={pages} layout="vertical" margin={{ left: 8, right: 16 }}>
                                            <XAxis type="number" hide />
                                            <YAxis type="category" dataKey="label" width={120} tick={{ fill: WHITE, fontSize: 11 }} tickLine={false} axisLine={false} />
                                            <Tooltip {...tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
                                            <Bar dataKey="views" name="Views" fill={AMBER} radius={[0, 4, 4, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full font-sans text-sm">
                                        <thead>
                                            <tr className="text-left font-display text-[11px] uppercase tracking-widest text-white/40">
                                                <th className="pb-2 font-semibold">Page</th>
                                                <th className="pb-2 text-right font-semibold">Views</th>
                                                <th className="pb-2 text-right font-semibold">Visitors</th>
                                                <th className="pb-2 text-right font-semibold">Avg time</th>
                                                <th className="pb-2 text-right font-semibold">Total time</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {pages.map((p) => (
                                                <tr key={p.path} className="border-t border-white/5">
                                                    <td className="py-2 text-white/80">{p.label}</td>
                                                    <td className="py-2 text-right font-mono text-xs">{formatNumber(p.views)}</td>
                                                    <td className="py-2 text-right font-mono text-xs">{formatNumber(p.visitors)}</td>
                                                    <td className="py-2 text-right font-mono text-xs">{formatDuration(p.avg_ms)}</td>
                                                    <td className="py-2 text-right font-mono text-xs">{formatDuration(p.total_ms)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </Card>

                    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                        <Card title="Visitors by country">
                            <ListBars items={countries} />
                        </Card>
                        <Card title="Visitors by city">
                            {o.cities.length === 0 ? (
                                <p className="font-sans text-sm text-white/40">No data yet</p>
                            ) : (
                                <div className="max-h-96 overflow-auto">
                                    <table className="w-full font-sans text-sm">
                                        <thead className="sticky top-0 bg-[#0b0b0b]">
                                            <tr className="text-left font-display text-[11px] uppercase tracking-widest text-white/40">
                                                <th className="pb-2 font-semibold">Place</th>
                                                <th className="pb-2 text-right font-semibold">Visitors</th>
                                                <th className="pb-2 text-right font-semibold">Views</th>
                                                <th className="pb-2 text-right font-semibold">Avg time</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {o.cities.map((c) => (
                                                <tr key={`${c.city}${c.region}${c.country}`} className="border-t border-white/5">
                                                    <td className="py-2 text-white/80">
                                                        {[c.city, c.region, c.country].filter((x) => x && x !== "Unknown").join(", ") || "Unknown"}
                                                    </td>
                                                    <td className="py-2 text-right font-mono text-xs">{formatNumber(c.visitors)}</td>
                                                    <td className="py-2 text-right font-mono text-xs">{formatNumber(c.views)}</td>
                                                    <td className="py-2 text-right font-mono text-xs">{formatDuration(c.avg_ms)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </Card>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <Card title="Came from">
                            <ListBars items={o.referrers} />
                        </Card>
                        <Card title="Devices">
                            <ListBars items={o.devices} />
                        </Card>
                        <Card title="Browsers">
                            <ListBars items={o.browsers} />
                        </Card>
                        <Card title="Systems">
                            <ListBars items={o.os} />
                        </Card>
                    </div>
                </>
            )}
        </div>
    );
};

export default Analytics;
