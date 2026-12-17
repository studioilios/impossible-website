"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
    render: (el: HTMLElement, options: Record<string, unknown>) => string;
    remove: (id: string) => void;
};

declare global {
    interface Window {
        turnstile?: TurnstileApi;
        onTurnstileLoad?: () => void;
    }
}

const SCRIPT_ID = "cf-turnstile-script";
const listeners = new Set<() => void>();

function loadScript(onReady: () => void) {
    if (window.turnstile) {
        onReady();
        return;
    }
    listeners.add(onReady);
    if (document.getElementById(SCRIPT_ID)) return;
    window.onTurnstileLoad = () => {
        listeners.forEach((fn) => fn());
        listeners.clear();
    };
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoad&render=explicit";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
}

const Turnstile = ({ onToken }: { onToken: (token: string) => void }) => {
    const ref = useRef<HTMLDivElement>(null);
    const callback = useRef(onToken);

    useEffect(() => {
        callback.current = onToken;
    }, [onToken]);

    useEffect(() => {
        const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
        if (!siteKey) {
            callback.current("dev");
            return;
        }
        let widgetId: string | null = null;
        let active = true;
        const ready = () => {
            if (!active || !ref.current || !window.turnstile) return;
            widgetId = window.turnstile.render(ref.current, {
                sitekey: siteKey,
                appearance: "interaction-only",
                theme: "light",
                callback: (token: string) => callback.current(token),
                "expired-callback": () => callback.current(""),
                "error-callback": () => callback.current(""),
            });
        };
        loadScript(ready);
        return () => {
            active = false;
            listeners.delete(ready);
            if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
        };
    }, []);

    return <div ref={ref} className="flex justify-center" />;
};

export default Turnstile;
