export type UserRole = "admin" | "teacher" | "student";

export interface SchoolClass {
  id: string;
  name: string;
  description: string;
  teacherId: string;
  createdAt: string;
}

export interface UserRecord {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  classId: string | null;
  createdBy: string;
  createdAt: string;
  passwordSalt: string;
  passwordHash: string;
}

export interface SafeUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  classId: string | null;
  className?: string | null;
  createdBy: string;
  createdAt: string;
}

export interface AuthDatabase {
  sessionSecret: string;
  users: UserRecord[];
  classes: SchoolClass[];
}
