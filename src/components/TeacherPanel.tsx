"use client";

import React, { useEffect, useState } from "react";
import { SafeUser, SchoolClass } from "@/core/auth-types";

interface ClassWithCount extends SchoolClass {
  studentsCount: number;
}

interface StudentRow extends SafeUser {
  solvedLevels: number;
  totalStars: number;
}

interface TeacherPanelProps {
  currentUser: SafeUser;
  onOpenStudio: () => void;
}

function generatePassword(len = 6): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default function TeacherPanel({ currentUser, onOpenStudio }: TeacherPanelProps) {
  const [classes, setClasses] = useState<ClassWithCount[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Create Class form
  const [className, setClassName] = useState("");
  const [classDesc, setClassDesc] = useState("");
  const [classError, setClassError] = useState<string | null>(null);

  // Create Student form
  const [studentName, setStudentName] = useState("");
  const [studentUsername, setStudentUsername] = useState("");
  const [studentPassword, setStudentPassword] = useState("");
  const [studentClassId, setStudentClassId] = useState("");
  const [studentError, setStudentError] = useState<string | null>(null);
  const [createdStudentCard, setCreatedStudentCard] = useState<{
    fullName: string;
    username: string;
    password: string;
    className: string;
  } | null>(null);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/teacher/dashboard");
      const data = await res.json();
      if (data.ok) {
        const clsList: ClassWithCount[] = data.classes || [];
        setClasses(clsList);
        setStudents(data.students || []);
        if (clsList.length > 0 && !clsList.some((c) => c.id === studentClassId)) {
          setStudentClassId(clsList[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setClassError(null);
    const res = await fetch("/api/teacher/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: className, description: classDesc })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setClassError(data.error || "Не удалось создать класс.");
    } else {
      setClassName("");
      setClassDesc("");
      setStudentClassId(data.schoolClass.id);
      await loadDashboard();
    }
  };

  const handleDeleteClass = async (cls: ClassWithCount) => {
    if (!confirm(`Удалить класс "${cls.name}"? Ученики останутся в системе без привязки к классу.`)) return;
    const res = await fetch(`/api/teacher/classes/${cls.id}`, { method: "DELETE" });
    if (res.ok) {
      if (selectedClassId === cls.id) setSelectedClassId("all");
      await loadDashboard();
    }
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentError(null);
    setCreatedStudentCard(null);

    const res = await fetch("/api/teacher/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: studentName,
        username: studentUsername,
        password: studentPassword,
        classId: studentClassId
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setStudentError(data.error || "Не удалось зарегистрировать ученика.");
    } else {
      setCreatedStudentCard({
        fullName: data.student.fullName,
        username: data.student.username,
        password: studentPassword,
        className: data.student.className || "—"
      });
      setStudentName("");
      setStudentUsername("");
      setStudentPassword("");
      await loadDashboard();
    }
  };

  const handleResetStudentPassword = async (s: StudentRow) => {
    const newPass = prompt(`Новый пароль для ученика "${s.fullName}" (${s.username}):`, generatePassword());
    if (!newPass) return;
    const res = await fetch(`/api/teacher/students/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPass })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      alert(data.error || "Ошибка смены пароля");
    } else {
      setCreatedStudentCard({
        fullName: s.fullName,
        username: s.username,
        password: newPass,
        className: s.className || "—"
      });
    }
  };

  const handleReassignClass = async (studentId: string, newClassId: string) => {
    const res = await fetch(`/api/teacher/students/${studentId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: newClassId || null })
    });
    if (res.ok) {
      await loadDashboard();
    }
  };

  const handleDeleteStudent = async (s: StudentRow) => {
    if (!confirm(`Удалить ученика "${s.fullName}" (${s.username})?`)) return;
    const res = await fetch(`/api/teacher/students/${s.id}`, { method: "DELETE" });
    if (res.ok) {
      await loadDashboard();
    }
  };

  const filteredStudents =
    selectedClassId === "all"
      ? students
      : students.filter((s) => s.classId === selectedClassId);

  return (
    <div className="max-w-7xl w-full mx-auto p-5 space-y-6">
      {/* Teacher Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mb-1">
            🏫 Кабинет Учителя
          </span>
          <h1 className="text-xl font-extrabold text-white">Классы и регистрация учеников</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Преподаватель: <strong className="text-slate-200">{currentUser.fullName}</strong> ({currentUser.username})
          </p>
        </div>
        <button
          onClick={onOpenStudio}
          className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-600 to-blue-600 text-white hover:brightness-110 shadow cursor-pointer"
        >
          💻 Открыть среду Eduka+ IDE
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">
        {/* Left Column: Create Class + Register Student */}
        <div className="space-y-5">
          {/* Create Class Card */}
          <section className="p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl">
            <h2 className="text-sm font-extrabold text-white mb-3 flex items-center gap-2">
              🏫 Создать новый класс
            </h2>
            <form onSubmit={handleCreateClass} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Название класса</label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="например, 7А или 8Б Информатика"
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-emerald-400"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Описание (необязательно)</label>
                <input
                  type="text"
                  value={classDesc}
                  onChange={(e) => setClassDesc(e.target.value)}
                  placeholder="например, Группа алгоритмизации 2026"
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-emerald-400"
                />
              </div>
              {classError && (
                <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold">
                  ⚠️ {classError}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-green-600 hover:brightness-110 shadow cursor-pointer"
              >
                ➕ Создать класс
              </button>
            </form>
          </section>

          {/* Register Student Card */}
          <section className="p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl">
            <h2 className="text-sm font-extrabold text-white mb-1 flex items-center gap-2">
              🎓 Зарегистрировать ученика
            </h2>
            <p className="text-xs text-slate-400 mb-3">
              Выберите класс и задайте логин/пароль для входа ученика.
            </p>

            {classes.length === 0 ? (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                Сначала создайте хотя бы один класс выше, чтобы добавлять в него учеников.
              </div>
            ) : (
              <form onSubmit={handleCreateStudent} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Класс</label>
                  <select
                    value={studentClassId}
                    onChange={(e) => setStudentClassId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-sky-400"
                    required
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.studentsCount} уч.)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">ФИО ученика</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="например, Иван Петров"
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-sky-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Логин (латиница)</label>
                  <input
                    type="text"
                    value={studentUsername}
                    onChange={(e) => setStudentUsername(e.target.value)}
                    placeholder="например, ivan.7a"
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white font-mono outline-none focus:border-sky-400"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-300">Пароль</label>
                    <button
                      type="button"
                      onClick={() => setStudentPassword(generatePassword())}
                      className="text-[11px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      🎲 Сгенерировать
                    </button>
                  </div>
                  <input
                    type="text"
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                    placeholder="Минимум 4 символа"
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white font-mono outline-none focus:border-sky-400"
                    required
                  />
                </div>

                {studentError && (
                  <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold">
                    ⚠️ {studentError}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-sky-600 to-blue-600 hover:brightness-110 shadow cursor-pointer"
                >
                  ➕ Добавить ученика
                </button>
              </form>
            )}

            {createdStudentCard && (
              <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs space-y-1">
                <div className="font-bold text-emerald-300">✅ Карточка входа ученика:</div>
                <div className="text-slate-200">
                  Ученик: <strong>{createdStudentCard.fullName}</strong> ({createdStudentCard.className})
                </div>
                <div className="font-mono text-sky-300">Логин: {createdStudentCard.username}</div>
                <div className="font-mono text-amber-300">Пароль: {createdStudentCard.password}</div>
                <button
                  type="button"
                  onClick={() => {
                    const txt = `Eduka+ Web 2.0\nУченик: ${createdStudentCard.fullName} (${createdStudentCard.className})\nЛогин: ${createdStudentCard.username}\nПароль: ${createdStudentCard.password}`;
                    navigator.clipboard?.writeText(txt).catch(() => {});
                  }}
                  className="mt-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                >
                  📋 Скопировать логин и пароль
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Class Filter Chips + Students List */}
        <div className="space-y-5">
          {/* Classes List */}
          <section className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl">
            <div className="text-xs font-extrabold text-slate-300 mb-3">Мои классы ({classes.length})</div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedClassId("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  selectedClassId === "all"
                    ? "bg-sky-600 border-sky-400 text-white"
                    : "bg-[#0e1422] border-slate-800 text-slate-300 hover:border-slate-600"
                }`}
              >
                Все классы ({students.length})
              </button>

              {classes.map((cls) => (
                <div
                  key={cls.id}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    selectedClassId === cls.id
                      ? "bg-emerald-600/30 border-emerald-400 text-white"
                      : "bg-[#0e1422] border-slate-800 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <button onClick={() => setSelectedClassId(cls.id)} className="cursor-pointer">
                    {cls.name} <span className="text-slate-400 font-normal">({cls.studentsCount})</span>
                  </button>
                  <button
                    onClick={() => handleDeleteClass(cls)}
                    title="Удалить класс"
                    className="text-red-400 hover:text-red-300 cursor-pointer text-[11px]"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Students Table */}
          <section className="rounded-2xl bg-[#131b2e]/90 border border-slate-800 overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 bg-[#1a243d]/80 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-white">
                🎓 Ученики ({filteredStudents.length})
              </h2>
              <button
                onClick={loadDashboard}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
              >
                🔄 Обновить
              </button>
            </div>

            <div className="p-4 overflow-x-auto">
              {loading ? (
                <div className="text-xs text-slate-400 text-center py-6">Загрузка списка учеников...</div>
              ) : filteredStudents.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-8">
                  В выбранном классе пока нет учеников. Зарегистрируйте учеников с помощью формы слева.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3">ФИО</th>
                      <th className="py-2 pr-3">Логин</th>
                      <th className="py-2 pr-3">Класс</th>
                      <th className="py-2 pr-3">Успеваемость</th>
                      <th className="py-2 text-right">Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((s) => (
                      <tr key={s.id} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                        <td className="py-2.5 pr-3 font-bold text-white">{s.fullName}</td>
                        <td className="py-2.5 pr-3 font-mono text-sky-300">{s.username}</td>
                        <td className="py-2.5 pr-3">
                          <select
                            value={s.classId || ""}
                            onChange={(e) => handleReassignClass(s.id, e.target.value)}
                            className="bg-[#090d16] border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200"
                          >
                            <option value="">Без класса</option>
                            {classes.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-bold">
                            ⭐ {s.totalStars} ({s.solvedLevels} мисс.)
                          </span>
                        </td>
                        <td className="py-2.5 text-right space-x-1.5">
                          <button
                            onClick={() => handleResetStudentPassword(s)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                          >
                            🔑 Пароль
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(s)}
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
        </div>
      </div>
    </div>
  );
}
