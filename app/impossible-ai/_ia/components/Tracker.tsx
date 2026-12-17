"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

function randomId(): string {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 24);
}

function storedId(storage: Storage, key: string): string {
    try {
        const existing = storage.getItem(key);
        if (existing && /^[a-z0-9]{8,40}$/i.test(existing)) return existing;
        const created = randomId();
        storage.setItem(key, created);
        return created;
    } catch {
        return randomId();
    }
}

const Tracker = () => {
    const pathname = usePathname();

    useEffect(() => {
        if (!pathname || pathname.startsWith("/access")) return;
        if (typeof navigator === "undefined" || navigator.webdriver) return;

        const vid = storedId(localStorage, "ia_vid");
        const sid = storedId(sessionStorage, "ia_sid");
        let viewId: string | null = null;
        let visibleMs = 0;
        let since: number | null = document.visibilityState === "visible" ? performance.now() : null;
        let closed = false;

        fetch("/api/track", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ t: "start", vid, sid, path: pathname, ref: document.referrer }),
            keepalive: true,
        })
            .then((res) => (res.ok && res.status !== 204 ? res.json() : null))
            .then((data) => {
                if (data && typeof data.id === "string") viewId = data.id;
                if (closed) flush();
            })
            .catch(() => undefined);

        const flush = () => {
            if (since !== null) {
                visibleMs += performance.now() - since;
                since = null;
            }
            if (!viewId || visibleMs < 500) return;
            const payload = JSON.stringify({ t: "end", id: viewId, vid, ms: Math.round(visibleMs) });
            try {
                if (!navigator.sendBeacon("/api/track", new Blob([payload], { type: "application/json" }))) {
                    fetch("/api/track", { method: "POST", body: payload, keepalive: true }).catch(() => undefined);
                }
            } catch {
                return;
            }
        };

        const onVisibility = () => {
            if (document.visibilityState === "hidden") {
                flush();
            } else if (since === null) {
                since = performance.now();
            }
        };

        document.addEventListener("visibilitychange", onVisibility);
        window.addEventListener("pagehide", flush);

        return () => {
            closed = true;
            document.removeEventListener("visibilitychange", onVisibility);
            window.removeEventListener("pagehide", flush);
            flush();
        };
    }, [pathname]);

    return null;
};

export default Tracker;
