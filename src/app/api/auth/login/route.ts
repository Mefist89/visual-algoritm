import { NextResponse } from "next/server";
import {
  authenticateCredentials,
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS
} from "@/server/auth-store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body.username || "");
    const password = String(body.password || "");

    const user = authenticateCredentials(username, password);
    if (!user) {
      return NextResponse.json(
        { ok: false, error: "Неверный логин или пароль." },
        { status: 401 }
      );
    }

    const token = createSessionToken(user.id);
    const res = NextResponse.json({ ok: true, user });
    res.cookies.set(SESSION_COOKIE_NAME, token, SESSION_COOKIE_OPTIONS);
    return res;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ошибка обработки запроса авторизации." },
      { status: 400 }
    );
  }
}
