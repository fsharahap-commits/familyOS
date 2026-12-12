# Family OS — versi web (PWA)

Aplikasi manajemen rumah untuk keluarga: budget, reminder tagihan, kalender, tantangan keluarga, kalkulator KPR.
Berjalan di browser HP dan bisa dipasang ke layar utama seperti aplikasi biasa.

**Stack:** Next.js 16 · React 19 · TypeScript · Supabase (database + login) · Vercel (hosting).

## Fitur versi ini
- Login email + kata sandi, satu "rumah" per keluarga, undang anggota dengan kode (orang tua / anak).
- **Beranda:** sisa budget, aksi cepat, agenda hari ini, "Perlu perhatian" (tagihan terlambat/7 hari ke depan), tantangan + check-in.
- **Tambah cepat (+):** ketik seperti chat — `bakso 35rb` → pengeluaran, `bayar PLN tgl 20` → reminder.
- **Budget:** ring pemakaian, grafik 7 hari, batas per kategori (tombol −/+), hapus transaksi dengan "Urungkan".
- **Kalender:** strip 14 hari, filter per anggota, tandai selesai. Tagihan yang ditandai lunas otomatis tercatat di Budget.
- **KPR:** fixed→floating, fixed penuh, flat, plus rasio cicilan (DSR). Khusus orang tua.
- Sinkron realtime antar-HP, mode gelap, data keuangan tersembunyi untuk akun anak (dijaga di database lewat RLS).

## Setup (sekali saja)
1. **Supabase** → buka project → *SQL Editor* → *New query* → tempel isi `supabase/schema.sql` → *Run*.
2. **Supabase** → *Authentication → URL Configuration* → isi *Site URL* dengan alamat Vercel (mis. `https://familyos.vercel.app`).
   Agar tidak perlu konfirmasi email saat uji coba: *Authentication → Sign In / Providers → Email* → matikan *Confirm email*.
3. **Vercel** → *Add New Project* → import repo ini → di *Environment Variables* isi:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL (Supabase → *Project Settings → API*)
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon / publishable key
   
   Lalu *Deploy*. Setiap `git push` ke `main` otomatis deploy ulang.

> Jangan pernah memasukkan **service_role key** atau password database ke aplikasi ini.

## Jalankan di laptop (opsional)
```bash
npm install
copy .env.example .env.local   # Windows; isi kedua nilainya
npm run dev                     # buka http://localhost:3000
```

## Struktur
```
src/app/            halaman (login, onboarding, beranda, budget, kalender, lainnya, kpr)
src/components/     Icon (37 ikon duotone), AddSheet, komponen UI
src/lib/            family.tsx (data + realtime), parser, kpr, format, categories, supabase
supabase/schema.sql tabel, RLS, fungsi create/join household, realtime
```

## Berikutnya (belum dibuat)
Utang piutang, aset & investasi, rumah & kendaraan, Berdua, asisten AI, jurnal, dokumen, notifikasi push.
