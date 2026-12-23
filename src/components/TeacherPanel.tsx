"use client";

import React, { useEffect, useState } from "react";
import { SafeUser, SchoolClass } from "@/core/auth-types";
import { LanguageId } from "@/core/types";

interface ClassWithCount extends SchoolClass {
  studentsCount: number;
  totalStars?: number;
}

interface StudentRow extends SafeUser {
  solvedLevels: number;
  totalStars: number;
  antStars: number;
  kngStars: number;
  tuxStars: number;
  lastActivityAt?: string | null;
}

interface MaxStarsInfo {
  ant: number;
  kng: number;
  tux: number;
  total: number;
}

interface TeacherPanelProps {
  currentUser: SafeUser;
  lang?: LanguageId;
  onOpenStudio: () => void;
}

const TEACHER_COPY: Record<
  LanguageId,
  {
    badge: string;
    title: string;
    teacherLabel: string;
    openStudio: string;
    copyPortalLink: string;
    copiedLink: string;
    kpiClasses: string;
    kpiStudents: string;
    kpiStars: string;
    kpiSolved: string;
    avgProgress: string;
    createClassTitle: string;
    classNameLabel: string;
    classNamePh: string;
    classDescLabel: string;
    classDescPh: string;
    createClassBtn: string;
    registerTitle: string;
    registerSub: string;
    needClassFirst: string;
    classLabel: string;
    fullNameLabel: string;
    fullNamePh: string;
    usernameLabel: string;
    usernamePh: string;
    passwordLabel: string;
    passwordPh: string;
    generatePass: string;
    addStudentBtn: string;
    cardTitle: string;
    cardStudent: string;
    cardLogin: string;
    cardPass: string;
    cardPortal: string;
    copyCardBtn: string;
    copiedCard: string;
    myClasses: string;
    allClasses: string;
    deleteClassTitle: string;
    studentsHeading: string;
    searchPh: string;
    exportCsv: string;
    refreshBtn: string;
    loadingStudents: string;
    emptyStudents: string;
    colName: string;
    colLogin: string;
    colClass: string;
    colWorlds: string;
    colTotal: string;
    colActions: string;
    noClass: string;
    btnPassword: string;
    btnDelete: string;
    confirmDeleteClass: (name: string) => string;
    confirmDeleteStudent: (name: string, user: string) => string;
    promptNewPass: (name: string, user: string) => string;
    errCreateClass: string;
    errCreateStudent: string;
    errChangePass: string;
    missionsShort: string;
    studentsShort: string;
  }
> = {
  ro: {
    badge: "🏫 Cabinetul Profesorului",
    title: "Clase, elevi și progresul pe lumi",
    teacherLabel: "Profesor:",
    openStudio: "💻 Deschide Studioul Eduka+",
    copyPortalLink: "🔗 Copiază linkul elevilor",
    copiedLink: "✓ Link copiat!",
    kpiClasses: "Clase active",
    kpiStudents: "Elevi înregistrați",
    kpiStars: "Stele acumulate",
    kpiSolved: "Misiuni rezolvate",
    avgProgress: "medie / elev",
    createClassTitle: "🏫 Creează o clasă nouă",
    classNameLabel: "Numele clasei",
    classNamePh: "de ex., 7A sau 8B Informatică",
    classDescLabel: "Descriere (opțional)",
    classDescPh: "de ex., Grupa de algoritmică 2026",
    createClassBtn: "➕ Creează clasa",
    registerTitle: "🎓 Înregistrează un elev",
    registerSub: "Selectează clasa și generează contul de acces pentru elev.",
    needClassFirst: "Creează mai întâi cel puțin o clasă deasupra pentru a adăuga elevi.",
    classLabel: "Clasa",
    fullNameLabel: "Nume și prenume elev",
    fullNamePh: "de ex., Ion Popescu",
    usernameLabel: "Nume utilizator (latin)",
    usernamePh: "de ex., ion.7a",
    passwordLabel: "Parolă",
    passwordPh: "Minim 4 caractere",
    generatePass: "🎲 Generează",
    addStudentBtn: "➕ Adaugă elevul",
    cardTitle: "✅ Fișa de acces a elevului:",
    cardStudent: "Elev:",
    cardLogin: "Login:",
    cardPass: "Parolă:",
    cardPortal: "Link intrare:",
    copyCardBtn: "📋 Copiază datele de acces",
    copiedCard: "✓ Copiat în clipboard!",
    myClasses: "Clasele mele",
    allClasses: "Toate clasele",
    deleteClassTitle: "Șterge clasa",
    studentsHeading: "🎓 Elevi",
    searchPh: "Caută după nume sau login...",
    exportCsv: "⬇️ Export CSV",
    refreshBtn: "🔄 Actualizează",
    loadingStudents: "Se încarcă lista elevilor...",
    emptyStudents: "Nu există elevi în filtrul selectat. Adaugă elevi din formularul din stânga.",
    colName: "Elev",
    colLogin: "Login",
    colClass: "Clasa",
    colWorlds: "Progres pe lumi",
    colTotal: "Total",
    colActions: "Acțiuni",
    noClass: "Fără clasă",
    btnPassword: "🔑 Parolă",
    btnDelete: "🗑️",
    confirmDeleteClass: (name) => `Ștergi clasa "${name}"? Elevii vor rămâne în sistem fără clasă asociată.`,
    confirmDeleteStudent: (name, user) => `Ștergi elevul "${name}" (${user})?`,
    promptNewPass: (name, user) => `Parolă nouă pentru "${name}" (${user}):`,
    errCreateClass: "Nu s-a putut crea clasa.",
    errCreateStudent: "Nu s-a putut înregistra elevul.",
    errChangePass: "Eroare la schimbarea parolei.",
    missionsShort: "mis.",
    studentsShort: "elevi"
  },
  ru: {
    badge: "🏫 Кабинет Учителя",
    title: "Классы, ученики и прогресс по мирам",
    teacherLabel: "Преподаватель:",
    openStudio: "💻 Открыть студию Eduka+",
    copyPortalLink: "🔗 Ссылка входа учеников",
    copiedLink: "✓ Ссылка скопирована!",
    kpiClasses: "Активных классов",
    kpiStudents: "Учеников",
    kpiStars: "Собрано звёзд",
    kpiSolved: "Решено миссий",
    avgProgress: "в среднем / уч.",
    createClassTitle: "🏫 Создать новый класс",
    classNameLabel: "Название класса",
    classNamePh: "например, 7А или 8Б Информатика",
    classDescLabel: "Описание (необязательно)",
    classDescPh: "например, Группа алгоритмизации 2026",
    createClassBtn: "➕ Создать класс",
    registerTitle: "🎓 Зарегистрировать ученика",
    registerSub: "Выберите класс и задайте логин/пароль для входа ученика.",
    needClassFirst: "Сначала создайте хотя бы один класс выше, чтобы добавлять учеников.",
    classLabel: "Класс",
    fullNameLabel: "ФИО ученика",
    fullNamePh: "например, Иван Петров",
    usernameLabel: "Логин (латиница)",
    usernamePh: "например, ivan.7a",
    passwordLabel: "Пароль",
    passwordPh: "Минимум 4 символа",
    generatePass: "🎲 Сгенерировать",
    addStudentBtn: "➕ Добавить ученика",
    cardTitle: "✅ Карточка входа ученика:",
    cardStudent: "Ученик:",
    cardLogin: "Логин:",
    cardPass: "Пароль:",
    cardPortal: "Страница входа:",
    copyCardBtn: "📋 Скопировать данные входа",
    copiedCard: "✓ Скопировано!",
    myClasses: "Мои классы",
    allClasses: "Все классы",
    deleteClassTitle: "Удалить класс",
    studentsHeading: "🎓 Ученики",
    searchPh: "Поиск по имени или логину...",
    exportCsv: "⬇️ Экспорт CSV",
    refreshBtn: "🔄 Обновить",
    loadingStudents: "Загрузка списка учеников...",
    emptyStudents: "В выбранном фильтре пока нет учеников. Зарегистрируйте их слева.",
    colName: "ФИО",
    colLogin: "Логин",
    colClass: "Класс",
    colWorlds: "Прогресс по мирам",
    colTotal: "Всего",
    colActions: "Действия",
    noClass: "Без класса",
    btnPassword: "🔑 Пароль",
    btnDelete: "🗑️",
    confirmDeleteClass: (name) => `Удалить класс "${name}"? Ученики останутся в системе без привязки к классу.`,
    confirmDeleteStudent: (name, user) => `Удалить ученика "${name}" (${user})?`,
    promptNewPass: (name, user) => `Новый пароль для ученика "${name}" (${user}):`,
    errCreateClass: "Не удалось создать класс.",
    errCreateStudent: "Не удалось зарегистрировать ученика.",
    errChangePass: "Ошибка смены пароля.",
    missionsShort: "мисс.",
    studentsShort: "уч."
  },
  en: {
    badge: "🏫 Teacher Portal",
    title: "Classes, Students & World Progress",
    teacherLabel: "Teacher:",
    openStudio: "💻 Open Eduka+ Studio",
    copyPortalLink: "🔗 Copy Student Login Link",
    copiedLink: "✓ Link copied!",
    kpiClasses: "Active Classes",
    kpiStudents: "Students",
    kpiStars: "Total Stars",
    kpiSolved: "Solved Missions",
    avgProgress: "avg / student",
    createClassTitle: "🏫 Create New Class",
    classNameLabel: "Class Name",
    classNamePh: "e.g. 7A or 8B Computer Science",
    classDescLabel: "Description (optional)",
    classDescPh: "e.g. Algorithms Group 2026",
    createClassBtn: "➕ Create Class",
    registerTitle: "🎓 Register Student",
    registerSub: "Pick a class and create classroom credentials for the student.",
    needClassFirst: "Create at least one class above before adding students.",
    classLabel: "Class",
    fullNameLabel: "Student Full Name",
    fullNamePh: "e.g. Alex Carter",
    usernameLabel: "Username (latin)",
    usernamePh: "e.g. alex.7a",
    passwordLabel: "Password",
    passwordPh: "At least 4 characters",
    generatePass: "🎲 Generate",
    addStudentBtn: "➕ Add Student",
    cardTitle: "✅ Student Access Card:",
    cardStudent: "Student:",
    cardLogin: "Login:",
    cardPass: "Password:",
    cardPortal: "Login URL:",
    copyCardBtn: "📋 Copy Access Details",
    copiedCard: "✓ Copied!",
    myClasses: "My Classes",
    allClasses: "All Classes",
    deleteClassTitle: "Delete class",
    studentsHeading: "🎓 Students",
    searchPh: "Search by name or username...",
    exportCsv: "⬇️ Export CSV",
    refreshBtn: "🔄 Refresh",
    loadingStudents: "Loading students...",
    emptyStudents: "No students match this filter yet. Add students using the form on the left.",
    colName: "Student",
    colLogin: "Username",
    colClass: "Class",
    colWorlds: "Progress by World",
    colTotal: "Total",
    colActions: "Actions",
    noClass: "Unassigned",
    btnPassword: "🔑 Pass",
    btnDelete: "🗑️",
    confirmDeleteClass: (name) => `Delete class "${name}"? Students will remain in the system unassigned.`,
    confirmDeleteStudent: (name, user) => `Delete student "${name}" (${user})?`,
    promptNewPass: (name, user) => `New password for "${name}" (${user}):`,
    errCreateClass: "Could not create class.",
    errCreateStudent: "Could not register student.",
    errChangePass: "Failed to change password.",
    missionsShort: "miss.",
    studentsShort: "st."
  }
};

function generatePassword(len = 6): string {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default function TeacherPanel({ currentUser, lang = "ro", onOpenStudio }: TeacherPanelProps) {
  const t = TEACHER_COPY[lang] || TEACHER_COPY.ro;

  const [classes, setClasses] = useState<ClassWithCount[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [maxStars, setMaxStars] = useState<MaxStarsInfo>({ ant: 120, kng: 12, tux: 12, total: 144 });
  const [selectedClassId, setSelectedClassId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [copiedPortal, setCopiedPortal] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);
  const [classToast, setClassToast] = useState<string | null>(null);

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
        if (data.maxStars) setMaxStars(data.maxStars);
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

  const getStudentPortalUrl = () => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/student/login`;
    }
    return "/student/login";
  };

  const handleCopyPortalLink = () => {
    navigator.clipboard?.writeText(getStudentPortalUrl()).catch(() => {});
    setCopiedPortal(true);
    setTimeout(() => setCopiedPortal(false), 2000);
  };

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
      setClassError(data.error || t.errCreateClass);
    } else {
      setClassName("");
      setClassDesc("");
      setStudentClassId(data.schoolClass.id);
      await loadDashboard();
    }
  };

  const handleDeleteClass = async (cls: ClassWithCount) => {
    if (!confirm(t.confirmDeleteClass(cls.name))) return;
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
    setCopiedCard(false);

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
      setStudentError(data.error || t.errCreateStudent);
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
    const newPass = prompt(t.promptNewPass(s.fullName, s.username), generatePassword());
    if (!newPass) return;
    const res = await fetch(`/api/teacher/students/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPass })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      alert(data.error || t.errChangePass);
    } else {
      setCopiedCard(false);
      setCreatedStudentCard({
        fullName: s.fullName,
        username: s.username,
        password: newPass,
        className: s.className || "—"
      });
    }
  };

  const handleReassignClass = async (student: StudentRow, newClassId: string) => {
    const res = await fetch(`/api/teacher/students/${student.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: newClassId || null })
    });
    if (res.ok) {
      const clsName = classes.find((c) => c.id === newClassId)?.name || t.noClass;
      setClassToast(`✓ ${student.fullName} → ${clsName}`);
      setTimeout(() => setClassToast(null), 2800);
      await loadDashboard();
    }
  };

  const handleDeleteStudent = async (s: StudentRow) => {
    if (!confirm(t.confirmDeleteStudent(s.fullName, s.username))) return;
    const res = await fetch(`/api/teacher/students/${s.id}`, { method: "DELETE" });
    if (res.ok) {
      await loadDashboard();
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Student",
      "Username",
      "Class",
      `Furnica (/${maxStars.ant})`,
      `Cangurul (/${maxStars.kng})`,
      `Pinguinul (/${maxStars.tux})`,
      `Total Stars (/${maxStars.total})`,
      "Solved Missions"
    ];
    const rows = filteredStudents.map((s) => [
      `"${s.fullName.replace(/"/g, '""')}"`,
      s.username,
      `"${(s.className || "").replace(/"/g, '""')}"`,
      s.antStars,
      s.kngStars,
      s.tuxStars,
      s.totalStars,
      s.solvedLevels
    ]);
    const csv = "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `eduka-students-${selectedClassId}.csv`;
    a.click();
  };

  const filteredStudents = students.filter((s) => {
    const matchesClass = selectedClassId === "all" || s.classId === selectedClassId;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.username.toLowerCase().includes(q) ||
      (s.className || "").toLowerCase().includes(q);
    return matchesClass && matchesQuery;
  });

  const totalStarsAll = filteredStudents.reduce((acc, s) => acc + s.totalStars, 0);
  const totalSolvedAll = filteredStudents.reduce((acc, s) => acc + s.solvedLevels, 0);
  const avgStarsPerStudent =
    filteredStudents.length > 0 ? Math.round((totalStarsAll / filteredStudents.length) * 10) / 10 : 0;

  return (
    <div className="max-w-7xl w-full mx-auto p-5 space-y-5">
      {classToast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-2xl border border-emerald-400/50">
          {classToast}
        </div>
      )}
      {/* Teacher Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#14233d] via-[#131b2e] to-[#0f1f29] border border-slate-800 shadow-xl">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold mb-1.5">
            {t.badge}
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">{t.title}</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {t.teacherLabel} <strong className="text-slate-200">{currentUser.fullName}</strong>{" "}
            <span className="font-mono text-sky-300">({currentUser.username})</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyPortalLink}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0d1424] hover:bg-slate-800 text-emerald-300 border border-emerald-500/35 transition cursor-pointer"
          >
            {copiedPortal ? t.copiedLink : t.copyPortalLink}
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-600 to-blue-600 text-white hover:brightness-110 shadow-lg shadow-sky-500/20 cursor-pointer"
          >
            {t.openStudio}
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.kpiClasses}</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-black text-white">{classes.length}</span>
            <span className="text-lg">🏫</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.kpiStudents}</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-black text-sky-300">{filteredStudents.length}</span>
            <span className="text-lg">🎓</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.kpiStars}</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-black text-amber-300">⭐ {totalStarsAll}</span>
            <span className="text-[11px] text-slate-400 font-semibold">
              {avgStarsPerStudent} {t.avgProgress}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{t.kpiSolved}</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-black text-emerald-300">{totalSolvedAll}</span>
            <span className="text-lg">🏆</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5">
        {/* Left Column: Create Class + Register Student */}
        <div className="space-y-5">
          {/* Create Class Card */}
          <section className="p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl">
            <h2 className="text-sm font-extrabold text-white mb-3 flex items-center gap-2">
              {t.createClassTitle}
            </h2>
            <form onSubmit={handleCreateClass} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">{t.classNameLabel}</label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder={t.classNamePh}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-emerald-400"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">{t.classDescLabel}</label>
                <input
                  type="text"
                  value={classDesc}
                  onChange={(e) => setClassDesc(e.target.value)}
                  placeholder={t.classDescPh}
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
                {t.createClassBtn}
              </button>
            </form>
          </section>

          {/* Register Student Card */}
          <section className="p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl">
            <h2 className="text-sm font-extrabold text-white mb-1 flex items-center gap-2">
              {t.registerTitle}
            </h2>
            <p className="text-xs text-slate-400 mb-3">{t.registerSub}</p>

            {classes.length === 0 ? (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs">
                {t.needClassFirst}
              </div>
            ) : (
              <form onSubmit={handleCreateStudent} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{t.classLabel}</label>
                  <select
                    value={studentClassId}
                    onChange={(e) => setStudentClassId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-sky-400"
                    required
                  >
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.studentsCount} {t.studentsShort})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{t.fullNameLabel}</label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder={t.fullNamePh}
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-sky-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{t.usernameLabel}</label>
                  <input
                    type="text"
                    value={studentUsername}
                    onChange={(e) => setStudentUsername(e.target.value)}
                    placeholder={t.usernamePh}
                    className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white font-mono outline-none focus:border-sky-400"
                    required
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-300">{t.passwordLabel}</label>
                    <button
                      type="button"
                      onClick={() => setStudentPassword(generatePassword())}
                      className="text-[11px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      {t.generatePass}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                    placeholder={t.passwordPh}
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
                  {t.addStudentBtn}
                </button>
              </form>
            )}

            {createdStudentCard && (
              <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs space-y-1">
                <div className="font-bold text-emerald-300">{t.cardTitle}</div>
                <div className="text-slate-200">
                  {t.cardStudent} <strong>{createdStudentCard.fullName}</strong> ({createdStudentCard.className})
                </div>
                <div className="font-mono text-sky-300">
                  {t.cardLogin} {createdStudentCard.username}
                </div>
                <div className="font-mono text-amber-300">
                  {t.cardPass} {createdStudentCard.password}
                </div>
                <div className="font-mono text-[11px] text-slate-300 truncate">
                  {t.cardPortal} {getStudentPortalUrl()}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const txt = `Eduka+ Web 2.0\n${t.cardPortal} ${getStudentPortalUrl()}\n${t.cardStudent} ${createdStudentCard.fullName} (${createdStudentCard.className})\n${t.cardLogin} ${createdStudentCard.username}\n${t.cardPass} ${createdStudentCard.password}`;
                    navigator.clipboard?.writeText(txt).catch(() => {});
                    setCopiedCard(true);
                    setTimeout(() => setCopiedCard(false), 2000);
                  }}
                  className="mt-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                >
                  {copiedCard ? t.copiedCard : t.copyCardBtn}
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Class Filter Chips + Per-World Progress Students Table */}
        <div className="space-y-5 min-w-0">
          {/* Classes Filter Strip */}
          <section className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl">
            <div className="text-xs font-extrabold text-slate-300 mb-3">
              {t.myClasses} ({classes.length})
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedClassId("all")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                  selectedClassId === "all"
                    ? "bg-sky-600 border-sky-400 text-white"
                    : "bg-[#0e1422] border-slate-800 text-slate-300 hover:border-slate-600"
                }`}
              >
                {t.allClasses} ({students.length})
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
                    title={t.deleteClassTitle}
                    className="text-red-400 hover:text-red-300 cursor-pointer text-[11px]"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Students Analytics Table */}
          <section className="rounded-2xl bg-[#131b2e]/90 border border-slate-800 overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 bg-[#1a243d]/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              <h2 className="text-sm font-extrabold text-white">
                {t.studentsHeading} ({filteredStudents.length})
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPh}
                  className="px-3 py-1 rounded-lg bg-[#090d16] border border-slate-700 text-xs text-white placeholder-slate-500 outline-none focus:border-sky-400 w-44 sm:w-52"
                />
                <button
                  type="button"
                  onClick={handleExportCsv}
                  disabled={filteredStudents.length === 0}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 disabled:opacity-40 text-emerald-300 border border-emerald-500/30 text-xs font-semibold cursor-pointer"
                >
                  {t.exportCsv}
                </button>
                <button
                  type="button"
                  onClick={loadDashboard}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
                >
                  {t.refreshBtn}
                </button>
              </div>
            </div>

            <div className="p-4 overflow-x-auto">
              {loading ? (
                <div className="text-xs text-slate-400 text-center py-6">{t.loadingStudents}</div>
              ) : filteredStudents.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-8">{t.emptyStudents}</div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3">{t.colName}</th>
                      <th className="py-2 pr-3">{t.colLogin}</th>
                      <th className="py-2 pr-3">{t.colClass}</th>
                      <th className="py-2 pr-3">{t.colWorlds}</th>
                      <th className="py-2 pr-3">{t.colTotal}</th>
                      <th className="py-2 text-right">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((s) => {
                      const pct =
                        maxStars.total > 0 ? Math.min(100, Math.round((s.totalStars / maxStars.total) * 100)) : 0;
                      return (
                        <tr key={s.id} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                          <td className="py-2.5 pr-3 font-bold text-white whitespace-nowrap">{s.fullName}</td>
                          <td className="py-2.5 pr-3 font-mono text-sky-300 whitespace-nowrap">{s.username}</td>
                          <td className="py-2.5 pr-3">
                            <select
                              value={s.classId || ""}
                              onChange={(e) => handleReassignClass(s, e.target.value)}
                              className="bg-[#090d16] border border-emerald-500/40 rounded-lg px-2 py-1 text-xs font-semibold text-white cursor-pointer"
                            >
                              <option value="">{t.noClass}</option>
                              {classes.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-2.5 pr-3">
                            <div className="flex items-center gap-1.5 whitespace-nowrap">
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/25 text-amber-200 font-mono text-[11px]"
                                title="Furnica"
                              >
                                <img src="/assets/sprites/ant-hero.png" alt="Furnica" className="w-3.5 h-3.5 object-contain" />
                                {s.antStars}/{maxStars.ant}
                              </span>
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-200 font-mono text-[11px]"
                                title="Cangurul"
                              >
                                <img src="/assets/sprites/kng-hero.png" alt="Cangurul" className="w-3.5 h-3.5 object-contain" />
                                {s.kngStars}/{maxStars.kng}
                              </span>
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/25 text-sky-200 font-mono text-[11px]"
                                title="Pinguinul"
                              >
                                <img src="/assets/sprites/tux-hero.png" alt="Pinguinul" className="w-3.5 h-3.5 object-contain" />
                                {s.tuxStars}/{maxStars.tux}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <div className="flex flex-col gap-1 min-w-[92px]">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-amber-300 font-bold">⭐ {s.totalStars}</span>
                                <span className="text-slate-400">
                                  {s.solvedLevels} {t.missionsShort}
                                </span>
                              </div>
                              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 text-right whitespace-nowrap space-x-1.5">
                            <button
                              onClick={() => handleResetStudentPassword(s)}
                              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                            >
                              {t.btnPassword}
                            </button>
                            <button
                              onClick={() => handleDeleteStudent(s)}
                              className="px-2 py-1 rounded bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/30 cursor-pointer"
                              title="Delete"
                            >
                              {t.btnDelete}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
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
