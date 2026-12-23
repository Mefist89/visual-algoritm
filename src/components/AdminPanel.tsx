"use client";

import React, { useEffect, useState } from "react";
import { SafeUser } from "@/core/auth-types";
import { LanguageId } from "@/core/types";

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

interface StudentRow extends SafeUser {
  solvedLevels: number;
  totalStars: number;
}

interface AdminPanelProps {
  currentUser: SafeUser;
  lang?: LanguageId;
  onOpenStudio: () => void;
  onOpenTeacher?: () => void;
}

type AdminTab = "teachers" | "classes" | "students";

const ADMIN_COPY: Record<
  LanguageId,
  {
    badge: string;
    title: string;
    signedInAs: string;
    openTeacher: string;
    openStudio: string;
    kpiTeachers: string;
    kpiClasses: string;
    kpiStudents: string;
    unassignedBadge: (n: number) => string;
    tabTeachers: string;
    tabClasses: string;
    tabStudents: string;
    addTeacherTitle: string;
    addTeacherSub: string;
    fullName: string;
    username: string;
    password: string;
    generate: string;
    createTeacherBtn: string;
    creating: string;
    teacherCardTitle: string;
    copyAccess: string;
    copied: string;
    teachersListTitle: string;
    refresh: string;
    loading: string;
    noTeachers: string;
    colName: string;
    colLogin: string;
    colClasses: string;
    colStudents: string;
    colActions: string;
    btnPass: string;
    btnDel: string;
    createClassTitle: string;
    classNameLabel: string;
    classNamePh: string;
    classDescLabel: string;
    classDescPh: string;
    classTeacherLabel: string;
    createClassBtn: string;
    allClassesTitle: string;
    noClasses: string;
    teacherPrefix: string;
    studentsShort: string;
    addStudentTitle: string;
    addStudentBtn: string;
    studentClassLabel: string;
    noClass: string;
    assignSectionTitle: string;
    searchPh: string;
    filterAll: string;
    filterUnassigned: string;
    bulkSelected: (n: number) => string;
    bulkPickClass: string;
    bulkApplyBtn: string;
    colClassAssign: string;
    colProgress: string;
    noStudents: string;
    toastClassAssigned: (studentName: string, clsName: string) => string;
    toastBulkAssigned: (count: number, clsName: string) => string;
    toastClassCreated: (name: string) => string;
    toastStudentCreated: (name: string) => string;
  }
> = {
  ru: {
    badge: "🛡️ Панель Администратора",
    title: "Управление учителями, классами и учениками",
    signedInAs: "Вы вошли как",
    openTeacher: "🏫 Кабинет учителя",
    openStudio: "💻 Открыть студию",
    kpiTeachers: "Учителей",
    kpiClasses: "Классов",
    kpiStudents: "Учеников",
    unassignedBadge: (n) => `${n} без класса`,
    tabTeachers: "👩‍🏫 Учителя",
    tabClasses: "🏫 Классы",
    tabStudents: "🎓 Ученики и назначение классов",
    addTeacherTitle: "➕ Зарегистрировать учителя",
    addTeacherSub: "После создания передайте логин, пароль и ссылку входа `/teacher` преподавателю.",
    fullName: "ФИО",
    username: "Логин (латиница)",
    password: "Пароль",
    generate: "🎲 Сгенерировать",
    createTeacherBtn: "Создать аккаунт учителя",
    creating: "Создание...",
    teacherCardTitle: "✅ Доступ учителя готов:",
    copyAccess: "📋 Скопировать данные входа",
    copied: "✓ Скопировано!",
    teachersListTitle: "👩‍🏫 Зарегистрированные учителя",
    refresh: "🔄 Обновить",
    loading: "Загрузка...",
    noTeachers: "Учителя ещё не зарегистрированы.",
    colName: "ФИО",
    colLogin: "Логин",
    colClasses: "Классы",
    colStudents: "Ученики",
    colActions: "Действия",
    btnPass: "🔑 Пароль",
    btnDel: "🗑️",
    createClassTitle: "🏫 Создать класс для учителя",
    classNameLabel: "Название класса",
    classNamePh: "например, 7А или 8Б Информатика",
    classDescLabel: "Описание (необязательно)",
    classDescPh: "например, Группа 2026",
    classTeacherLabel: "Назначить учителя",
    createClassBtn: "➕ Создать класс",
    allClassesTitle: "🏫 Все классы школы",
    noClasses: "Классы ещё не созданы.",
    teacherPrefix: "Учитель:",
    studentsShort: "уч.",
    addStudentTitle: "🎓 Создать ученика и выдать класс",
    addStudentBtn: "➕ Добавить ученика",
    studentClassLabel: "Назначить класс",
    noClass: "Без класса",
    assignSectionTitle: "🎓 Ученики — назначение класса",
    searchPh: "Поиск ученика или логина...",
    filterAll: "Все",
    filterUnassigned: "Без класса",
    bulkSelected: (n) => `Выбрано: ${n}`,
    bulkPickClass: "Выберите класс...",
    bulkApplyBtn: "✓ Назначить класс",
    colClassAssign: "Назначенный класс",
    colProgress: "Прогресс",
    noStudents: "Нет учеников по выбранному фильтру.",
    toastClassAssigned: (studentName, clsName) => `✓ Ученику «${studentName}» назначен класс: ${clsName}`,
    toastBulkAssigned: (count, clsName) => `✓ Назначен класс «${clsName}» для ${count} уч.`,
    toastClassCreated: (name) => `✓ Класс «${name}» создан!`,
    toastStudentCreated: (name) => `✓ Ученик «${name}» зарегистрирован!`
  },
  ro: {
    badge: "🛡️ Panou Administrator",
    title: "Gestionare profesori, clase și elevi",
    signedInAs: "Autentificat ca",
    openTeacher: "🏫 Cabinetul Profesorului",
    openStudio: "💻 Deschide studioul",
    kpiTeachers: "Profesori",
    kpiClasses: "Clase",
    kpiStudents: "Elevi",
    unassignedBadge: (n) => `${n} fără clasă`,
    tabTeachers: "👩‍🏫 Profesori",
    tabClasses: "🏫 Clase",
    tabStudents: "🎓 Elevi și atribuire clase",
    addTeacherTitle: "➕ Înregistrează un profesor",
    addTeacherSub: "După creare, transmite profesorului datele de acces și linkul `/teacher`.",
    fullName: "Nume și prenume",
    username: "Login (latin)",
    password: "Parolă",
    generate: "🎲 Generează",
    createTeacherBtn: "Creează cont profesor",
    creating: "Se creează...",
    teacherCardTitle: "✅ Datele de acces ale profesorului:",
    copyAccess: "📋 Copiază datele",
    copied: "✓ Copiat!",
    teachersListTitle: "👩‍🏫 Profesori înregistrați",
    refresh: "🔄 Actualizează",
    loading: "Se încarcă...",
    noTeachers: "Nu există profesori înregistrați încă.",
    colName: "Nume",
    colLogin: "Login",
    colClasses: "Clase",
    colStudents: "Elevi",
    colActions: "Acțiuni",
    btnPass: "🔑 Parolă",
    btnDel: "🗑️",
    createClassTitle: "🏫 Creează o clasă pentru profesor",
    classNameLabel: "Numele clasei",
    classNamePh: "de ex., 7A sau 8B Informatică",
    classDescLabel: "Descriere (opțional)",
    classDescPh: "de ex., Grupa 2026",
    classTeacherLabel: "Profesor responsabil",
    createClassBtn: "➕ Creează clasa",
    allClassesTitle: "🏫 Toate clasele școlii",
    noClasses: "Nu există clase create încă.",
    teacherPrefix: "Profesor:",
    studentsShort: "elevi",
    addStudentTitle: "🎓 Adaugă elev și atribuie clasă",
    addStudentBtn: "➕ Adaugă elevul",
    studentClassLabel: "Atribuie clasa",
    noClass: "Fără clasă",
    assignSectionTitle: "🎓 Elevi — atribuire clasă",
    searchPh: "Caută elev sau login...",
    filterAll: "Toți",
    filterUnassigned: "Fără clasă",
    bulkSelected: (n) => `Selectați: ${n}`,
    bulkPickClass: "Alege clasa...",
    bulkApplyBtn: "✓ Atribuie clasa",
    colClassAssign: "Clasa atribuită",
    colProgress: "Progres",
    noStudents: "Nu există elevi pentru filtrul selectat.",
    toastClassAssigned: (studentName, clsName) => `✓ Elevului «${studentName}» i-a fost atribuită clasa: ${clsName}`,
    toastBulkAssigned: (count, clsName) => `✓ Clasa «${clsName}» atribuită la ${count} elevi.`,
    toastClassCreated: (name) => `✓ Clasa «${name}» a fost creată!`,
    toastStudentCreated: (name) => `✓ Elevul «${name}» a fost înregistrat!`
  },
  en: {
    badge: "🛡️ Administrator Panel",
    title: "Manage Teachers, Classes & Student Assignments",
    signedInAs: "Signed in as",
    openTeacher: "🏫 Teacher Portal",
    openStudio: "💻 Open Studio",
    kpiTeachers: "Teachers",
    kpiClasses: "Classes",
    kpiStudents: "Students",
    unassignedBadge: (n) => `${n} unassigned`,
    tabTeachers: "👩‍🏫 Teachers",
    tabClasses: "🏫 Classes",
    tabStudents: "🎓 Students & Class Assignment",
    addTeacherTitle: "➕ Register Teacher",
    addTeacherSub: "Share the login, password, and `/teacher` link with the teacher.",
    fullName: "Full Name",
    username: "Username (latin)",
    password: "Password",
    generate: "🎲 Generate",
    createTeacherBtn: "Create Teacher Account",
    creating: "Creating...",
    teacherCardTitle: "✅ Teacher Credentials Ready:",
    copyAccess: "📋 Copy Access Details",
    copied: "✓ Copied!",
    teachersListTitle: "👩‍🏫 Registered Teachers",
    refresh: "🔄 Refresh",
    loading: "Loading...",
    noTeachers: "No teachers registered yet.",
    colName: "Full Name",
    colLogin: "Username",
    colClasses: "Classes",
    colStudents: "Students",
    colActions: "Actions",
    btnPass: "🔑 Pass",
    btnDel: "🗑️",
    createClassTitle: "🏫 Create Class for Teacher",
    classNameLabel: "Class Name",
    classNamePh: "e.g. 7A or 8B CS",
    classDescLabel: "Description (optional)",
    classDescPh: "e.g. Group 2026",
    classTeacherLabel: "Assign Teacher",
    createClassBtn: "➕ Create Class",
    allClassesTitle: "🏫 All School Classes",
    noClasses: "No classes created yet.",
    teacherPrefix: "Teacher:",
    studentsShort: "st.",
    addStudentTitle: "🎓 Register Student & Assign Class",
    addStudentBtn: "➕ Add Student",
    studentClassLabel: "Assign Class",
    noClass: "Unassigned",
    assignSectionTitle: "🎓 Students — Class Assignment",
    searchPh: "Search student or login...",
    filterAll: "All",
    filterUnassigned: "Unassigned",
    bulkSelected: (n) => `Selected: ${n}`,
    bulkPickClass: "Select class...",
    bulkApplyBtn: "✓ Assign Class",
    colClassAssign: "Assigned Class",
    colProgress: "Progress",
    noStudents: "No students match this filter.",
    toastClassAssigned: (studentName, clsName) => `✓ Assigned class "${clsName}" to ${studentName}`,
    toastBulkAssigned: (count, clsName) => `✓ Assigned class "${clsName}" to ${count} student(s).`,
    toastClassCreated: (name) => `✓ Class "${name}" created!`,
    toastStudentCreated: (name) => `✓ Student "${name}" registered!`
  }
};

function generatePassword(len = 8): string {
  const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export default function AdminPanel({
  currentUser,
  lang = "ru",
  onOpenStudio,
  onOpenTeacher
}: AdminPanelProps) {
  const t = ADMIN_COPY[lang] || ADMIN_COPY.ru;
  const [activeTab, setActiveTab] = useState<AdminTab>("teachers");
  const [teachers, setTeachers] = useState<TeacherRow[]>([]);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [stats, setStats] = useState({ teachersCount: 0, classesCount: 0, studentsCount: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  // Teacher creation state
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [createdCard, setCreatedCard] = useState<{ fullName: string; username: string; password: string } | null>(
    null
  );
  const [copiedCard, setCopiedCard] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Class creation state
  const [className, setClassName] = useState("");
  const [classDesc, setClassDesc] = useState("");
  const [classTeacherId, setClassTeacherId] = useState("");
  const [classError, setClassError] = useState<string | null>(null);

  // Student creation & class assignment state
  const [stuName, setStuName] = useState("");
  const [stuUser, setStuUser] = useState("");
  const [stuPass, setStuPass] = useState("");
  const [stuClassId, setStuClassId] = useState("");
  const [stuError, setStuError] = useState<string | null>(null);
  const [studentFilter, setStudentFilter] = useState<string>("all");
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [bulkClassId, setBulkClassId] = useState<string>("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/teachers");
      const data = await res.json();
      if (data.ok) {
        const tList: TeacherRow[] = data.teachers || [];
        const cList: ClassRow[] = data.classes || [];
        const sList: StudentRow[] = data.students || [];
        setTeachers(tList);
        setClasses(cList);
        setStudents(sList);
        setStats(data.stats || { teachersCount: tList.length, classesCount: cList.length, studentsCount: sList.length });
        if (tList.length > 0 && !classTeacherId) {
          setClassTeacherId(tList[0].id);
        }
        if (cList.length > 0 && !stuClassId) {
          setStuClassId(cList[0].id);
        }
        if (cList.length > 0 && !bulkClassId) {
          setBulkClassId(cList[0].id);
        }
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
    setCopiedCard(false);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, username, password })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFormError(data.error || "Ошибка.");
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
    const newPass = prompt(`${t.password} (${teacher.fullName} / ${teacher.username}):`, generatePassword());
    if (!newPass) return;
    const res = await fetch(`/api/admin/teachers/${teacher.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: newPass })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      alert(data.error || "Error");
    } else {
      setCopiedCard(false);
      setCreatedCard({ fullName: teacher.fullName, username: teacher.username, password: newPass });
    }
  };

  const handleDeleteTeacher = async (teacher: TeacherRow) => {
    if (!confirm(`Delete "${teacher.fullName}" (${teacher.username})?`)) return;
    const res = await fetch(`/api/admin/teachers/${teacher.id}`, { method: "DELETE" });
    if (res.ok) await loadData();
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setClassError(null);
    const res = await fetch("/api/teacher/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: className,
        description: classDesc,
        teacherId: classTeacherId || undefined
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setClassError(data.error || "Error");
    } else {
      showToast(t.toastClassCreated(data.schoolClass.name));
      setClassName("");
      setClassDesc("");
      setStuClassId(data.schoolClass.id);
      await loadData();
    }
  };

  const handleDeleteClass = async (cls: ClassRow) => {
    if (!confirm(`Delete "${cls.name}"?`)) return;
    const res = await fetch(`/api/teacher/classes/${cls.id}`, { method: "DELETE" });
    if (res.ok) await loadData();
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setStuError(null);
    const res = await fetch("/api/teacher/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: stuName,
        username: stuUser,
        password: stuPass,
        classId: stuClassId || null
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setStuError(data.error || "Error");
    } else {
      showToast(t.toastStudentCreated(data.student.fullName));
      setStuName("");
      setStuUser("");
      setStuPass("");
      await loadData();
    }
  };

  const handleAssignClassToStudent = async (student: StudentRow, newClassId: string) => {
    const res = await fetch(`/api/teacher/students/${student.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: newClassId || null })
    });
    if (res.ok) {
      const clsName = classes.find((c) => c.id === newClassId)?.name || t.noClass;
      showToast(t.toastClassAssigned(student.fullName, clsName));
      await loadData();
    }
  };

  const handleBulkAssignClass = async () => {
    if (selectedStudentIds.size === 0) return;
    const ids = Array.from(selectedStudentIds);
    let updatedCount = 0;
    for (const id of ids) {
      const res = await fetch(`/api/teacher/students/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId: bulkClassId || null })
      });
      if (res.ok) updatedCount++;
    }
    const clsName = classes.find((c) => c.id === bulkClassId)?.name || t.noClass;
    if (updatedCount > 0) {
      showToast(t.toastBulkAssigned(updatedCount, clsName));
    }
    setSelectedStudentIds(new Set());
    await loadData();
  };

  const toggleSelectStudent = (id: string) => {
    setSelectedStudentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const unassignedCount = students.filter((s) => !s.classId).length;

  const filteredStudents = students.filter((s) => {
    const matchesClass =
      studentFilter === "all"
        ? true
        : studentFilter === "none"
          ? !s.classId
          : s.classId === studentFilter;
    const q = studentSearch.trim().toLowerCase();
    const matchesQuery =
      !q || s.fullName.toLowerCase().includes(q) || s.username.toLowerCase().includes(q);
    return matchesClass && matchesQuery;
  });

  const teacherPortalUrl =
    typeof window !== "undefined" ? `${window.location.origin}/teacher` : "/teacher";

  const copyCredentials = (card: { fullName: string; username: string; password: string }) => {
    const text = `Eduka+ Web 2.0 (Teacher)\nURL: ${teacherPortalUrl}\nName: ${card.fullName}\nLogin: ${card.username}\nPassword: ${card.password}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 2000);
  };

  return (
    <div className="max-w-7xl w-full mx-auto p-5 space-y-5">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-2xl border border-emerald-400/50">
          {toast}
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-[#1c1d42] via-[#131b2e] to-[#112238] border border-slate-800 shadow-xl">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold mb-1.5">
            {t.badge}
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">{t.title}</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {t.signedInAs} <strong className="text-slate-200">{currentUser.fullName}</strong>{" "}
            <span className="font-mono text-indigo-300">({currentUser.username})</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenTeacher && (
            <button
              type="button"
              onClick={onOpenTeacher}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/35 cursor-pointer"
            >
              {t.openTeacher}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenStudio}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-600 to-blue-600 text-white hover:brightness-110 shadow cursor-pointer"
          >
            {t.openStudio}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold">{t.kpiTeachers}</div>
            <div className="text-3xl font-black text-indigo-400 mt-1">{stats.teachersCount}</div>
          </div>
          <span className="text-2xl">👩‍🏫</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold">{t.kpiClasses}</div>
            <div className="text-3xl font-black text-emerald-400 mt-1">{stats.classesCount}</div>
          </div>
          <span className="text-2xl">🏫</span>
        </div>
        <div className="p-4 rounded-2xl bg-[#131b2e]/90 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 font-semibold">{t.kpiStudents}</div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black text-sky-400">{stats.studentsCount}</span>
              {unassignedCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                  {t.unassignedBadge(unassignedCount)}
                </span>
              )}
            </div>
          </div>
          <span className="text-2xl">🎓</span>
        </div>
      </div>

      {/* 3-Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        {(
          [
            { id: "teachers", label: `${t.tabTeachers} (${teachers.length})` },
            { id: "classes", label: `${t.tabClasses} (${classes.length})` },
            { id: "students", label: `${t.tabStudents} (${students.length})` }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-500/20"
                : "bg-[#131b2e] border-slate-800 text-slate-300 hover:border-slate-600"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: TEACHERS */}
      {activeTab === "teachers" && (
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">
          <section className="p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl h-fit">
            <h2 className="text-sm font-extrabold text-white mb-1">{t.addTeacherTitle}</h2>
            <p className="text-xs text-slate-400 mb-4">{t.addTeacherSub}</p>

            <form onSubmit={handleCreateTeacher} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">{t.fullName}</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Мария Иванова"
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-indigo-400"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">{t.username}</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="m.ivanova"
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white font-mono outline-none focus:border-indigo-400"
                  required
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300">{t.password}</label>
                  <button
                    type="button"
                    onClick={() => setPassword(generatePassword())}
                    className="text-[11px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    {t.generate}
                  </button>
                </div>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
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
                {submitting ? t.creating : t.createTeacherBtn}
              </button>
            </form>

            {createdCard && (
              <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs space-y-1">
                <div className="font-bold text-emerald-300">{t.teacherCardTitle}</div>
                <div className="text-slate-200 font-bold">{createdCard.fullName}</div>
                <div className="font-mono text-sky-300">{createdCard.username}</div>
                <div className="font-mono text-amber-300">{createdCard.password}</div>
                <div className="font-mono text-[11px] text-slate-300 truncate">{teacherPortalUrl}</div>
                <button
                  type="button"
                  onClick={() => copyCredentials(createdCard)}
                  className="mt-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                >
                  {copiedCard ? t.copied : t.copyAccess}
                </button>
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-[#131b2e]/90 border border-slate-800 overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 bg-[#1a243d]/80 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-white">
                {t.teachersListTitle} ({teachers.length})
              </h2>
              <button
                onClick={loadData}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer"
              >
                {t.refresh}
              </button>
            </div>
            <div className="p-4 overflow-x-auto">
              {loading ? (
                <div className="text-xs text-slate-400 py-6 text-center">{t.loading}</div>
              ) : teachers.length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center">{t.noTeachers}</div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3">{t.colName}</th>
                      <th className="py-2 pr-3">{t.colLogin}</th>
                      <th className="py-2 pr-3">{t.colClasses}</th>
                      <th className="py-2 pr-3">{t.colStudents}</th>
                      <th className="py-2 text-right">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teachers.map((row) => (
                      <tr key={row.id} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                        <td className="py-2.5 pr-3 font-bold text-white">{row.fullName}</td>
                        <td className="py-2.5 pr-3 font-mono text-sky-300">{row.username}</td>
                        <td className="py-2.5 pr-3 text-emerald-300 font-bold">{row.classesCount}</td>
                        <td className="py-2.5 pr-3 text-amber-300 font-bold">{row.studentsCount}</td>
                        <td className="py-2.5 text-right space-x-1.5">
                          <button
                            onClick={() => handleResetPassword(row)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
                          >
                            {t.btnPass}
                          </button>
                          <button
                            onClick={() => handleDeleteTeacher(row)}
                            className="px-2 py-1 rounded bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/30 cursor-pointer"
                          >
                            {t.btnDel}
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
      )}

      {/* TAB 2: CLASSES */}
      {activeTab === "classes" && (
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">
          <section className="p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl h-fit">
            <h2 className="text-sm font-extrabold text-white mb-3">{t.createClassTitle}</h2>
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
                <label className="block text-xs font-bold text-slate-300 mb-1">{t.classTeacherLabel}</label>
                <select
                  value={classTeacherId}
                  onChange={(e) => setClassTeacherId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-emerald-400"
                >
                  <option value={currentUser.id}>{currentUser.fullName} (Admin)</option>
                  {teachers.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.fullName} ({row.username})
                    </option>
                  ))}
                </select>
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
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-green-600 hover:brightness-110 shadow cursor-pointer"
              >
                {t.createClassBtn}
              </button>
            </form>
          </section>

          <section className="rounded-2xl bg-[#131b2e]/90 border border-slate-800 overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 bg-[#1a243d]/80 border-b border-slate-800">
              <h2 className="text-sm font-extrabold text-white">
                {t.allClassesTitle} ({classes.length})
              </h2>
            </div>
            <div className="p-4">
              {classes.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-6">{t.noClasses}</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {classes.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-[#0e1422] border border-slate-800 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-sm font-bold text-white">{c.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {t.teacherPrefix} {c.teacherName}
                        </div>
                        {c.description && <div className="text-[11px] text-slate-500 mt-0.5">{c.description}</div>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 text-xs font-bold">
                          🎓 {c.studentsCount} {t.studentsShort}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteClass(c)}
                          className="px-2 py-1 rounded bg-red-500/15 hover:bg-red-500/30 text-red-300 border border-red-500/30 text-xs cursor-pointer"
                        >
                          {t.btnDel}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: STUDENTS & CLASS ASSIGNMENT */}
      {activeTab === "students" && (
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-5">
          {/* Quick Register Student with Class */}
          <section className="p-5 rounded-2xl bg-[#131b2e]/90 border border-slate-800 shadow-xl h-fit">
            <h2 className="text-sm font-extrabold text-white mb-3">{t.addStudentTitle}</h2>
            <form onSubmit={handleCreateStudent} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">{t.studentClassLabel}</label>
                <select
                  value={stuClassId}
                  onChange={(e) => setStuClassId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-sky-400"
                >
                  <option value="">{t.noClass}</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.teacherName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">{t.fullName}</label>
                <input
                  type="text"
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  placeholder="Иван Петров"
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white outline-none focus:border-sky-400"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">{t.username}</label>
                <input
                  type="text"
                  value={stuUser}
                  onChange={(e) => setStuUser(e.target.value)}
                  placeholder="ivan.7a"
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white font-mono outline-none focus:border-sky-400"
                  required
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300">{t.password}</label>
                  <button
                    type="button"
                    onClick={() => setStuPass(generatePassword(6))}
                    className="text-[11px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    {t.generate}
                  </button>
                </div>
                <input
                  type="text"
                  value={stuPass}
                  onChange={(e) => setStuPass(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-3 py-2 rounded-xl bg-[#090d16] border border-slate-700 text-xs text-white font-mono outline-none focus:border-sky-400"
                  required
                />
              </div>
              {stuError && (
                <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold">
                  ⚠️ {stuError}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-sky-600 to-blue-600 hover:brightness-110 shadow cursor-pointer"
              >
                {t.addStudentBtn}
              </button>
            </form>
          </section>

          {/* Students Class Assignment Table + Bulk Action Bar */}
          <section className="rounded-2xl bg-[#131b2e]/90 border border-slate-800 overflow-hidden shadow-xl">
            <div className="px-5 py-3.5 bg-[#1a243d]/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              <h2 className="text-sm font-extrabold text-white">
                {t.assignSectionTitle} ({filteredStudents.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder={t.searchPh}
                  className="px-3 py-1 rounded-lg bg-[#090d16] border border-slate-700 text-xs text-white placeholder-slate-500 outline-none focus:border-sky-400 w-44"
                />
                <select
                  value={studentFilter}
                  onChange={(e) => setStudentFilter(e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-[#090d16] border border-slate-700 text-xs text-slate-200"
                >
                  <option value="all">{t.filterAll}</option>
                  <option value="none">{t.filterUnassigned}</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bulk Assign Bar (when 1+ students checked) */}
            {selectedStudentIds.size > 0 && (
              <div className="px-5 py-2.5 bg-indigo-600/20 border-b border-indigo-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-indigo-200">{t.bulkSelected(selectedStudentIds.size)}</span>
                <div className="flex items-center gap-2">
                  <select
                    value={bulkClassId}
                    onChange={(e) => setBulkClassId(e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-[#090d16] border border-indigo-400/50 text-xs text-white"
                  >
                    <option value="">{t.noClass}</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleBulkAssignClass}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                  >
                    {t.bulkApplyBtn}
                  </button>
                </div>
              </div>
            )}

            <div className="p-4 overflow-x-auto">
              {filteredStudents.length === 0 ? (
                <div className="text-xs text-slate-400 text-center py-6">{t.noStudents}</div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-2 w-7">
                        <input
                          type="checkbox"
                          checked={
                            filteredStudents.length > 0 &&
                            filteredStudents.every((s) => selectedStudentIds.has(s.id))
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedStudentIds(new Set(filteredStudents.map((s) => s.id)));
                            } else {
                              setSelectedStudentIds(new Set());
                            }
                          }}
                          className="cursor-pointer"
                        />
                      </th>
                      <th className="py-2 pr-3">{t.colName}</th>
                      <th className="py-2 pr-3">{t.colLogin}</th>
                      <th className="py-2 pr-3">{t.colClassAssign}</th>
                      <th className="py-2 text-right">{t.colProgress}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((s) => (
                      <tr key={s.id} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                        <td className="py-2.5 pr-2">
                          <input
                            type="checkbox"
                            checked={selectedStudentIds.has(s.id)}
                            onChange={() => toggleSelectStudent(s.id)}
                            className="cursor-pointer"
                          />
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-white">{s.fullName}</td>
                        <td className="py-2.5 pr-3 font-mono text-sky-300">{s.username}</td>
                        <td className="py-2.5 pr-3">
                          <select
                            value={s.classId || ""}
                            onChange={(e) => handleAssignClassToStudent(s, e.target.value)}
                            className="bg-[#090d16] border border-emerald-500/40 rounded-lg px-2.5 py-1 text-xs font-semibold text-white outline-none focus:border-emerald-400 cursor-pointer"
                          >
                            <option value="">{t.noClass}</option>
                            {classes.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name} ({c.teacherName})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-2.5 text-right font-bold text-amber-300 whitespace-nowrap">
                          ⭐ {s.totalStars} ({s.solvedLevels})
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
