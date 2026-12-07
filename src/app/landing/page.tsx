"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LanguageId } from "@/core/types";
import LandingPage from "@/components/LandingPage";

export default function StandaloneLandingRoute() {
  const router = useRouter();
  const [lang, setLang] = useState<LanguageId>("ru");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((data) => {
        if (data?.user) setIsAuthenticated(true);
      })
      .catch(() => {});
  }, []);

  return (
    <LandingPage
      lang={lang}
      onChangeLang={setLang}
      isAuthenticated={isAuthenticated}
      onOpenLogin={() => router.push("/?enter=1")}
    />
  );
}
