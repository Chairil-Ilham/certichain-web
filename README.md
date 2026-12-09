# CertiChain — Sistem Verifikasi Sertifikat Akademik Berbasis Solana & AI

**CertiChain** adalah prototipe aplikasi Web3 untuk penerbitan, pengelolaan, dan verifikasi kredensial akademik yang menggabungkan integrasi blockchain **Solana Devnet** (Anchor Smart Contract & Phantom Wallet) dengan asisten kecerdasan buatan berbasis **Groq (`openai/gpt-oss-20b`)** menggunakan arsitektur **RAG Lokal** dan **AI Agent**.

Prinsip utama arsitektur sistem ini: **AI membantu menjelaskan pedoman dan bukti, blockchain menjamin integritas data, dan manusia tetap memegang keputusan akhir.**

---

## Fitur Utama

1. **Autentikasi Simulasi Berbasis Peran (`/login`)**
   * Mendukung sesi login sebagai **Admin Kampus** maupun **Mahasiswa** yang tersimpan secara lokal di perangkat (`localStorage`).
2. **Manajemen & Penerbitan Sertifikat (`/admin`)**
   * Pemilihan mahasiswa terdaftar melalui dropdown maupun penambahan data mahasiswa baru secara otomatis.
   * Perhitungan sidik jari digital dokumen (**SHA-256**) secara lokal di browser.
   * Pencatatan bukti integritas (`certificate_id`, `document_hash`, `issuer_id`, status, dan timestamp) ke jaringan **Solana Devnet** melalui tanda tangan **Phantom Wallet**.
   * Manajemen status sertifikat (`VALID` dan `REVOKED`).
3. **Portofolio Sertifikat Mahasiswa (`/mahasiswa`)**
   * Sinkronisasi otomatis daftar sertifikat yang diterbitkan oleh Admin untuk masing-masing mahasiswa berdasarkan NIM, dilengkapi pratinjau detail transaksi Devnet dan **QR Code** verifikasi.
4. **Verifikasi Publik & Asisten AI (`/verifikasi`)**
   * **Verifikasi Mandiri:** Pencarian kode sertifikat, pemindaian QR Code, serta pencocokan hash file dokumen secara lokal di browser tanpa mengunggah file ke server.
   * **Tanya Asisten AI (RAG Lokal):** Menjawab pertanyaan seputar pedoman verifikasi dan audit sertifikat berdasarkan basis pengetahuan lokal (`server/data/pengetahuan-lokal.json`) dengan menyertakan referensi catatan (`[CC-01]` – `[CC-06]`), serta menolak pertanyaan di luar konteks tanpa memanggil API LLM.
   * **Analisis Bukti AI (AI Agent):** Agen AI dengan kemampuan *tool calling* (`cek_bukti_onchain` dan `cari_pengetahuan_lokal`) yang membaca status akun PDA langsung dari Solana Devnet secara *read-only* dan menampilkan jejak pemanggilan *tool* secara transparan.

---

## Arsitektur & Teknologi

* **Frontend:** React, TypeScript, Vite, Tailwind CSS, TanStack Router
* **Blockchain & Wallet:** Solana Devnet, `@solana/web3.js`, `@coral-xyz/anchor`, Phantom Wallet (`window.phantom.solana`)
* **Smart Contract (Program ID):** `CNbdXL4d1RLTGpLuaEYzcebuErmQ6K7hP1yAWzukcEKg` (PDA seed: `["sertifikat", certificate_id]`)
* **Backend AI:** Node.js, Express 5 (`127.0.0.1:3001`), `groq-sdk`
* **Model AI:** `openai/gpt-oss-20b` (Groq Production Model)

---

## Struktur Direktori Utama

```text
certichain-web/
├── server/
│   ├── data/
│   │   └── pengetahuan-lokal.json   # Basis pengetahuan lokal untuk RAG (CC-01 s.d. CC-06)
│   ├── agent.mjs                    # Modul AI Agent & tool pembaca akun PDA Solana Devnet
│   ├── index.mjs                    # Server Express API (/api/tanya, /api/tanya-rag, /api/agent)
│   ├── rag.mjs                      # Mesin pencarian kata kunci & penyusun konteks RAG
│   └── .env.example                 # Contoh konfigurasi environment variable Groq
├── src/
│   ├── components/certichain/       # Komponen UI (TanyaAI, CekKeaslianAI, modal penerbitan, QR)
│   ├── idl/certichain.json          # File IDL Smart Contract Anchor
│   ├── routes/                      # Halaman aplikasi (beranda, login, admin, mahasiswa, verifikasi)
│   └── services/                    # Layanan koneksi Phantom/Solana, manajemen sertifikat, & auth
└── vite.config.ts                   # Konfigurasi Vite & proxy /api ke port 3001
```

---

## Cara Menjalankan Proyek Secara Lokal

### Prasyarat
* **Node.js** versi `20.6` atau lebih baru
* Ekstensi browser **Phantom Wallet** yang diatur ke **Mode Testnet / Solana Devnet** dengan saldo Devnet SOL
* **API Key Groq** dari [console.groq.com](https://console.groq.com)

### 1. Clone Repository & Instal Dependensi
```bash
git clone https://github.com/Chairil-Ilham/certichain-web.git
cd certichain-web
npm install --legacy-peer-deps
```

### 2. Konfigurasi API Key Groq
Buat file `server/.env` di dalam folder `server/` (file ini sudah dikecualikan di `.gitignore` agar kunci tetap aman):
```env
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 3. Jalankan Backend AI & Frontend Web
Buka **dua terminal** terpisah di dalam folder proyek:

* **Terminal 1 — Menjalankan Server Backend AI (Port 3001):**
  ```bash
  npm run server
  ```
* **Terminal 2 — Menjalankan Aplikasi Web Frontend (Port 8080):**
  ```bash
  npm run dev
  ```

Buka aplikasi di browser melalui `http://localhost:8080`.

---

## Keamanan & Privasi

* **Kerahasiaan API Key:** `GROQ_API_KEY` hanya disimpan pada `server/.env` di sisi backend dan tidak pernah terekspos ke bundel kode frontend.
* **Otorisasi Transaksi:** Backend Express beroperasi tanpa *wallet* maupun *private key* (*read-only*). Seluruh transaksi pencatatan sertifikat ke blockchain wajib ditandatangani langsung oleh pengguna melalui Phantom Wallet.
* **Privasi Dokumen:** File sertifikat yang diunggah pada halaman verifikasi dihitung nilai hash SHA-256-nya langsung di browser pengguna; file fisik tidak dikirim ke server backend maupun ke layanan Groq AI.