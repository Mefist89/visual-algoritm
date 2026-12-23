import { NextResponse } from "next/server";
import {
  createSessionToken,
  listPublicClassNames,
  quickSignInStudent,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS
} from "@/server/auth-store";

export async function GET() {
  return NextResponse.json({ ok: true, classes: listPublicClassNames() });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "");
    const className = String(body.className || "");

    const result = quickSignInStudent(fullName, className);
    if ("error" in result) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    const token = createSessionToken(result.user.id);
    const res = NextResponse.json({
      ok: true,
      user: result.user,
      isNew: result.isNew
    });
    res.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ошибка обработки быстрого входа." },
      { status: 400 }
    );
  }
}
