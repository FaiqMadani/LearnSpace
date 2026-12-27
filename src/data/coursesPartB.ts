import { LearningCourse } from '../types/learning';

export const COURSES_PART_B: LearningCourse[] = [
  {
    id: 'menulis-jelas-persuasif',
    title: 'Menulis Jelas untuk Kerja & Keseharian',
    subtitle:
      'Teknik menyusun surel, laporan singkat, dan esai yang langsung dipahami sejak paragraf pertama.',
    categoryId: 'bahasa-komunikasi',
    level: 'Menengah',
    author: 'Ayu Permata',
    authorRole: 'Editor & Pengajar Menulis',
    updatedAt: 'November 2026',
    updatedOrder: 5,
    featured: false,
    plateVariant: 'lines',
    plateCaption: 'Modul 06 · Penyuntingan & Gaya',
    description: [
      'Di tempat kerja maupun komunitas, tulisan menjadi wajah pertama pikiran kita. Surel yang rapi menghemat waktu banyak orang, sementara tulisan yang kabur sering menimbulkan rapat tambahan yang tidak perlu.',
      'Anda akan belajar memangkas kalimat bertele-tele, menyusun hierarki informasi dengan paragraf pendek, dan menyunting draf sendiri dengan mata yang lebih tajam.'
    ],
    outcomes: [
      'Menyusun pesan tertulis dengan inti tujuan diletakkan di awal.',
      'Memangkas kata mubazir agar kalimat lebih bertenaga.',
      'Menerapkan tiga putaran penyuntingan ringan sebelum menekan tombol kirim.'
    ],
    audience: 'Pekerja kantoran, pelajar, dan masyarakat umum yang aktif berkomunikasi lewat tulisan.',
    chapters: [
      {
        id: 'bab-1-inti-di-awal',
        order: 1,
        title: 'Letakkan Tujuan Utama di Kalimat Pertama',
        summary: 'Mengapa pembaca modern menghargai kejelasan dibanding pengantar panjang.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Saat membaca surel atau pesan kerja, pertanyaan pertama di benak pembaca selalu sama: “Ini tentang apa, dan apa yang diharapkan dari saya?” Menjawabnya di dua kalimat pertama langsung meningkatkan peluang pesan dibaca tuntas.'
          },
          {
            type: 'example',
            label: 'Sebelum & Sesudah',
            text: 'Kurang efektif: “Sehubungan dengan beberapa hal yang kami diskusikan minggu lalu terkait agenda rapat bulanan...” — Lebih efektif: “Mohon konfirmasi kehadiran Anda untuk rapat bulanan pada Rabu, 14.00 WIB paling lambat besok siang.”'
          }
        ]
      },
      {
        id: 'bab-2-memangkas-kata',
        order: 2,
        title: 'Seni Memangkas Kalimat Mubazir',
        summary: 'Cara mengenali pengulangan kata dan menjaga ritme paragraf tetap ringan.',
        durationMinutes: 7,
        blocks: [
          {
            type: 'paragraph',
            text: 'Kalimat yang bagus jarang terasa berat. Cobalah membaca draf Anda dengan suara pelan; bagian yang membuat Anda kehabisan napas hampir pasti terlalu panjang dan layak dipecah menjadi dua kalimat.'
          }
        ]
      },
      {
        id: 'bab-3-menyunting',
        order: 3,
        title: 'Kebiasaan Menyunting Mandiri',
        summary: 'Memberi jeda singkat sebelum membaca ulang agar kesalahan ketik lebih mudah terlihat.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'Otak penulis cenderung membaca apa yang seharusnya tertulis, bukan apa yang benar-benar tertulis. Jika memungkinkan, beri jeda sepuluh menit sebelum membaca ulang pesan penting.'
          }
        ]
      }
    ]
  },
  {
    id: 'merintis-usaha-kecil',
    title: 'Merintis Usaha Kecil dari Nol',
    subtitle:
      'Langkah membumi dari menemukan masalah nyata pelanggan, menguji produk awal, hingga mendapatkan pembeli pertama.',
    categoryId: 'bisnis-kewirausahaan',
    level: 'Pemula',
    author: 'Hendra Wijaya',
    authorRole: 'Pendamping UMKM & Wirausaha',
    updatedAt: 'Desember 2026',
    updatedOrder: 4,
    featured: false,
    coverImage: '/src/assets/images/cat_bisnis_1798360153606.jpg',
    plateCaption: 'Edisi Kurasi · Bisnis dan Kewirausahaan',
    description: [
      'Memulai usaha tidak selalu menuntut modal besar atau gedung megah. Banyak usaha sehat tumbuh perlahan dari kepekaan melihat kebutuhan sekitar dan keberanian menguji ide secara sederhana.',
      'Materi ini menguraikan tahapan awal kewirausahaan dengan bahasa praktis agar calon perintis usaha terhindar dari risiko menghabiskan modal sebelum produk benar-benar diterima pasar.'
    ],
    outcomes: [
      'Memvalidasi ide usaha langsung melalui percakapan dengan calon pelanggan.',
      'Menyusun versi awal produk atau jasa dengan biaya uji serendah mungkin.',
      'Memahami nilai pembeda sederhana dibanding pilihan yang sudah ada.',
      'Merancang pelayanan pelanggan pertama agar membangun kepercayaan jangka panjang.'
    ],
    audience: 'Calon pelaku usaha, pekerja sampingan, dan pemilik usaha mikro yang baru mulai.',
    chapters: [
      {
        id: 'bab-1-masalah-pelanggan',
        order: 1,
        title: 'Berawal dari Masalah, Bukan Sekadar Ide',
        summary: 'Mengapa usaha yang menjawab kerepotan nyata lebih mudah bertahan.',
        durationMinutes: 7,
        blocks: [
          {
            type: 'paragraph',
            text: 'Kesalahan paling umum perintis usaha adalah jatuh cinta terlalu cepat pada produk buatannya sebelum bertanya apakah orang lain memang membutuhkan hal tersebut. Mulailah dengan mengamati keluhan kecil di sekitar Anda.'
          },
          {
            type: 'list',
            items: [
              'Kerepotan apa yang berulang kali dialami tetangga, teman, atau komunitas Anda?',
              'Berapa biaya atau waktu yang mereka habiskan saat ini untuk mengatasinya?',
              'Mengapa solusi yang sudah ada masih dirasa kurang memuaskan?'
            ]
          }
        ]
      },
      {
        id: 'bab-2-validasi-sederhana',
        order: 2,
        title: 'Uji Pasar dengan Skala Kecil',
        summary: 'Menguji minat pembeli nyata sebelum menyetok bahan dalam jumlah besar.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Pujian teman belum tentu berarti kesiapan membeli. Uji paling jujur adalah menawarkan versi awal produk dalam jumlah terbatas—misalnya sistem pra-pesan—untuk melihat siapa yang benar-benar bersedia membayar.'
          }
        ]
      },
      {
        id: 'bab-3-harga-dan-nilai',
        order: 3,
        title: 'Menentukan Harga Secara Sehat',
        summary: 'Menghindari jebakan banting harga yang menggerus tenaga dan keberlanjutan usaha.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Harga bukan hanya soal menutup biaya bahan baku. Ia juga harus mencakup waktu kerja Anda, kemasan, transportasi, serta sedikit ruang keuntungan agar usaha bisa bertumbuh dan memperbaiki mutu layanan.'
          }
        ]
      },
      {
        id: 'bab-4-pelanggan-pertama',
        order: 4,
        title: 'Merawat Pembeli Pertama Menjadi Pelanggan Tetap',
        summary: 'Pengalaman hangat dan konsistensi mutu jauh lebih kuat daripada iklan besar.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'Sepuluh pelanggan pertama adalah guru terbaik Anda. Mintalah umpan balik dengan rendah hati setelah mereka mencoba produk Anda, dan tindak lanjuti setiap keluhan dengan cepat dan jujur.'
          }
        ]
      }
    ]
  },
  {
    id: 'keuangan-dasar-umkm',
    title: 'Pengelolaan Keuangan Dasar untuk UMKM',
    subtitle:
      'Cara memisahkan rekening pribadi, mencatat arus kas sederhana, dan membaca kesehatan usaha setiap bulan.',
    categoryId: 'bisnis-kewirausahaan',
    level: 'Menengah',
    author: 'Rina Kurniawan',
    authorRole: 'Konsultan Keuangan Usaha Kecil',
    updatedAt: 'Oktober 2026',
    updatedOrder: 3,
    featured: false,
    plateVariant: 'steps',
    plateCaption: 'Modul 08 · Arus Kas & Pencatatan',
    description: [
      'Banyak usaha terlihat ramai pembeli namun kesulitan membayar bahan baku di akhir bulan. Akar masalahnya sering berada pada tercampurnya uang usaha dengan uang belanja rumah tangga serta tidak adanya catatan kas masuk-keluar.',
      'Di sini Anda akan mempelajari pembukuan yang paling realistis dijalankan setiap hari bahkan hanya dengan buku catatan atau lembar kerja sederhana.'
    ],
    outcomes: [
      'Memisahkan uang usaha dan keuangan pribadi secara tegas.',
      'Mencatat pemasukan dan pengeluaran harian secara konsisten.',
      'Memahami perbedaan antara omzet, laba kotor, dan laba bersih.'
    ],
    audience: 'Pemilik usaha kecil, freelancer, dan pegiat koperasi komunitas.',
    chapters: [
      {
        id: 'bab-1-pisahkan-rekening',
        order: 1,
        title: 'Langkah Pertama: Pisahkan Uang Usaha dan Pribadi',
        summary: 'Aturan paling sederhana namun paling menyelamatkan bagi usaha berkembang.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'Selama uang penjualan masuk ke kantong yang sama dengan biaya dapur pribadi, Anda tidak akan pernah tahu apakah usaha benar-benar untung atau sekadar memutar modal.'
          },
          {
            type: 'callout',
            title: 'Gaji Pemilik',
            text: 'Tetapkan nominal tetap setiap bulan sebagai gaji pribadi dari usaha, daripada mengambil uang kas kapan saja saat ada keperluan mendadak.'
          }
        ]
      },
      {
        id: 'bab-2-omzet-vs-laba',
        order: 2,
        title: 'Membedakan Omzet dan Laba Bersih',
        summary: 'Angka penjualan besar belum tentu berarti uang yang tersisa juga besar.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Omzet adalah total seluruh uang yang masuk dari penjualan. Laba bersih adalah apa yang benar-benar tersisa setelah seluruh biaya bahan baku, sewa, pengiriman, dan gaji dibayarkan.'
          }
        ]
      },
      {
        id: 'bab-3-arus-kas',
        order: 3,
        title: 'Kebiasaan Evaluasi Kas Bulanan',
        summary: 'Tiga angka penting yang perlu diperiksa setiap tanggal satu.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'list',
            items: [
              'Total pemasukan riil bulan lalu dibandingkan bulan sebelumnya.',
              'Tiga pos pengeluaran terbesar yang dapat dihemat tanpa menurunkan kualitas.',
              'Saldo kas cadangan untuk menghadapi masa sepi minimal satu bulan ke depan.'
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'iklim-energi-bumi',
    title: 'Memahami Iklim, Energi & Masa Depan Bumi',
    subtitle:
      'Penjelasan jernih tentang cara kerja perubahan iklim, transisi energi terbarukan, dan peran kecil yang bermakna.',
    categoryId: 'pengetahuan-umum',
    level: 'Pemula',
    author: 'Dr. Arif Nugroho',
    authorRole: 'Edukator Sains & Lingkungan',
    updatedAt: 'Desember 2026',
    updatedOrder: 2,
    featured: false,
    coverImage: '/src/assets/images/cat_pengetahuan_umum_1798360153464.jpg',
    plateCaption: 'Edisi Kurasi · Pengetahuan Umum',
    description: [
      'Berita tentang gelombang panas, cuaca ekstrem, dan energi bersih hampir setiap minggu hadir di hadapan kita. Namun pembahasan teknis sering membuat isu penting ini terasa jauh dari kehidupan rumah tangga.',
      'Materi ini merangkum ilmu dasar iklim dan energi dalam bahasa populer yang objektif, mudah dicerna, dan relevan dengan keputusan harian kita.'
    ],
    outcomes: [
      'Memahami perbedaan antara cuaca harian dan perubahan iklim jangka panjang.',
      'Mengetahui cara kerja efek rumah kaca secara sederhana.',
      'Mengenal berbagai sumber energi bersih seperti surya, angin, dan air.',
      'Memilih langkah hemat energi rumah tangga yang juga meringankan tagihan.'
    ],
    audience: 'Masyarakat umum yang ingin memahami isu lingkungan modern secara jernih.',
    chapters: [
      {
        id: 'bab-1-cuaca-iklim',
        order: 1,
        title: 'Cuaca Hari Ini vs. Iklim Jangka Panjang',
        summary: 'Mengapa satu minggu hujan lebat tidak membantah tren pemanasan rata-rata bumi.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Cuaca adalah suasana hati langit hari ini: cerah, mendung, atau hujan di satu kota. Iklim adalah pola jangka panjang selama puluhan tahun yang menjadi acuan musim tanam, ketersediaan air, dan kehidupan ekosistem.'
          }
        ]
      },
      {
        id: 'bab-2-efek-rumah-kaca',
        order: 2,
        title: 'Efek Rumah Kaca dengan Bahasa Sederhana',
        summary: 'Selimut alami atmosfer yang membuat bumi hangat—dan mengapa ketebalannya kini berlebih.',
        durationMinutes: 7,
        blocks: [
          {
            type: 'paragraph',
            text: 'Pada kadar alami, gas rumah kaca menjaga bumi agar tidak membeku di malam hari. Masalah muncul ketika pembakaran bahan bakar fosil secara besar-besaran menebalkan selimut tersebut sehingga terlalu banyak panas tertahan di permukaan.'
          }
        ]
      },
      {
        id: 'bab-3-energi-bersih',
        order: 3,
        title: 'Mengenal Transisi Energi Terbarukan',
        summary: 'Dari tenaga surya di atap rumah hingga pembangkit mikrohidro di desa.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Energi terbarukan memanfaatkan arus alam yang terus hadir—cahaya matahari, hembusan angin, dan aliran air—tanpa habis dipakai seperti batu bara atau minyak bumi.'
          }
        ]
      },
      {
        id: 'bab-4-langkah-kecil',
        order: 4,
        title: 'Langkah Rumah Tangga yang Langsung Terasa',
        summary: 'Menghemat listrik, mengurangi sisa makanan, dan memperpanjang umur barang pakai.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'list',
            items: [
              'Manfaatkan pencahayaan alami di siang hari dan matikan perangkat elektronik yang tidak terpakai.',
              'Rencanakan belanja dapur agar bahan makanan tidak terbuang percuma.',
              'Perbaiki barang yang masih layak sebelum membeli yang baru.'
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'literasi-finansial-keluarga',
    title: 'Literasi Finansial & Perencanaan Pribadi',
    subtitle:
      'Pondasi tenang dalam mengatur anggaran bulanan, menyiapkan dana darurat, dan menghindari jebakan utang konsumtif.',
    categoryId: 'pengetahuan-umum',
    level: 'Pemula',
    author: 'Lestari Handayani',
    authorRole: 'Perencana Keuangan Independen',
    updatedAt: 'November 2026',
    updatedOrder: 1,
    featured: false,
    plateVariant: 'compass',
    plateCaption: 'Modul 10 · Perencanaan Pribadi',
    description: [
      'Ketenangan finansial tidak selalu ditentukan oleh seberapa besar penghasilan, melainkan seberapa selaras pengeluaran dengan nilai dan rencana jangka panjang kita. Materi ini membahas dasar pengelolaan uang pribadi tanpa istilah investasi yang rumit.'
    ],
    outcomes: [
      'Memetakan aliran pemasukan dan pengeluaran bulanan secara jujur.',
      'Menyusun prioritas tabungan dana darurat secara bertahap.',
      'Membedakan kebutuhan pokok, kenyamanan, dan keinginan sesaat.'
    ],
    audience: 'Siapa pun yang ingin membangun kebiasaan finansial yang sehat dan terencana.',
    chapters: [
      {
        id: 'bab-1-anggaran-sederhana',
        order: 1,
        title: 'Membuat Anggaran yang Manusiawi',
        summary: 'Anggaran bukan untuk mengekang hidup, melainkan memberi rasa aman saat berbelanja.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Banyak orang berhenti membuat anggaran karena merasa terlalu kaku. Mulailah dengan tiga keranjang besar saja: kebutuhan wajib harian, tabungan masa depan, dan ruang hiburan secukupnya.'
          }
        ]
      },
      {
        id: 'bab-2-dana-darurat',
        order: 2,
        title: 'Mengapa Dana Darurat Menjadi Bantalan Pertama',
        summary: 'Menyiapkan cadangan tunai agar kejutan tak terduga tidak memaksa berutang.',
        durationMinutes: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'Dana darurat berfungsi untuk biaya tak terduga seperti perbaikan kendaraan, kesehatan mendadak, atau masa jeda kerja. Mulailah dari target kecil satu bulan pengeluaran, lalu tingkatkan perlahan.'
          }
        ]
      },
      {
        id: 'bab-3-utang-bijak',
        order: 3,
        title: 'Waspada Cicilan Kecil yang Menumpuk',
        summary: 'Cara menilai sebelum mengambil komitmen cicilan baru.',
        durationMinutes: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'Sebelum mengambil cicilan baru, jumlahkan seluruh cicilan aktif yang sudah berjalan. Jaga agar totalnya tidak menghambat kemampuan menabung dan memenuhi kebutuhan pokok.'
          }
        ]
      }
    ]
  }
];
