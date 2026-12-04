import { NextResponse } from "next/server";
import { deleteSchoolClass, getCurrentSessionUser } from "@/server/auth-store";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const actor = await getCurrentSessionUser();
  if (!actor || (actor.role !== "teacher" && actor.role !== "admin")) {
    return NextResponse.json({ ok: false, error: "Нет прав доступа." }, { status: 403 });
  }
  const { id } = await context.params;
  const res = deleteSchoolClass(actor, id);
  if ("error" in res) {
    return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
  }
  return NextResponse.json({ ok: true });
}
