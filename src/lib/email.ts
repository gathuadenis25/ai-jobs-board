import { Resend } from "resend";
import { SITE } from "./site";
import type { JobWithCompany } from "./queries";
import { formatPay, categoryNameSafe } from "./email-helpers";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const FROM = process.env.EMAIL_FROM || `${SITE.name} <alerts@${SITE.domain}>`;

export const emailEnabled = () => Boolean(resend);

export async function sendEmail(to: string, subject: string, html: string, unsubscribeUrl?: string) {
  if (!resend) return { skipped: true };
  const { error } = await resend.emails.send({
    from: FROM,
    to,
    subject,
    html,
    headers: unsubscribeUrl ? { "List-Unsubscribe": `<${unsubscribeUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
  });
  if (error) throw new Error(error.message);
  return { skipped: false };
}

function shell(body: string, unsubscribeUrl?: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f7fb;font-family:Inter,Segoe UI,Arial,sans-serif;color:#0b1220">
  <div style="max-width:600px;margin:0 auto;padding:32px 16px">
    <div style="font-size:22px;font-weight:800;margin-bottom:20px">${SITE.name}<span style="color:#10b981">.</span></div>
    <div style="background:#fff;border:1px solid #e3e6ef;border-radius:16px;padding:28px">${body}</div>
    <p style="font-size:12px;color:#6b7390;margin-top:20px;line-height:1.6">You're getting this because you signed up for job alerts on ${SITE.name}. Some links are referral links; we may earn a bonus if you're hired, at no cost to you.${
      unsubscribeUrl ? ` <a href="${unsubscribeUrl}" style="color:#6b7390">Unsubscribe</a>.` : ""
    }</p>
  </div></body></html>`;
}

export function confirmEmailHtml(confirmUrl: string) {
  return shell(`<h1 style="font-size:22px;margin:0 0 12px">Confirm your job alerts</h1>
  <p style="line-height:1.6;color:#3b4361">Click below to start getting the best new AI training roles every week.</p>
  <p style="margin:24px 0"><a href="${confirmUrl}" style="background:#4f46e5;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:600">Confirm my email</a></p>
  <p style="font-size:13px;color:#6b7390">If you didn't sign up, ignore this email.</p>`);
}

export function digestEmailHtml(jobs: JobWithCompany[], unsubscribeUrl: string) {
  const rows = jobs
    .map((j) => {
      const pay = formatPay(j.payMin, j.payMax, j.payUnit, j.currency);
      return `<tr><td style="padding:14px 0;border-bottom:1px solid #eef0f6">
        <a href="${SITE.url}/jobs/${j.slug}?utm_source=email" style="font-weight:700;color:#0b1220;text-decoration:none;font-size:16px">${escapeHtml(j.title)}</a>
        <div style="font-size:13px;color:#6b7390;margin-top:4px">${escapeHtml(j.company.name)} · ${categoryNameSafe(j.category)}${pay ? ` · <span style="color:#059669;font-weight:700">${pay}</span>` : ""}</div>
      </td></tr>`;
    })
    .join("");
  return shell(
    `<h1 style="font-size:22px;margin:0 0 6px">${jobs.length} new AI training roles this week</h1>
     <p style="color:#3b4361;margin:0 0 12px">Hand-picked for the fields you chose.</p>
     <table style="width:100%;border-collapse:collapse">${rows}</table>
     <p style="margin:24px 0 0"><a href="${SITE.url}/jobs?utm_source=email" style="background:#4f46e5;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:600">See all open roles</a></p>`,
    unsubscribeUrl,
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}
