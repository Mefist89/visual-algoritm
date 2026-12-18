"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageId } from "@/core/types";
import StudentLoginScreen from "@/components/StudentLoginScreen";

export default function StudentLoginRoute() {
  const router = useRouter();
  const [lang, setLang] = useState<LanguageId>("ru");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) {
          router.replace("/?enter=1");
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
    <StudentLoginScreen
      lang={lang}
      onChangeLang={setLang}
      onLoginSuccess={() => router.push("/?enter=1")}
      onBackToLanding={() => router.push("/")}
      onSwitchToStaffLogin={() => router.push("/?login=staff")}
    />
  );
}
