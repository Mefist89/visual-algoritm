"use client";

import React, { useEffect, useState } from "react";
import { SafeUser } from "@/core/auth-types";

interface TeacherRow extends SafeUser {
  classesCount: number;
  studentsCount: number;
}

interface ClassRow {
  id: string;
  name: string;
  description: string;
  teacherId: string;
  teacherName: string;
  studentsCount: number;
  createdAt: string;
}

interface AdminPanelProps {
  currentUser: SafeUser;
  onOpenStudio: () => void;
}

function generatePassword(len = 8): string {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default function AdminPanel({ currentUser, onOpenStudio }: AdminPanelProps) {
  const [teachers, setTeachers] = useState<TeacherRow[]>([]);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [stats, setStats] = useState({ teachersCount: 0, classesCount: 0, studentsCount: 0 });
  const [loading, setLoading] = useState(true);

  // New teacher form
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [createdCard, setCreatedCard] = useState<{ fullName: string; username: string; password: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/teachers");
      const data = await res.json();
      if (data.ok) {
        setTeachers(data.teachers || []);
        setClasses(data.classes || []);
        setStats(data.stats || { teachersCount: 0, classesCount: 0, studentsCount: 0 });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setCreatedCard(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, username, password })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFormError(data.error || "Не удалось зарегистрировать учителя.");
      } else {
        setCreatedCard({ fullName: data.teacher.fullName, username: data.teacher.username, password });
        setFullName("");
        setUsername("");
        setPassword("");
        await loadData();
      }
    } catch {
      setFormError("Ошибка соединения с сервером.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (teacher: TeacherRow) => {
    const newPass = prompt(`Введите новый пароль для учителя "${teacher.fullName}" (${teacher.username}):`, generatePassword());
    if (!newPass) return;
    const res = await fetch(`/api/admin/teachers/${teacher.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPass })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      alert(data.error || "Ошибка смены пароля");
    } else {
      setCreatedCard({ fullName: teacher.fullName, username: teacher.username, password: newPass });
    }
  };

  const handleDeleteTeacher = async (teacher: TeacherRow) => {
    if (!confirm(`Удалить учётную запись учителя "${teacher.fullName}" (${teacher.username})?`)) return;
    const res = await fetch(`/api/admin/teachers/${teacher.id}`, { method: "DELETE" });
    if (res.ok) {
      await loadData();
    }
  };

  const copyCredentials = (card: { fullName: string; username: string; password: string }) => {
    const text = `Eduka+ Web 2.0 (Учитель)\nФИО: ${card.fullName}\nЛогин: ${card.username}\nПароль: ${card.password}`;
    navigator.clipboard?.writeText(text).catch(() => {});
  };

  return (
    <div className="max-w-6xl w-full mx-auto p-5 space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold mb-1">
            🛡️ Панель Администратора
          </span>
          <h1 className="text-xl font-extrabold text-white">Управление учителями и школой</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Вы вошли как <strong className="text-slate-200">{currentUser.fullName}</strong> ({currentUser.username}).
            Регистрация учителей выполняется вручную.
          </p>
        </div>
        <button
          onClick={onOpenStudio}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-600 to-blue-600 text-white hover:brightness-110 shadow cursor-pointer"
        >
          💻 Перейти в среду Eduka+ IDE
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold">Зарегистрировано учителей</div>
          <div className="text-3xl font-black text-indigo-400 mt-1">{stats.teachersCount}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold">Создано классов</div>
          <div className="text-3xl font-black text-emerald-400 mt-1">{stats.classesCount}</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800">
          <div className="text-xs text-slate-400 font-semibold">Всего учеников</div>
          <div className="text-3xl font-black text-sky-400 mt-1">{stats.studentsCount}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-5">
        {/* Left: Register Teacher Form */}
        <section className="p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl h-fit">
          <h2 className="text-sm font-extrabold text-white mb-1 flex items-center gap-2">
            ➕ Зарегистрировать учителя
          </h2>
          <p className="text-xs text-slate-400 mb-4">
            После создания передайте логин и пароль преподавателю. Он сможет создавать свои классы и учеников.
          </p>

          <form onSubmit={handleCreateTeacher} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">ФИО учителя</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="например, Мария Иванова"
                className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-indigo-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Логин (латиница)</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="например, m.ivanova"
                className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white font-mono outline-none focus:border-indigo-400"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-300">Пароль</label>
                <button
                  type="button"
                  onClick={() => setPassword(generatePassword())}
                  className="text-[11px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                >
                  🎲 Сгенерировать
                </button>
              </div>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 4 символа"
                className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white font-mono outline-none focus:border-indigo-400"
                required
              />
            </div>

            {formError && (
              <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold">
                ⚠️ {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:brightness-110 disabled:opacity-60 shadow cursor-pointer"
            >
              {submitting ? "Создание..." : "Создать аккаунт учителя"}
            </button>
          </form>

          {createdCard && (
            <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs space-y-1.5">
              <div className="font-bold text-emerald-300">✅ Данные доступа учителя готовы:</div>
              <div className="text-slate-200">
                ФИО: <strong>{createdCard.fullName}</strong>
              </div>
              <div className="font-mono text-sky-300">Логин: {createdCard.username}</div>
              <div className="font-mono text-amber-300">Пароль: {createdCard.password}</div>
              <button
                type="button"
                onClick={() => copyCredentials(createdCard)}
                className="mt-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
              >
                📋 Скопировать данные для передачи
              </button>
            </div>
          )}
        </section>

        {/* Right: Registered Teachers Table & Classes Overview */}
        <div className="space-y-5">
          <section className="rounded-2xl bg-[#131b2e]/90 border border-slate-800 overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 bg-[#1a243d]/80 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-white">👩‍🏫 Список учителей ({teachers.length})</h2>
              <button
                onClick={loadData}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
              >
                🔄 Обновить
              </button>
            </div>

            <div className="p-4 overflow-x-auto">
              {loading ? (
                <div className="text-xs text-slate-400 py-6 text-center">Загрузка...</div>
              ) : teachers.length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center">
                  Учителя ещё не зарегистрированы. Добавьте первого учителя через форму слева.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3">ФИО</th>
                      <th className="py-2 pr-3">Логин</th>
                      <th className="py-2 pr-3">Классы</th>
                      <th className="py-2 pr-3">Ученики</th>
                      <th className="py-2 text-right">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teachers.map((t) => (
                      <tr key={t.id} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                        <td className="py-2.5 pr-3 font-bold text-white">{t.fullName}</td>
                        <td className="py-2.5 pr-3 font-mono text-sky-300">{t.username}</td>
                        <td className="py-2.5 pr-3 text-emerald-300 font-bold">{t.classesCount}</td>
                        <td className="py-2.5 pr-3 text-amber-300 font-bold">{t.studentsCount}</td>
                        <td className="py-2.5 text-right space-x-1.5">
                          <button
                            onClick={() => handleResetPassword(t)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                          >
                            🔑 Пароль
                          </button>
                          <button
                            onClick={() => handleDeleteTeacher(t)}
                            className="px-2 py-1 rounded bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/30 cursor-pointer"
                          >
                            🗑️ Удалить
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>

          {/* School Classes Overview */}
          <section className="rounded-2xl bg-[#131b2e]/90 border border-slate-800 overflow-hidden shadow-xl">
            <div className="px-5 py-3 bg-[#1a243d]/80 border-b border-slate-800">
              <h2 className="text-sm font-extrabold text-white">🏫 Все классы школы ({classes.length})</h2>
            </div>
            <div className="p-4">
              {classes.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-4">
                  Классы появятся здесь после того, как учителя создадут их в своих кабинетах.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {classes.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 rounded-xl bg-[#0e1422] border border-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-sm font-bold text-white">{c.name}</div>
                        <div className="text-[11px] text-slate-400">Учитель: {c.teacherName}</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 text-xs font-bold">
                        🎓 {c.studentsCount} уч.
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
