/* ============================================================
   DAMPAK karya (masalah -> solusi -> hasil -> manfaat)
   Dipakai galeri.js: blok ini tampil di atas deskripsi teknis pada detail karya.
   Isi hanya fakta yang bisa dipertanggungjawabkan. Mau menambah angka? Cukup tambah baris di `hasil`.
   Field: ringkas (satu baris untuk kartu), status, masalah, solusi, hasil[], manfaat, masukan{teks, oleh},
          halaman + halamanLabel (tombol ke halaman khusus, mis. studi kasus)
   ============================================================ */
const IMPACT = {
  presensi: {
    ringkas: 'Sekitar 1.000 catatan presensi sejak September 2026, dipantau kepala sekolah',
    status: 'Dipakai di sekolah',
    masalah: 'Pencatatan dan pendataan kehadiran guru dan siswa di sekolah masih dilakukan secara manual.',
    solusi: 'Web app presensi untuk guru dan siswa, dibangun sendiri dengan Google Apps Script dan Google Sheets, sehingga data langsung tercatat digital dan bisa dipantau pimpinan.',
    hasil: [
      'Sekitar 1.000 catatan presensi tercatat pada periode 4 September – 28 November 2026',
      'Kepala sekolah memantau kehadiran lewat sistem',
      'Dibangun sendirian dan disempurnakan seiring pemakaian'
    ],
    manfaat: 'Guru bisa melihat jam mengajarnya sendiri, dan data kehadiran tidak lagi bergantung pada catatan manual.',
    masukan: {
      teks: 'Menurut pihak kurikulum dan sejumlah guru, sistem ini sangat membantu karena guru jadi tahu waktu mengajar mereka.',
      oleh: 'Sumantri, S.Pd (Kurikulum) · Siti Nurani, S.Kom · Hj. Siti Robiah, A.Md · M. Asyari Badawi, S.H'
    }
  },
  yupp: {
    ringkas: 'LMS & ujian online; ujian online pertama 7–11 Des 2026',
    status: 'Baru berjalan: ujian online pertama 7–11 Desember 2026',
    masalah: 'Proses belajar, pencatatan, dan pendataan di sekolah sebelumnya serba manual, padahal data harus dikelola admin yang tidak berlatar belakang IT.',
    solusi: 'LMS dan ujian online berbasis Google Apps Script dengan tiga peran (Super Admin, Guru, Siswa), dibuat agar admin non-IT mudah mengelola data. Jawaban siswa tersimpan otomatis, dan kunci jawaban tidak pernah dikirim ke browser siswa.',
    hasil: [
      '286 akun aktif terdaftar: 266 siswa, 18 guru, dan akun pengelola',
      'Ujian online pertama dijalankan pada 7–11 Desember 2026',
      'Dirancang untuk ujian serentak di lab komputer sekolah',
      'Dibangun sendirian dengan Apps Script dan disempurnakan seiring pemakaian'
    ],
    manfaat: 'Guru mengelola soal, ujian, dan nilai dalam satu sistem; siswa mengerjakan ujian online dengan jawaban tersimpan otomatis.',
    halaman: 'studi-kasus-yupp.html',
    halamanLabel: 'Baca studi kasus'
  },
  sekolah: {
    ringkas: '43 klik dan 1,09 rb tayangan di Google dalam 3 bulan',
    status: 'Online',
    masalah: 'Sekolah membutuhkan satu wadah resmi di internet untuk profil, berita, prestasi, dan dokumentasi kegiatan.',
    solusi: 'Website resmi sekolah berbasis HTML, CSS, dan JavaScript, di-deploy di Vercel, berisi profil, berita, prestasi, dan dokumentasi kegiatan.',
    hasil: [
      'Dalam 3 bulan (7 September – 6 Desember 2026) muncul 1,09 ribu kali di hasil pencarian Google dan mendapat 43 klik',
      'Posisi rata-rata di hasil pencarian: 4, dengan CTR 3,9%',
      'Sumber: Google Search Console'
    ],
    manfaat: 'Informasi resmi sekolah dapat ditemukan lewat pencarian Google.'
  },
  sipantau: {
    ringkas: 'Pantau stunting balita untuk posyandu · tahap maintenance',
    status: 'Tahap pemeliharaan (maintenance)',
    masalah: 'Memantau tumbuh kembang balita untuk mendeteksi stunting butuh perhitungan Z-score standar WHO yang rumit bila dikerjakan manual.',
    solusi: 'Sistem informasi berbasis web yang menghitung Z-score (BB/U, TB/U, BB/TB), menentukan status gizi, dan menampilkan grafik pertumbuhan anak dari waktu ke waktu.',
    hasil: [
      'Dibangun atas permintaan dr. Asmia Djunishap untuk kebutuhan posyandu',
      'Mencakup data pasien, pengukuran antropometri, modul gizi, keluhan, dashboard, dan ekspor laporan',
      'Saat ini dalam tahap pemeliharaan'
    ],
    manfaat: 'Dirancang agar petugas posyandu dan puskesmas dapat memantau status gizi anak secara berkala dengan lebih cepat dan terstruktur.'
  },
  nutriscan: {
    ringkas: 'Klasifikasi gizi anak untuk program MBG · tahap maintenance',
    status: 'Tahap pemeliharaan (maintenance)',
    masalah: 'Dalam program Makan Bergizi Gratis (MBG), SPPG perlu menilai status gizi anak dan memilih menu yang tepat, padahal ahli gizi tidak selalu tersedia.',
    solusi: 'Klasifikasi status gizi anak ke lima kelompok dengan K-Means berbasis standar WHO, lengkap dengan kebutuhan gizi harian, saran intervensi, dan menu MBG.',
    hasil: [
      'Model dilatih pada dataset 2.500 record yang dibangun dari tabel LMS resmi WHO',
      'Jumlah kelompok (k=5) dipilih lewat evaluasi k=2 sampai 10 (Silhouette 0,3238)',
      'Saat ini dalam tahap pemeliharaan'
    ],
    manfaat: 'Dirancang agar SPPG dapat mengklasifikasikan gizi anak dan memilih menu dengan cepat tanpa menunggu ahli gizi.'
  },
  riset: {
    ringkas: '1.250 sesi uji: Role Prompting terbaik, Hybrid paling konsisten',
    status: 'Draft publikasi, dalam proses submit',
    masalah: 'Literature review memakan waktu dan LLM makin sering dipakai untuk membantunya, tetapi belum jelas teknik prompting mana yang paling baik, terutama untuk pertanyaan berbahasa Indonesia di bidang Ilmu Komputer.',
    solusi: 'Eksperimen terkontrol: 5 teknik prompting x 50 pertanyaan riset x 6 subbidang x 5 pengulangan = 1.250 sesi pada Claude Sonnet 4.6, dinilai dua LLM juri, metrik BLEU, ROUGE-L, BERTScore, dan uji statistik.',
    hasil: [
      'Role Prompting memberi kualitas tertinggi (skor rata-rata 4,712 dari 5)',
      'Hybrid Prompting paling konsisten antar-percobaan, tetapi kualitasnya terendah: kualitas dan konsistensi ternyata dua hal berbeda',
      'Hanya perbandingan Role vs Chain-of-Thought dan Role vs Hybrid yang tetap signifikan setelah koreksi Bonferroni'
    ],
    manfaat: 'Panduan memilih teknik prompting sesuai tujuan: Role untuk kualitas (terutama AI/ML dan Rekayasa Perangkat Lunak), Hybrid untuk hasil yang konsisten. Catatan: akurasi referensi tidak diverifikasi ke database ilmiah, jadi sitasi dari LLM tetap harus dicek manual.',
    halaman: 'riset.html',
    halamanLabel: 'Lihat halaman riset'
  }
};

export const ITEMS = [
  { t: "Poster SPMB 2026", c: "Poster", y: 2026, s: "p", imgs: ['2.png', '35.png'], link: "", tools: ["Canva", "ChatGPT"], d: "Poster Sistem Penerimaan Murid Baru (SPMB) SMP YUPPENTEK 1 Legok Tahun Pelajaran 2027/2028 yang dirancang dengan konsep visual dinamis, modern, dan penuh energi. Menggunakan dominasi warna biru yang merepresentasikan identitas sekolah, dipadukan dengan elemen grafis, efek pencahayaan, serta komposisi siswa yang dibuat seolah berinteraksi langsung dengan audiens untuk menciptakan kesan menarik dan komunikatif. Informasi mengenai persyaratan pendaftaran, periode diskon uang masuk, serta waktu pendaftaran disusun secara terstruktur agar mudah dipahami, sekaligus menjadikan poster ini sebagai media promosi sekolah yang informatif, atraktif, dan mampu menarik perhatian calon murid baru." },
  { t: "Poster Kawasan Bebas Asap Rokok", c: "Informasi Sekolah", y: 2026, s: "l", img: "3.png", link: "", tools: ["Canva", "ChatGPT", "Visual Design", "Typography"], d: "Poster informasi mengenai penerapan Kawasan Bebas Asap Rokok di lingkungan SMP YUPPENTEK 1 Legok yang dirancang sebagai media sosialisasi kebijakan sekolah sekaligus pengingat bagi seluruh warga sekolah, tamu, dan pengunjung untuk menjaga lingkungan tetap sehat, nyaman, aman, dan bebas dari asap rokok. Menggabungkan elemen visual simbol larangan merokok, tipografi tegas, perpaduan warna biru dan merah, serta tata letak informasi yang terstruktur untuk memperkuat pesan utama agar mudah dipahami. Poster ini memuat larangan merokok, penggunaan rokok elektrik atau vape, serta membuang puntung rokok sembarangan, dilengkapi dasar hukum dan nomor surat keputusan kepala sekolah sebagai bentuk penegasan kebijakan." },
  { t: "Poster Keselamatan Penggunaan Sepeda Listrik", c: "Kampanye Edukasi", y: 2026, s: "p", img: "4.png", link: "", tools: ["Canva", "ChatGPT", "Visual Design"], d: "Poster edukasi keselamatan penggunaan sepeda listrik bagi siswa SMP YUPPENTEK 1 Legok yang dirancang sebagai media kampanye untuk meningkatkan kesadaran akan pentingnya berkendara secara aman, tertib, dan bertanggung jawab. Mengusung konsep visual yang dinamis dengan ilustrasi siswa, lingkungan sekolah, serta perpaduan warna biru, hijau, dan merah untuk membedakan tindakan yang dianjurkan dan yang dilarang. Informasi disajikan melalui pembagian visual “Boleh Dilakukan” dan “Tidak Boleh Dilakukan”, mencakup penggunaan helm, batas jumlah penumpang, kepatuhan terhadap rambu lalu lintas, larangan menggunakan ponsel saat berkendara, hingga aturan parkir dan penggunaan sepeda listrik. Dirancang agar pesan keselamatan dapat dipahami dengan cepat, menarik perhatian siswa, serta mendukung terciptanya budaya tertib dan keselamatan di lingkungan sekolah." },
  { t: "Poster Classmeeting Volleyball 2026", c: "Event & Sport Design", y: 2026, s: "p", img: "5.png", link: "", tools: ["Canva", "ChatGPT"], d: "Poster promosi kegiatan Classmeeting Volleyball SMP YUPPENTEK 1 Legok Tahun 2026 yang dirancang untuk membangun antusiasme siswa dalam menyambut kompetisi olahraga antarkelas. Mengusung konsep sporty, energik, dan modern dengan perpaduan warna hijau, biru, serta putih, desain ini menonjolkan tipografi berkarakter tegas, elemen bola voli sebagai visual utama, dan komposisi grafis yang dinamis untuk menghadirkan atmosfer pertandingan. Informasi mengenai tanggal pelaksanaan, waktu, lokasi, serta ajakan berkompetisi dikemas secara menarik dan mudah dibaca, menjadikan poster ini sebagai media publikasi yang tidak hanya informatif, tetapi juga mampu merepresentasikan semangat sportivitas, kebersamaan, dan persaingan sehat di lingkungan sekolah." },
  { t: "Smart Attendance (RFID + IoT)", c: "Projek", y: 2024, s: "l", img: "iott.png", link: "https://github.com/bmbng09/Smart-Attendance-System-dengan-RFID-IoT", tools: ["ESP32", "RFID", "Google Sheets"], d: "Presensi siswa otomatis pakai RFID dan ESP32, data terkirim real-time ke Google Sheets." },
  { t: "NongkiYuk!", c: "UI/UX", y: 2024, s: "p", img: "mobilee.jpg", link: "https://github.com/bmbng09/nongki_yuk", tools: ["Figma"], d: "Prototipe aplikasi cari tempat nongkrong di Jakarta Selatan lengkap dengan prediksi keramaian." },
  { t: "Website SMP YUPPENTEK 1 Legok", impact: IMPACT.sekolah, c: "Web", y: 2025, s: "l", img: "web.png", link: "https://smpyuppentek-1-legok.vercel.app/", tools: ["HTML", "CSS", "JavaScript"], d: "Website resmi sekolah: profil, berita, prestasi, dan dokumentasi kegiatan." },
  { t: "Website Presensi Guru dan Siswa", impact: IMPACT.presensi, c: "Web", y: 2025, s: "l", img: "app.png", link: "https://script.google.com/macros/s/AKfycbyIO-msUjKvoxZUTgGBFl6_gfayJHXceh2Q_aBKrdiAXEDz1fgqos1Apq6s04mXWeWg/exec", tools: ["Apps Script", "Spreadsheet"], d: "Sistem presensi berbasis web untuk guru dan siswa SMP YUPPENTEK 1 Legok, dibangun dengan Google Apps Script dan Google Sheets sebagai basis data. Kehadiran tercatat digital dan dapat dipantau oleh pimpinan sekolah." },
  { t: "Dashboard Monitoring Sampah", c: "Data", y: 2024, s: "l", img: "visdat.png", link: "https://github.com/bmbng09/DashboardMonitoringSampah", tools: ["Dashboard", "Visualisasi Data"], d: "Dashboard interaktif tren timbulan dan daur ulang sampah wilayah Jawa." },
  { t: "Analisis Aksen Bicara (MFCC)", c: "Riset", y: 2023, s: "p", img: "psd.png", link: "https://github.com/bmbng09/SpeechAccent-MFCC", tools: ["Python", "Librosa"], d: "Riset akustik logat mahasiswa dari 5 wilayah Indonesia." },
  { t: "Tentang Bambang", c: "Personal", y: 2026, s: "p", imgs: ['1.png', '37.png', '38.jpeg', '36.JPG'], link: "https://github.com/bmbng09/", tools: ["Canva", "JavaScript", "Google Apps Script", "HTML", "CSS", "Google Workspace", "GitHub", "Vercel", "Prompter", "AI Tools"], d: "Saya merupakan lulusan Universitas Pertamina dengan IPK 3,34 yang memiliki ketertarikan pada teknologi, desain, dan pengembangan digital. Saat ini saya menjadi bagian dari SMP YUPPENTEK 1 Legok di bidang IT dan Media Sekolah, terlibat dalam pengelolaan teknologi, pengembangan website, publikasi informasi, pembuatan konten visual, serta berbagai kebutuhan digital sekolah. Saya senang mengeksplorasi hal baru, mempelajari berbagai tools, dan menggabungkan logika dengan kreativitas untuk menciptakan solusi yang tidak hanya menarik secara visual, tetapi juga fungsional dan bermanfaat. Bagi saya, setiap ide memiliki potensi untuk dikembangkan menjadi sesuatu yang nyata, dan setiap proses adalah kesempatan untuk terus belajar, bertumbuh, serta menghasilkan karya yang lebih baik." },
  { t: "Poster Hari Statistik Nasional 2026", c: "Educational & Data Visualization Design", y: 2026, s: "p", img: "7.png", link: "", tools: ["Canva", "Photoshop", "ChatGPT", "Visual Design", "AI Image Generation"], d: "Poster peringatan Hari Statistik Nasional 26 September 2026 yang mengangkat tema data, analisis, dan rasa ingin tahu melalui pendekatan visual edukatif yang modern dan personal. Menggabungkan elemen ilustrasi statistik seperti grafik, diagram, simbol matematis, dokumen analisis, dan visualisasi data dengan komposisi portrait sebagai pusat perhatian. Mengusung palet warna biru dan putih yang memberikan kesan intelektual, bersih, dan futuristik, desain ini membawa pesan bahwa setiap insight besar berawal dari sebuah pertanyaan sederhana. Proses perancangan memadukan eksplorasi konsep, storytelling visual, komposisi elemen digital, serta pemanfaatan AI untuk membangun visual yang relevan dengan tema statistik, sekaligus menjadikan poster sebagai media komunikasi yang informatif, inspiratif, dan memiliki karakter visual tersendiri." },
  { t: "Poster Hari Ibu Nasional 2026", c: "Social & Commemorative Design", y: 2026, s: "p", img: "11.png", link: "", tools: ["Canva", "ChatGPT", "Visual Storytelling", "Typography"], d: "Poster peringatan Hari Ibu Nasional 22 Desember 2026 yang dirancang dengan pendekatan visual storytelling untuk menyampaikan apresiasi terhadap kasih sayang, pengorbanan, kekuatan, dan peran seorang ibu. Mengusung gaya editorial dengan komposisi portrait, perpaduan tipografi dekoratif dan modern, serta dominasi warna netral yang memberikan kesan hangat, elegan, dan emosional. Visual ibu dan anak menjadi pusat perhatian, diperkuat dengan elemen grafis, permainan ruang, serta aksen warna yang merepresentasikan nurturing, selfless, dan resilient. Desain ini dibuat tidak sekadar sebagai ucapan peringatan, tetapi sebagai media visual yang mengangkat nilai kasih, ketulusan, dan penghargaan terhadap sosok ibu melalui komposisi yang artistik dan pesan yang personal." },
  { t: "Research Paper: Comparative Analysis of Prompting Techniques", impact: IMPACT.riset, c: "Research & Publication", y: 2026, s: "p", img: "6.png", link: "", tools: ["Large Language Models", "Claude", "Prompt Engineering", "Scientific Research", "Data Analysis"], d: "Draft publikasi ilmiah yang mengkaji perbandingan berbagai teknik prompting pada Large Language Model (LLM) dalam mendukung studi literatur ilmiah bidang Computer Science. Penelitian ini mengeksplorasi lima pendekatan prompting, yaitu Zero-Shot, One-Shot, Chain-of-Thought, Role Prompting, dan Hybrid Prompting, melalui evaluasi multi-aspek terhadap kualitas respons, konsistensi output, serta relevansi hasil pencarian literatur akademik. Melibatkan eksperimen pada berbagai subbidang Computer Science dengan pendekatan evaluasi kuantitatif dan analisis komparatif untuk memahami efektivitas masing-masing teknik. Proyek ini menjadi bagian dari pengalaman akademik saya dalam mengeksplorasi pemanfaatan kecerdasan buatan, metodologi eksperimental, analisis data, serta penerapan Large Language Model dalam mendukung proses penelitian ilmiah." },
  { t: "Poster Hari Kunjung Perpustakaan 2026", c: "Literacy & Campaign Design", y: 2026, s: "p", img: "8.png", link: "", tools: ["Canva", "Photoshop", "ChatGPT", "Visual Storytelling"], d: "Poster peringatan Hari Kunjung Perpustakaan yang dirancang dengan pendekatan cinematic visual storytelling untuk membangun suasana literasi yang hangat, reflektif, dan dekat dengan kehidupan siswa. Menghadirkan visual siswa yang sedang membaca di perpustakaan dengan teknik komposisi foreground, depth, pencahayaan lembut, serta perpaduan warna biru gelap untuk menciptakan kesan tenang, intim, dan penuh makna. Tipografi yang tegas namun elegan dipadukan dengan pesan “Saatnya melangkah lebih dekat dengan ilmu, karena setiap kunjungan membuka lebih banyak peluang” sebagai penguatan makna bahwa perpustakaan bukan sekadar ruang membaca, melainkan tempat menemukan pengetahuan, inspirasi, dan perspektif baru. Desain ini dikembangkan sebagai media kampanye literasi yang mengedepankan kekuatan visual, atmosfer, dan pesan sederhana yang mampu membangun ketertarikan siswa terhadap budaya membaca." },
  { t: "Poster Hari Belanja Online Nasional 2026", c: "Campaign & Promotional Design", y: 2026, s: "p", img: "10.png", link: "", tools: ["Canva", "Photoshop", "ChatGPT", "AI Image Generation", "Visual Composition"], d: "Poster peringatan Hari Belanja Online Nasional yang mengadaptasi konsep digital shopping ke dalam konteks kebutuhan pendidikan dan perlengkapan sekolah. Menghadirkan visual siswa yang sedang berinteraksi dengan smartphone, didukung ilustrasi antarmuka belanja digital, berbagai perlengkapan sekolah, serta komposisi produk yang mengelilingi subjek utama untuk menciptakan suasana modern, interaktif, dan dekat dengan keseharian siswa. Dominasi warna biru dipadukan dengan aksen kuning dan oranye untuk membangun kesan cerah, energik, dan identik dengan aktivitas belanja online. Desain ini mengeksplorasi perpaduan antara visual promosi digital, storytelling, dan pendekatan kreatif yang menghubungkan momentum nasional dengan kehidupan pelajar, sekaligus menyampaikan pesan melalui visual yang atraktif, relevan, dan mudah dikenali." },
  {
  t: 'Back to School After PJJ: Semangat Kembali Belajar di SMP YUPPENTEK 1 Legok',
  c: 'Poster',
  y: 2026,
  s: 'p',
  img: '12.png',
  link: '',
  tools: ['Canva', 'ChatGPT', 'Visual Design', 'Typography'],
  d: 'Poster Back to School yang mengangkat semangat siswa untuk kembali ke sekolah setelah pembelajaran jarak jauh (PJJ), dengan konsep visual pintu sekolah terbuka, suasana cerah, serta elemen perlengkapan sekolah yang merepresentasikan awal perjalanan belajar yang baru.'
  },
  {
  t: 'Happy New Year 2027: A Fresh Start for a Brighter Journey',
  c: 'Poster',
  y: 2026,
  s: 'p',
  img: '13.png',
  link: '',
  tools: ['Canva', 'ChatGPT', 'Visual Design', 'Typography'],
  d: 'Poster perayaan Tahun Baru 2027 untuk SMP YUPPENTEK 1 Legok dengan konsep kalender biru, kotak hadiah terbuka, dan siswa sebagai pusat visual. Menggambarkan awal yang baru, semangat, harapan, serta perjalanan menuju masa depan yang lebih cerah.'
  },
  {
  t: 'Merry Christmas 2026',
  c: 'Poster',
  y: 2026,
  s: 'p',
  img: '14.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'Poster ucapan Merry Christmas 2026 dengan konsep malam yang hangat, langit biru gelap, cahaya bintang, dan bulan purnama. Menampilkan siswa SMP YUPPENTEK 1 Legok mengenakan topi Santa Claus serta membawa hadiah, menghadirkan pesan damai, kebahagiaan, dan harapan di momen Natal. Mengusung pesan “May the spirit of Christmas bring peace, happiness, and hope to us all.”'
  },
  {
  t: 'Asesmen Sumatif Akhir Semester (ASAS) Ganjil Tahun Ajaran 2026/2027',
  c: 'Poster',
  y: 2026,
  s: 'p',
  img: 'gambar15.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'Poster informasi pelaksanaan Asesmen Sumatif Akhir Semester (ASAS) Ganjil Praktik dan Teori SMP YUPPENTEK 1 Legok Tahun Ajaran 2026/2027. Kegiatan asesmen dilaksanakan pada tanggal 27 November sampai dengan 11 Desember 2026. Melalui kegiatan ini, peserta didik diharapkan dapat menunjukkan hasil belajar terbaik dengan menjunjung tinggi nilai kejujuran, kedisiplinan, dan tanggung jawab.'
  },
  {
  t: 'World Chocolate Day',
  c: 'Poster Design',
  y: 2026,
  s: 'p',
  img: '16.png',
  link: '',
  tools: ['Canva', 'AI Image Generation', 'Photo Editing'],
  d: 'Poster peringatan World Chocolate Day dengan konsep visual bertema cokelat, menampilkan komposisi berbagai produk cokelat yang mengelilingi siswa sebagai fokus utama. Mengusung suasana hangat, playful, dan cinematic dengan perpaduan warna cokelat yang memperkuat nuansa perayaan.'
  },
  {
  t: '7 Hal yang Diperbolehkan dalam Penggunaan Gawai di Sekolah',
  c: 'Poster Edukasi',
  y: 2026,
  s: 'p',
  img: '17.png',
  link: '',
  tools: ['Canva', 'AI Image Generation', 'Photo Editing'],
  d: 'Poster edukasi mengenai ketentuan penggunaan gawai di lingkungan sekolah berdasarkan kebijakan sekolah dan Surat Edaran Menteri Pendidikan Dasar dan Menengah RI Nomor 18 Tahun 2026. Mengemas informasi dalam bentuk visual yang komunikatif dengan konsep investigasi, menampilkan siswa sebagai figur utama, serta menyajikan tujuh poin penggunaan gawai yang diperbolehkan di sekolah.'
  },
  {
  t: 'Selamat Hari Ayah 2026',
  c: 'Poster Design',
  y: 2026,
  s: 'p',
  img: '18.png',
  link: '',
  tools: ['Canva', 'AI Image Generation', 'Photo Editing'],
  d: 'Poster peringatan Hari Ayah 2026 dengan konsep visual cinematic dan warm tone. Menampilkan seorang anak dengan kacamata yang sedang membaca koran sambil menikmati minuman, dipadukan dengan suasana ruang keluarga yang hangat dan pencahayaan golden hour. Menghadirkan kesan humor, nostalgia, dan kehangatan keluarga dalam desain ucapan yang sederhana namun memorable.'
  },
  {
  t: 'Pemeriksaan Kesehatan Gratis (PKG) Bersama Puskesmas Legok',
  c: 'Poster & Dokumentasi Kegiatan',
  y: 2026,
  s: 'p',
  img: '19.png',
  link: '',
  tools: ['Canva', 'AI Image Generation', 'Photo Editing'],
  d: 'Poster informasi kegiatan Pemeriksaan Kesehatan Gratis (PKG) di SMP YUPPENTEK 1 Legok bekerja sama dengan Puskesmas Legok. Desain dibuat dengan pendekatan clean, modern, dan informatif menggunakan dominasi warna biru serta layout dokumentasi berbentuk kolase. Kegiatan ini bertujuan mengetahui status kesehatan siswa, mendeteksi masalah kesehatan sejak dini, memberikan edukasi kesehatan, serta menyediakan rujukan lebih lanjut apabila diperlukan.'
  },
  {
  t: 'Memperingati Hari Batik Nasional 2025',
  c: 'Peringatan',
  y: 2026,
  s: 'p',
  img: '20.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'Memperingati Hari Batik Nasional, mari kita kenali dan lestarikan keindahan batik sebagai warisan budaya Indonesia. Setiap helai batik menyimpan makna, filosofi, dan cerita yang mencerminkan kekayaan budaya bangsa. Mari bangga mengenakan batik dan terus menjaga warisan budaya Indonesia agar tetap hidup dan dikenal hingga generasi mendatang.'
  },
  {
  t: 'Memperingati Hari Museum Nasional 2026',
  c: 'Peringatan',
  y: 2026,
  s: 'p',
  img: '21.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'Selamat Hari Museum Nasional! Museum bukan sekadar tempat menyimpan benda bersejarah, tetapi juga ruang belajar, mengenal perjalanan bangsa, serta memahami nilai budaya dan sejarah Indonesia. Mari jadikan museum sebagai sumber pengetahuan, inspirasi, dan sarana untuk menjaga warisan sejarah bangsa agar tetap lestari bagi generasi mendatang.'
  },
{ t: 'SiPantau', impact: IMPACT.sipantau, c: 'Web', y: 2026, s: 'l', imgs: ['46.png', '47.png','48.png','49.png','50.png'], link: 'https://github.com/bmbng09/SiPantau', tools: ['PHP 8', 'PDO', 'MySQL', 'REST API', 'JavaScript', 'HTML/CSS', 'Chart.js', 'WHO Child Growth Standards 2006', 'Z-score (TB/U, BB/U, BB/TB)', 'AKG 2019'], d: 'Sistem Informasi Pemantauan Tumbuh Kembang Anak (SiPantau) untuk membantu posyandu dan puskesmas memantau balita stunting secara berkala. Petugas dapat mengelola data pasien lengkap (identitas anak, orang tua, posyandu, riwayat kelahiran, dan status ASI), mencatat pengukuran antropometri (berat, tinggi, lingkar kepala, LILA), lalu sistem menghitung Z-score BB/U, TB/U, dan BB/TB berdasarkan standar WHO 2006 untuk menentukan status gizi: normal, stunted, atau severely stunted. Perkembangan anak ditampilkan dalam grafik pertumbuhan dari waktu ke waktu. Modul Gizi & Makanan mencatat konsumsi harian per waktu makan, membandingkannya dengan kebutuhan AKG 2019 yang ditambah 25% untuk catch-up growth, serta memberi rekomendasi makanan sesuai usia. Modul Keluhan mencatat keluhan klinis dengan tingkat urgensi dan tindak lanjut. Dashboard menampilkan ringkasan status gizi, pasien terbaru, dan rekap per posyandu, dilengkapi laporan dan ekspor CSV. Backend dibangun dengan PHP (PDO) dan MySQL berupa enam tabel serta tiga view, dengan arsitektur REST API yang terpisah dari frontend single page.' },
{
  t: 'Open Recruitment Calon Pengurus OSIS SMP YUPPENTEK 1 Legok 2027/2028',
  c: 'Pengumuman',
  y: 2026,
  s: 'p',
  img: '22.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'OSIS SMP YUPPENTEK 1 Legok membuka kesempatan bagi siswa untuk bergabung menjadi calon pengurus OSIS periode 2027/2028. Jadilah bagian dari perubahan, kembangkan potensi kepemimpinan, tingkatkan kreativitas, serta berkontribusi aktif dalam berbagai kegiatan sekolah. Bagi siswa yang berminat, silakan melakukan pendaftaran melalui QR Code yang tersedia pada poster. Mari bersama membangun OSIS yang aktif, kreatif, inspiratif, dan bertanggung jawab.'
},
{
  t: 'Lomba Bulan Bahasa dan Sastra SMP YUPPENTEK 1 Legok 2026',
  c: 'Kegiatan',
  y: 2026,
  s: 'p',
  img: '23.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'Dalam rangka memperingati Bulan Bahasa dan Sastra, SMP YUPPENTEK 1 Legok menyelenggarakan berbagai perlombaan yang mendorong kreativitas, kemampuan berbahasa, serta kecintaan siswa terhadap sastra. Kegiatan ini meliputi Lomba Cipta Puisi, Lomba Susun Kata, dan Lomba Poster Digital. Kegiatan ini menjadi wadah bagi para siswa untuk mengekspresikan ide, mengembangkan bakat, serta meningkatkan semangat berkarya melalui bahasa dan kreativitas.'
},

{ t: 'NutriScan Anak', impact: IMPACT.nutriscan, c: 'Web', y: 2026, s: 'l',  imgs: ['40.png', '41.png','42.png','43.png','44.png','45.png'], link: 'https://nutri-scan-anak.vercel.app/', tools: ['Python 3.12', 'scikit-learn', 'K-Means (k-means++)', 'StandardScaler', 'WHO LMS Box-Cox', 'NumPy', 'Pandas', 'Chart.js 4.4', 'HTML/CSS/JS', 'Vercel'], d: 'Sistem penilaian status gizi anak untuk program Makan Bergizi Gratis (MBG) yang membantu SPPG mengklasifikasikan gizi anak dan memilih menu yang tepat tanpa harus menunggu ahli gizi. Dataset 2.500 record anak usia 6-216 bulan dibangun dari tabel LMS resmi WHO (MGRS 2006 dan Growth Reference 2007), dengan distribusi status gizi mengacu pada prevalensi SSGI 2022. Setiap data memiliki 13 fitur klinis: usia, berat, tinggi, IMT, Z-score BB/U, TB/U, BB/TB, serta kebutuhan energi, protein, karbohidrat, lemak, zat besi, dan kalsium berdasarkan AKG 2019. Model K-Means dengan inisialisasi k-means++ (n_init=25, max_iter=500) dipilih pada k=5 setelah evaluasi k=2-10 menggunakan Elbow, Silhouette (0,3238), Davies-Bouldin, dan Calinski-Harabasz. Hasilnya lima kelompok: Gizi Buruk, Kurang, Baik, Lebih, dan Obesitas. Pengguna memasukkan jenis kelamin, usia, berat, dan tinggi badan, lalu sistem menghitung Z-score WHO, memprediksi kelompok gizi lewat jarak ke centroid, dan menampilkan kebutuhan gizi harian, saran intervensi, serta menu MBG lengkap dengan kandungan gizi per hidangan. Dilengkapi dashboard analitik berupa distribusi cluster, kurva elbow-silhouette, dan rata-rata kebutuhan energi per kelompok.' },

{
  t: 'YUPP 1 ACADEMY - LMS dan Ujian Online SMP YUPPENTEK 1 Legok',
  impact: IMPACT.yupp,
  c: 'Web',
  y: 2026,
  s: 'l',
  imgs: ['60.png', '61.png','63.png'],
  link: 'https://sites.google.com/view/lmsyupp1lgk/lms-smp-yuppentek-1-legok',
  tools: ['Google Apps Script', 'Google Sheets', 'Google Drive', 'HTML', 'CSS', 'JavaScript'],
  d: 'YUPP 1 ACADEMY adalah sistem pembelajaran (LMS) sekaligus ujian online untuk SMP YUPPENTEK 1 Legok, dibangun sebagai Google Apps Script Web App dengan Google Sheets sebagai basis data dan Google Drive untuk penyimpanan berkas. Tiga peran pengguna: Super Admin, Guru, dan Siswa, dengan hak akses diperiksa di sisi server pada setiap permintaan. Fitur utama: materi dan tugas, bank soal (pilihan ganda, pilihan ganda kompleks, benar/salah, isian, esai) dengan impor Excel, ujian online dengan jawaban tersimpan otomatis dan batas waktu dari server, penilaian dan rekap nilai, pengumuman, serta audit log dan backup. Keamanan: password di-hash (PBKDF2 dengan salt dan pepper), wajib ganti password saat login pertama, pembatasan percobaan login, token bertanda tangan, dan kunci jawaban tidak pernah dikirim ke browser siswa. Dirancang untuk sekitar 266 siswa dan 18 guru dengan penggunaan serentak di lab komputer sekolah.'
},
{
  t: 'Selamat Hari Guru Nasional 2026: Pengabdian Tanpa Batas',
  c: 'Peringatan',
  y: 2026,
  s: 'p',
  img: '26.png',
  link: '',
  tools: ['Canva', 'Photoshop', 'AI Image Generation'],
  d: 'Dalam rangka memperingati Hari Guru Nasional Tahun 2026, SMP YUPPENTEK 1 Legok menyampaikan apresiasi dan penghargaan setinggi-tingginya kepada seluruh guru atas dedikasi, pengabdian, dan perjuangannya dalam mendidik generasi penerus bangsa. Mengusung tema “Pengabdian Tanpa Batas”, momentum ini menjadi pengingat bahwa guru memiliki peran penting dalam membentuk karakter, menumbuhkan semangat belajar, serta mengantarkan peserta didik menuju masa depan yang lebih baik. Selamat Hari Guru Nasional, 25 November 2026. Guru Hebat, Indonesia Kuat!'
},
{
  t: 'Pengumuman Pergantian Akun Instagram SMP YUPPENTEK 1 Legok',
  c: 'Pengumuman',
  y: 2026,
  s: 'p',
  img: '27.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'SMP YUPPENTEK 1 Legok mengumumkan pergantian akun Instagram resmi sekolah. Akun Instagram yang sebelumnya menggunakan nama smpyuppentek1legok kini beralih menjadi @smp.yuppentek1legok. Jangan lupa follow akun Instagram terbaru kami untuk mendapatkan informasi terkini mengenai kegiatan sekolah, prestasi siswa, serta berbagai pengumuman penting lainnya.'
},
{
  t: 'Memperingati Hari Musik Internasional',
  c: 'Peringatan',
  y: 2026,
  s: 'p',
  img: '28.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'Selamat Hari Musik Internasional! Musik menjadi bahasa universal yang mampu menyatukan perasaan, menumbuhkan kreativitas, dan menghadirkan inspirasi. Mari jadikan musik sebagai sarana berekspresi, berkarya, serta mempererat kebersamaan melalui nada dan melodi.'
},
{
  t: 'Memperingati Hari Keuangan Nasional',
  c: 'Peringatan',
  y: 2026,
  s: 'p',
  img: '33.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'Memperingati Hari Keuangan Nasional, mari tingkatkan kesadaran akan pentingnya mengelola keuangan dengan bijak, memahami nilai uang, serta membangun kebiasaan menabung dan bertanggung jawab dalam menggunakan uang sejak dini.'
},
{
  t: 'Selamat Memperingati Isra Mi’raj Nabi Muhammad SAW 1448 H',
  c: 'Peringatan',
  y: 2027,
  s: 'p',
  img: '34.png',
  link: '',
  tools: ['Canva', 'AI Image Generation'],
  d: 'Selamat memperingati Isra Mi’raj Nabi Muhammad SAW, 5 Januari 2027 bertepatan dengan 27 Rajab 1448 H. Semoga peringatan ini menjadi momentum untuk meningkatkan keimanan, memperbaiki akhlak, serta meneladani perjalanan dan keteladanan Rasulullah SAW dalam kehidupan sehari hari.'
},
];