import { after } from "next/server";
import { insert } from "@ia/lib/server/db";
import { drain, enqueue, teamInbox } from "@ia/lib/server/queue";
import {
    HttpError,
    assertSameOrigin,
    cleanEmail,
    cleanText,
    cleanUrl,
    clientIp,
    handleError,
    hashIp,
    json,
    rateLimit,
    readJson,
    verifyTurnstile,
} from "@ia/lib/server/security";
import { careerRoles } from "@ia/lib/forms";
import { site } from "@ia/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        assertSameOrigin(req);
        const body = await readJson(req, 12_000);

        if (cleanText(body.hp, 100)) {
            return json({ ok: true });
        }

        const profile = {
            name: cleanText(body.name, 120),
            email: cleanEmail(body.email),
            location: cleanText(body.location, 120),
            role: careerRoles.includes(String(body.role)) ? String(body.role) : "",
            linkedin: cleanUrl(body.linkedin, "LinkedIn"),
            github: cleanUrl(body.github, "GitHub"),
            huggingface: cleanUrl(body.huggingface, "Hugging Face"),
            website: cleanUrl(body.website, "website"),
            resume_url: cleanUrl(body.resume_url, "resume"),
            note: cleanText(body.note, 3000),
        };

        const filled = Object.values(profile).some((v) => v.length > 0);
        if (!filled) throw new HttpError(400, "Please fill at least one field");

        const ip = clientIp(req);
        const ipHash = hashIp(ip);
        await rateLimit(`careers:ip:${ipHash}`, 3, 3600);
        await verifyTurnstile(body.token, ip);
        if (profile.email) await rateLimit(`careers:email:${profile.email}`, 2, 86400);

        const row = await insert<{ id: string }>("web_career_profiles", {
            ...profile,
            ip_hash: ipHash,
            user_agent: cleanText(req.headers.get("user-agent"), 300),
        });

        const lines = [
            ["Name", profile.name],
            ["Email", profile.email],
            ["From", profile.location],
            ["Interested in", profile.role],
            ["LinkedIn", profile.linkedin],
            ["GitHub", profile.github],
            ["Hugging Face", profile.huggingface],
            ["Website", profile.website],
            ["Resume", profile.resume_url],
            ["Note", profile.note],
        ].filter(([, v]) => v);

        const jobs: Parameters<typeof enqueue>[0] = [
            {
                kind: "email",
                payload: {
                    to: teamInbox(),
                    replyTo: profile.email || undefined,
                    subject: `[Careers] ${profile.name || profile.email || "New profile"}${profile.role ? ` for ${profile.role}` : ""}`,
                    text: `New profile from the careers page.\nID: ${row.id}\n\n${lines.map(([k, v]) => `${k}: ${v}`).join("\n")}`,
                },
            },
            {
                kind: "discord",
                payload: {
                    title: "New careers profile",
                    url: `${site.url}/access`,
                    fields: lines.map(([name, value]) => ({ name, value })),
                },
            },
        ];

        if (profile.email) {
            jobs.push({
                kind: "email",
                payload: {
                    to: profile.email,
                    subject: "Thanks for sharing your profile",
                    text: `Hi${profile.name ? ` ${profile.name}` : ""},\n\nThanks for your interest in Impossible AI. We have no open roles right now, but we keep every profile and will reach out when something fits.\n\nTeam Impossible AI\n${site.url}`,
                },
            });
        }

        await enqueue(jobs);
        after(() => drain(5).catch((error) => console.error(error)));

        return json({ ok: true });
    } catch (error) {
        return handleError(error);
    }
}
