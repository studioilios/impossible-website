import nodemailer, { type Transporter } from "nodemailer";
import { insertMany, rpc } from "./db";
import { env, optionalEnv } from "./env";

export type EmailJob = {
    to: string;
    subject: string;
    text: string;
    replyTo?: string;
};

export type DiscordJob = {
    title: string;
    fields: { name: string; value: string }[];
    url?: string;
};

type Job =
    | { kind: "email"; payload: EmailJob }
    | { kind: "discord"; payload: DiscordJob };

type OutboxRow = {
    id: number;
    kind: string;
    payload: unknown;
    attempts: number;
};

let transporter: Transporter | null = null;

function mailer(): Transporter {
    if (!transporter) {
        transporter = nodemailer.createTransport({
            service: "gmail",
            pool: true,
            maxConnections: 2,
            auth: {
                user: env("GMAIL_USER"),
                pass: env("GMAIL_APP_PASSWORD"),
            },
        });
    }
    return transporter;
}

export function teamInbox(): string {
    return optionalEnv("TEAM_INBOX") || env("GMAIL_USER");
}

export async function enqueue(jobs: Job[]): Promise<void> {
    if (jobs.length === 0) return;
    await insertMany(
        "web_outbox",
        jobs.map((job) => ({ kind: job.kind, payload: job.payload })),
    );
}

async function sendEmail(job: EmailJob): Promise<void> {
    await mailer().sendMail({
        from: `Impossible AI <${env("GMAIL_USER")}>`,
        to: job.to,
        subject: job.subject,
        text: job.text,
        replyTo: job.replyTo,
    });
}

async function sendDiscord(job: DiscordJob): Promise<void> {
    const webhook = optionalEnv("DISCORD_WEBHOOK_URL");
    if (!webhook) return;
    const roleId = optionalEnv("DISCORD_MENTION_ROLE_ID");
    const body = {
        content: roleId ? `<@&${roleId}>` : undefined,
        allowed_mentions: { parse: [], roles: roleId ? [roleId] : [] },
        embeds: [
            {
                title: job.title.slice(0, 250),
                url: job.url,
                color: 0xf59e0b,
                fields: job.fields.slice(0, 20).map((f) => ({
                    name: f.name.slice(0, 250),
                    value: (f.value || "Not given").slice(0, 1000),
                })),
                timestamp: new Date().toISOString(),
            },
        ],
    };
    const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
    });
    if (!res.ok) {
        throw new Error(`Discord ${res.status}: ${(await res.text()).slice(0, 200)}`);
    }
}

async function run(row: OutboxRow): Promise<void> {
    if (row.kind === "email") return sendEmail(row.payload as EmailJob);
    if (row.kind === "discord") return sendDiscord(row.payload as DiscordJob);
    throw new Error(`Unknown job kind ${row.kind}`);
}

export async function drain(limit: number): Promise<{ done: number; failed: number }> {
    const rows = await rpc<OutboxRow[]>("web_claim_outbox", { p_limit: limit });
    let done = 0;
    let failed = 0;
    for (const row of rows) {
        try {
            await run(row);
            await rpc("web_finish_outbox", { p_id: row.id, p_ok: true, p_error: null });
            done += 1;
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            await rpc("web_finish_outbox", { p_id: row.id, p_ok: false, p_error: message }).catch(() => undefined);
            failed += 1;
        }
    }
    return { done, failed };
}

export async function prune(): Promise<void> {
    await rpc("web_prune", {});
}
