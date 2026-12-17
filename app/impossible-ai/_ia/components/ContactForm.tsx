"use client";

import { useState } from "react";
import Turnstile from "@ia/components/Turnstile";
import { contactTopics } from "@ia/lib/forms";
import { submitForm } from "@ia/lib/submit";
import { site } from "@ia/lib/site";

const inputClass =
    "mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 font-sans text-sm text-neutral-900 outline-none transition-colors focus:border-primary";
const labelClass = "font-display text-xs font-semibold uppercase tracking-widest text-neutral-500";

const ContactForm = () => {
    const [topic, setTopic] = useState(contactTopics[0]);
    const [message, setMessage] = useState("");
    const [email, setEmail] = useState("");
    const [hp, setHp] = useState("");
    const [token, setToken] = useState("");
    const [widgetKey, setWidgetKey] = useState(0);
    const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
    const [error, setError] = useState("");

    if (state === "sent") {
        return (
            <div className="mt-10 rounded-3xl border border-black/10 bg-neutral-50 p-8 text-center sm:p-10">
                <h3 className="font-display text-2xl font-bold text-neutral-950">Message Sent</h3>
                <p className="mx-auto mt-3 max-w-sm font-sans text-sm leading-6 text-neutral-600">
                    Thanks for writing to us. A real person will reply to {email} {site.responseTime}.
                </p>
                <button
                    type="button"
                    onClick={() => {
                        setMessage("");
                        setToken("");
                        setWidgetKey((k) => k + 1);
                        setState("idle");
                    }}
                    className="mt-6 inline-flex items-center justify-center rounded-full border-2 border-black/15 bg-white px-6 py-3 font-display text-xs font-bold uppercase tracking-widest text-neutral-800 transition-all hover:border-primary hover:text-primary"
                >
                    Send Another
                </button>
            </div>
        );
    }

    return (
        <form
            onSubmit={async (e) => {
                e.preventDefault();
                if (state === "sending") return;
                setState("sending");
                setError("");
                const result = await submitForm("/api/contact", { email, topic, message, token, hp });
                if (result.ok) {
                    setState("sent");
                } else {
                    setError(result.error || "Something went wrong.");
                    setState("error");
                    setToken("");
                    setWidgetKey((k) => k + 1);
                }
            }}
            className="mt-10 space-y-4 rounded-3xl border border-black/10 bg-neutral-50 p-6 sm:p-8"
        >
            <input
                type="text"
                name="company_fax"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={hp}
                onChange={(e) => setHp(e.target.value)}
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />
            <label className="block">
                <span className={labelClass}>Your email</span>
                <input
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                />
            </label>
            <label className="block">
                <span className={labelClass}>Topic</span>
                <select value={topic} onChange={(e) => setTopic(e.target.value)} className={inputClass}>
                    {contactTopics.map((t) => (
                        <option key={t}>{t}</option>
                    ))}
                </select>
            </label>
            <label className="block">
                <span className={labelClass}>Message</span>
                <textarea
                    required
                    rows={5}
                    minLength={10}
                    maxLength={4000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className={`${inputClass} resize-none`}
                />
            </label>
            <Turnstile key={widgetKey} onToken={setToken} />
            {error && <p className="font-sans text-sm text-red-600" role="alert">{error}</p>}
            <button
                type="submit"
                disabled={state === "sending" || !token}
                className="inline-flex w-full items-center justify-center rounded-full bg-black px-6 py-3.5 font-display text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {state === "sending" ? "Sending" : "Send Message"}
            </button>
        </form>
    );
};

export default ContactForm;
