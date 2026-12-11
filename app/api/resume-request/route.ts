import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const rateBucket = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBucket.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS,
  );
  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    rateBucket.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateBucket.set(ip, timestamps);
  return false;
}

function sanitizeLine(value: unknown, maxLength: number): string {
  if (typeof value !== "string") {
    return "";
  }
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, maxLength);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const record = body as Record<string, unknown>;
  const honeypot = sanitizeLine(record.website, 200);
  if (honeypot.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = sanitizeLine(record.name, 100);
  const company = sanitizeLine(record.company, 100);
  const email = sanitizeLine(record.email, 254).toLowerCase();

  if (!name) {
    return NextResponse.json(
      { error: "Please enter your name." },
      { status: 400 },
    );
  }

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "Resume requests are not configured yet. Please email directly." },
      { status: 503 },
    );
  }

  const notifyTo =
    process.env.RESUME_NOTIFY_TO?.trim() || "theamrelhady@gmail.com";
  const fromAddress =
    process.env.RESEND_FROM?.trim() || "Amr Elhady <hi@theamrelhady.com>";

  const firstName = name.split(/\s+/)[0] || name;
  const subject = company
    ? `Resume request: ${name} (${company})`
    : `Resume request: ${name}`;

  const draftSubject = "Amr Elhady Resume";
  const draftBody = `Hi ${firstName},\n\nThanks for reaching out! I've attached my resume below. Let me know if you'd like to chat.\n\nBest,\nAmr`;
  const mailtoHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(draftSubject)}&body=${encodeURIComponent(draftBody)}`;

  const text = [
    "New resume request on theamrelhady.com",
    "",
    `Name: ${name}`,
    ...(company ? [`Company: ${company}`] : []),
    `Email: ${email}`,
    "",
    `Send resume: ${mailtoHref}`,
  ].join("\n");

  const safeName = escapeHtml(name);
  const safeFirstName = escapeHtml(firstName);
  const safeCompany = escapeHtml(company);
  const safeEmail = escapeHtml(email);
  const safeMailtoHref = escapeHtml(mailtoHref);

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#171614;max-width:480px;line-height:1.6;font-size:14px;">
      <p style="margin:0 0 16px;color:#5e5a53;">New resume request from <strong>theamrelhady.com</strong></p>
      <table style="border-collapse:collapse;margin:0 0 20px;font-size:14px;">
        <tr><td style="padding:2px 14px 2px 0;color:#8a857c;">Name</td><td style="padding:2px 0;">${safeName}</td></tr>
        ${company ? `<tr><td style="padding:2px 14px 2px 0;color:#8a857c;">Company</td><td style="padding:2px 0;">${safeCompany}</td></tr>` : ""}
        <tr><td style="padding:2px 14px 2px 0;color:#8a857c;">Email</td><td style="padding:2px 0;">${safeEmail}</td></tr>
      </table>
      <a href="${safeMailtoHref}" style="display:inline-block;background:#171614;color:#faf9f6;text-decoration:none;padding:9px 16px;border-radius:6px;font-size:13.5px;font-weight:500;">Send resume to ${safeFirstName}</a>
    </div>
  `.trim();

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [notifyTo],
        subject,
        text,
        html,
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Could not send request right now. Please email directly." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Could not send request right now. Please email directly." },
      { status: 502 },
    );
  }
}
