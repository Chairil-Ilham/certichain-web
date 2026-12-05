import { CheckCircle2, Database, Link2, ShieldCheck, Download, QrCode, Copy, Check, LockKeyhole } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { dateLabel, verificationUrl, type Certificate } from "@/services/certificates";

export function Status({status}:{status:Certificate["status"]}) { return <span className={`status ${status==="REVOKED"?"revoked":""}`}><span className="h-1.5 w-1.5 rounded-full bg-current"/>{status}</span>; }
export function CertificateDetail({certificate:c}:{certificate:Certificate}) {
  const [copiedHash,setCopiedHash]=useState("");
  const [qrUrl,setQrUrl]=useState("");
  useEffect(()=>{setQrUrl(verificationUrl(c.id));},[c.id]);
  async function copyHash() {
    try { await navigator.clipboard.writeText(c.hash);setCopiedHash(c.hash);toast.success("Hash SHA-256 berhasil disalin"); }
    catch { toast.error("Hash tidak dapat disalin. Silakan salin teks hash secara manual."); }
  }
  return <div className="evidence">
    <section className="evidence-block personal" aria-label="Data Off-Chain - Database Kampus">
      <div className="evidence-heading"><div className="evidence-icon personal"><Database size={20}/></div><div><h3>Data Off-Chain - Database Kampus</h3><p>Data pribadi · Dummy</p></div></div>
      <dl>{[["Nama Mahasiswa",c.name],["NIM",c.nim],["Program Studi",c.program],["Gelar/Kegiatan",c.degree],["Tanggal Lulus",dateLabel(c.graduationDate)]].map(([k,v])=><div className="detail-row" key={k}><dt>{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
      <div className="evidence-privacy"><LockKeyhole size={15}/><span>Data pribadi tidak disimpan di blockchain.</span></div>
    </section>
    <section className="evidence-block" aria-label="Bukti Integritas On-Chain - Solana Devnet">
      <div className="evidence-heading"><div className="evidence-icon"><Link2 size={20}/></div><div><h3>Bukti Integritas On-Chain - Solana Devnet</h3><p>Bukti hash & status · Simulasi</p></div></div>
      <dl>
        <div className="detail-row"><dt>Certificate ID</dt><dd className="font-mono font-semibold text-primary">{c.id}</dd></div>
        <div className="detail-row"><dt className="flex items-center justify-between gap-2"><span>SHA-256 Document Hash</span><Button variant="ghost" size="icon" aria-label={`Salin hash ${c.id}`} title="Salin hash SHA-256" onClick={copyHash}>{copiedHash===c.hash?<Check className="text-primary"/>:<Copy/>}</Button></dt><dd className="evidence-hash font-mono">{c.hash}</dd></div>
        {[["Issuer ID",c.issuer],["Timestamp",`${dateLabel(c.timestamp)} · ${new Date(c.timestamp).toISOString().slice(11,19)} UTC`]].map(([k,v])=><div className="detail-row" key={k}><dt>{k}</dt><dd className="font-mono text-[11px]">{v}</dd></div>)}
        <div className="detail-row"><dt>Status</dt><dd><Status status={c.status}/></dd></div>
        <div className="detail-row"><dt>Tx Signature · Simulasi</dt><dd className="break-all font-mono text-[11px]">{c.transaction}</dd></div>
        {c.revokedAt&&<div className="detail-row"><dt>Audit trail · Dicabut pada</dt><dd>{dateLabel(c.revokedAt)} · {new Date(c.revokedAt).toISOString().slice(11,19)} UTC</dd></div>}
      </dl>
      <div className="evidence-qr">{qrUrl&&<QRCodeSVG value={qrUrl} size={112} marginSize={2} title={`QR verifikasi ${c.id}`}/>}<div><p className="flex items-center gap-2 text-xs font-semibold"><QrCode size={14}/>QR Verifikasi</p><p className="mt-2 font-mono text-[11px] text-primary">{c.id}</p><p className="mt-2 text-[10px] text-muted-foreground">Solana Devnet · Simulasi</p></div></div>
    </section>
  </div>;
}
export function QrDialog({certificate:c,open,onOpenChange}:{certificate:Certificate;open:boolean;onOpenChange:(v:boolean)=>void}) { const [url,setUrl]=useState("");useEffect(()=>{setUrl(verificationUrl(c.id));},[c.id]);return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-w-sm"><DialogTitle>QR Verifikasi Sertifikat</DialogTitle><DialogDescription>{c.id} · {c.name}</DialogDescription><div className="qr-wrapper">{url&&<QRCodeSVG value={url} size={220} marginSize={2}/>}</div><div className="text-center"><Status status={c.status}/><p className="mt-3 text-xs text-muted-foreground">Universitas Nusantara · Solana Devnet</p></div></DialogContent></Dialog>; }
export function downloadCertificate(c:Certificate) {
  const canvas=document.createElement("canvas");canvas.width=1400;canvas.height=1000;
  const ctx=canvas.getContext("2d");if(!ctx)return;
  const root=getComputedStyle(document.documentElement);
  ctx.fillStyle=root.getPropertyValue("--card");ctx.fillRect(0,0,1400,1000);
  ctx.strokeStyle=root.getPropertyValue("--primary");ctx.lineWidth=5;ctx.strokeRect(35,35,1330,930);
  ctx.fillStyle=root.getPropertyValue("--foreground");ctx.textAlign="center";
  const line=(text:string,y:number,size:number)=>{ctx.font=`${size}px sans-serif`;ctx.fillText(text,700,y,1250);};
  line("CertiChain · Universitas Nusantara",130,28);line("SERTIFIKAT AKADEMIK",250,48);line("Diberikan kepada",355,22);line(c.name,420,48);line(`${c.nim} · ${c.program}`,475,24);line(c.degree,565,32);line(`Tanggal lulus: ${dateLabel(c.graduationDate)}`,630,22);line(`${c.id} · ${c.status}`,735,28);line("DATA DUMMY · SIMULASI SOLANA DEVNET",800,18);line(c.hash,865,15);line(verificationUrl(c.id),920,17);
  const anchor=document.createElement("a");anchor.download=`${c.id}.png`;anchor.href=canvas.toDataURL("image/png");anchor.click();toast.success("Kartu sertifikat berhasil diunduh");
}
export function StudentCard({certificate:c}:{certificate:Certificate}) { const [qr,setQr]=useState(false);const [detail,setDetail]=useState(false);return <article className="certificate-preview"><div className="flex items-center justify-between"><div className="icon-tile"><ShieldCheck size={23}/></div><Status status={c.status}/></div><p className="section-label mt-6">Universitas Nusantara</p><h2 className="mt-2 text-lg font-bold">{c.degree}</h2><p className="mt-3 text-xs text-muted-foreground">{c.name} · {c.program}</p><div className="mt-5 flex justify-between border-t pt-4 text-[11px] text-muted-foreground"><span className="font-mono">{c.id}</span><span>{dateLabel(c.graduationDate)}</span></div><div className="mt-5 flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={()=>setQr(true)}><QrCode/>QR Code</Button><Button variant="outline" size="sm" onClick={()=>downloadCertificate(c)}><Download/>Unduh</Button><Button variant="ghost" size="sm" onClick={()=>setDetail(true)}><CheckCircle2/>Detail</Button></div><QrDialog certificate={c} open={qr} onOpenChange={setQr}/><Dialog open={detail} onOpenChange={setDetail}><DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto"><DialogTitle>Detail {c.id}</DialogTitle><DialogDescription>Data pribadi dan bukti integritas sertifikat.</DialogDescription><CertificateDetail certificate={c}/></DialogContent></Dialog></article>; }