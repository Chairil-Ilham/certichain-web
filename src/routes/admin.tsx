import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  FileCheck2,
  Ban,
  Files,
  Eye,
  ShieldCheck,
  Database,
  Link2,
  Download,
  LoaderCircle,
  LogIn,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DashboardLayout } from "@/components/certichain/shell";
import {
  CertificateDetail,
  Status,
  downloadCertificate,
} from "@/components/certichain/certificate-detail";
import {
  useCertificates,
  dateLabel,
  certificateInputSchema,
  type Certificate,
  type CertificateInput,
} from "@/services/certificates";
import { useAuth, canUseAdmin } from "@/services/auth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Dashboard Admin — CertiChain" },
      {
        name: "description",
        content: "Terbitkan dan kelola sertifikat akademik dummy Universitas Nusantara.",
      },
      { property: "og:title", content: "Dashboard Admin — CertiChain" },
      {
        property: "og:description",
        content: "Manajemen penerbitan dan pencabutan sertifikat akademik simulasi.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Admin,
});
function Admin() {
  const { certificates, issue, revoke } = useCertificates();
  const { session, ready, students, addStudent } = useAuth();
  const [studentChoice, setStudentChoice] = useState("");
  const [studentFields, setStudentFields] = useState({ name: "", nim: "", program: "" });
  const [form, setForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [selected, setSelected] = useState<Certificate>();
  const [revoking, setRevoking] = useState<Certificate>();
  const shown = certificates.filter(
    (c) =>
      (filter === "ALL" || c.status === filter) &&
      `${c.id} ${c.name} ${c.nim} ${c.degree}`.toLowerCase().includes(search.toLowerCase()),
  );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || !canUseAdmin(session)) return;
    const data = new FormData(e.currentTarget);
    const input: CertificateInput = {
      name: String(data.get("name")).trim(),
      nim: String(data.get("nim")).trim(),
      program: String(data.get("program")).trim(),
      degree: String(data.get("degree")).trim(),
      graduationDate: String(data.get("graduationDate")),
    };
    const parsed = certificateInputSchema.safeParse(input);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Lengkapi seluruh data sertifikat");
      return;
    }
    setBusy(true);
    try {
      const c = await issue(parsed.data);
      if (studentChoice === "manual") addStudent(parsed.data);
      setForm(false);
      setSelected(c);
      toast.success(`${c.id} berhasil diterbitkan dalam simulasi`, {
        description: <span className="break-all font-mono">SHA-256: {c.hash}</span>,
        duration: 8000,
      });
    } catch {
      toast.error("Sertifikat gagal diterbitkan. Silakan coba kembali.");
    } finally {
      setBusy(false);
    }
  }
  if (!ready) return <main className="container-wide min-h-[600px] py-16"><LoaderCircle className="animate-spin text-primary" aria-label="Memuat akun demo"/></main>;
  if (!canUseAdmin(session)) return <main className="container-wide min-h-[600px] py-16"><section className="panel mx-auto max-w-lg p-7"><div className="icon-tile mb-5"><ShieldCheck size={23}/></div><h1 className="page-title">Masuk sebagai Admin Kampus</h1><p className="my-5 text-sm leading-7 text-muted-foreground">Pengelolaan dan penerbitan sertifikat tersedia untuk akun Admin Demo. Akun mahasiswa tetap dapat membuka portofolio dan verifikasi publik.</p><Button asChild><Link to="/login"><LogIn/>Login Admin</Link></Button><p className="mt-5 text-[11px] text-info">Simulasi lokal · Bukan kontrol akses kampus nyata.</p></section></main>;
  return (
    <DashboardLayout role="admin">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="section-label mb-2">Workspace / Admin Kampus</p>
          <h1 className="page-title">Manajemen Sertifikat</h1>
          <p className="mt-2 text-xs text-muted-foreground">
            Kelola kredensial akademik Universitas Nusantara.
          </p>
        </div>
        <Button onClick={() => { setStudentChoice(""); setStudentFields({ name: "", nim: "", program: "" }); setForm(true); }}>
          <Plus />
          Terbitkan Sertifikat
        </Button>
      </div>
      <div className="my-7 grid grid-cols-3 gap-3">
        {[
          { label: "Total Sertifikat", value: certificates.length, icon: Files },
          {
            label: "Sertifikat Valid",
            value: certificates.filter((c) => c.status === "VALID").length,
            icon: FileCheck2,
          },
          {
            label: "Dicabut",
            value: certificates.filter((c) => c.status === "REVOKED").length,
            icon: Ban,
          },
        ].map(({ icon: Icon, ...s }) => (
          <div className="panel p-4 sm:p-5" key={s.label}>
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground sm:text-xs">{s.label}</p>
              <Icon size={16} className="hidden text-primary sm:block" />
            </div>
            <p className="mt-3 text-3xl font-bold">{s.value.toString().padStart(2, "0")}</p>
            <p className="mt-2 hidden text-[10px] text-muted-foreground sm:block">
              Solana Devnet · Simulasi
            </p>
          </div>
        ))}
      </div>
      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
          <h2 className="text-sm font-bold">
            Daftar Sertifikat{" "}
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              ({certificates.length})
            </span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-3.5 text-muted-foreground" />
              <input
                aria-label="Cari sertifikat"
                className="search-input pl-9"
                placeholder="Cari nama atau ID sertifikat..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <label className="field">
              <span className="sr-only">Filter status</span>
              <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="ALL">Semua Status</option>
                <option value="VALID">VALID</option>
                <option value="REVOKED">REVOKED</option>
              </select>
            </label>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Certificate ID</th>
                <th>Mahasiswa · Off-Chain</th>
                <th>Kegiatan / Gelar</th>
                <th>Tanggal</th>
                <th>Status · On-Chain</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((c) => (
                <tr key={c.id}>
                  <td className="font-mono text-primary">{c.id}</td>
                  <td>
                    <p className="font-semibold">{c.name}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {c.nim} · {c.program}
                    </p>
                  </td>
                  <td className="max-w-48 whitespace-normal">{c.degree}</td>
                  <td className="text-muted-foreground">{dateLabel(c.graduationDate)}</td>
                  <td>
                    <Status status={c.status} />
                  </td>
                  <td>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Detail ${c.id}`}
                        aria-label={`Detail ${c.id}`}
                        onClick={() => setSelected(c)}
                      >
                        <Eye />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={`Cabut ${c.id}`}
                        aria-label={`Cabut ${c.id}`}
                        disabled={c.status === "REVOKED"}
                        onClick={() => setRevoking(c)}
                      >
                        <Ban className="text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && (
          <div className="py-14 text-center">
            <Files className="mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm font-semibold">Tidak ada sertifikat ditemukan</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Coba nama, ID, atau status lainnya.
            </p>
          </div>
        )}
        <div className="flex items-center gap-2 border-t p-4 text-[10px] text-muted-foreground">
          <ShieldCheck size={13} />
          Data dummy · Bukti integritas dan transaksi hanya simulasi.
        </div>
      </section>
      <Dialog open={form} onOpenChange={setForm}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogTitle>Terbitkan Sertifikat</DialogTitle>
          <DialogDescription>Universitas Nusantara · Penerbitan simulasi</DialogDescription>
          <form onSubmit={submit} className="space-y-4">
            <p className="flex items-center gap-2 rounded bg-info-soft p-3 text-xs text-info">
              <Database size={15} />
              Data Off-Chain · Gunakan data dummy saja
            </p>
            <label className="field">Pilih Mahasiswa Terdaftar
              <select required value={studentChoice} disabled={busy} onChange={e => {
                const choice = e.target.value;
                setStudentChoice(choice);
                const student = students.find(s => s.nim === choice);
                setStudentFields(student ? { name: student.name, nim: student.nim, program: student.program } : { name: "", nim: "", program: "" });
              }}>
                <option value="">Pilih mahasiswa</option>
                {students.map(s => <option key={s.nim} value={s.nim}>{s.name} · {s.nim}</option>)}
                <option value="manual">+ Input Mahasiswa Baru (Manual)</option>
              </select>
            </label>
            {[
              { name: "name", label: "Nama Mahasiswa", placeholder: "Contoh: Bima Saputra" },
              { name: "nim", label: "NIM", placeholder: "Contoh: 2021010001" },
              {
                name: "program",
                label: "Program Studi",
                placeholder: "Contoh: Teknik Informatika",
              },
              {
                name: "degree",
                label: "Nama Kegiatan / Gelar",
                placeholder: "Contoh: Sarjana Komputer",
              },
              { name: "graduationDate", label: "Tanggal Lulus", type: "date" },
            ].map((f) => (
              <label className="field" key={f.name}>
                {f.label}
                <input
                  name={f.name}
                  type={f.type ?? "text"}
                  placeholder={f.placeholder}
                  required
                  maxLength={120}
                  disabled={busy}
                  {...(f.name === "name" || f.name === "nim" || f.name === "program" ? {
                    value: studentFields[f.name],
                    onChange: (event: React.ChangeEvent<HTMLInputElement>) => setStudentFields(previous => ({ ...previous, [f.name]: event.target.value })),
                  } : {})}
                />
              </label>
            ))}
            <p className="flex items-center gap-2 text-[10px] leading-5 text-primary">
              <Link2 size={14} />
              Certificate ID, hash SHA-256, dan QR Code dibuat otomatis.
            </p>
            <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                onClick={() => setForm(false)}
              >
                Batal
              </Button>
              <Button
                disabled={busy}
                type="submit"
                className="h-auto min-h-9 w-full whitespace-normal px-3 py-2 text-xs leading-4 sm:w-auto sm:px-4 sm:text-sm"
              >
                {busy ? <LoaderCircle className="animate-spin" /> : <Plus />}
                {busy ? "Menyimpan bukti hash ke Solana Devnet..." : "Terbitkan Sertifikat"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!selected}
        onOpenChange={(v) => {
          if (!v) setSelected(undefined);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          <DialogTitle>Detail Sertifikat · {selected?.id}</DialogTitle>
          <DialogDescription>Informasi akademik dan bukti integritas.</DialogDescription>
          {selected && (
            <>
              <CertificateDetail
                certificate={certificates.find((c) => c.id === selected.id) ?? selected}
              />
              <Button variant="outline" onClick={() => downloadCertificate(selected)}>
                <Download />
                Unduh Kartu Sertifikat
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!revoking}
        onOpenChange={(v) => {
          if (!v) setRevoking(undefined);
        }}
      >
        <DialogContent>
          <DialogTitle>Cabut {revoking?.id}?</DialogTitle>
          <DialogDescription>
            Sertifikat milik {revoking?.name} akan berstatus REVOKED. Bukti penerbitan tetap
            tersimpan dalam audit trail simulasi. Tindakan ini tidak dapat dibatalkan.
          </DialogDescription>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRevoking(undefined)}>
              Batal
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (!revoking) return;
                revoke(revoking.id);
                toast.success(`${revoking.id} dicabut. Audit trail diperbarui.`);
                setRevoking(undefined);
              }}
            >
              <Ban />
              Cabut Sertifikat
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
