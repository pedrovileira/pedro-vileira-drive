import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { allProjects, createProject, seedLegacyProjects } from "@/lib/store";
export async function GET(req: NextRequest) {
  const denied = requireAuth(req); if (denied) return denied;
  try { await seedLegacyProjects(); return NextResponse.json({ projects: await allProjects() }); }
  catch { return NextResponse.json({ error: "Não foi possível consultar o banco." }, { status: 503 }); }
}
export async function POST(req: NextRequest) {
  const denied = requireAuth(req); if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Informe o nome do projeto." }, { status: 400 });
  try { const project = await createProject(title, String(body.description || ""));
    return NextResponse.json({ project }, { status: 201 });
  } catch { return NextResponse.json({ error: "Falha ao salvar. Verifique Redis e variáveis." }, { status: 503 }); }
}
