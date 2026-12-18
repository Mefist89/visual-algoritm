"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageId } from "@/core/types";
import LoginScreen from "@/components/LoginScreen";

export default function TeacherLoginRoute() {
  const router = useRouter();
  const [lang, setLang] = useState<LanguageId>("ro");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user && (data.user.role === "teacher" || data.user.role === "admin")) {
          router.replace("/teacher");
        } else {
          setChecking(false);
        }
      })
      .catch(() => setChecking(false));
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d16] text-slate-300 text-sm font-semibold">
        Eduka+ Web 2.0...
      </div>
    );
  }

  return (
    <LoginScreen
      lang={lang}
      onChangeLang={setLang}
      onLoginSuccess={(user) => {
        if (user.role === "teacher" || user.role === "admin") {
          router.push("/teacher");
        } else {
          router.push("/?enter=1");
        }
      }}
      onBackToLanding={() => router.push("/")}
      onSwitchToStudentLogin={() => router.push("/student/login")}
    />
  );
}
