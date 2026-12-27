import { QuizQuestion } from '../types/learning';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-keamanan-akun',
    topic: 'Teknologi dan Digital',
    question:
      'Apa fungsi utama mengaktifkan autentikasi dua faktor (2FA) pada akun digital?',
    options: [
      { key: 'A', text: 'Mempercepat koneksi internet saat membuka situs web' },
      {
        key: 'B',
        text: 'Menambah lapisan keamanan selain kata sandi saat masuk ke akun',
      },
      { key: 'C', text: 'Mengganti alamat email secara otomatis setiap bulan' },
      { key: 'D', text: 'Menghapus seluruh riwayat penelusuran di peramban' },
    ],
    correctKey: 'B',
    explanation:
      'Autentikasi dua faktor (2FA) meminta verifikasi tambahan selain kata sandi, seperti kode sekali pakai, sehingga akun tetap lebih aman meskipun kata sandi bocor.',
  },
  {
    id: 'q2-manajemen-waktu',
    topic: 'Pengembangan Diri',
    question:
      'Dalam teknik manajemen waktu Pomodoro, bagaimana pola kerja dan istirahat yang biasa digunakan?',
    options: [
      {
        key: 'A',
        text: 'Bekerja tanpa henti selama 4 jam lalu berhenti seharian',
      },
      {
        key: 'B',
        text: 'Mengerjakan beberapa tugas sekaligus agar cepat selesai',
      },
      {
        key: 'C',
        text: 'Fokus bekerja dalam blok waktu singkat diikuti jeda istirahat singkat',
      },
      {
        key: 'D',
        text: 'Menunda pekerjaan sulit sampai menjelang tenggat waktu',
      },
    ],
    correctKey: 'C',
    explanation:
      'Teknik Pomodoro membagi waktu menjadi sesi fokus (umumnya 25 menit) diikuti istirahat singkat (5 menit) untuk menjaga konsentrasi dan mencegah kelelahan mental.',
  },
  {
    id: 'q3-komunikasi-aktif',
    topic: 'Bahasa dan Komunikasi',
    question:
      'Perilaku manakah yang paling mencerminkan keterampilan mendengarkan aktif saat berdiskusi?',
    options: [
      { key: 'A', text: 'Menyela pembicaraan begitu muncul ide baru di kepala' },
      {
        key: 'B',
        text: 'Menatap layar ponsel sambil sesekali mengangguk tanpa merespons',
      },
      {
        key: 'C',
        text: 'Memperhatikan penuh, tidak menyela, dan merangkum kembali poin pembicara',
      },
      {
        key: 'D',
        text: 'Menunggu giliran bicara tanpa memperhatikan penjelasan lawan bicara',
      },
    ],
    correctKey: 'C',
    explanation:
      'Mendengarkan aktif berarti memberi perhatian penuh, memahami maksud pembicara tanpa menyela, serta mengonfirmasi atau merangkum pesan untuk mencegah salah paham.',
  },
  {
    id: 'q4-laba-bersih',
    topic: 'Bisnis dan Kewirausahaan',
    question:
      'Dalam pengelolaan usaha sederhana, apa yang dimaksud dengan laba bersih?',
    options: [
      {
        key: 'A',
        text: 'Total uang yang masuk dari penjualan sebelum dikurangi biaya apa pun',
      },
      {
        key: 'B',
        text: 'Jumlah modal awal yang disetorkan pemilik sebelum usaha berjalan',
      },
      {
        key: 'C',
        text: 'Seluruh pendapatan penjualan setelah dikurangi semua biaya dan pengeluaran',
      },
      {
        key: 'D',
        text: 'Nilai stok barang yang masih tersimpan di gudang penyimpanan',
      },
    ],
    correctKey: 'C',
    explanation:
      'Laba bersih adalah keuntungan nyata usaha yang diperoleh dari total pendapatan penjualan dikurangi seluruh biaya operasional, bahan baku, dan kewajiban lainnya.',
  },
  {
    id: 'q5-verifikasi-informasi',
    topic: 'Pengetahuan Umum',
    question:
      'Langkah pertama yang paling bijak dilakukan saat menerima berita mengejutkan di media sosial adalah...',
    options: [
      {
        key: 'A',
        text: 'Langsung membagikannya agar orang lain segera mengetahui',
      },
      {
        key: 'B',
        text: 'Memeriksa sumber resmi dan membandingkannya dengan media tepercaya',
      },
      {
        key: 'C',
        text: 'Hanya membaca judulnya lalu menuliskan komentar panjang',
      },
      {
        key: 'D',
        text: 'Mempercayainya jika jumlah yang menyukai unggahan sudah banyak',
      },
    ],
    correctKey: 'B',
    explanation:
      'Memverifikasi kejelasan sumber dan membandingkan informasi dengan media tepercaya membantu mencegah penyebaran berita keliru atau hoaks.',
  },
];
