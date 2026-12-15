/* my loker — data layer
   - SEED_JOBS: read-only default job listings (Makassar area).
   - colorFor(): trusted hex map for category badges.
   - getJobs()/saveJobs()/resetJobs(): persisted in localStorage, sanitized on read.
   Depends on: js/utils.js (sanitizeJob, sanitizeJobs).
*/

/* ===================== SEED DATA ===================== */
/* Koordinat area nyata Makassar & sekitarnya. Phone = format 62xxx untuk WhatsApp. */
const SEED_JOBS = [
  {id:1,title:"Barista Cafe Part-Time",company:"Kopi Kita Makassar",category:"Kuliner",type:"onsite",
   area:"Panakkukang",address:"Jl. Boulevard No.12, Panakkukang, Makassar",
   lat:-5.1600,lng:119.4400,salary:35000,salaryUnit:"hari",schedule:"Fleksibel",weeklyHours:20,
   phone:"6281244556677",posted:1,tags:["Barista","Cafe","Coffee"],remote:false,
   desc:"Membantu operasional kafe: meracik kopi, melayani pelanggan, dan menjaga kebersihan area. Pelatihan disediakan, cocok untuk mahasiswa yang suka ngobrol dan belajar hal baru.",
   duties:["Meresepkan minuman sesuai standar","Melayani pelanggan dengan ramah","Menjaga kebersihan bar & area duduk","Membantu closing kasir"]},
  {id:2,title:"Tutor Matematika SMA",company:"Bimbel Cendekia Makassar",category:"Pendidikan",type:"onsite",
   area:"Rappocini",address:"Jl. Sultan Alauddin No.88, Rappocini, Makassar",
   lat:-5.1300,lng:119.4800,salary:50000,salaryUnit:"jam",schedule:"Sore",weeklyHours:12,
   phone:"6281340011223",posted:3,tags:["Tutor","Matematika","SMA"],remote:false,
   desc:"Mengajar privat/group siswa SMA untuk persiapan UTBK & ujian sekolah. Diharapkan IPK minimal 3.0 dan menguasai materi Matematika SMA.",
   duties:["Menyiapkan materi sesuai silabus","Mengajar 2-3 sesi per sore","Membuat latihan & evaluasi","Komunikasi dengan ortu via grup"]},
  {id:3,title:"Admin Sosial Media & Konten",company:"Distrotech Jaya",category:"Digital",type:"remote",
   area:"Remote",address:"Bisa dikerjakan dari mana saja",lat:-5.1400,lng:119.4500,
   salary:1500000,salaryUnit:"bulan",schedule:"Fleksibel",weeklyHours:15,phone:"6281557788990",posted:2,
   tags:["Sosmed","Admin","Konten"],remote:true,
   desc:"Mengelola Instagram & TikTok toko retail. Buat konten edukatif-produk 3-4x seminggu. Cocok untuk mahasiswa kreatif yang punya HP bagus dan suka editing.",
   duties:["Membuat 12 konten/bulan","Reply DM & komentar","Laporan engagement mingguan","Live TikTok 2x/minggu"]},
  {id:4,title:"Kasir Mini Market Shift Sore",company:"Mega Mart Daya",category:"Retail",type:"onsite",
   area:"Daya",address:"Jl. Daya No.45, Biringkanaya, Makassar",
   lat:-5.1700,lng:119.4600,salary:32000,salaryUnit:"hari",schedule:"Sore",weeklyHours:25,
   phone:"6282145678901",posted:5,tags:["Kasir","Retail","Customer Service"],remote:false,
   desc:"Melayani transaksi kasir, merapikan etalase, dan membantu pelanggan. Shift sore 14:00-21:00, cocok setelah kuliah pagi.",
   duties:["Transaksi kasir akurat","Merapikan display produk","Stok opname harian","Layanan pelanggan ramah"]},
  {id:5,title:"Waiter/Waitress Restoran",company:"Sop Saudara Hj. Aco",category:"Kuliner",type:"onsite",
   area:"Jenderal Sudirman",address:"Jl. Jenderal Sudirman No.15, Makassar",
   lat:-5.1480,lng:119.4150,salary:38000,salaryUnit:"hari",schedule:"Fleksibel",weeklyHours:24,
   phone:"6281222334455",posted:2,tags:["Waiter","Restoran","F&B"],remote:false,
   desc:"Melayani tamu, mengantar pesanan, dan menjaga kebersihan meja. Termasuk makan staff. Shift lunch & dinner tersedia.",
   duties:["Menerima pesanan tamu","Mengantar & membersihkan meja","Menjelaskan menu","Membantu dapur saat ramai"]},
  {id:6,title:"Crew Event Konser Musik",company:"Makassar Event Production",category:"Event",type:"onsite",
   area:"Tanjung Bunga",address:"Trans Studio, Jl. Metro Tanjung Bunga, Makassar",
   lat:-5.1856,lng:119.4306,salary:150000,salaryUnit:"event",schedule:"Weekend",weeklyHours:8,
   phone:"6281334455667",posted:1,tags:["Event","Crew","Weekend"],remote:false,
   desc:"Bertugas sebagai crew acara konser & festival musik. Bongkar-pasang panggung, kontrol tiket, dan arahkan pengunjung. Dibayar per event.",
   duties:["Bongkar-pasung panggung","Kontrol & arahkan tiket","Briefing keamanan","Pekerjaan lapangan intens"]},
  {id:7,title:"Desainer Grafis Freelance",company:"Studio Kreatif Pettarani",category:"Kreatif",type:"remote",
   area:"Remote",address:"Kerja remote, meeting weekly",lat:-5.1500,lng:119.4350,
   salary:750000,salaryUnit:"bulan",schedule:"Fleksibel",weeklyHours:10,phone:"6281240001112",posted:4,
   tags:["Desain","Canva","Illustrator"],remote:true,
   desc:"Mendesain feed Instagram, banner promosi, dan konten edukasi. Wajib menguasai minimal Canva / Adobe Illustrator. Bisa dikerjakan remote dari kos.",
   duties:["Desain feed & story IG","Banner & spanduk digital","Konsistensi brand visual","Revisi sesuai brief klien"]},
  {id:8,title:"Staff Perpustakaan Kampus",company:"Perpustakaan UNHAS",category:"Pendidikan",type:"onsite",
   area:"Tamalanrea",address:"Kampus UNHAS Tamalanrea, Makassar",
   lat:-5.1347,lng:119.4853,salary:25000,salaryUnit:"hari",schedule:"Fleksibel",weeklyHours:16,
   phone:"6281100223344",posted:6,tags:["Perpus","Admin","Kampus"],remote:false,
   desc:"Membantu sirkulasi buku, merapikan koleksi, dan membantu pengunjung perpustakaan. Khusus mahasiswa aktif UNHAS.",
   duties:["Layanan peminjaman & pengembalian","Merapikan rak buku","Membantu penelusuran referensi","Patroli ketertiban"]},
  {id:9,title:"Kurir Paket Sepeda Motor",company:"SiCepat Express Makassar",category:"Logistik",type:"onsite",
   area:"Mariso",address:"Hub Jl. Sunu, Mariso, Makassar",
   lat:-5.1550,lng:119.4150,salary:18000,salaryUnit:"hari",salaryExtra:5000,schedule:"Fleksibel",weeklyHours:24,
   phone:"6281244005566",posted:3,tags:["Kurir","Paket","Delivery"],remote:false,
   desc:"Mengantar paket di area sekitar. Punya kendaraan sendiri & SIM C. Dibayar harian + insentif per paket sukses.",
   duties:["Pick-up & delivery paket","Update status pengiriman","Patroli rute efisien","Laporan akhir shift"]},
  {id:10,title:"Content Creator TikTok",company:"F&B Local Makassar",category:"Digital",type:"remote",
   area:"Remote",address:"Remote — meeting di kafe",lat:-5.1400,lng:119.4500,
   salary:1200000,salaryUnit:"bulan",schedule:"Fleksibel",weeklyHours:12,phone:"6281556778899",posted:2,
   tags:["TikTok","Videografi","Editing"],remote:true,
   desc:"Membuat konten video pendek review kuliner Makassar. Butuh HP kamera bagus + skill editing (CapCut). Bayaran bulanan + bonus per video viral.",
   duties:["Shooting 4 video/minggu","Editing CapCut rapi","Riset trending audio","Briefing bareng tim marketing"]},
  {id:11,title:"Staff Front Desk Kos-kosan",company:"Kost Eksklusif Antang",category:"Lainnya",type:"onsite",
   area:"Antang",address:"Jl. Antang Raya No.7, Makassar",
   lat:-5.1100,lng:119.4750,salary:1200000,salaryUnit:"bulan",schedule:"Sore",weeklyHours:28,
   phone:"6281248889900",posted:7,tags:["Front Desk","Admin","Property"],remote:false,
   desc:"Menerima tamu, kelola administrasi kos, dan laporkan keluhan. Shift sore 14:00-20:00. Lokasi dekat kawasan Antang.",
   duties:["Penerimaan tamu & calon anak kos","Cetak kamar & pembayaran","Lapor keluhan maintenance","Update data via Google Sheet"]},
  {id:12,title:"Penerjemah Dokumen EN-ID",company:"LSP Universitas Negeri",category:"Pendidikan",type:"remote",
   area:"Remote",address:"Remote freelance per dokumen",lat:-5.1867,lng:119.4478,
   salary:75000,salaryUnit:"dokumen",schedule:"Fleksibel",weeklyHours:8,phone:"6281255544332",posted:5,
   tags:["Translate","EN-ID","Freelance"],remote:true,
   desc:"Menerjemahkan abstrak jurnal & dokumen akademik EN→ID. Dibayar per halaman. Cocok mahasiswa S1 Sastra Inggris / peminatan linguistik.",
   duties:["Terjemah akurat dengan istilah akademik","Proofread hasil","Pengiriman sesuai deadline","Komunikasi via email"]},
  {id:13,title:"Promoter Produk Elektronik",company:"Erafone Mall Ratu Indah",category:"Retail",type:"onsite",
   area:"Mamajang",address:"Mall Ratu Indah, Jl. Metro, Makassar",
   lat:-5.1500,lng:119.4070,salary:45000,salaryUnit:"hari",schedule:"Weekend",weeklyHours:16,
   phone:"6281243322110",posted:4,tags:["Promoter","Sales","Gadget"],remote:false,
   desc:"Mempromosikan & menjual produk elektronik (HP, aksesoris) di gerai. Target harian. Bonus komisi per unit terjual. Shift weekend.",
   duties:["Approach pelanggan","Demo produk","Closing penjualan","Merapikan display gerai"]},
  {id:14,title:"Operator Sound & Light Studio",company:"Gammalab Audio Studio",category:"Event",type:"onsite",
   area:"Karebosi",address:"Jl. Ahmad Yani No.22, Karebosi, Makassar",
   lat:-5.1450,lng:119.4200,salary:60000,salaryUnit:"hari",schedule:"Malam",weeklyHours:18,
   phone:"6281246677889",posted:8,tags:["Audio","Lighting","Teknik"],remote:false,
   desc:"Mengoperasikan perangkat sound & lighting untuk event/acara kampus. Pelatihan teknis diberikan. Shift malam saat ada acara.",
   duties:["Setup & teardown alat","Operasikan mixer & DMX","Troubleshooting lapangan","Merawat peralatan studio"]},
  {id:15,title:"Asisten Apoteker Shift",company:"Apotek Kimia Farma Panakkukang",category:"Lainnya",type:"onsite",
   area:"Panakkukang",address:"Jl. Andi Mappa Banyang, Panakkukang, Makassar",
   lat:-5.1650,lng:119.4350,salary:40000,salaryUnit:"hari",schedule:"Sore",weeklyHours:20,
   phone:"6281249988776",posted:3,tags:["Apotek","Farmasi","Kasir"],remote:false,
   desc:"Membantu apoteker dalam pelayanan resep, etalase obat, dan kasir. Khusus mahasiswa Farmasi aktif semester 4+.",
   duties:["Pelayanan resep non-racik","Etalase & stok obat","Kasir apotek","Catat retur & expired"]},
  {id:16,title:"Marketing Online Shop",company:"Somba Fashion Store",category:"Retail",type:"remote",
   area:"Remote",address:"Remote — koordinasi via WA",lat:-5.1400,lng:119.4050,
   salary:1000000,salaryUnit:"bulan",schedule:"Fleksibel",weeklyHours:14,phone:"6281241122334",posted:2,
   tags:["Marketing","Admin","OL Shop"],remote:true,
   desc:"Mengelola WhatsApp Business & Shopee shop fashion wanita. Reply chat calon pembeli, update stok, dan proses order. Cocok mahasiswa perempuan.",
   duties:["Reply chat cepat & ramah","Update stok di marketplace","Cek resi & komplain","Laporan penjualan harian"]},
  {id:17,title:"Server Helper Restaurant",company:"Nelayan Seafood Losari",category:"Kuliner",type:"onsite",
   area:"Wajo",address:"Pantai Losari, Makassar",
   lat:-5.1425,lng:119.4044,salary:35000,salaryUnit:"hari",schedule:"Malam",weeklyHours:24,
   phone:"6281245566778",posted:6,tags:["Server","F&B","Seafood"],remote:false,
   desc:"Membantu pelayanan & pengantar makanan di restoran seafood tepi pantai. Shift malam 17:00-23:00. Pemandangan sunset bonus!",
   duties:["Setup meja pelanggan","Pengantar pesanan","Membersihkan meja","Bantu dapur saat rush"]},
  {id:18,title:"Bartender Asisten",company:"Sky Lounge Makassar",category:"Kuliner",type:"onsite",
   area:"Tanjung Bunga",address:"Jl. Metro Tanjung Bunga, Makassar",
   lat:-5.1800,lng:119.4250,salary:55000,salaryUnit:"hari",schedule:"Malam",weeklyHours:20,
   phone:"6281247788990",posted:1,tags:["Bartender","Mocktail","Bar"],remote:false,
   desc:"Membantu bartender utama membuat mocktail & minuman non-alkohol. Usia 19+, penampilan rapi. Shift malam 18:00-01:00.",
   duties:["Prep bahan bar","Meresep mocktail","Merapikan bar","Service meja lounge"]},
  {id:19,title:"Asisten Dosen Riset",company:"Fakultas Teknik UNM",category:"Pendidikan",type:"onsite",
   area:"Parangtambung",address:"Kampus UNM Parangtambung, Makassar",
   lat:-5.1867,lng:119.4478,salary:1800000,salaryUnit:"bulan",schedule:"Fleksibel",weeklyHours:18,
   phone:"6281100889900",posted:9,tags:["Riset","Asisten","Akademik"],remote:false,
   desc:"Membantu dosen dalam input data riset, olah data Excel/SPSS, dan drafting laporan. Mahasiswa S1 minimal semester 5 IPK 3.5+.",
   duties:["Input & cleaning data","Drafting laporan riset","Literatur review","Presentasi progress bulanan"]},
  {id:20,title:"Resepsionis Klinik Gigi",company:"Klinik Gigi Sehat BTP",category:"Lainnya",type:"onsite",
   area:"Tamalanrea",address:"Bumi Tamalanrea Permai (BTP), Makassar",
   lat:-5.1300,lng:119.4900,salary:1300000,salaryUnit:"bulan",schedule:"Sore",weeklyHours:25,
   phone:"6281242233445",posted:4,tags:["Resepsionis","Admin","Klinik"],remote:false,
   desc:"Menerima pasien, jadwal dokter, dan administrasi pembayaran. Shift sore 13:00-19:00. Penampilan rapi & komunikatif.",
   duties:["Pendaftaran pasien","Penjadwalan dokter","Kasir pembayaran","Reminder pasien via WA"]},
  {id:21,title:"Photographer Produk",company:"Somba Fashion Store",category:"Kreatif",type:"onsite",
   area:"Wajo",address:"Jl. Somba Opu No.50, Makassar",
   lat:-5.1400,lng:119.4050,salary:40000,salaryUnit:"hari",schedule:"Fleksibel",weeklyHours:16,
   phone:"6281241122335",posted:5,tags:["Foto","Produk","Editing"],remote:false,
   desc:"Memotret produk fashion untuk kebutuhan katalog online. Bawa kamera sendiri (DSLR/Mirrorless). Wajib paham lighting & editing Lightroom.",
   duties:["Foto 30 produk/shift","Editing & retouch ringan","Upload ke cloud","Pemeliharaan background studio"]},
  {id:22,title:"Driver Ojek Online Part-Time",company:"Mitara Driver Komunitas",category:"Logistik",type:"onsite",
   area:"Tello",address:"Base Tello Jaya, Makassar",
   lat:-5.1500,lng:119.4500,salary:0,salaryUnit:"komisi",schedule:"Fleksibel",weeklyHours:20,
   phone:"6281246655440",posted:7,tags:["Driver","Ojek","Online"],remote:false,
   desc:"Berkontribusi sebagai driver ojek online komunitas (lebih fleksibel & ramah mahasiswa). Penghasilan 80% dari tarif. Punya motor & SIM C.",
   duties:["Pilih order via app","Antar penumpang aman","Jaga rating bintang 5","Maintenance motor sendiri"]}
];

/* ===================== CATEGORY COLORS ===================== */
/** Trusted hex color for a category. Returns only from a fixed map, so the
 *  result is safe to interpolate into inline `style`.
 *  @param {string} cat @returns {string} hex color */
function colorFor(cat){
  const map={Kuliner:'#f59e0b',Pendidikan:'#22d3ee',Digital:'#a78bfa',Retail:'#34d399',
    Event:'#fb7185',Kreatif:'#f472b6',Logistik:'#60a5fa',Lainnya:'#94a3b8'};
  return map[cat]||'#60a5fa';
}

/* ===================== PERSISTENCE ===================== */
const JOBS_KEY='myloker_jobs';

/** Read persisted jobs from localStorage, sanitized via sanitizeJobs().
 *  If nothing is stored (or storage is corrupt), seed with SEED_JOBS and persist.
 *  @returns {object[]} array of sanitized job objects */
function getJobs(){
  let raw=null;
  try{ raw=localStorage.getItem(JOBS_KEY); }catch(e){ /* private mode */ }
  if(!raw){
    saveJobs(SEED_JOBS);
    return SEED_JOBS.slice();
  }
  let parsed;
  try{ parsed=JSON.parse(raw); }catch(e){ parsed=SEED_JOBS; }
  const cleaned=sanitizeJobs(parsed);
  return cleaned.length? cleaned : SEED_JOBS.slice();
}

/** Persist jobs to localStorage (JSON-stringified).
 *  @param {object[]} jobs @returns {boolean} success */
function saveJobs(jobs){
  try{
    localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
    return true;
  }catch(e){ return false; }
}

/** Clear stored jobs and re-seed with SEED_JOBS. @returns {object[]} */
function resetJobs(){
  try{ localStorage.removeItem(JOBS_KEY); }catch(e){}
  saveJobs(SEED_JOBS);
  return SEED_JOBS.slice();
}

/** Next available id (max existing id + 1), starting at 1.
 *  @param {object[]} jobs @returns {number} */
function nextJobId(jobs){
  return jobs.reduce((m,j)=> Math.max(m, Number(j.id)||0), 0) + 1;
}
