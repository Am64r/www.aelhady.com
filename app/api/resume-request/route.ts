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

  const subject = company
    ? `Resume request from ${name} (${company})`
    : `Resume request from ${name}`;

  const lines = [
    "Someone requested your resume on theamrelhady.com.",
    "",
    `Name: ${name}`,
    ...(company ? [`Company: ${company}`] : []),
    `Email: ${email}`,
    "",
    "Hit reply to send your resume directly.",
  ];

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
        reply_to: email,
        subject,
        text: lines.join("\n"),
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
