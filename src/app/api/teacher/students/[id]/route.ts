import { NextResponse } from "next/server";
import {
  deleteUserManual,
  getCurrentSessionUser,
  updateUserManual
} from "@/server/auth-store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentSessionUser();
  if (!actor || (actor.role !== "teacher" && actor.role !== "admin")) {
    return NextResponse.json({ ok: false, error: "Нет прав доступа." }, { status: 403 });
  }
  const { id } = await context.params;
  try {
    const body = await request.json();
    const res = updateUserManual(actor, id, {
      fullName: body.fullName,
      password: body.password,
      classId: body.classId
    });
    if ("error" in res) {
      return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
    }
    return NextResponse.json({ ok: true, student: res.user });
  } catch {
    return NextResponse.json({ ok: false, error: "Некорректные данные." }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentSessionUser();
  if (!actor || (actor.role !== "teacher" && actor.role !== "admin")) {
    return NextResponse.json({ ok: false, error: "Нет прав доступа." }, { status: 403 });
  }
  const { id } = await context.params;
  const res = deleteUserManual(actor, id);
  if ("error" in res) {
    return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
  }
  return NextResponse.json({ ok: true });
}
