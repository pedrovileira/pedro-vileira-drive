import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { requireAuth } from "@/lib/api-auth";
export async function POST(req: NextRequest) {
  const denied = requireAuth(req); if (denied) return denied;
  const cloud = process.env.CLOUDINARY_CLOUD_NAME, key = process.env.CLOUDINARY_API_KEY, secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return NextResponse.json({ error: "Configure as variáveis Cloudinary." }, { status: 503 });
  const body = await req.json().catch(() => ({}));
  const project = String(body.projectId || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!project) return NextResponse.json({ error: "Projeto inválido." }, { status: 400 });
  const timestamp = Math.floor(Date.now()/1000);
  const folder = `${process.env.CLOUDINARY_FOLDER || "pv/drive"}/${project}`;
  const params = `folder=${folder}&timestamp=${timestamp}`;
  const signature = createHash("sha1").update(params + secret).digest("hex");
  return NextResponse.json({ cloudName: cloud, apiKey: key, timestamp, folder, signature });
}
