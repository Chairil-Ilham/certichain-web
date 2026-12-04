import { beforeEach, afterEach, describe, it, expect } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth, initialStudents, isDemoAdmin, canUseAdmin, registerStudent, certificatesForStudent, STUDENTS_KEY, SESSION_KEY } from "./auth";
import { initialCertificates } from "./certificates";

beforeEach(() => localStorage.clear());
afterEach(cleanup);
describe("Local account simulation rules", () => {
  it("starts with the four requested student profiles", () => {
    expect(initialStudents).toEqual([
      { name: "Aditya Pratama", nim: "2021010001", program: "Teknik Informatika" },
      { name: "Nadia Putri", nim: "2021010002", program: "Sistem Informasi" },
      { name: "Chairil Ilham", nim: "171717", program: "Teknik Informatika" },
      { name: "Bima Saputra", nim: "2021010003", program: "Teknik Informatika" },
    ]);
  });
  it("accepts only the requested admin demo credentials", () => {
    expect(isDemoAdmin("admin@nusantara.ac.id", "admin123")).toBe(true);
    expect(isDemoAdmin("student@nusantara.ac.id", "admin123")).toBe(false);
    expect(isDemoAdmin("admin@nusantara.ac.id", "wrong")).toBe(false);
  });
  it("gates the admin view for guests and students", () => {
    expect(canUseAdmin(null)).toBe(false);
    expect(canUseAdmin({ role: "student", nim: "171717" })).toBe(false);
    expect(canUseAdmin({ role: "admin" })).toBe(true);
  });
  it("stores Chairil's student session and restores it after reload without storing passwords", async () => {
    const first = renderHook(() => useAuth(), { wrapper: AuthProvider });
    await waitFor(() => expect(first.result.current.ready).toBe(true));
    act(() => { expect(first.result.current.loginStudent("171717")).toBe(true); });
    expect(JSON.parse(localStorage.getItem(SESSION_KEY) ?? "null")).toEqual({ role: "student", nim: "171717" });
    first.unmount();
    const second = renderHook(() => useAuth(), { wrapper: AuthProvider });
    await waitFor(() => expect(second.result.current.activeStudent?.name).toBe("Chairil Ilham"));
    act(() => second.result.current.logout());
    expect(localStorage.getItem(SESSION_KEY)).toBe("null");
  });
  it("rejects unknown NIMs", () => {
    const hook = renderHook(() => useAuth(), { wrapper: AuthProvider });
    act(() => { expect(hook.result.current.loginStudent("999999")).toBe(false); });
    expect(hook.result.current.session).toBeNull();
  });
  it("persists manually registered students without duplicating an existing NIM", async () => {
    const hook = renderHook(() => useAuth(), { wrapper: AuthProvider });
    const newStudent = { name: "Sinta Dummy", nim: "171718", program: "Sistem Informasi" };
    act(() => hook.result.current.addStudent(newStudent));
    await waitFor(() => expect(JSON.parse(localStorage.getItem(STUDENTS_KEY) ?? "[]")).toHaveLength(5));
    expect(registerStudent(hook.result.current.students, newStudent)).toHaveLength(5);
    hook.unmount();
    const restored = renderHook(() => useAuth(), { wrapper: AuthProvider });
    expect(restored.result.current.students.find(s => s.nim === "171718")).toEqual(newStudent);
  });
  it("selects Nadia's revoked certificate and Chairil's newly issued certificate by NIM", () => {
    const nadia = initialStudents.find(s => s.nim === "2021010002");
    const chairil = initialStudents.find(s => s.nim === "171717");
    const seed = initialCertificates[0];
    if (!nadia || !chairil || !seed) throw new Error("Missing fixture");
    expect(certificatesForStudent(initialCertificates, nadia).map(c => c.id)).toEqual(["CERT-003"]);
    const issued = { ...seed, ...chairil, id: "CERT-999" };
    expect(certificatesForStudent([...initialCertificates, issued], chairil).map(c => c.id)).toEqual(["CERT-999"]);
  });
});