import { after } from "next/server";
import { insert } from "@ia/lib/server/db";
import { drain, enqueue, teamInbox } from "@ia/lib/server/queue";
import {
    HttpError,
    assertSameOrigin,
    cleanEmail,
    cleanText,
    clientIp,
    handleError,
    hashIp,
    json,
    rateLimit,
    readJson,
    verifyTurnstile,
} from "@ia/lib/server/security";
import { contactTopics } from "@ia/lib/forms";
import { site } from "@ia/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        assertSameOrigin(req);
        const body = await readJson(req, 10_000);

        if (cleanText(body.hp, 100)) {
            return json({ ok: true });
        }

        const email = cleanEmail(body.email);
        const topic = contactTopics.includes(String(body.topic)) ? String(body.topic) : "Other";
        const message = cleanText(body.message, 4000);
        if (!email) throw new HttpError(400, "Please enter your email address");
        if (message.length < 10) throw new HttpError(400, "Please write a little more so we can help");

        const ip = clientIp(req);
        const ipHash = hashIp(ip);
        await rateLimit(`contact:ip:${ipHash}`, 5, 3600);
        await verifyTurnstile(body.token, ip);
        await rateLimit(`contact:email:${email}`, 3, 3600);

        const row = await insert<{ id: string }>("web_contact_messages", {
            email,
            topic,
            message,
            ip_hash: ipHash,
            user_agent: cleanText(req.headers.get("user-agent"), 300),
        });

        await enqueue([
            {
                kind: "email",
                payload: {
                    to: teamInbox(),
                    replyTo: email,
                    subject: `[Website] ${topic} from ${email}`,
                    text: `New message from the website.\n\nFrom: ${email}\nTopic: ${topic}\nID: ${row.id}\n\n${message}`,
                },
            },
            {
                kind: "discord",
                payload: {
                    title: "New website message",
                    url: `${site.url}/access`,
                    fields: [
                        { name: "Topic", value: topic },
                        { name: "From", value: email },
                        { name: "Message", value: message },
                    ],
                },
            },
            {
                kind: "email",
                payload: {
                    to: email,
                    subject: "We got your message",
                    text: `Hi,\n\nThanks for writing to Impossible AI. A real person will reply ${site.responseTime}.\n\nTopic: ${topic}\n\nTeam Impossible AI\n${site.url}`,
                },
            },
        ]);

        after(() => drain(5).catch((error) => console.error(error)));

        return json({ ok: true });
    } catch (error) {
        return handleError(error);
    }
}
