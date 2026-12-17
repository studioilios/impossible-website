# Setup

Do these steps once. Everything here is free.

## 1. Supabase

1. Open your Supabase project. A new free project is best, so website data stays apart from the app.
2. Go to SQL Editor, paste all of `supabase/schema.sql`, and run it.
3. Go to Project Settings, then API. Copy the Project URL and the `service_role` key.

All website tables start with `web_`. Row level security is on and nobody except the server key can read them.

## 2. Cloudflare Turnstile

1. Go to dash.cloudflare.com, then Turnstile, then Add widget.
2. Add your Netlify domain and `localhost`.
3. Widget mode: Managed.
4. Copy the site key and the secret key.

## 3. Gmail app password

1. Turn on 2 step verification on the Gmail account.
2. Go to myaccount.google.com/apppasswords and create one named `website`.
3. Copy the 16 letter password, without spaces.

Gmail sends about 500 emails a day. The queue retries anything that fails.

## 4. Discord

1. In your ops channel, open Edit Channel, then Integrations, then Webhooks, then New Webhook.
2. Copy the webhook URL.
3. To ping a role, turn on Developer Mode, right click the role, and copy its ID.

## 5. Secrets

Run this three times and use one output each for `ACCESS_SECRET`, `CRON_SECRET` and `IP_HASH_SALT`:

```bash
openssl rand -hex 32
```

Pick a long `ACCESS_PASSWORD` of your own.

## 6. Netlify environment variables

Go to Site configuration, then Environment variables, and add every key from `.env.example`.

Set `NEXT_PUBLIC_SITE_URL` to your live URL, with no slash at the end.

Then deploy.

## 7. Check it works

1. Open the site and visit a few pages.
2. Open `/access` and log in with `ACCESS_PASSWORD`.
3. Send a test message from `/impossible-ai/contact`.
4. Check your Gmail and Discord.

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

With `npm run dev`, forms work, but page tracking does not, because tracking runs on a Netlify edge function. To test tracking locally:

```bash
npm install -g netlify-cli
netlify dev
```

If `TURNSTILE_SECRET_KEY` is empty, the forms skip the human check in development only. In production they refuse to send.
