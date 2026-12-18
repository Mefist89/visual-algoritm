"use client";

import React, { useState } from "react";
import { SafeUser } from "@/core/auth-types";
import { LanguageId } from "@/core/types";

interface StudentLoginScreenProps {
  lang: LanguageId;
  onChangeLang: (lang: LanguageId) => void;
  onLoginSuccess: (user: SafeUser) => void;
  onBackToLanding?: () => void;
  onSwitchToStaffLogin?: () => void;
}

const STUDENT_LOGIN_COPY: Record<
  LanguageId,
  {
    backHome: string;
    badge: string;
    greeting: string;
    heroSubtitle: string;
    step1: string;
    step2: string;
    step3: string;
    formTitle: string;
    formSubtitle: string;
    loginLabel: string;
    loginPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submitBtn: string;
    submittingBtn: string;
    missingError: string;
    failedError: string;
    networkError: string;
    forgotTipTitle: string;
    forgotTipBody: string;
    staffLinkLabel: string;
    togglePassAria: string;
  }
> = {
  ru: {
    backHome: "← На главную",
    badge: "Кабинет ученика • Eduka+ Web 2.0",
    greeting: "Привет, юный программист!",
    heroSubtitle: "Выбирай героя, пиши алгоритмы и проходи квесты с 2D-спрайтами прямо в браузере.",
    step1: "Введи свой школьный логин и пароль от учителя",
    step2: "Открой мир Furnica, Cangurul или Pinguinul",
    step3: "Решай миссии и собирай звёзды ⭐⭐⭐",
    formTitle: "Вход для ученика",
    formSubtitle: "Используй логин и пароль, которые выдал учитель информатики",
    loginLabel: "Логин ученика",
    loginPlaceholder: "Например: ivan.7a",
    passwordLabel: "Пароль",
    passwordPlaceholder: "Введи свой пароль",
    submitBtn: "Войти и начать игру →",
    submittingBtn: "Открываем миры...",
    missingError: "Пожалуйста, введи логин и пароль.",
    failedError: "Неверный логин или пароль. Проверь раскладку клавиатуры.",
    networkError: "Не удалось подключиться к серверу. Попробуй ещё раз.",
    forgotTipTitle: "Забыл логин или пароль?",
    forgotTipBody: "Подойди к учителю информатики — он быстро подскажет логин или обновит пароль в журнале класса.",
    staffLinkLabel: "🏫 Вход для учителей и администратора →",
    togglePassAria: "Показать или скрыть пароль"
  },
  ro: {
    backHome: "← Acasă",
    badge: "Portalul Elevului • Eduka+ Web 2.0",
    greeting: "Salut, micule programator!",
    heroSubtitle: "Alege un erou, scrie algoritmi și rezolvă misiuni 2D direct în browser.",
    step1: "Introdu numele de utilizator și parola primite de la profesor",
    step2: "Deschide lumea Furnica, Cangurul sau Pinguinul",
    step3: "Rezolvă misiuni și adună stele ⭐⭐⭐",
    formTitle: "Autentificare Elev",
    formSubtitle: "Folosește contul primit de la profesorul de informatică",
    loginLabel: "Nume utilizator",
    loginPlaceholder: "De ex.: ivan.7a",
    passwordLabel: "Parolă",
    passwordPlaceholder: "Introdu parola ta",
    submitBtn: "Intră și începe jocul →",
    submittingBtn: "Se încarcă lumile...",
    missingError: "Te rugăm să introduci numele de utilizator și parola.",
    failedError: "Nume de utilizator sau parolă incorectă.",
    networkError: "Nu s-a putut conecta la server. Încearcă din nou.",
    forgotTipTitle: "Ai uitat parola?",
    forgotTipBody: "Întreabă profesorul de informatică — îți poate reseta parola imediat din panoul clasei.",
    staffLinkLabel: "🏫 Autentificare pentru profesori și administrator →",
    togglePassAria: "Afișează sau ascunde parola"
  },
  en: {
    backHome: "← Home",
    badge: "Student Portal • Eduka+ Web 2.0",
    greeting: "Welcome, Young Coder!",
    heroSubtitle: "Pick your hero, write algorithms, and conquer 2D sprite missions right in your browser.",
    step1: "Enter the login and password from your teacher",
    step2: "Launch Furnica, Cangurul, or Pinguinul",
    step3: "Complete quests and earn 3 stars ⭐⭐⭐",
    formTitle: "Student Sign In",
    formSubtitle: "Use the classroom credentials given by your teacher",
    loginLabel: "Student Username",
    loginPlaceholder: "e.g. ivan.7a",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    submitBtn: "Sign In & Play →",
    submittingBtn: "Loading worlds...",
    missingError: "Please enter both username and password.",
    failedError: "Invalid username or password. Please check and try again.",
    networkError: "Could not reach the server. Please try again.",
    forgotTipTitle: "Forgot your login or password?",
    forgotTipBody: "Ask your teacher — they can check your username or reset your password in the class dashboard.",
    staffLinkLabel: "🏫 Teacher & Administrator Sign In →",
    togglePassAria: "Show or hide password"
  }
};

export default function StudentLoginScreen({
  lang,
  onChangeLang,
  onLoginSuccess,
  onBackToLanding,
  onSwitchToStaffLogin
}: StudentLoginScreenProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const t = STUDENT_LOGIN_COPY[lang] || STUDENT_LOGIN_COPY.ru;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError(t.missingError);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(t.failedError);
      } else {
        onLoginSuccess(data.user);
      }
    } catch {
      setError(t.networkError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-5 bg-[radial-gradient(ellipse_at_top,_#162c4f_0%,_#090d16_65%)] text-slate-100">
      {/* Top-Left Back to Landing */}
      {onBackToLanding && (
        <button
          type="button"
          onClick={onBackToLanding}
          className="fixed top-4 left-5 px-3.5 py-1.5 rounded-xl bg-[#131b2e]/90 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white hover:border-slate-600 shadow-lg cursor-pointer transition"
        >
          {t.backHome}
        </button>
      )}

      {/* Top-Right Language Switcher */}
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

      {/* Main Student Login Card */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-[#11192b]/95 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl shadow-black/60 backdrop-blur-xl">
        {/* Left: Game Heroes Showcase */}
        <div className="md:col-span-5 p-7 bg-gradient-to-br from-[#162749] via-[#11192b] to-[#0b1220] border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-[11px] font-bold text-sky-300 mb-5">
              <span>🎓</span>
              <span>{t.badge}</span>
            </div>

            <h1 className="text-2xl font-black text-white tracking-tight leading-tight mb-2.5">
              {t.greeting}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
              {t.heroSubtitle}
            </p>

            {/* 3 Hero 2D Sprite Cards */}
            <div className="grid grid-cols-3 gap-2.5 mb-6">
              {[
                { name: "Furnica", img: "/assets/sprites/ant-hero.png", ring: "border-amber-500/40 bg-amber-500/10" },
                { name: "Cangurul", img: "/assets/sprites/kng-hero.png", ring: "border-emerald-500/40 bg-emerald-500/10" },
                { name: "Pinguinul", img: "/assets/sprites/tux-hero.png", ring: "border-sky-500/40 bg-sky-500/10" }
              ].map((hero) => (
                <div
                  key={hero.name}
                  className={`rounded-2xl border ${hero.ring} p-2.5 flex flex-col items-center gap-1.5`}
                >
                  <img src={hero.img} alt={hero.name} className="w-11 h-11 object-contain" />
                  <span className="text-[11px] font-bold text-slate-200">{hero.name}</span>
                </div>
              ))}
            </div>

            {/* 3 Simple Steps */}
            <div className="space-y-2.5">
              {[
                { num: "1", text: t.step1 },
                { num: "2", text: t.step2 },
                { num: "3", text: t.step3 }
              ].map((s) => (
                <div
                  key={s.num}
                  className="flex items-center gap-2.5 text-xs text-slate-300"
                >
                  <span className="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 font-extrabold text-[11px] flex items-center justify-center shrink-0">
                    {s.num}
                  </span>
                  <span>{s.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-[11px] text-slate-500">
            Furnica • Cangurul • Pinguinul
          </div>
        </div>

        {/* Right: Clean Student Form */}
        <div className="md:col-span-7 p-8 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-black text-white mb-1">{t.formTitle}</h2>
            <p className="text-xs text-slate-400">{t.formSubtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5" htmlFor="student-username">
                {t.loginLabel}
              </label>
              <input
                id="student-username"
                type="text"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={t.loginPlaceholder}
                className="w-full px-4 py-3 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/25 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5" htmlFor="student-password">
                {t.passwordLabel}
              </label>
              <div className="relative">
                <input
                  id="student-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-[#090d16] border border-slate-700 text-sm text-white placeholder-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/25 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-400 hover:text-white cursor-pointer"
                  aria-label={t.togglePassAria}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs font-semibold">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl font-extrabold text-sm text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 hover:brightness-110 disabled:opacity-60 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
            >
              {submitting ? t.submittingBtn : t.submitBtn}
            </button>
          </form>

          {/* Friendly Help Note */}
          <div className="mt-6 p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/25">
            <div className="text-xs font-bold text-sky-300 mb-0.5 flex items-center gap-1.5">
              <span>💡</span>
              <span>{t.forgotTipTitle}</span>
            </div>
            <p className="text-[11.5px] text-slate-300 leading-relaxed">{t.forgotTipBody}</p>
          </div>

          {/* Link to Teacher / Admin Login */}
          {onSwitchToStaffLogin && (
            <div className="mt-5 pt-4 border-t border-slate-800/80 text-center">
              <button
                type="button"
                onClick={onSwitchToStaffLogin}
                className="text-xs font-semibold text-slate-400 hover:text-sky-300 transition cursor-pointer"
              >
                {t.staffLinkLabel}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
