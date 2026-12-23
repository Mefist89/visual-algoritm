"use client";

import React, { useEffect, useState } from "react";
import { SafeUser } from "@/core/auth-types";
import { LanguageId } from "@/core/types";
import { UI_I18N } from "@/core/ui-i18n";
import {
  clearSavedStaffCredentials,
  loadSavedStaffCredentials,
  saveStaffCredentials
} from "@/core/browser-storage";

interface LoginScreenProps {
  lang: LanguageId;
  onChangeLang: (lang: LanguageId) => void;
  onLoginSuccess: (user: SafeUser) => void;
  onBackToLanding?: () => void;
  onSwitchToStudentLogin?: () => void;
}

const LOGIN_TEXT: Record<
  LanguageId,
  {
    title: string;
    subtitle: string;
    loginLabel: string;
    loginPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    manualNoticeTitle: string;
    manualNoticeBody: string;
    rolesTitle: string;
    roleAdmin: string;
    roleTeacher: string;
    roleStudent: string;
  }
> = {
  ru: {
    title: "Вход в Eduka+ Web 2.0",
    subtitle: "Образовательная платформа алгоритмизации: Муравей • Кенгурёнок • Пингвин",
    loginLabel: "Логин",
    loginPlaceholder: "Введите логин",
    passwordLabel: "Пароль",
    passwordPlaceholder: "Введите пароль",
    submitBtn: "Войти в систему",
    submittingBtn: "Выполняется вход...",
    manualNoticeTitle: "Самостоятельная регистрация отключена",
    manualNoticeBody:
      "Учётные записи создаются вручную внутри школы: администратор регистрирует учителей, а учителя создают классы и выдают логины ученикам.",
    rolesTitle: "Ролевая модель платформы",
    roleAdmin: "Администратор — регистрирует и управляет учётными записями учителей",
    roleTeacher: "Учитель — создаёт классы, регистрирует учеников и отслеживает их прогресс",
    roleStudent: "Ученик — решает миссии «Кампании 2.0» и классические задачи Eduka+"
  },
  ro: {
    title: "Autentificare Eduka+ Web 2.0",
    subtitle: "Platformă educațională de algoritmică: Furnică • Cangur • Pinguin",
    loginLabel: "Nume utilizator",
    loginPlaceholder: "Introduceți numele de utilizator",
    passwordLabel: "Parolă",
    passwordPlaceholder: "Introduceți parola",
    submitBtn: "Autentificare",
    submittingBtn: "Se verifică...",
    manualNoticeTitle: "Înregistrarea publică este dezactivată",
    manualNoticeBody:
      "Conturile sunt create manual: administratorul înregistrează profesorii, iar profesorii creează clasele și conturile elevilor.",
    rolesTitle: "Roluri în platformă",
    roleAdmin: "Administrator — înregistrează și gestionează profesorii",
    roleTeacher: "Profesor — creează clase, înregistrează elevi și urmărește progresul",
    roleStudent: "Elev — rezolvă misiunile «Campania 2.0» și exercițiile clasice Eduka+"
  },
  en: {
    title: "Sign in to Eduka+ Web 2.0",
    subtitle: "Algorithmic learning studio: Ant • Kangaroo • Penguin",
    loginLabel: "Username",
    loginPlaceholder: "Enter username",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter password",
    submitBtn: "Sign In",
    submittingBtn: "Signing in...",
    manualNoticeTitle: "Self-registration is disabled",
    manualNoticeBody:
      "All accounts are provisioned manually: the administrator registers teachers, and teachers create classes and student accounts.",
    rolesTitle: "Platform Role Hierarchy",
    roleAdmin: "Administrator — registers and manages teacher accounts",
    roleTeacher: "Teacher — creates classes, registers students, and tracks progress",
    roleStudent: "Student — solves Campaign 2.0 quests and classic Eduka+ exercises"
  }
};

export default function LoginScreen({
  lang,
  onChangeLang,
  onLoginSuccess,
  onBackToLanding,
  onSwitchToStudentLogin
}: LoginScreenProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [hasSavedCreds, setHasSavedCreds] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const t = LOGIN_TEXT[lang] || LOGIN_TEXT.ru;
  const ui = UI_I18N[lang] || UI_I18N.ru;
  const backLabel = lang === "ro" ? "← Înapoi" : lang === "en" ? "← Home" : "← На главную";
  const rememberLabel =
    lang === "ro"
      ? "Salvează loginul și parola în browser"
      : lang === "en"
        ? "Remember login & password in this browser"
        : "Запомнить логин и пароль в браузере";
  const clearSavedLabel =
    lang === "ro" ? "Șterge salvarea" : lang === "en" ? "Forget saved" : "Забыть";

  useEffect(() => {
    const saved = loadSavedStaffCredentials();
    if (saved) {
      setUsername(saved.username);
      setPassword(saved.password);
      setHasSavedCreds(true);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError(ui.loginMissingFields);
      return;
    }
    setSubmitting(true);
    try {
      const cleanUser = username.trim();
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleanUser, password })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || ui.loginFailed);
      } else {
        if (rememberMe) {
          saveStaffCredentials({ username: cleanUser, password });
          setHasSavedCreds(true);
        } else {
          clearSavedStaffCredentials();
          setHasSavedCreds(false);
        }
        onLoginSuccess(data.user);
      }
    } catch {
      setError(ui.loginServerError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-5 bg-[radial-gradient(ellipse_at_top,_#172546_0%,_#0b0f19_65%)] text-slate-100">
      {/* Back to Landing Top-Left */}
      {onBackToLanding && (
        <button
          type="button"
          onClick={onBackToLanding}
          className="fixed top-4 left-5 px-3.5 py-1.5 rounded-xl bg-[#131b2e]/90 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white hover:border-slate-600 shadow-lg cursor-pointer transition"
        >
          {backLabel}
        </button>
      )}

      {/* Language Switcher Top-Right */}
      <div className="fixed top-4 right-5 flex items-center bg-[#131b2e]/90 p-1 rounded-xl border border-slate-800 gap-1 shadow-lg">
        {(["ru", "ro", "en"] as LanguageId[]).map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => onChangeLang(l)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition ${
              lang === l ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
            }`}
          >
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-[#131b2e]/95 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl shadow-black/60 backdrop-blur-xl">
        {/* Left Branding & Role Info Column */}
        <div className="p-8 bg-gradient-to-br from-[#172342] via-[#131b2e] to-[#0d1424] border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center font-black text-xl shadow-lg shadow-sky-500/30 text-white">
                E+
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-white tracking-tight">Eduka+ Web 2.0</h1>
                <p className="text-xs text-sky-300 font-semibold">Visual Algorithm Studio</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-6">{t.subtitle}</p>

            {/* Hero Pills */}
            <div className="flex flex-wrap gap-2 mb-6">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300">
                🐜 Furnica
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                🦘 Cangurul
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-500/15 border border-sky-500/30 text-sky-300">
                🐧 Pinguinul
              </span>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">{t.rolesTitle}</div>
              <div className="p-3 rounded-xl bg-[#0e1422]/80 border border-slate-800/90 text-xs text-slate-300 flex items-start gap-2.5">
                <span className="text-base">🛡️</span>
                <span>{t.roleAdmin}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0e1422]/80 border border-slate-800/90 text-xs text-slate-300 flex items-start gap-2.5">
                <span className="text-base">🏫</span>
                <span>{t.roleTeacher}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#0e1422]/80 border border-slate-800/90 text-xs text-slate-300 flex items-start gap-2.5">
                <span className="text-base">🎓</span>
                <span>{t.roleStudent}</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-500">
            Next.js 15 • TypeScript • Monaco Editor • Phaser 3 WebGL
          </div>
        </div>

        {/* Right Login Form Column */}
        <div className="p-8 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-white mb-1.5">{t.title}</h2>
            <p className="text-xs text-slate-400">{ui.loginSubHint}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5" htmlFor="login-username">
                {t.loginLabel}
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t.loginPlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5" htmlFor="login-password">
                {t.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full px-3.5 py-2.5 pr-12 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white cursor-pointer"
                  aria-label={ui.togglePasswordAria}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-600 bg-[#090d16] accent-sky-500 cursor-pointer"
                />
                <span>{rememberLabel}</span>
              </label>
              {hasSavedCreds && (
                <button
                  type="button"
                  onClick={() => {
                    clearSavedStaffCredentials();
                    setHasSavedCreds(false);
                    setUsername("");
                    setPassword("");
                  }}
                  className="text-[11px] font-semibold text-slate-400 hover:text-rose-300 cursor-pointer transition"
                >
                  {clearSavedLabel}
                </button>
              )}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-blue-600 to-sky-500 hover:brightness-110 disabled:opacity-60 shadow-lg shadow-sky-500/25 transition cursor-pointer"
            >
              {submitting ? t.submittingBtn : t.submitBtn}
            </button>
          </form>

          {/* No Public Registration Notice */}
          <div className="mt-6 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
            <div className="text-xs font-bold text-amber-300 mb-1 flex items-center gap-1.5">
              <span>🔒</span>
              <span>{t.manualNoticeTitle}</span>
            </div>
            <p className="text-[11.5px] text-amber-100/80 leading-relaxed">{t.manualNoticeBody}</p>
          </div>

          {onSwitchToStudentLogin && (
            <div className="mt-5 pt-4 border-t border-slate-800/80 text-center">
              <button
                type="button"
                onClick={onSwitchToStudentLogin}
                className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition cursor-pointer"
              >
                {lang === "ro"
                  ? "🎓 Autentificare pentru elevi →"
                  : lang === "en"
                    ? "🎓 Student Sign In →"
                    : "🎓 Перейти ко входу для ученика →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
