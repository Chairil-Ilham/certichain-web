import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Building2, GraduationCap, LogIn, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/services/auth";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Masuk Akun Demo — CertiChain" },
    { name: "description", content: "Masuk sebagai admin kampus atau mahasiswa untuk mencoba sertifikat akademik CertiChain dengan data dummy." },
    { property: "og:title", content: "Masuk Akun Demo — CertiChain" },
    { property: "og:description", content: "Akun simulasi admin kampus dan mahasiswa Universitas Nusantara." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Login,
});
function Login() {
  const { students, ready, loginAdmin, loginStudent } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"admin" | "student">("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nim, setNim] = useState("");
  const [error, setError] = useState("");
  function adminLogin(event?: FormEvent) {
    event?.preventDefault();
    const valid = event ? loginAdmin(email, password) : loginAdmin("admin@nusantara.ac.id", "admin123");
    if (!valid) { setError("Email atau password demo tidak sesuai."); return; }
    void navigate({ to: "/admin" });
  }
  function studentLogin(event: FormEvent) {
    event.preventDefault();
    if (!loginStudent(nim)) { setError("NIM belum terdaftar. Pilih akun mahasiswa yang tersedia."); return; }
    void navigate({ to: "/mahasiswa" });
  }
  return <main className="container-wide min-h-[650px] py-12 sm:py-16"><div className="mx-auto max-w-lg">
    <div className="icon-tile mb-5"><LogIn size={23}/></div><p className="section-label mb-2">Universitas Nusantara</p><h1 className="page-title">Masuk ke CertiChain</h1>
    <p className="mt-4 flex items-center gap-2 text-xs leading-6 text-info"><FlaskConical size={16} className="shrink-0"/>Akun demo lokal · Bukan autentikasi atau otorisasi kampus nyata.</p>
    <div role="tablist" aria-label="Jenis akun" className="my-7 grid grid-cols-2 gap-2 border-b pb-3">
      <Button role="tab" aria-selected={tab === "admin"} aria-controls="login-panel" variant={tab === "admin" ? "default" : "outline"} className="h-auto min-h-11 whitespace-normal text-xs" onClick={() => { setTab("admin"); setError(""); }}><Building2/>Login Admin Kampus</Button>
      <Button role="tab" aria-selected={tab === "student"} aria-controls="login-panel" variant={tab === "student" ? "default" : "outline"} className="h-auto min-h-11 whitespace-normal text-xs" onClick={() => { setTab("student"); setError(""); }}><GraduationCap/>Login Mahasiswa</Button>
    </div>
    <div role="tabpanel" id="login-panel" aria-label={tab === "admin" ? "Login Admin Kampus" : "Login Mahasiswa"}>
      {tab === "admin" ? <form onSubmit={adminLogin} className="space-y-4">
        <label className="field">Email<input type="email" autoComplete="off" required value={email} onChange={e => setEmail(e.target.value)}/></label>
        <label className="field">Password<input type="password" autoComplete="off" required value={password} onChange={e => setPassword(e.target.value)}/></label>
        <Button type="submit" disabled={!ready} className="w-full"><LogIn/>Masuk Admin</Button>
        <div className="border-t pt-4"><Button type="button" variant="outline" disabled={!ready} className="w-full" onClick={() => adminLogin()}><Building2/>Masuk sebagai Admin Demo</Button></div>
      </form> : <form onSubmit={studentLogin} className="space-y-4">
        <label className="field">Pilih Akun Mahasiswa<select value={students.some(s => s.nim === nim) ? nim : ""} onChange={e => { setNim(e.target.value); setError(""); }}><option value="">Pilih mahasiswa</option>{students.map(s => <option key={s.nim} value={s.nim}>{s.name} · {s.nim}</option>)}</select></label>
        <label className="field">NIM<input required value={nim} onChange={e => setNim(e.target.value)} placeholder="171717 atau 2021010001" maxLength={120}/></label>
        <Button type="submit" disabled={!ready} className="w-full"><LogIn/>Masuk Mahasiswa</Button>
      </form>}
      {error && <p role="alert" className="mt-4 text-xs leading-6 text-destructive">{error}</p>}
    </div>
  </div></main>;
}