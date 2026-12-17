"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const AccessLogin = () => {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    return (
        <main className="flex min-h-screen items-center justify-center px-6">
            <form
                onSubmit={async (e) => {
                    e.preventDefault();
                    if (busy) return;
                    setBusy(true);
                    setError("");
                    try {
                        const res = await fetch("/api/access/login", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ password }),
                        });
                        if (res.ok) {
                            router.refresh();
                            return;
                        }
                        const data = (await res.json().catch(() => ({}))) as { error?: string };
                        setError(data.error || "Could not sign in");
                    } catch {
                        setError("Network error");
                    } finally {
                        setBusy(false);
                    }
                }}
                className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/[0.04] p-8"
            >
                <span className="inline-block bg-white px-2 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-black">
                    Access
                </span>
                <h1 className="mt-5 font-display text-3xl font-bold tracking-tight">
                    Impossible <span className="font-serif italic font-normal text-primary">AI</span>
                </h1>
                <label className="mt-8 block">
                    <span className="font-display text-xs font-semibold uppercase tracking-widest text-white/50">Password</span>
                    <input
                        type="password"
                        autoFocus
                        autoComplete="current-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-white/10 bg-black px-4 py-3 font-sans text-sm text-white outline-none transition-colors focus:border-primary"
                    />
                </label>
                {error && <p className="mt-3 font-sans text-sm text-red-400" role="alert">{error}</p>}
                <button
                    type="submit"
                    disabled={busy}
                    className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-3 font-display text-xs font-bold uppercase tracking-widest text-black transition-colors hover:bg-neutral-200 disabled:opacity-60"
                >
                    {busy ? "Checking" : "Enter"}
                </button>
            </form>
        </main>
    );
};

export default AccessLogin;
