"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SafeUser } from "@/core/auth-types";
import { LanguageId } from "@/core/types";
import { UI_I18N } from "@/core/ui-i18n";
import LoginScreen from "@/components/LoginScreen";
import AdminPanel from "@/components/AdminPanel";

export default function AdminRoute() {
  const router = useRouter();
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState<LanguageId>("ru");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setUser(null);
  };

  const t = UI_I18N[lang] || UI_I18N.ru;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d16] text-slate-300 text-sm font-semibold">
        {t.loadingApp}
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        lang={lang}
        onChangeLang={setLang}
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          if (loggedInUser.role === "teacher") {
            router.push("/teacher");
          } else if (loggedInUser.role === "student") {
            router.push("/?enter=1");
          }
        }}
        onBackToLanding={() => router.push("/")}
        onSwitchToStudentLogin={() => router.push("/student/login")}
      />
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#090d16] text-slate-100">
        <div className="max-w-md w-full p-7 rounded-3xl bg-[#131b2e] border border-slate-800 text-center space-y-4 shadow-2xl">
          <div className="text-4xl">🛡️</div>
          <h1 className="text-xl font-black text-white">
            {lang === "ro"
              ? "Acces doar pentru administrator"
              : lang === "en"
                ? "Administrator Only"
                : "Доступ только для администратора"}
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            {lang === "ro"
              ? `Ești conectat ca ${user.fullName}. Pentru gestionarea claselor tale, deschide Cabinetul Profesorului.`
              : lang === "en"
                ? `Signed in as ${user.fullName}. To manage your classes and students, open the Teacher Portal.`
                : `Вы вошли как ${user.fullName}. Для управления классами и учениками перейдите в Кабинет учителя или смените аккаунт на администратора.`}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => router.push(user.role === "teacher" ? "/teacher" : "/?enter=1")}
              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-xs font-bold text-white cursor-pointer"
            >
              {user.role === "teacher" ? "🏫 Кабинет учителя" : "🎮 К приложениям"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
            >
              🔄 {lang === "ro" ? "Schimbă contul" : lang === "en" ? "Switch Account" : "Сменить аккаунт"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100">
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-[#131b2e]/95 border-b border-slate-800 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="flex items-center gap-3 text-left cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-black text-lg text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition">
            E+
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight text-white">Eduka+ Web 2.0</div>
            <div className="text-[11px] text-indigo-300 font-semibold">{t.adminPanel}</div>
          </div>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/teacher")}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/35 text-emerald-300 cursor-pointer"
          >
            {t.teacherPanel}
          </button>

          <button
            type="button"
            onClick={() => router.push("/?enter=1")}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 cursor-pointer"
          >
            {t.appsTab}
          </button>

          <div className="flex items-center bg-[#0e1422] p-1 rounded-xl border border-slate-800 gap-1">
            {(["ru", "ro", "en"] as LanguageId[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  lang === l ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="text-right leading-tight">
              <div className="text-xs font-bold text-white">{user.fullName}</div>
              <div className="text-[10.5px] text-indigo-300 font-semibold">{t.roleAdmin}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/30 cursor-pointer"
            >
              {t.logout}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-10">
        <AdminPanel
          currentUser={user}
          lang={lang}
          onOpenStudio={() => router.push("/?enter=1")}
          onOpenTeacher={() => router.push("/teacher")}
        />
      </main>
    </div>
  );
}
