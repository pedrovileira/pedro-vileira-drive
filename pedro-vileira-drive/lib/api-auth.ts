import { NextRequest, NextResponse } from "next/server";
import { isSessionValid } from "./auth";
export function requireAuth(req: NextRequest) {
  const token = req.cookies.get(process.env.DRIVE_SESSION_COOKIE || "pv_drive_session")?.value;
  return isSessionValid(token) ? null : NextResponse.json({ error: "Não autorizado." }, { status: 401 });
}
