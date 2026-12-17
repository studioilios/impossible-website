const drainOutbox = async () => {
    const base = process.env.URL;
    const secret = process.env.CRON_SECRET;
    if (!base || !secret) {
        return new Response("Missing URL or CRON_SECRET", { status: 500 });
    }
    const res = await fetch(`${base}/api/jobs/drain`, {
        method: "POST",
        headers: { Authorization: `Bearer ${secret}` },
    });
    return new Response(await res.text(), { status: res.status });
};

export default drainOutbox;

export const config = {
    schedule: "*/10 * * * *",
};
