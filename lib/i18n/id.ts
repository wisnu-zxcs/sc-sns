import type { Messages } from "./en";

export const id: Messages = {
  app: { name: "Specified Nihon-go Skills", short: "SNS", tagline: "Jalur belajar pribadi berbasis penguasaan menuju JLPT N4, JFT-Basic A2, dan SSW Pengolahan Makanan." },
  nav: { dashboard: "Dasbor", learn: "Belajar", curriculum: "Kurikulum", review: "Ulasan", exams: "Pusat Ujian", ssw: "Pusat SSW", progress: "Kemajuan", settings: "Pengaturan", more: "Lainnya", main: "Navigasi utama" },
  welcome: { cta: "Masuk untuk melanjutkan" },
  signIn: {
    title: "Masuk", note: "Aplikasi ini bersifat pribadi. Hanya pemiliknya yang dapat masuk.", google: "Lanjutkan dengan Google",
    errors: {
      not_configured: "Fitur masuk belum disiapkan. Tambahkan variabel lingkungan yang tercantum di README, lalu deploy ulang.",
      wrong_email: "Akun Google ini tidak diizinkan menggunakan SNS.",
      unverified: "Email akun ini belum diverifikasi.",
      wrong_provider: "Masuklah dengan Google. Akun dengan kata sandi tidak diterima.",
      sign_in_failed: "Masuk dengan Google gagal dimulai. Coba lagi.",
    },
    signOutFirst: "Keluar dan gunakan akun lain",
  },
  common: { signOut: "Keluar", loading: "Memuat…", errorTitle: "Terjadi kesalahan", errorBody: "Halaman tidak dapat dimuat. Data Anda tidak berubah.", retry: "Coba lagi", notFound: "Halaman ini tidak ada.", home: "Ke dasbor", skip: "Lompat ke konten" },
  dashboard: {
    title: "Dasbor", greeting: "Selamat datang", target: "Target belajar harian", minutes: "menit",
    mastery: "Aturan penguasaan", masteryRule: "Raih skor minimal {score}% dan jawab benar semua soal kritis.",
    goals: "Tujuan belajar", noGoals: "Belum ada tujuan yang dipilih.", chooseGoals: "Pilih tujuan Anda",
    curriculum: "Pelajaran terbit", noLessons: "Belum ada pelajaran yang terbit. Alat kurikulum hadir di Fase 2.",
    targetDate: "Tanggal target", noDate: "Belum ditentukan",
  },
  soon: {
    heading: "Belum dibuat", phase: "Hadir di Fase {n}.",
    learn: "Pelajaran dan ruang kerja pelajaran.", curriculum: "Kursus, modul, pelajaran, dan prasyaratnya.",
    review: "Ulasan berjeda dan buku catatan kesalahan.", exams: "Latihan dan simulasi ujian JLPT N4 dan JFT-Basic A2.",
    ssw: "Jalur Industri Pengolahan Makanan dan Minuman.", progress: "Riwayat belajar dan analisis performa.",
  },
  settings: {
    title: "Pengaturan", language: "Bahasa dan tampilan", uiLocale: "Bahasa antarmuka", explanationLocale: "Bahasa penjelasan",
    furigana: "Tampilkan furigana", romaji: "Tampilkan romaji", study: "Kebijakan belajar", minScore: "Skor penguasaan minimal (%)",
    minScoreHint: "85 atau lebih. Soal kritis selalu harus 100%.", dailyMin: "Minimal harian (menit)", dailyMax: "Maksimal harian (menit)",
    timezone: "Zona waktu", goals: "Tujuan belajar", targetDate: "Tanggal target (opsional)", save: "Simpan pengaturan", saving: "Menyimpan…",
    saved: "Pengaturan disimpan.", invalid: "Periksa nilai yang ditandai.", failed: "Pengaturan gagal disimpan. Coba lagi.",
    range: "Di luar rentang yang diizinkan.", order: "Maksimal tidak boleh lebih rendah dari minimal.",
  },
  tracks: { jlpt_n4: "JLPT N4", jft_a2: "JFT-Basic A2", ssw_food: "SSW Pengolahan Makanan" },
};
