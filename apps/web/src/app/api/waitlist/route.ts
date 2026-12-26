import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const waitlistSchema = z.object({
  email: z.string().trim().email().max(254),
});

/**
 * Presale waitlist capture: stores the address through the backend
 * (`POST /waitlist`, Postgres `WaitlistEntry`). Success is returned only after
 * the backend confirms it, so visitors never see "you're on the list" for an
 * address that was not saved.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = waitlistSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid email" }, { status: 400 });
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
  try {
    const res = await fetch(`${apiUrl}/waitlist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: parsed.data.email, source: "repwise-presale" }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`API responded ${res.status}`);
  } catch (err) {
    console.error("[waitlist] signup was not saved:", err);
    return NextResponse.json({ message: "Could not save the signup" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
