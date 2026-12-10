import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const password = String(form.get("password") || "");
  const expected = process.env.DRIVE_ADMIN_PASSWORD;
  if (!expected || password !== expected) return NextResponse.redirect(new URL("/login?error=1", req.url), 303);
  const token = createSession();
  const res = NextResponse.redirect(new URL("/", req.url), 303);
  res.cookies.set(process.env.DRIVE_SESSION_COOKIE || "pv_drive_session", token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict",
    path: "/", maxAge: 60 * 60 * 12
  });
  return res;
}
