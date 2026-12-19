import { v } from 'convex/values';
import { internalAction } from '../_generated/server';

/**
 * Transactional email through Cloudflare Email Service (REST API, Workers Paid plan).
 *
 *   POST https://api.cloudflare.com/client/v4/accounts/{CLOUDFLARE_ACCOUNT_ID}/email/sending/send
 *
 * Env (Convex):
 *   CLOUDFLARE_ACCOUNT_ID
 *   CLOUDFLARE_EMAIL_TOKEN  API token allowed to send email for the account
 *   SITES_MAIL_FROM         e.g. "Haalarikone Sites <sites@mail.haalarikone.fi>" (domain onboarded in Email Service)
 *
 * Without a token the message is logged instead, so local development works without Cloudflare.
 */

export type MailInput = {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

function parseAddress(raw: string): string | { address: string; name: string } {
  const m = raw.match(/^\s*(.+?)\s*<([^>]+)>\s*$/);
  return m ? { name: m[1].replace(/^"|"$/g, ''), address: m[2] } : raw.trim();
}

export async function sendMail(input: MailInput): Promise<{ sent: boolean; id?: string }> {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_EMAIL_TOKEN;
  const from = process.env.SITES_MAIL_FROM ?? 'Haalarikone Sites <sites@haalarikone.fi>';
  if (!account || !token) {
    console.log(
      `[mail:dry-run] to=${[input.to].flat().join(',')} subject=${input.subject}\n${input.text}`,
    );
    return { sent: false };
  }
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/email/sending/send`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: parseAddress(from),
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html ?? textToHtml(input.text),
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    },
  );
  const body = (await res.json().catch(() => null)) as {
    success?: boolean;
    errors?: { code: number; message: string }[];
    result?: { message_id?: string; permanent_bounces?: string[] };
  } | null;
  if (!res.ok || !body?.success) {
    const msg = body?.errors?.map((e) => `${e.code} ${e.message}`).join('; ') ?? res.statusText;
    throw new Error(`Email send failed (${res.status}): ${msg}`);
  }
  return { sent: true, id: body.result?.message_id };
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Minimal, readable HTML version of a plain-text mail (links become clickable). */
export function textToHtml(text: string): string {
  const body = esc(text)
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 16px">${p
          .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#3f7d0c">$1</a>')
          .replace(/\n/g, '<br>')}</p>`,
    )
    .join('');
  return `<!doctype html><html><body style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:15px;line-height:1.55;color:#16130f;max-width:560px;margin:0 auto;padding:24px">${body}<p style="margin-top:32px;font-size:12px;color:#6b6b6b">Haalarikone Sites</p></body></html>`;
}

/** Fire-and-forget from mutations: `ctx.scheduler.runAfter(0, internal.sites.email.send, {...})`. */
export const send = internalAction({
  args: {
    to: v.union(v.string(), v.array(v.string())),
    subject: v.string(),
    text: v.string(),
    replyTo: v.optional(v.string()),
  },
  handler: async (_ctx, args) => {
    await sendMail(args);
  },
});

/** Comma-separated admin addresses that receive verification requests and abuse reports. */
export function adminEmails(): string[] {
  return (process.env.SITES_ADMIN_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function dashboardUrl(path = ''): string {
  const base = (
    process.env.SITES_DASHBOARD_URL ??
    process.env.SITE_URL ??
    'https://haalarikone.fi'
  ).replace(/\/$/, '');
  return `${base}/sites-dashboard${path}`;
}
