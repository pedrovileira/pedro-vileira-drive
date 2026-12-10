import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { deleteProject, getProject, saveProject } from "@/lib/store";
export async function PATCH(req: NextRequest, ctx: { params: Promise<{id:string}> }) {
  const denied = requireAuth(req); if (denied) return denied;
  const { id } = await ctx.params; const current = await getProject(id);
  if (!current) return NextResponse.json({ error: "Projeto não encontrado." }, { status: 404 });
  const b = await req.json().catch(() => ({}));
  const next = { ...current,
    title: typeof b.title === "string" ? b.title.trim().slice(0,100) : current.title,
    description: typeof b.description === "string" ? b.description.slice(0,500) : current.description,
    status: b.status === "published" ? "published" as const : b.status === "draft" ? "draft" as const : current.status,
    coverMediaId: typeof b.coverMediaId === "string" ? b.coverMediaId : current.coverMediaId,
    media: Array.isArray(b.media) ? b.media : current.media,
    updatedAt: new Date().toISOString()
  };
  await saveProject(next); return NextResponse.json({ project: next });
}
export async function DELETE(req: NextRequest, ctx: { params: Promise<{id:string}> }) {
  const denied = requireAuth(req); if (denied) return denied;
  const { id } = await ctx.params; await deleteProject(id); return NextResponse.json({ ok: true });
}
