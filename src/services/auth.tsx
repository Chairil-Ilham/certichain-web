import { createContext, useContext, type ReactNode } from "react";
import { z } from "zod";
import { useLocalDemoState } from "./local-demo";

export const STUDENTS_KEY = "certichain_students";
export const SESSION_KEY = "certichain_session";
const studentSchema = z.object({
  name: z.string().trim().min(1).max(120),
  nim: z.string().trim().min(1).max(120),
  program: z.string().trim().min(1).max(120),
});
export type StudentProfile = z.infer<typeof studentSchema>;
const studentsSchema = z.array(studentSchema).refine(students => new Set(students.map(s => s.nim)).size === students.length);
const sessionSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("admin") }),
  z.object({ role: z.literal("student"), nim: z.string().min(1) }),
]).nullable();
export type DemoSession = z.infer<typeof sessionSchema>;
export const initialStudents: StudentProfile[] = [
  { name: "Aditya Pratama", nim: "2021010001", program: "Teknik Informatika" },
  { name: "Nadia Putri", nim: "2021010002", program: "Sistem Informasi" },
  { name: "Chairil Ilham", nim: "171717", program: "Teknik Informatika" },
  { name: "Bima Saputra", nim: "2021010003", program: "Teknik Informatika" },
];

export function isDemoAdmin(email: string, password: string) {
  // Public demo credentials only; this does NOT grant backend or wallet privileges.
  return email.trim().toLowerCase() === "admin@nusantara.ac.id" && password === "admin123";
}
export function canUseAdmin(session: DemoSession) { return session?.role === "admin"; }
export function registerStudent(students: StudentProfile[], input: StudentProfile) {
  const student = studentSchema.parse(input);
  return students.some(s => s.nim === student.nim) ? students : [...students, student];
}
export function certificatesForStudent<T extends { nim: string }>(certificates: T[], student: StudentProfile) {
  return certificates.filter(c => c.nim.trim() === student.nim);
}

type AuthStore = {
  students: StudentProfile[];
  session: DemoSession;
  ready: boolean;
  activeStudent: StudentProfile | undefined;
  loginAdmin: (email: string, password: string) => boolean;
  loginStudent: (nim: string) => boolean;
  logout: () => void;
  addStudent: (student: StudentProfile) => void;
};
const AuthContext = createContext<AuthStore | undefined>(undefined);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [students, setStudents, studentsReady] = useLocalDemoState(STUDENTS_KEY, studentsSchema, initialStudents);
  const [session, setSession, sessionReady] = useLocalDemoState<DemoSession>(SESSION_KEY, sessionSchema, null);
  const activeStudent = session?.role === "student" ? students.find(s => s.nim === session.nim) : undefined;
  function loginAdmin(email: string, password: string) {
    if (!isDemoAdmin(email, password)) return false;
    setSession({ role: "admin" });
    return true;
  }
  function loginStudent(nim: string) {
    const student = students.find(s => s.nim === nim.trim());
    if (!student) return false;
    setSession({ role: "student", nim: student.nim });
    return true;
  }
  return <AuthContext.Provider value={{ students, session, activeStudent, ready: studentsReady && sessionReady, loginAdmin, loginStudent, logout: () => setSession(null), addStudent: student => setStudents(previous => registerStudent(previous, student)) }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const store = useContext(AuthContext);
  if (!store) throw new Error("AuthProvider required");
  return store;
}