import { LearningCourse } from '../types/learning';

export const COURSES_PART_A: LearningCourse[] = [
  {
    id: 'literasi-digital-keamanan',
    title: 'Literasi Digital & Keamanan Sehari-hari',
    subtitle:
      'Panduan praktis menjaga privasi akun, mengenali tautan penipuan, dan menavigasi informasi daring dengan tenang.',
    categoryId: 'teknologi-digital',
    level: 'Pemula',
    author: 'Raka Pratama',
    authorRole: 'Praktisi Keamanan Informasi',
    updatedAt: 'Desember 2026',
    updatedOrder: 10,
    featured: true,
    featuredRank: 1,
    coverImage: '/src/assets/images/cat_teknologi_1798360152772.jpg',
    plateCaption: 'Edisi Kurasi · Teknologi dan Digital',
    description: [
      'Di era modern, hampir seluruh aktivitas harian—mulai dari berkomunikasi dengan keluarga, membayar tagihan, hingga mencari pekerjaan—terhubung ke internet. Namun, kenyamanan ini sering datang bersama risiko seperti peretasan akun, pencurian data pribadi, dan penyebaran kabar keliru.',
      'Materi ini dirancang untuk masyarakat umum tanpa latar belakang teknis. Bahasa yang digunakan sederhana, dilengkapi contoh situasi nyata yang sering ditemui di aplikasi pesan, surel, maupun media sosial.',
      'Setelah menyelesaikan keempat bab bacaan, Anda akan memiliki kebiasaan digital yang lebih aman sekaligus rasa percaya diri saat memilah informasi sebelum membagikannya.'
    ],
    outcomes: [
      'Membuat kata sandi yang kuat namun mudah diingat serta mengaktifkan verifikasi dua langkah.',
      'Mengenali pola umum phishing, tautan samaran, dan pesan penipuan berkedok instansi resmi.',
      'Mengatur privasi dasar pada akun surel, media sosial, dan aplikasi perpesanan.',
      'Menerapkan kebiasaan cek fakta sederhana sebelum meneruskan berita ke grup keluarga.'
    ],
    audience: 'Siapa saja yang menggunakan ponsel pintar atau laptop untuk kebutuhan harian.',
    chapters: [
      {
        id: 'bab-1-kata-sandi',
        order: 1,
        title: 'Fondasi Kata Sandi & Verifikasi Dua Langkah',
        summary: 'Mengapa kata sandi unik jauh lebih penting daripada simbol rumit yang sering dipakai ulang.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Banyak orang mengira kata sandi aman harus berupa rangkaian acak seperti X#9!pQ2 yang sulit diingat. Akibatnya, karena takut lupa, kita justru menggunakan satu kata sandi yang sama di banyak layanan. Padahal, ketika satu layanan mengalami kebocoran data, seluruh akun lain ikut terancam.'
          },
          {
            type: 'heading',
            text: 'Gunakan frasa sandi yang panjang dan unik'
          },
          {
            type: 'paragraph',
            text: 'Panjang karakter jauh lebih menentukan ketahanan sebuah kata sandi dibanding kerumitan simbol semata. Gabungan empat kata acak yang mudah Anda bayangkan jauh lebih sulit ditebak komputer dibandingkan satu kata pendek yang diberi angka di belakang.'
          },
          {
            type: 'example',
            label: 'Perbandingan Sederhana',
            text: 'Hindari pola mudah ditebak seperti "Budi1990" atau "Jakarta123". Sebaliknya, gunakan frasa yang hanya bermakna bagi Anda, misalnya "KopiPagi-KursiKayu-HujanSore".'
          },
          {
            type: 'heading',
            text: 'Mengapa verifikasi dua langkah wajib aktif'
          },
          {
            type: 'paragraph',
            text: 'Verifikasi dua langkah (two-factor authentication atau 2FA) menambahkan lapisan kunci kedua setelah kata sandi. Sekalipun orang lain mengetahui kata sandi Anda, mereka tetap tidak bisa masuk tanpa kode sementara dari perangkat yang Anda pegang.'
          },
          {
            type: 'list',
            ordered: true,
            items: [
              'Prioritaskan mengaktifkan 2FA pada surel utama terlebih dahulu, karena surel menjadi gerbang pemulihan akun lain.',
              'Lanjutkan ke layanan perbankan, dompet digital, dan aplikasi perpesanan sehari-hari.',
              'Simpan kode pemulihan cadangan di catatan fisik yang aman di rumah, bukan hanya di tangkapan layar ponsel.'
            ]
          },
          {
            type: 'callout',
            title: 'Catatan Penting',
            text: 'Kode sekali pakai (OTP) bersifat sangat rahasia. Tidak ada petugas bank, kurir, atau layanan pelanggan resmi yang berhak meminta kode OTP Anda lewat telepon maupun pesan.'
          }
        ]
      },
      {
        id: 'bab-2-phishing',
        order: 2,
        title: 'Mengenali Tautan Samaran & Phishing',
        summary: 'Cara membaca alamat situs dan merasakan tanda-tanda manipulasi emosi dalam pesan mendesak.',
        durationMinutes: 7,
        blocks: [
          {
            type: 'paragraph',
            text: 'Phishing jarang mengandalkan teknik peretasan rumit. Ia bekerja dengan memanfaatkan rasa panik, rasa takut kehilangan, atau kegembiraan mendadak. Pesan yang mengklaim paket tertahan, akun akan diblokir dalam dua jam, atau undangan hadiah dadakan merupakan umpan klasik.'
          },
          {
            type: 'heading',
            text: 'Tiga ciri pesan yang patut dicurigai'
          },
          {
            type: 'list',
            items: [
              'Menekan Anda agar bertindak segera tanpa memberi waktu untuk memeriksa kebenaran.',
              'Mengirimkan alamat tautan yang sedikit berbeda dari domain resmi, misalnya menggunakan akhiran aneh atau salah eja halus.',
              'Meminta Anda mengunduh berkas instalasi aplikasi (.apk) dari luar toko aplikasi resmi.'
            ]
          },
          {
            type: 'code',
            caption: 'Contoh perbedaan alamat situs resmi vs. samaran',
            code: 'Resmi   : https://layanan-bank.co.id/bantuan\nSamaran : https://layanan-bank-verifikasi.xyz/masuk'
          },
          {
            type: 'paragraph',
            text: 'Biasakan membaca alamat situs dari kanan ke kiri sebelum tanda garis miring pertama. Pada contoh samaran di atas, nama situs sebenarnya adalah "layanan-bank-verifikasi.xyz", bukan "layanan-bank.co.id".'
          },
          {
            type: 'quote',
            text: 'Berhenti sepuluh detik sebelum mengeklik tautan sering kali cukup untuk mencegah masalah berbulan-bulan.'
          }
        ]
      },
      {
        id: 'bab-3-privasi-digital',
        order: 3,
        title: 'Merapikan Jejak & Privasi Data Pribadi',
        summary: 'Memahami informasi apa saja yang sebaiknya tidak dibagikan secara bebas di ruang publik digital.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Data pribadi tidak hanya berupa nomor identitas atau kata sandi. Foto tiket pesawat yang menampilkan kode pemesanan, nama lengkap ibu kandung, rutinitas jam kosong rumah, serta nomor ponsel aktif sering kali cukup untuk menyusun rekayasa sosial yang meyakinkan.'
          },
          {
            type: 'heading',
            text: 'Audit privasi lima menit'
          },
          {
            type: 'list',
            ordered: true,
            items: [
              'Tinjau ulang izin aplikasi di ponsel; matikan akses lokasi atau kontak pada aplikasi yang tidak memerlukannya.',
              'Pisahkan akun media sosial publik dengan ruang berbagi khusus keluarga dekat.',
              'Hapus aplikasi lama yang sudah tidak dipakai beserta tautan akses akunnya.'
            ]
          },
          {
            type: 'callout',
            title: 'Prinsip Sederhana',
            text: 'Sebelum mengunggah foto atau dokumen, tanyakan pada diri sendiri: apakah aman jika potongan gambar ini dilihat oleh orang asing lima tahun dari sekarang?'
          }
        ]
      },
      {
        id: 'bab-4-cek-fakta',
        order: 4,
        title: 'Menyaring Informasi & Melawan Misinformasi',
        summary: 'Langkah cepat memeriksa konteks berita, tanggal kejadian, dan sumber asli sebelum membagikan.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Kabar keliru sering bertahan bukan karena isinya sangat masuk akal, melainkan karena ia menyentuh emosi pembaca—entah rasa marah, cemas, atau bangga. Pesan berantai tanpa nama penulis atau tanggal jelas layak selalu diperlakukan sebagai informasi yang belum terverifikasi.'
          },
          {
            type: 'heading',
            text: 'Metode periksa singkat S-S-K'
          },
          {
            type: 'list',
            items: [
              'Sumber: Siapa yang pertama kali menerbitkan kabar ini? Apakah media tepercaya atau akun tanpa identitas?',
              'Sandingkan: Apakah kabar serupa juga dilaporkan oleh minimal dua media kredibel lainnya?',
              'Konteks: Kapan foto atau video tersebut sebenarnya direkam? Banyak kejadian lama diunggah ulang seolah terjadi hari ini.'
            ]
          },
          {
            type: 'paragraph',
            text: 'Dengan membiasakan diri memeriksa ketiga hal tersebut, Anda tidak hanya melindungi diri sendiri dari informasi menyesatkan, tetapi juga membantu menjaga ruang percakapan keluarga dan komunitas tetap sehat.'
          }
        ]
      }
    ]
  },
  {
    id: 'dasar-web-modern',
    title: 'Mengenal Cara Kerja Web & HTML Dasar',
    subtitle:
      'Memahami bagaimana halaman situs muncul di layar Anda dan menyusun kerangka dokumen web pertama secara perlahan.',
    categoryId: 'teknologi-digital',
    level: 'Pemula',
    author: 'Nadia Kusuma',
    authorRole: 'Pengembang Web & Edukator',
    updatedAt: 'November 2026',
    updatedOrder: 7,
    featured: false,
    coverImage: '/assets/aistudio/Screenshot_2026-12-27_160451_571d15e9.png',
    plateVariant: 'grid',
    plateCaption: 'Modul 02 · Struktur Web',
    description: [
      'Setiap hari kita membuka puluhan halaman web untuk membaca berita, belajar, atau berbelanja. Memahami cara kerjanya dari dasar membantu siapa pun menjadi pengguna internet yang lebih kritis sekaligus membuka pintu menuju keterampilan digital baru.',
      'Di materi ini, Anda akan mengenal konsep peramban (browser), server, alamat situs, hingga elemen dasar HTML yang menyusun struktur sebuah halaman web—tanpa perlu memasang perangkat lunak yang rumit.'
    ],
    outcomes: [
      'Menjelaskan perjalanan singkat permintaan data dari peramban ke server hingga halaman tampil.',
      'Membedakan peran HTML (struktur), CSS (tampilan), dan JavaScript (interaksi).',
      'Membaca dan menulis kerangka dokumen HTML sederhana.'
    ],
    audience: 'Pemula yang penasaran dengan dunia pemrograman dan pembuatan situs web.',
    chapters: [
      {
        id: 'bab-1-perjalanan-web',
        order: 1,
        title: 'Apa yang Terjadi Saat Anda Membuka Situs?',
        summary: 'Analoginya sederhana: seperti memesan buku dari perpustakaan besar di seberang kota.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Bayangkan peramban di ponsel atau laptop Anda sebagai pembaca yang mengunjungi sebuah perpustakaan sangat besar bernama internet. Ketika Anda mengetik alamat sebuah situs, peramban mengirimkan permintaan ke sebuah komputer khusus bernama server.'
          },
          {
            type: 'paragraph',
            text: 'Server lalu mengirimkan kembali berkas-berkas kecil berisi teks, aturan tata letak, dan gambar. Tugas peramban adalah merakit berkas tersebut secepat mungkin menjadi halaman rapi yang siap Anda baca.'
          },
          {
            type: 'list',
            items: [
              'HTML berperan sebagai kerangka bangunan: menentukan mana judul, paragraf, daftar, dan tautan.',
              'CSS berperan sebagai interior dan cat: mengatur warna, jenis huruf, serta jarak antar bagian.',
              'JavaScript berperan sebagai listrik dan mekanisme: memungkinkan tombol, pencarian, dan menu bekerja.'
            ]
          }
        ]
      },
      {
        id: 'bab-2-struktur-html',
        order: 2,
        title: 'Membaca Elemen HTML Pertama Anda',
        summary: 'Mengenal konsep tag pembuka, isi, dan tag penutup lewat contoh yang ramah dibaca.',
        durationMinutes: 8,
        blocks: [
          {
            type: 'paragraph',
            text: 'HTML bekerja dengan menandai setiap potongan teks menggunakan tag. Sebagian besar tag memiliki pasangan: tag pembuka di awal dan tag penutup dengan garis miring di akhir.'
          },
          {
            type: 'code',
            caption: 'Contoh kerangka HTML sederhana untuk halaman artikel',
            code: '<article>\n  <h1>Selamat Datang di LearnSpace</h1>\n  <p>Belajar konsep dasar web ternyata bisa dimulai dari satu paragraf.</p>\n  <a href="/katalog">Lihat semua materi</a>\n</article>'
          },
          {
            type: 'paragraph',
            text: 'Perhatikan betapa miripnya kode tersebut dengan struktur naskah biasa. Tag <h1> menandai judul utama, <p> menandai paragraf, dan <a> menandai tautan menuju halaman lain.'
          }
        ]
      },
      {
        id: 'bab-3-langkah-lanjutan',
        order: 3,
        title: 'Kebiasaan Baik Saat Mulai Belajar Mandiri',
        summary: 'Cara berlatih kecil namun konsisten agar tidak mudah kewalahan oleh istilah teknis.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'Tantangan terbesar saat belajar teknologi bukanlah kecerdasan, melainkan kecenderungan ingin menghafal semuanya sekaligus. Bahkan pengembang berpengalaman pun tetap sering membaca dokumentasi saat bekerja.'
          },
          {
            type: 'callout',
            title: 'Latihan 15 Menit',
            text: 'Coba amati satu halaman situs favorit Anda hari ini, lalu identifikasi mana saja yang termasuk judul utama, paragraf, tombol navigasi, dan daftar isi.'
          }
        ]
      }
    ]
  },
  {
    id: 'manajemen-waktu-fokus',
    title: 'Manajemen Waktu & Fokus di Era Distraksi',
    subtitle:
      'Membangun ritme kerja yang tenang, menentukan prioritas harian, dan menjaga energi agar hal penting selesai tanpa kelelahan.',
    categoryId: 'pengembangan-diri',
    level: 'Pemula',
    author: 'Dewi Larasati',
    authorRole: 'Penulis & Fasilitator Produktivitas',
    updatedAt: 'Desember 2026',
    updatedOrder: 9,
    featured: true,
    featuredRank: 2,
    coverImage: '/src/assets/images/cat_pengembangan_diri_1798360152931.jpg',
    plateCaption: 'Edisi Kurasi · Pengembangan Diri',
    description: [
      'Sibuk sepanjang hari bukan berarti maju. Banyak dari kita menutup sore hari dengan perasaan lelah meski daftar pekerjaan utama belum tersentuh. Sering kali masalahnya bukan kurang disiplin, melainkan perhatian yang terpecah oleh notifikasi dan terlalu banyak prioritas sekaligus.',
      'Melalui empat bab pendek yang reflektif, materi ini mengajak Anda menata ulang cara melihat waktu: bukan memadatkan setiap menit, melainkan memberi ruang terbaik bagi hal yang sungguh berarti.'
    ],
    outcomes: [
      'Membedakan tugas yang benar-benar penting dari tugas yang sekadar terasa mendesak.',
      'Menyusun blok fokus 45–60 menit tanpa gangguan layar maupun notifikasi.',
      'Menerapkan ritual evaluasi mingguan ringan dalam 15 menit.',
      'Menjaga batas istirahat agar konsistensi tetap berkelanjutan.'
    ],
    audience: 'Pelajar, pekerja, orang tua, maupun siapa pun yang ingin menata hari dengan lebih lega.',
    chapters: [
      {
        id: 'bab-1-perhatian',
        order: 1,
        title: 'Mengapa Mengelola Perhatian Lebih Utama dari Waktu',
        summary: 'Kita semua memiliki 24 jam yang sama, tetapi kualitas perhatian menentukan hasil akhir.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Dua jam yang dihabiskan sambil sesekali membuka aplikasi pesan sangat berbeda hasilnya dengan empat puluh menit yang dilakukan dengan perhatian utuh. Setiap kali kita berpindah tugas, otak memerlukan jeda beberapa menit untuk kembali menemukan konteks sebelumnya.'
          },
          {
            type: 'quote',
            text: 'Perhatian adalah mata uang paling berharga di dunia modern—ke mana ia mengalir, ke sanalah bentuk hari kita ditentukan.'
          },
          {
            type: 'heading',
            text: 'Mengenali kebocoran fokus harian'
          },
          {
            type: 'list',
            items: [
              'Notifikasi non-darurat yang terus menyala dan memecah alur berpikir.',
              'Membuka terlalu banyak tab peramban sekaligus saat mencari satu informasi.',
              'Memulai pagi dengan langsung merespons tuntutan orang lain sebelum menetapkan prioritas sendiri.'
            ]
          }
        ]
      },
      {
        id: 'bab-2-prioritas',
        order: 2,
        title: 'Aturan Tiga Prioritas Setiap Pagi',
        summary: 'Menyederhanakan daftar tugas panjang menjadi tiga langkah konkret yang benar-benar dapat selesai.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Daftar tugas yang memuat lima belas item jarang memberi kejelasan; ia justru memicu rasa kewalahan sehingga kita cenderung memilih tugas paling ringan agar merasa produktif.'
          },
          {
            type: 'example',
            label: 'Pola Harian Ringkas',
            text: 'Sebelum memulai aktivitas, tuliskan satu tugas utama yang memberi dampak terbesar, diikuti dua tugas pendukung yang perlu dibereskan hari ini. Sisanya simpan dalam daftar tunggu.'
          },
          {
            type: 'callout',
            title: 'Prinsip Realistis',
            text: 'Jika seluruh tiga prioritas berhasil tuntas sebelum sore, anggap hari tersebut sudah berhasil. Tambahan tugas bersifat bonus.'
          }
        ]
      },
      {
        id: 'bab-3-blok-fokus',
        order: 3,
        title: 'Menciptakan Blok Fokus Tanpa Gangguan',
        summary: 'Cara menata lingkungan fisik dan digital agar otak lebih mudah masuk ke ritme kerja dalam.',
        durationMinutes: 7,
        blocks: [
          {
            type: 'paragraph',
            text: 'Menghindari gangguan dengan mengandalkan tekad semata sangat melelahkan. Jauh lebih mudah merancang lingkungan sehingga gangguan tidak terlihat terlebih dahulu.'
          },
          {
            type: 'list',
            ordered: true,
            items: [
              'Pilih satu durasi kerja yang nyaman: 25 menit untuk memulai saat malas, atau 50 menit untuk pekerjaan mendalam.',
              'Letakkan ponsel di luar jangkauan pandang atau aktifkan mode jangan ganggu.',
              'Setelah waktu berakhir, berdirilah sejenak, minum air, dan jauhkan mata dari layar selama lima hingga sepuluh menit.'
            ]
          }
        ]
      },
      {
        id: 'bab-4-istirahat',
        order: 4,
        title: 'Istirahat sebagai Bagian dari Strategi Jangka Panjang',
        summary: 'Mengapa memaksakan kerja tanpa jeda justru menurunkan mutu keputusan dan daya kreatif.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'Istirahat bukanlah hadiah setelah seluruh pekerjaan habis—karena pekerjaan tidak pernah benar-benar habis. Istirahat adalah bahan bakar agar kita tetap jernih keesokan harinya.'
          },
          {
            type: 'paragraph',
            text: 'Luangkan sepuluh menit setiap akhir pekan untuk meninjau: apa yang berjalan baik minggu ini, kebiasaan mana yang menguras energi, dan satu penyesuaian kecil apa yang ingin dicoba minggu depan?'
          }
        ]
      }
    ]
  },
  {
    id: 'berpikir-kritis-keputusan',
    title: 'Berpikir Kritis & Pengambilan Keputusan',
    subtitle:
      'Kerangka sederhana untuk memilah asumsi, mengenali bias kognitif umum, dan membuat keputusan lebih matang.',
    categoryId: 'pengembangan-diri',
    level: 'Menengah',
    author: 'Bima Santoso',
    authorRole: 'Peneliti Sosial & Mentor',
    updatedAt: 'Oktober 2026',
    updatedOrder: 6,
    featured: false,
    plateVariant: 'orbit',
    plateCaption: 'Modul 04 · Penalaran Jernih',
    description: [
      'Setiap hari kita mengambil ratusan keputusan, dari memilih sumber informasi hingga menentukan arah karier atau pengeluaran besar. Berpikir kritis membantu kita berhenti sejenak, memeriksa alasan di balik pilihan, dan mendengar sudut pandang berbeda tanpa defensif.'
    ],
    outcomes: [
      'Membedakan fakta yang dapat diuji dari opini atau asumsi pribadi.',
      'Mengenali jebakan berpikir umum seperti bias konfirmasi.',
      'Menggunakan daftar periksa sederhana sebelum mengambil keputusan penting.'
    ],
    audience: 'Pembaca yang ingin meningkatkan ketajaman analisis dalam kerja dan kehidupan pribadi.',
    chapters: [
      {
        id: 'bab-1-fakta-opini',
        order: 1,
        title: 'Memisahkan Fakta, Interpretasi, dan Opini',
        summary: 'Tiga lapisan kalimat yang sering tercampur dalam percakapan sehari-hari.',
        durationMinutes: 7,
        blocks: [
          {
            type: 'paragraph',
            text: 'Perdebatan yang panas sering kali terjadi bukan karena perbedaan niat, melainkan karena dua orang mencampuradukkan fakta dengan tafsir masing-masing.'
          },
          {
            type: 'list',
            items: [
              'Fakta: Pernyataan yang dapat diukur atau diverifikasi secara objektif (misalnya: suhu siang ini 34 derajat Celsius).',
              'Interpretasi: Kesimpulan sementara dari fakta (misalnya: cuaca terasa lebih panas dari bulan lalu).',
              'Opini: Penilaian atau preferensi pribadi (misalnya: ini musim paling tidak nyaman).'
            ]
          }
        ]
      },
      {
        id: 'bab-2-bias-umum',
        order: 2,
        title: 'Mengenali Bias Konfirmasi dalam Diri Sendiri',
        summary: 'Kecenderungan alami otak mencari bukti yang mendukung keyakinan lama.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Secara alami, kita lebih mudah menerima kabar yang sejalan dengan pendapat kita dan lebih kritis terhadap kabar yang bertentangan. Menyadari kecenderungan ini adalah langkah pertama menuju pikiran yang lebih terbuka.'
          },
          {
            type: 'callout',
            title: 'Pertanyaan Uji Diri',
            text: 'Coba cari satu alasan terbaik mengapa sudut pandang yang berlawanan dengan saya mungkin masuk akal bagi orang lain.'
          }
        ]
      },
      {
        id: 'bab-3-matriks-keputusan',
        order: 3,
        title: 'Menimbang Keputusan dengan Tenang',
        summary: 'Membedakan keputusan yang dapat diubah kembali dengan keputusan satu arah.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Tidak semua keputusan layak diberi energi analisis yang sama besar. Keputusan yang mudah dikembalikan (seperti mencoba metode belajar baru) sebaiknya diputuskan lebih cepat, sementara keputusan jangka panjang patut ditinjau dengan pertimbangan matang dan waktu jeda.'
          }
        ]
      }
    ]
  },
  {
    id: 'komunikasi-efektif-publik',
    title: 'Komunikasi Efektif & Berbicara di Depan Umum',
    subtitle:
      'Menyusun gagasan agar mudah dicerna, mengelola rasa gugup, dan membangun koneksi tulus dengan pendengar.',
    categoryId: 'bahasa-komunikasi',
    level: 'Pemula',
    author: 'Sinta Maharani',
    authorRole: 'Pelatih Komunikasi & Penyiar',
    updatedAt: 'Desember 2026',
    updatedOrder: 8,
    featured: true,
    featuredRank: 3,
    coverImage: '/src/assets/images/cat_bahasa_1798360153266.jpg',
    plateCaption: 'Edisi Kurasi · Bahasa dan Komunikasi',
    description: [
      'Banyak ide brilian berhenti di kepala bukan karena kurang bernilai, melainkan karena sulit disampaikan secara runtut. Komunikasi yang baik bukanlah tentang berbicara paling lantang atau memakai kosakata rumit, melainkan membuat pendengar merasa dimengerti dan menghargai pesan Anda.',
      'Materi ini memandu Anda memahami struktur penyampaian yang jernih, seni mendengarkan aktif, serta trik sederhana meredakan rasa gugup sebelum presentasi maupun diskusi penting.'
    ],
    outcomes: [
      'Menyusun alur bicara dengan pembukaan kuat, inti yang rapi, dan penutup yang diingat.',
      'Mengelola ketegangan fisik sebelum tampil berbicara di hadapan banyak orang.',
      'Mempraktikkan teknik mendengarkan aktif dalam percakapan sehari-hari.',
      'Menyesuaikan nada dan pilihan kata sesuai konteks audiens.'
    ],
    audience: 'Mahasiswa, pekerja, pengurus komunitas, dan siapa saja yang ingin tampil lebih percaya diri.',
    chapters: [
      {
        id: 'bab-1-struktur-pesan',
        order: 1,
        title: 'Mulai dari Satu Pesan Utama',
        summary: 'Mengapa terlalu banyak poin justru membuat pendengar tidak mengingat satu pun.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Sebelum menulis slide atau catatan bicara, tanyakan satu pertanyaan sederhana: jika pendengar hanya mengingat satu kalimat dari pembicaraan saya, kalimat apa yang paling penting?'
          },
          {
            type: 'list',
            ordered: true,
            items: [
              'Pembuka: Sampaikan konteks singkat mengapa topik ini relevan bagi mereka hari ini.',
              'Isi utama: Batasi pada maksimal tiga gagasan pokok, masing-masing dilengkapi satu contoh nyata.',
              'Penutup: Rangkum kembali pesan inti dan berikan satu ajakan langkah kecil yang jelas.'
            ]
          }
        ]
      },
      {
        id: 'bab-2-mendengarkan-aktif',
        order: 2,
        title: 'Kekuatan Mendengarkan Sebelum Menjawab',
        summary: 'Komunikasi dua arah yang sehat selalu berawal dari rasa ingin tahu yang tulus.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Sering kali ketika lawan bicara sedang bercerita, pikiran kita sibuk menyiapkan jawaban atau kisah balasan. Mendengarkan aktif berarti memberi perhatian penuh sampai ia selesai, lalu merangkum ulang inti maksudnya untuk memastikan tidak ada salah paham.'
          },
          {
            type: 'example',
            label: 'Kalimat Penjelas',
            text: '“Kalau saya tidak salah tangkap, tantangan terbesarnya saat ini adalah koordinasi jadwal antar tim, bukan kurangnya waktu pengerjaan—betul begitu?”'
          }
        ]
      },
      {
        id: 'bab-3-mengelola-gugup',
        order: 3,
        title: 'Berdamai dengan Rasa Gugup Sebelum Tampil',
        summary: 'Cara mengubah detak jantung cepat menjadi energi positif saat memulai presentasi.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'Bahkan pembicara berpengalaman tetap merasakan getaran gugup beberapa menit sebelum berbicara. Rasa itu menandakan Anda peduli terhadap mutu pesan yang hendak disampaikan.'
          },
          {
            type: 'list',
            items: [
              'Tarik napas perlahan selama empat hitungan, tahan sebentar, lalu embuskan perlahan enam hitungan.',
              'Fokuslah membantu satu orang yang sedang menyimak, bukan menilai performa diri sendiri.',
              'Latih kalimat pertama dan kedua dengan suara nyaring agar awal pembicaraan mengalir mulus.'
            ]
          }
        ]
      },
      {
        id: 'bab-4-kejelasan-bahasa',
        order: 4,
        title: 'Memilih Kalimat yang Jernih dan Manusiawi',
        summary: 'Mengapa kesederhanaan kata hampir selalu mengalahkan istilah asing yang berbelit.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'Bahasa terbaik adalah bahasa yang langsung membawa makna tanpa membuat pendengar menebak-nebak. Kurangi kalimat pembuka yang berputar-putar dan gunakan contoh dekat dari kehidupan sehari-hari.'
          }
        ]
      }
    ]
  }
];
