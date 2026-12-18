import { NextResponse } from "next/server";
import { createSchoolClass, getCurrentSessionUser } from "@/server/auth-store";

export async function POST(request: Request) {
  const actor = await getCurrentSessionUser();
  if (!actor || (actor.role !== "teacher" && actor.role !== "admin")) {
    return NextResponse.json({ ok: false, error: "Только учитель может создавать классы." }, { status: 403 });
  }
  try {
    const body = await request.json();
    const res = createSchoolClass(
      actor,
      String(body.name || ""),
      String(body.description || ""),
      typeof body.teacherId === "string" ? body.teacherId : undefined
    );
    if ("error" in res) {
      return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
    }
    return NextResponse.json({ ok: true, schoolClass: res.schoolClass }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректные данные." }, { status: 400 });
  }
}
