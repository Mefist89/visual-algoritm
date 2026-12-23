"use client";

import React, { useEffect, useState } from "react";
import { SafeUser } from "@/core/auth-types";
import { InterpreterId, LanguageId } from "@/core/types";
import { UI_I18N } from "@/core/ui-i18n";
import LandingPage from "@/components/LandingPage";
import LoginScreen from "@/components/LoginScreen";
import StudentLoginScreen from "@/components/StudentLoginScreen";
import AppHub from "@/components/AppHub";
import MiniAppStudio from "@/components/MiniAppStudio";
import AdminPanel from "@/components/AdminPanel";
import TeacherPanel from "@/components/TeacherPanel";

type ActiveScreen = "landing" | "hub" | "miniapp" | "admin" | "teacher";

export default function EdukaDashboardPage() {
  const [currentUser, setCurrentUser] = useState<SafeUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [showLogin, setShowLogin] = useState<boolean>(false);
  const [loginMode, setLoginMode] = useState<"student" | "staff">("student");
  const [lang, setLang] = useState<LanguageId>("ru");

  const [activeScreen, setActiveScreen] = useState<ActiveScreen>("landing");
  const [activeAppId, setActiveAppId] = useState<InterpreterId>("ant");
  const [pendingUpload, setPendingUpload] = useState<{ name: string; text: string } | null>(null);

  useEffect(() => {
    const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    const wantsEnter = params?.get("enter") === "1";
    const requestedLogin = params?.get("login");

    if (requestedLogin === "staff") {
      setLoginMode("staff");
      setShowLogin(true);
    } else if (requestedLogin === "student") {
      setLoginMode("student");
      setShowLogin(true);
    }

    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) {
          setCurrentUser(data.user);
          if (wantsEnter) {
            setActiveScreen("hub");
          }
        } else if (wantsEnter) {
          setShowLogin(true);
        }
      })
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);

  const handleLoginSuccess = (user: SafeUser) => {
    setCurrentUser(user);
    setPendingUpload(null);
    setShowLogin(false);
    setActiveScreen(user.role === "admin" ? "admin" : user.role === "teacher" ? "teacher" : "hub");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setCurrentUser(null);
    setPendingUpload(null);
    setShowLogin(false);
    setActiveScreen("landing");
  };

  const handleLaunchApp = (appId: InterpreterId, uploadedFile?: { name: string; text: string }) => {
    if (currentUser?.role === "student" && appId !== "ant") {
      return;
    }
    setActiveAppId(appId);
    setPendingUpload(uploadedFile || null);
    setActiveScreen("miniapp");
  };

  const t = UI_I18N[lang] || UI_I18N.ru;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] text-slate-300 text-sm font-semibold">
        {t.loadingApp}
      </div>
    );
  }

  if (!currentUser) {
    if (!showLogin) {
      return (
        <LandingPage
          lang={lang}
          onChangeLang={setLang}
          isAuthenticated={false}
          onOpenLogin={() => {
            setLoginMode("student");
            setShowLogin(true);
          }}
        />
      );
    }
    if (loginMode === "student") {
      return (
        <StudentLoginScreen
          lang={lang}
          onChangeLang={setLang}
          onLoginSuccess={handleLoginSuccess}
          onBackToLanding={() => setShowLogin(false)}
          onSwitchToStaffLogin={() => setLoginMode("staff")}
        />
      );
    }
    return (
      <LoginScreen
        lang={lang}
        onChangeLang={setLang}
        onLoginSuccess={handleLoginSuccess}
        onBackToLanding={() => setShowLogin(false)}
        onSwitchToStudentLogin={() => setLoginMode("student")}
      />
    );
  }

  if (activeScreen === "landing") {
    return (
      <LandingPage
        lang={lang}
        onChangeLang={setLang}
        isAuthenticated={true}
        onOpenLogin={() => setActiveScreen("hub")}
      />
    );
  }

  // Standalone full-screen Mini-App owns its own single compact top bar
  if (activeScreen === "miniapp") {
    return (
      <MiniAppStudio
        key={activeAppId}
        appId={activeAppId}
        currentUser={currentUser}
        lang={lang}
        onChangeLang={setLang}
        onBackToHub={() => {
          setPendingUpload(null);
          setActiveScreen("hub");
        }}
        onLogout={handleLogout}
        onOpenAdmin={currentUser.role === "admin" ? () => setActiveScreen("admin") : undefined}
        onOpenTeacher={
          currentUser.role === "teacher" || currentUser.role === "admin"
            ? () => setActiveScreen("teacher")
            : undefined
        }
        initialUploadedFile={pendingUpload}
      />
    );
  }

  const roleLabels: Record<string, string> = {
    admin: t.roleAdmin,
    teacher: t.roleTeacher,
    student: currentUser.className ? `${t.roleStudent} • ${currentUser.className}` : t.roleStudent
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100">
      {/* Top Bar for Hub / Admin / Teacher */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-[#131b2e]/95 border-b border-slate-800 backdrop-blur-md">
        <button
          onClick={() => {
            setPendingUpload(null);
            setActiveScreen("hub");
          }}
          className="flex items-center gap-3 text-left cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-600 flex items-center justify-center font-black text-lg shadow-lg shadow-sky-500/25 group-hover:scale-105 transition">
            E+
          </div>
          <div>
            <div className="font-extrabold text-base tracking-tight text-white">Eduka+ Web 2.0</div>
            <div className="text-[11px] text-slate-400">Furnica • Cangurul • Pinguinul</div>
          </div>
        </button>

        {/* Main Navigation Tabs */}
        <div className="flex items-center bg-[#0e1422] p-1 rounded-xl border border-slate-800 gap-1">
          <button
            onClick={() => {
              setPendingUpload(null);
              setActiveScreen("hub");
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeScreen === "hub"
                ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {t.appsTab}
          </button>

          {currentUser.role === "admin" && (
            <button
              onClick={() => setActiveScreen("admin")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeScreen === "admin"
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t.adminPanel}
            </button>
          )}

          {(currentUser.role === "teacher" || currentUser.role === "admin") && (
            <button
              onClick={() => setActiveScreen("teacher")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                activeScreen === "teacher"
                  ? "bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t.teacherPanel}
            </button>
          )}
        </div>

        {/* Language + User Profile & Logout */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-[#0e1422] p-1 rounded-xl border border-slate-800 gap-1">
            {(["ru", "ro", "en"] as LanguageId[]).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  lang === l ? "bg-sky-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <div className="text-right leading-tight">
              <div className="text-xs font-bold text-white">{currentUser.fullName}</div>
              <div className="text-[10.5px] text-sky-300 font-semibold">{roleLabels[currentUser.role]}</div>
            </div>
            <button
              onClick={handleLogout}
              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/30 cursor-pointer"
              title={t.logoutTitle}
            >
              {t.logout}
            </button>
          </div>
        </div>
      </header>

      {/* Active Screen */}
      {activeScreen === "hub" && (
        <AppHub
          currentUser={currentUser}
          lang={lang}
          onLaunchApp={handleLaunchApp}
        />
      )}

      {activeScreen === "admin" && currentUser.role === "admin" && (
        <AdminPanel
          currentUser={currentUser}
          lang={lang}
          onOpenStudio={() => setActiveScreen("hub")}
          onOpenTeacher={() => setActiveScreen("teacher")}
        />
      )}

      {activeScreen === "teacher" && (currentUser.role === "teacher" || currentUser.role === "admin") && (
        <TeacherPanel
          currentUser={currentUser}
          lang={lang}
          onOpenStudio={() => setActiveScreen("hub")}
        />
      )}
    </div>
  );
}
