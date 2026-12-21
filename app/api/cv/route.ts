import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { defaultResume } from "@/lib/default-resume";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const list = url.searchParams.get("list") === "1";
  if (list && id !== null) {
    return NextResponse.json({ error: "Choisissez une liste ou un identifiant." }, { status: 400 });
  }
  if (id !== null && !id.trim()) {
    return NextResponse.json({ error: "Identifiant de CV manquant." }, { status: 400 });
  }

  try {
    if (list) {
      const resumes = await prisma.resume.findMany({
        select: { id: true, title: true },
        orderBy: { updatedAt: "desc" },
      });
      return NextResponse.json(resumes, { headers: { "Cache-Control": "no-store" } });
    }
    const resume = id !== null
      ? await prisma.resume.findUnique({ where: { id: id.trim() } })
      : await prisma.resume.findFirst({ orderBy: { updatedAt: "desc" } });
    if (id !== null && !resume) {
      return NextResponse.json({ error: "CV introuvable." }, { status: 404 });
    }
    return NextResponse.json(resume ?? { id: "local-default", title: "Mon CV", data: defaultResume });
  } catch (error) {
    console.error("CV load failed:", error);
    return NextResponse.json({ error: "Impossible de charger le CV. Vérifiez la configuration de la base de données." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = body.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) return NextResponse.json({ error: "Données de CV manquantes." }, { status: 400 });
    if (body.id != null && (typeof body.id !== "string" || !body.id.trim())) {
      return NextResponse.json({ error: "Identifiant de CV invalide." }, { status: 400 });
    }
    const existing = body.id && body.id !== "local-default"
      ? await prisma.resume.findUnique({ where: { id: body.id } }) : null;
    if (body.id && body.id !== "local-default" && !existing) {
      return NextResponse.json({ error: "CV introuvable." }, { status: 404 });
    }
    const resume = existing
      ? await prisma.resume.update({ where: { id: existing.id }, data: { title: body.title || "Mon CV", data } })
      : await prisma.resume.create({ data: { title: body.title || "Mon CV", data } });
    return NextResponse.json(resume);
  } catch (error) {
    console.error("CV save failed:", error);
    return NextResponse.json({ error: "Impossible d'enregistrer. Vérifiez la configuration de la base de données." }, { status: 500 });
  }
}
