"use client";

import { useState } from "react";
import Turnstile from "@ia/components/Turnstile";
import { careerRoles } from "@ia/lib/forms";
import { submitForm } from "@ia/lib/submit";

const inputClass =
    "mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3 font-sans text-sm text-neutral-900 outline-none transition-colors focus:border-primary";
const labelClass = "font-display text-xs font-semibold uppercase tracking-widest text-neutral-500";

const empty = {
    name: "",
    email: "",
    location: "",
    role: "",
    linkedin: "",
    github: "",
    huggingface: "",
    website: "",
    resume_url: "",
    note: "",
};

type Field = keyof typeof empty;

const textFields: { key: Field; label: string; type: string; placeholder: string; max: number }[] = [
    { key: "name", label: "Name", type: "text", placeholder: "Your full name", max: 120 },
    { key: "email", label: "Email", type: "email", placeholder: "you@example.com", max: 254 },
    { key: "location", label: "Where are you from", type: "text", placeholder: "City, Country", max: 120 },
    { key: "resume_url", label: "Resume link", type: "url", placeholder: "Google Drive, Dropbox or any public link", max: 300 },
    { key: "linkedin", label: "LinkedIn", type: "url", placeholder: "linkedin.com/in/you", max: 300 },
    { key: "github", label: "GitHub", type: "url", placeholder: "github.com/you", max: 300 },
    { key: "huggingface", label: "Hugging Face", type: "url", placeholder: "huggingface.co/you", max: 300 },
    { key: "website", label: "Website or portfolio", type: "url", placeholder: "yoursite.com", max: 300 },
];

const CareersForm = () => {
    const [form, setForm] = useState(empty);
    const [hp, setHp] = useState("");
    const [token, setToken] = useState("");
    const [widgetKey, setWidgetKey] = useState(0);
    const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
    const [error, setError] = useState("");

    const set = (key: Field, value: string) => setForm((f) => ({ ...f, [key]: value }));

    if (state === "sent") {
        return (
            <div className="rounded-3xl border border-black/10 bg-neutral-50 p-8 text-center sm:p-10">
                <h3 className="font-display text-2xl font-bold text-neutral-950">Profile Received</h3>
                <p className="mx-auto mt-3 max-w-sm font-sans text-sm leading-6 text-neutral-600">
                    Thanks for sharing. We keep every profile and will reach out when something fits.
                </p>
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
                const result = await submitForm("/api/careers", { ...form, token, hp });
                if (result.ok) {
                    setState("sent");
                } else {
                    setError(result.error || "Something went wrong.");
                    setState("error");
                    setToken("");
                    setWidgetKey((k) => k + 1);
                }
            }}
            className="space-y-4 rounded-3xl border border-black/10 bg-neutral-50 p-6 sm:p-8"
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
            <p className="font-sans text-sm leading-6 text-neutral-500">
                Every field is optional. Your name and a resume link is enough.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
                {textFields.map((f) => (
                    <label key={f.key} className="block">
                        <span className={labelClass}>{f.label}</span>
                        <input
                            type={f.type === "url" ? "text" : f.type}
                            inputMode={f.type === "url" ? "url" : undefined}
                            maxLength={f.max}
                            placeholder={f.placeholder}
                            value={form[f.key]}
                            onChange={(e) => set(f.key, e.target.value)}
                            className={`${inputClass} placeholder:text-neutral-300`}
                        />
                    </label>
                ))}
            </div>
            <label className="block">
                <span className={labelClass}>Interested in</span>
                <select value={form.role} onChange={(e) => set("role", e.target.value)} className={inputClass}>
                    <option value="">Choose an area</option>
                    {careerRoles.map((r) => (
                        <option key={r}>{r}</option>
                    ))}
                </select>
            </label>
            <label className="block">
                <span className={labelClass}>Anything else</span>
                <textarea
                    rows={4}
                    maxLength={3000}
                    placeholder="What you have built, what you want to build with us"
                    value={form.note}
                    onChange={(e) => set("note", e.target.value)}
                    className={`${inputClass} resize-none placeholder:text-neutral-300`}
                />
            </label>
            <Turnstile key={widgetKey} onToken={setToken} />
            {error && <p className="font-sans text-sm text-red-600" role="alert">{error}</p>}
            <button
                type="submit"
                disabled={state === "sending" || !token}
                className="inline-flex w-full items-center justify-center rounded-full bg-black px-6 py-3.5 font-display text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {state === "sending" ? "Sending" : "Share My Profile"}
            </button>
        </form>
    );
};

export default CareersForm;
