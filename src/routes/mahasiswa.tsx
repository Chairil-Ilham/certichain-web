import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap, Files } from "lucide-react";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/certichain/shell";
import { StudentCard } from "@/components/certichain/certificate-detail";
import { useCertificates } from "@/services/certificates";
import { useAuth, certificatesForStudent } from "@/services/auth";
export const Route=createFileRoute("/mahasiswa")({head:()=>({meta:[{title:"Sertifikat Saya — CertiChain"},{name:"description",content:"Portofolio sertifikat akademik mahasiswa, unduhan kartu dan QR verifikasi."},{property:"og:title",content:"Sertifikat Saya — CertiChain"},{property:"og:description",content:"Pencapaian akademik dan QR verifikasi dalam satu portofolio."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary_large_image"}]}),component:Student});
function Student() {
  const { certificates } = useCertificates();
  const { students, activeStudent, ready } = useAuth();
  const [selectedNim, setSelectedNim] = useState("");
  const [status, setStatus] = useState("ALL");
  useEffect(() => { setSelectedNim(""); setStatus("ALL"); }, [activeStudent?.nim]);
  const student = students.find(s => s.nim === selectedNim) ?? activeStudent ?? students[0];
  const owned = student ? certificatesForStudent(certificates, student) : [];
  const shown = owned.filter(c => status === "ALL" || c.status === status);
  return <DashboardLayout role="student">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="section-label mb-2">Workspace / Mahasiswa</p><h1 className="page-title">Sertifikat Saya</h1></div><label className="field w-full sm:max-w-xs">Lihat Portofolio Mahasiswa<select disabled={!ready} value={student?.nim ?? ""} onChange={e => { setSelectedNim(e.target.value); setStatus("ALL"); }}>{students.map(s => <option key={s.nim} value={s.nim}>{s.name} · {s.nim}</option>)}</select></label></div>
    <div className="my-7 flex flex-wrap items-center justify-between gap-4 border-y py-5"><div className="flex min-w-0 items-center gap-3"><div className="icon-tile blue shrink-0"><GraduationCap size={23}/></div><div className="min-w-0"><p className="break-words text-sm font-bold">{student?.name ?? "Mahasiswa"} <span className="ml-2 text-[9px] font-normal text-info">OFF-CHAIN · DUMMY</span></p><p className="mt-1 break-words text-xs text-muted-foreground">{student?.nim} · {student?.program}</p></div></div><div className="text-xs text-muted-foreground"><span className="text-xl font-bold text-primary">{owned.length}</span> sertifikat akademik</div></div>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-bold">Portofolio Akademik</h2><label className="field"><span className="sr-only">Filter sertifikat saya</span><select value={status} onChange={e => setStatus(e.target.value)}><option value="ALL">Semua Status</option><option value="VALID">VALID</option><option value="REVOKED">REVOKED</option></select></label></div>
    <div className="grid gap-5 xl:grid-cols-2">{shown.map(c => <StudentCard certificate={c} key={c.id}/>)}</div>
    {shown.length === 0 && <div className="py-20 text-center"><Files size={35} className="mx-auto mb-4 text-muted-foreground"/><h2 className="text-sm font-bold">Belum ada sertifikat</h2><p className="mt-2 text-xs text-muted-foreground">Tidak ada sertifikat dengan status yang dipilih untuk {student?.name}.</p></div>}
  </DashboardLayout>;
}