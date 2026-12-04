import { NextResponse } from "next/server";
import { getCurrentSessionUser, registerUserManual } from "@/server/auth-store";

export async function POST(request: Request) {
  const actor = await getCurrentSessionUser();
  if (!actor || (actor.role !== "teacher" && actor.role !== "admin")) {
    return NextResponse.json({ ok: false, error: "Только учитель может регистрировать учеников." }, { status: 403 });
  }
  try {
    const body = await request.json();
    const res = registerUserManual({
      actor,
      role: "student",
      fullName: String(body.fullName || ""),
      username: String(body.username || ""),
      password: String(body.password || ""),
      classId: body.classId ? String(body.classId) : null
    });
    if ("error" in res) {
      return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
    }
    return NextResponse.json({ ok: true, student: res.user }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректные данные." }, { status: 400 });
  }
}
