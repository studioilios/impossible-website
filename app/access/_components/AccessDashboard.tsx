"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Analytics from "./Analytics";
import Entries from "./Entries";

const tabs = [
    { key: "analytics", label: "Analytics" },
    { key: "contact", label: "Messages" },
    { key: "careers", label: "Careers" },
] as const;

type Tab = (typeof tabs)[number]["key"];

const AccessDashboard = () => {
    const router = useRouter();
    const [tab, setTab] = useState<Tab>("analytics");

    return (
        <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
            <header className="sticky top-0 z-30 -mx-4 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-black/90 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
                <div>
                    <p className="font-display text-xl font-bold tracking-widest">Impossible AI</p>
                    <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Access</p>
                </div>
                <nav className="flex flex-wrap items-center gap-2">
                    {tabs.map((t) => (
                        <button
                            key={t.key}
                            type="button"
                            onClick={() => setTab(t.key)}
                            className={`rounded-full px-4 py-2 font-display text-xs font-bold uppercase tracking-widest transition-colors ${
                                tab === t.key ? "bg-white text-black" : "border border-white/15 text-white/70 hover:text-white"
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={async () => {
                            await fetch("/api/access/logout", { method: "POST" }).catch(() => undefined);
                            router.refresh();
                        }}
                        className="rounded-full border border-white/15 px-4 py-2 font-display text-xs font-bold uppercase tracking-widest text-white/50 transition-colors hover:border-red-400 hover:text-red-400"
                    >
                        Logout
                    </button>
                </nav>
            </header>

            <div className="mt-6">
                {tab === "analytics" && <Analytics />}
                {tab === "contact" && <Entries type="contact" />}
                {tab === "careers" && <Entries type="careers" />}
            </div>
        </main>
    );
};

export default AccessDashboard;
