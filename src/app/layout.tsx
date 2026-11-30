import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eduka+ Web 2.0 — Next.js • Monaco Editor • Phaser 3",
  description:
    "Интерактивная алгоритмическая платформа Eduka+ 2.0: Муравей, Кенгурёнок и Пингвин с поддержкой классических файлов 1.6, препятствий и врагов."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="dark">
      <body className="min-h-screen bg-[#0b0f19] text-slate-100 antialiased">{children}</body>
    </html>
  );
}
