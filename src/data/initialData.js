// Basis Data Sistem Pakar Troubleshooting Mesin Produksi
// Berdasarkan Dokumen Skripsi, Lampiran Basis Aturan & Form Wawancara Stakeholder (1 Desember 2026)
// Narasumber: Reynaldi (Leader Teknisi) - PT Vivo Mobile Indonesia

export const INITIAL_USERS = [
  {
    id: 'U01',
    username: 'Operator',
    password: 'Operator1',
    role: 'Operator',
    nama: 'Budi Santoso',
    jabatan: 'Operator Lini Assembly (ASM)',
    avatar: 'BS',
    nip: 'EMP-VVO-2024-081',
    shift: 'Shift 1 (Pagi)'
  },
  {
    id: 'U02',
    username: 'Teknisi',
    password: 'Teknisi1',
    role: 'Teknisi',
    nama: 'Rian Kurniawan',
    jabatan: 'Lead Maintenance & Automation Engineer',
    avatar: 'RK',
    nip: 'ENG-VVO-2021-019',
    shift: 'General Maintenance'
  },
  {
    id: 'U03',
    username: 'operator.dispensing',
    password: 'Dispensing2026',
    role: 'Operator',
    nama: 'Dimas Pratama',
    jabatan: 'Operator Lini Dispensing Lem (AGM)',
    avatar: 'DP',
    nip: 'EMP-VVO-2025-112',
    shift: 'Shift 1 (Pagi)'
  },
  {
    id: 'U04',
    username: 'operator.qc',
    password: 'Airtight2026',
    role: 'Operator',
    nama: 'Siti Nurhaliza',
    jabatan: 'Quality Control & AirTightness Tester',
    avatar: 'SN',
    nip: 'QC-VVO-2024-044',
    shift: 'Shift 2 (Siang)'
  },
  {
    id: 'U05',
    username: 'Admin',
    password: 'Admin1',
    role: 'Admin',
    nama: 'Hendra Wijaya',
    jabatan: 'System Administrator & Plant Engineering Lead',
    avatar: 'HW',
    nip: 'ADM-VVO-2019-001',
    shift: 'General / All Shifts'
  }
];

export const INITIAL_MACHINES = [
  {
    id: 'M01',
    kode: 'ASM',
    nama: 'Mesin ASM (Automatic Screw Manual)',
    fungsi: 'Pemasangan baut modul/casing smartphone otomatis',
    lokasi: 'Line Assembly 1 - PT Vivo Mobile Indonesia',
    komponenUtama: 'Sensor Torsi, Track Feeder, Screw Bit',
    icon: 'Wrench',
    status: 'Aktif',
    deskripsi: 'Mesin pemasangan baut otomatis. Komponen utama: Sensor Torsi, Track Feeder, Screw Bit. Dilengkapi indikator kuning (penanganan SOP operator) dan merah (ekskalasi teknisi).'
  },
  {
    id: 'M02',
    kode: 'AGM',
    nama: 'Mesin AGM (Automatic Glue Manual)',
    fungsi: 'Pemberian & dispensing lem presisi pada frame HP',
    lokasi: 'Line Dispensing 2 - PT Vivo Mobile Indonesia',
    komponenUtama: 'Servo Motor Conveyor, Nozzle Heater, Jarum',
    icon: 'Droplets',
    status: 'Aktif',
    deskripsi: 'Mesin dispensing lem berkecepatan tinggi. Komponen utama: Servo Motor Conveyor, Nozzle Heater, Jarum. Memerlukan kontrol suhu setpoint & parameter dispensing presisi.'
  },
  {
    id: 'M03',
    kode: 'PRESS3IN1',
    nama: 'Mesin Press 3 in 1',
    fungsi: 'Penekanan komponen smartphone 3 sisi (muka, belakang, samping)',
    lokasi: 'Line Casing Press - PT Vivo Mobile Indonesia',
    komponenUtama: 'Pneumatik Load Cell, Multi-Axis Limit Switch',
    icon: 'Maximize2',
    status: 'Aktif',
    deskripsi: 'Mesin multi-axis pneumatic press. Komponen utama: Pneumatik Load Cell, Multi-Axis Limit Switch. Data awal penelitian mencatat batas tekanan silinder belakang >418 (satuan/setpoint mengacu HMI & SOP).'
  },
  {
    id: 'M04',
    kode: 'AIRTIGHT',
    nama: 'Mesin AirTightness',
    fungsi: 'Uji ketahanan kedap air (waterproof IP test) tekanan udara',
    lokasi: 'Line QC & Reliability - PT Vivo Mobile Indonesia',
    komponenUtama: 'Sensor Tekanan Presisi, Vacuum Pump, Gasket Seal',
    icon: 'ShieldCheck',
    status: 'Aktif',
    deskripsi: 'Mesin pengujian kekedapan udara. Komponen utama: Sensor Tekanan Presisi, Vacuum Pump, Gasket Seal. Membedakan NG produk vs gangguan mesin melalui benda uji pembanding.'
  },
  {
    id: 'M05',
    kode: 'COLDPRESS',
    nama: 'Mesin Control Coldpress Pressure',
    fungsi: 'Penekanan dingin baterai smartphone agar presisi',
    lokasi: 'Line Battery Assembly - PT Vivo Mobile Indonesia',
    komponenUtama: 'Kamera Vision Barcode, Silinder Press Vertikal, Safety Door Interlock',
    icon: 'BatteryCharging',
    status: 'Aktif',
    deskripsi: 'Mesin press dingin baterai. Komponen utama: Kamera Vision Barcode, Silinder Press Vertikal, Safety Door Interlock.'
  }
];

// 24 Gejala Kerusakan Sesuai Tabel 3.7 Data Gejala Mesin
export const INITIAL_GEJALA = [
  {
    id: '1',
    kode: 'G01',
    nama: 'Mesin tidak menyala sama sekali',
    mesinId: 'M01',
    mesinNama: 'Mesin ASM',
    kategori: 'Elektrikal',
    indikatorAwal: 'Padam Total',
    definisiPengamatan: 'Catat kondisi start, indikator dan alarm; penyebab belum ditetapkan.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021'
  },
  {
    id: '2',
    kode: 'G02',
    nama: 'Lampu indikator mesin mati total',
    mesinId: 'M01',
    mesinNama: 'Mesin ASM',
    kategori: 'Elektrikal',
    indikatorAwal: 'Lampu Merah / Padam',
    definisiPengamatan: 'Catat lampu panel padam; teknisi memeriksa suplai.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021'
  },
  {
    id: '3',
    kode: 'G03',
    nama: 'Conveyor / konveyor macet atau berhenti',
    mesinId: 'M02',
    mesinNama: 'Mesin AGM',
    kategori: 'Mekanikal',
    indikatorAwal: 'Lampu Kuning / Alarm',
    definisiPengamatan: 'Catat conveyor berhenti, hambatan dan alarm.',
    acuanTeknis: 'ISO 12100:2010; manual mekanik'
  },
  {
    id: '4',
    kode: 'G04',
    nama: 'Motor penggerak conveyor terasa sangat panas',
    mesinId: 'M02',
    mesinNama: 'Mesin AGM',
    kategori: 'Motor dan drive',
    indikatorAwal: 'Lampu Merah',
    definisiPengamatan: 'Catat indikasi temperatur/alarm tanpa menyentuh bagian berbahaya.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021; manual motor/drive'
  },
  {
    id: '5',
    kode: 'G05',
    nama: 'Sensor pembaca gagal membaca posisi atau parameter',
    mesinId: 'M03',
    mesinNama: 'Mesin Press 3 in 1',
    kategori: 'Sensorik',
    indikatorAwal: 'Lampu Kuning Berkedip',
    definisiPengamatan: 'Catat kegagalan baca dan kode alarm; cek status I/O oleh teknisi.',
    acuanTeknis: 'Manual sensor dan daftar I/O'
  },
  {
    id: '6',
    kode: 'G06',
    nama: 'Alarm mesin aktif berbunyi terus menerus',
    mesinId: 'M03',
    mesinNama: 'Mesin Press 3 in 1',
    kategori: 'Sistem kontrol',
    indikatorAwal: 'Alarm Buzzer Aktif',
    definisiPengamatan: 'Catat kode alarm dan waktu kejadian; alarm saja tidak menentukan penyebab.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021; diagram PLC/HMI'
  },
  {
    id: '7',
    kode: 'G07',
    nama: 'Tekanan udara tidak stabil atau turun drastis',
    mesinId: 'M04',
    mesinNama: 'Mesin AirTightness',
    kategori: 'Pneumatik',
    indikatorAwal: 'Manometer < Standar',
    definisiPengamatan: 'Bandingkan tekanan aktual dengan setpoint resmi.',
    acuanTeknis: 'ISO 4414:2010'
  },
  {
    id: '8',
    kode: 'G08',
    nama: 'Suara mesin terdengar kasar dan berisik',
    mesinId: 'M04',
    mesinNama: 'Mesin AirTightness',
    kategori: 'Mekanikal',
    indikatorAwal: 'Getaran Tinggi',
    definisiPengamatan: 'Catat lokasi, waktu dan karakter suara/getaran.',
    acuanTeknis: 'ISO 12100:2010; manual mekanik'
  },
  {
    id: '9',
    kode: 'G09',
    nama: 'Mesin tiba-tiba berhenti saat sedang beroperasi',
    mesinId: 'M01',
    mesinNama: 'Mesin ASM',
    kategori: 'Sistem kontrol / proteksi',
    indikatorAwal: 'Line Stop',
    definisiPengamatan: 'Catat kondisi sebelum mesin berhenti dan alarm.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021; ISO 13849-1:2023'
  },
  {
    id: '10',
    kode: 'G10',
    nama: 'Suhu bodi atau modul mesin mengalami overheat',
    mesinId: 'M01',
    mesinNama: 'Mesin ASM',
    kategori: 'Termal',
    indikatorAwal: 'Indikator Suhu Panas',
    definisiPengamatan: 'Catat temperatur aktual dan batas resmi mesin.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021; manual pendingin'
  },
  {
    id: '11',
    kode: 'G11',
    nama: 'Baut macet di jalur keluar (feeder track)',
    mesinId: 'M01',
    mesinNama: 'Mesin ASM',
    kategori: 'Mekanikal',
    indikatorAwal: 'Lampu Kuning (Mandiri)',
    definisiPengamatan: 'Amati feeder track dalam kondisi aman sesuai SOP.',
    acuanTeknis: 'ISO 12100:2010; manual mekanik'
  },
  {
    id: '12',
    kode: 'G12',
    nama: 'Silicone smartphone terangkat atau pemasangan tidak rapi',
    mesinId: 'M01',
    mesinNama: 'Mesin ASM',
    kategori: 'Proses / material',
    indikatorAwal: 'Visual NG',
    definisiPengamatan: 'Catat kondisi visual NG; belum otomatis kerusakan mesin.',
    acuanTeknis: 'SOP proses dan standar mutu'
  },
  {
    id: '13',
    kode: 'G13',
    nama: 'Lampu indikator kuning menyala (Status NG Ringan)',
    mesinId: 'M02',
    mesinNama: 'Mesin AGM',
    kategori: 'Sistem kontrol',
    indikatorAwal: 'Lampu Kuning Standby',
    definisiPengamatan: 'Cocokkan arti lampu kuning dengan HMI/manual.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021; manual HMI'
  },
  {
    id: '14',
    kode: 'G14',
    nama: 'Hasil lem meluber ke samping / penyebaran tidak presisi',
    mesinId: 'M02',
    mesinNama: 'Mesin AGM',
    kategori: 'Proses / dispenser',
    indikatorAwal: 'Dispensing NG',
    definisiPengamatan: 'Catat bentuk dan lokasi lem meluber; cek parameter resmi.',
    acuanTeknis: 'Manual dispenser dan SOP mutu'
  },
  {
    id: '15',
    kode: 'G15',
    nama: 'Hasil uji AirTightness muncul status NG secara terus menerus',
    mesinId: 'M04',
    mesinNama: 'Mesin AirTightness',
    kategori: 'Proses / mutu',
    indikatorAwal: 'Layar Tester NG',
    definisiPengamatan: 'Catat NG; uji pembanding sesuai SOP untuk bedakan mesin dan produk.',
    acuanTeknis: 'SOP tester dan standar mutu'
  },
  {
    id: '16',
    kode: 'G16',
    nama: 'Terdapat kebocoran suara hembusan pada selang pneumatik',
    mesinId: 'M04',
    mesinNama: 'Mesin AirTightness',
    kategori: 'Pneumatik',
    indikatorAwal: 'Suara Hembusan Angin',
    definisiPengamatan: 'Catat indikasi hembusan; jangan buka selang bertekanan.',
    acuanTeknis: 'ISO 4414:2010'
  },
  {
    id: '17',
    kode: 'G17',
    nama: 'Angka tekanan silinder belakang melebihi batas (>418)',
    mesinId: 'M03',
    mesinNama: 'Mesin Press 3 in 1',
    kategori: 'Pneumatik / sensorik',
    indikatorAwal: 'Overpressure Alarm',
    definisiPengamatan: 'Batas 418 berasal dari data awal penelitian; satuan dan setpoint wajib dikonfirmasi.',
    acuanTeknis: 'ISO 4414:2010; manual sensor tekanan'
  },
  {
    id: '18',
    kode: 'G18',
    nama: 'Kamera sensor tidak dapat membaca barcode pada baterai',
    mesinId: 'M05',
    mesinNama: 'Mesin Control Coldpress Pressure',
    kategori: 'Sensorik / vision',
    indikatorAwal: 'Scanner Error',
    definisiPengamatan: 'Catat status pembacaan barcode, label dan kode alarm.',
    acuanTeknis: 'Manual vision dan daftar I/O'
  },
  {
    id: '19',
    kode: 'G19',
    nama: 'Bagian press dingin tidak mau turun saat siklus dimulai',
    mesinId: 'M05',
    mesinNama: 'Mesin Control Coldpress Pressure',
    kategori: 'Pneumatik',
    indikatorAwal: 'Siklus Tertahan',
    definisiPengamatan: 'Catat siklus tertahan; jangan paksa aktuator atau bypass pengaman.',
    acuanTeknis: 'ISO 4414:2010; manual aktuator'
  },
  {
    id: '20',
    kode: 'G20',
    nama: 'Alarm gangguan muncul berulang secara berkala (~4 jam kerja)',
    mesinId: 'M05',
    mesinNama: 'Mesin Control Coldpress Pressure',
    kategori: 'Sistem kontrol',
    indikatorAwal: 'Alarm Intermittent',
    definisiPengamatan: 'Catat waktu dan kode alarm; interval ~4 jam belum diverifikasi.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021; log alarm PLC'
  },
  {
    id: '21',
    kode: 'G21',
    nama: 'Suhu pemanas nozzle lem tidak mencapai target setpoint',
    mesinId: 'M02',
    mesinNama: 'Mesin AGM',
    kategori: 'Termal',
    indikatorAwal: 'Heater Error',
    definisiPengamatan: 'Catat setpoint dan suhu aktual nozzle.',
    acuanTeknis: 'IEC 60204-1:2016 + AMD1:2021; manual heater'
  },
  {
    id: '22',
    kode: 'G22',
    nama: 'Ruang chamber uji lambat mencapai tingkat kevakuman standar',
    mesinId: 'M04',
    mesinNama: 'Mesin AirTightness',
    kategori: 'Pneumatik',
    indikatorAwal: 'Vakum Lambat',
    definisiPengamatan: 'Catat waktu pencapaian vakum dan setpoint resmi.',
    acuanTeknis: 'ISO 4414:2010; manual sistem vakum'
  },
  {
    id: '23',
    kode: 'G23',
    nama: 'Silinder pneumatik press lambat kembali ke posisi atas',
    mesinId: 'M03',
    mesinNama: 'Mesin Press 3 in 1',
    kategori: 'Pneumatik',
    indikatorAwal: 'Solenoid Lag',
    definisiPengamatan: 'Catat waktu kembali silinder, alarm dan tekanan.',
    acuanTeknis: 'ISO 4414:2010; manual katup'
  },
  {
    id: '24',
    kode: 'G24',
    nama: 'Lampu indikator safety door interlock berkedip merah',
    mesinId: 'M05',
    mesinNama: 'Mesin Control Coldpress Pressure',
    kategori: 'Sistem proteksi',
    indikatorAwal: 'Safety Lock',
    definisiPengamatan: 'Catat indikator safety; hentikan sesuai SOP dan eskalasi.',
    acuanTeknis: 'ISO 12100:2010; ISO 13849-1:2023'
  }
];

// 14 Dugaan Kerusakan & Kewenangan Sesuai Tabel 3.8 & Tabel 3.12
export const INITIAL_KERUSAKAN = [
  {
    id: '1',
    kode: 'K01',
    nama: 'Power Supply Rusak',
    mesinId: 'M01',
    tingkat: 'Parah',
    kategori: 'Elektrikal Kritis',
    penangananOleh: 'Teknisi',
    solusi: 'Amankan mesin sesuai SOP dan lakukan pemeriksaan suplai daya serta rangkaian listrik oleh teknisi berwenang.',
    tindakanOperator: 'Amankan area mesin, matikan switch utama sesuai SOP, jangan melakukan pemeriksaan listrik terbuka, segera lapor teknisi.',
    rekomendasiTeknisi: 'Periksa kabel power, tegangan sumber listrik/regulator, modul switching 24V DC (sesuaikan dengan label komponen aktual), sekring, dan trafo internal.'
  },
  {
    id: '2',
    kode: 'K02',
    nama: 'Motor Conveyor Rusak',
    mesinId: 'M02',
    tingkat: 'Parah',
    kategori: 'Mekanik & Drive',
    penangananOleh: 'Teknisi',
    solusi: 'Hentikan pengoperasian conveyor dan lakukan pemeriksaan motor, drive penggerak, serta hambatan mekanis oleh teknisi.',
    tindakanOperator: 'Amankan conveyor melalui tombol Stop/Emergency sesuai SOP dan laporkan ke teknisi.',
    rekomendasiTeknisi: 'Periksa hambatan mekanis belt/gearbox, tahanan kumparan motor stepper/servo, alarm drive, dan pelumasan bearing.'
  },
  {
    id: '3',
    kode: 'K03',
    nama: 'Sensor Error / Proximity Deteksi Rusak',
    mesinId: 'M03/M04',
    tingkat: 'Sedang',
    kategori: 'Sensorik & Instrumen',
    penangananOleh: 'Teknisi',
    solusi: 'Catat kode alarm pada HMI dan lakukan verifikasi sinyal, kabel, serta kalibrasi sensor oleh teknisi.',
    tindakanOperator: 'Catat kode alarm dan bersihkan permukaan sensor luar hanya jika aman dan diizinkan SOP, lalu panggil teknisi.',
    rekomendasiTeknisi: 'Verifikasi status I/O PLC, alignment sensor proximity/optik, cek kabel konektor, serta lakukan uji pembanding bila pada unit AirTightness.'
  },
  {
    id: '4',
    kode: 'K04',
    nama: 'Sistem Pneumatic Bocor & Tekanan Drop',
    mesinId: 'M04',
    tingkat: 'Parah',
    kategori: 'Pneumatik & Tekanan',
    penangananOleh: 'Teknisi',
    solusi: 'Amankan proses dan lakukan pemeriksaan kebocoran selang, fitting, dan tekanan udara dengan prosedur isolasi energi pneumatik.',
    tindakanOperator: 'Jangan membuka selang bertekanan. Catat pembacaan manometer dan segera lapor ke teknisi.',
    rekomendasiTeknisi: 'Lakukan isolasi suplai udara sesuai SOP, deteksi titik kebocoran dengan spray uji, ganti fitting/selang rusak, dan setel regulator ke setpoint resmi.'
  },
  {
    id: '5',
    kode: 'K05',
    nama: 'Overheat Modul Mesin & Pendingin Mati',
    mesinId: 'M01',
    tingkat: 'Sedang',
    kategori: 'Termal & Pendinginan',
    penangananOleh: 'Operator amankan; teknisi periksa',
    solusi: 'Hentikan mesin sementara sesuai SOP untuk pengamanan awal, lalu teknisi memeriksa temperatur aktual dan sistem pendingin.',
    tindakanOperator: 'Lakukan penghentian awal mesin sesuai SOP jika aman dan laporkan kondisi suhu berlebih ke teknisi.',
    rekomendasiTeknisi: 'Periksa batas suhu resmi pada manual mesin, bersihkan kipas exhaust dan heatsink kontroler, serta periksa fungsi pendingin.'
  },
  {
    id: '6',
    kode: 'K06',
    nama: 'Jalur Feeder Baut Tersumbat & Silicone NG',
    mesinId: 'M01',
    tingkat: 'Ringan',
    kategori: 'Operasional Ringan',
    penangananOleh: 'Operator (sesuai SOP)',
    solusi: 'Lakukan pemeriksaan visual dan tindakan rutin pemulihan feeder baut atau posisi silicone sesuai izin SOP operator; eskalasi ke teknisi bila berulang.',
    tindakanOperator: 'Jika kondisi aman dan diizinkan SOP: rapikan posisi silicone atau ketuk ringan jalur feeder baut agar peluncuran kembali lancar; jika tidak pulih, segera lapor teknisi.',
    rekomendasiTeknisi: 'Jika kemacetan terjadi berulang, bersihkan rel trek feeder dari serpihan/debu magnetik dan periksa alignment feeder.'
  },
  {
    id: '7',
    kode: 'K07',
    nama: 'Conveyor Jammed Ringan (Reset Panel)',
    mesinId: 'M02',
    tingkat: 'Ringan',
    kategori: 'Operasional Ringan',
    penangananOleh: 'Operator (sesuai SOP)',
    solusi: 'Pulihkan conveyor melalui prosedur rutin panel kontrol AGM (Stop -> Reset -> Run) hanya setelah memastikan area aman dan sesuai SOP; jika gagal, eskalasi.',
    tindakanOperator: 'Pastikan tidak ada bahaya atau panas berlebih, lalu jalankan prosedur panel kontrol: STOP -> RESET -> RUN sesuai SOP. Jika tetap macet atau muncul alarm drive, panggil teknisi.',
    rekomendasiTeknisi: 'Periksa ketegangan belt conveyor dan sensor penghitung saat preventive maintenance.'
  },
  {
    id: '8',
    kode: 'K08',
    nama: 'Parameter Dispenser Lem Tidak Presisi / Meluber',
    mesinId: 'M02',
    tingkat: 'Parah',
    kategori: 'Kalibrasi Dispenser',
    penangananOleh: 'Teknisi',
    solusi: 'Catat bentuk NG dan hentikan siklus dispensing; teknisi memeriksa parameter dispensing, nozzle, dan koordinat sesuai standar proses.',
    tindakanOperator: 'Catat kondisi NG, tekan Stop sesuai SOP, jangan mengubah parameter koordinat atau tekanan dispenser sendiri, dan panggil teknisi.',
    rekomendasiTeknisi: 'Periksa parameter dispensing pada komputer kontrol AGM, lakukan zero-point calibration, dan bersihkan residu lem mengering di tip nozzle.'
  },
  {
    id: '9',
    kode: 'K09',
    nama: 'Sensor Tekanan Press Overpressure Drift (>418)',
    mesinId: 'M03',
    tingkat: 'Parah',
    kategori: 'Kalibrasi Tekanan',
    penangananOleh: 'Teknisi',
    solusi: 'Hentikan proses press sesuai SOP; teknisi memverifikasi tekanan aktual, sensor, dan batas setpoint resmi tanpa mengubah ambang proteksi secara sembarangan.',
    tindakanOperator: 'Hentikan proses penekanan sesuai SOP untuk mencegah kerusakan produk atau bahaya mekanis, dan panggil teknisi. Jangan ubah batas proteksi.',
    rekomendasiTeknisi: 'Verifikasi satuan dan nilai setpoint resmi pada HMI/manual (batas 418 pada data awal perlu dikonfirmasi), uji load cell, dan kalibrasi ulang sesuai standar.'
  },
  {
    id: '10',
    kode: 'K10',
    nama: 'Kamera Barcode Reader Kotor / Silinder Macet',
    mesinId: 'M05',
    tingkat: 'Parah',
    kategori: 'Vision & Aktuator',
    penangananOleh: 'Teknisi',
    solusi: 'Catat kode alarm dan status siklus; teknisi memeriksa terpisah kamera vision, input sensor, status interlock, dan aktuator silinder press.',
    tindakanOperator: 'Catat kode alarm dan waktu kejadian. Jangan memaksa aktuator turun atau mem-bypass pengaman; segera panggil teknisi.',
    rekomendasiTeknisi: 'Pisahkan diagnosis komponen: periksa pembacaan kamera barcode/pencahayaan/label, status input interlock PLC, dan gerak mekanik/pelumasan rod silinder press.'
  },
  {
    id: '11',
    kode: 'K11',
    nama: 'Heater / Pemanas Nozzle Dispenser Lem Putus',
    mesinId: 'M02',
    tingkat: 'Sedang',
    kategori: 'Termal Dispenser',
    penangananOleh: 'Teknisi',
    solusi: 'Catat setpoint dan suhu aktual nozzle; teknisi memeriksa elemen heater dan sensor suhu sesuai SOP.',
    tindakanOperator: 'Hentikan siklus dispensing jika suhu tidak tercapai agar lem tidak membeku di nozzle, lalu laporkan teknisi.',
    rekomendasiTeknisi: 'Periksa kontinuitas cartridge heater (misal 24V DC sesuai label aktual) dan verifikasi sensor suhu (PT100/RTD sesuai manual komponen).'
  },
  {
    id: '12',
    kode: 'K12',
    nama: 'Gasket Seal Ruang Uji AirTightness Aus / Deformasi',
    mesinId: 'M04',
    tingkat: 'Sedang',
    kategori: 'Pneumatik & Seal',
    penangananOleh: 'Teknisi',
    solusi: 'Catat hasil uji vakum/NG dan lakukan uji pembanding; teknisi memeriksa gasket seal chamber serta kemungkinan kebocoran lain.',
    tindakanOperator: 'Catat hasil pengujian NG dan waktu vakum; ikuti SOP uji benda pembanding sebelum eskalasi ke teknisi.',
    rekomendasiTeknisi: 'Periksa kondisi O-ring / gasket seal ruang uji, bersihkan bibir chamber, dan ganti seal atau periksa pompa vakum jika bocor.'
  },
  {
    id: '13',
    kode: 'K13',
    nama: 'Solenoid Valve Pneumatik Macet / Spool Aus',
    mesinId: 'M03',
    tingkat: 'Parah',
    kategori: 'Pneumatik Aktuator',
    penangananOleh: 'Teknisi',
    solusi: 'Amankan mesin; teknisi memeriksa aktuator, suplai udara, dan katup solenoid setelah isolasi energi pneumatik sesuai SOP.',
    tindakanOperator: 'Hentikan siklus dan laporkan teknisi. Jangan membongkar katup atau selang bertekanan secara langsung.',
    rekomendasiTeknisi: 'Lakukan lockout/isolasi tekanan udara sesuai SOP, periksa katup solenoid (misal tipe 5/2 sesuai manual aktual), bersihkan spool atau ganti seal aus.'
  },
  {
    id: '14',
    kode: 'K14',
    nama: 'Micro Switch Safety Door Interlock Rusak',
    mesinId: 'M05',
    tingkat: 'Parah',
    kategori: 'Safety Interlock',
    penangananOleh: 'Teknisi',
    solusi: 'Hentikan mesin sesuai SOP dan panggil teknisi berwenang; keselamatan pengaman pintu harus diprioritaskan dan tidak boleh di-bypass.',
    tindakanOperator: 'Hentikan pengoperasian mesin sesuai SOP, pastikan pintu penutup dalam kondisi tertutup, DILARANG mem-bypass interlock, dan segera panggil teknisi.',
    rekomendasiTeknisi: 'Periksa rangkaian pengaman pintu (ISO 13849-1), tegangan input interlock pada modul PLC, dan ganti micro switch pengaman jika bermasalah.'
  }
];

// 32 Aturan Basis Pengetahuan (29 Aktif, 3 Ditahan: R26, R30, R32) - Sesuai Tabel 3.10 & Form Wawancara No. 31
export const INITIAL_RULES = [
  { id: 'R01', namaRule: 'Rule 01: G01 -> K01 (Power Supply Mati Total)', kodeMesin: 'M01', kodeGejala: 'G01', kodeKerusakan: 'K01', mb: 0.90, md: 0.05, cfAturan: 0.85, bobot: 0.85, statusAturan: 'Aktif', kondisi: 'IF Mesin tidak menyala sama sekali THEN Power Supply Rusak', dasarTeknis: 'Mesin mati dapat berkaitan suplai; juga cek sumber/stop.' },
  { id: 'R02', namaRule: 'Rule 02: G02 -> K01 (Lampu Indikator Padam)', kodeMesin: 'M01', kodeGejala: 'G02', kodeKerusakan: 'K01', mb: 0.85, md: 0.05, cfAturan: 0.80, bobot: 0.80, statusAturan: 'Aktif', kondisi: 'IF Lampu indikator mesin mati total THEN Power Supply Rusak', dasarTeknis: 'Indikator padam mendukung dugaan suplai, tetapi panel dapat bermasalah.' },
  { id: 'R03', namaRule: 'Rule 03: G09 -> K01 (Berhenti Mendadak Suplai)', kodeMesin: 'M01', kodeGejala: 'G09', kodeKerusakan: 'K01', mb: 0.70, md: 0.10, cfAturan: 0.60, bobot: 0.60, statusAturan: 'Aktif', kondisi: 'IF Mesin tiba-tiba berhenti saat sedang beroperasi THEN Power Supply Rusak', dasarTeknis: 'Stop mendadak tidak spesifik; suplai adalah salah satu kemungkinan.' },
  { id: 'R04', namaRule: 'Rule 04: G03 -> K02 (Conveyor Macet / Berhenti)', kodeMesin: 'M02', kodeGejala: 'G03', kodeKerusakan: 'K02', mb: 0.90, md: 0.05, cfAturan: 0.85, bobot: 0.85, statusAturan: 'Aktif', kondisi: 'IF Conveyor / konveyor macet atau berhenti THEN Motor Conveyor Rusak', dasarTeknis: 'Conveyor macet dapat terkait motor atau hambatan mekanik.' },
  { id: 'R05', namaRule: 'Rule 05: G04 -> K02 (Overheating Motor Conveyor)', kodeMesin: 'M02', kodeGejala: 'G04', kodeKerusakan: 'K02', mb: 0.95, md: 0.05, cfAturan: 0.90, bobot: 0.90, statusAturan: 'Aktif', kondisi: 'IF Motor penggerak conveyor terasa sangat panas THEN Motor Conveyor Rusak', dasarTeknis: 'Panas motor memperkuat dugaan gangguan penggerak; beban berlebih juga mungkin.' },
  { id: 'R06', namaRule: 'Rule 06: G05 -> K03 (Sensor Gagal Membaca)', kodeMesin: 'M03', kodeGejala: 'G05', kodeKerusakan: 'K03', mb: 0.85, md: 0.05, cfAturan: 0.80, bobot: 0.80, statusAturan: 'Aktif', kondisi: 'IF Sensor pembaca gagal membaca posisi atau parameter THEN Sensor Error / Proximity Deteksi Rusak', dasarTeknis: 'Gagal membaca mendukung dugaan gangguan sensor; cek kabel/objek.' },
  { id: 'R07', namaRule: 'Rule 07: G06 -> K03 (Alarm Buzzer Sensor Aktif)', kodeMesin: 'M03', kodeGejala: 'G06', kodeKerusakan: 'K03', mb: 0.80, md: 0.10, cfAturan: 0.70, bobot: 0.70, statusAturan: 'Aktif', kondisi: 'IF Alarm mesin aktif berbunyi terus menerus THEN Sensor Error / Proximity Deteksi Rusak', dasarTeknis: 'Alarm dapat berkaitan sensor; kode alarm diperlukan.' },
  { id: 'R08', namaRule: 'Rule 08: G15 -> K03 (NG AirTightness Berulang)', kodeMesin: 'M04', kodeGejala: 'G15', kodeKerusakan: 'K03', mb: 0.75, md: 0.10, cfAturan: 0.65, bobot: 0.65, statusAturan: 'Aktif', kondisi: 'IF Hasil uji AirTightness muncul status NG secara terus menerus THEN Sensor Error / Proximity Deteksi Rusak', dasarTeknis: 'NG AirTightness dapat terkait pembacaan sensor; bedakan produk/seal.' },
  { id: 'R09', namaRule: 'Rule 09: G07 -> K04 (Tekanan Udara Drop)', kodeMesin: 'M04', kodeGejala: 'G07', kodeKerusakan: 'K04', mb: 0.90, md: 0.05, cfAturan: 0.85, bobot: 0.85, statusAturan: 'Aktif', kondisi: 'IF Tekanan udara tidak stabil atau turun drastis THEN Sistem Pneumatic Bocor & Tekanan Drop', dasarTeknis: 'Tekanan turun sesuai indikasi gangguan pneumatik; penyebab lain mungkin.' },
  { id: 'R10', namaRule: 'Rule 10: G08 -> K04 (Suara Kasar Pneumatik)', kodeMesin: 'M04', kodeGejala: 'G08', kodeKerusakan: 'K04', mb: 0.80, md: 0.10, cfAturan: 0.70, bobot: 0.70, statusAturan: 'Aktif', kondisi: 'IF Suara mesin terdengar kasar dan berisik THEN Sistem Pneumatic Bocor & Tekanan Drop', dasarTeknis: 'Suara kasar dapat terkait kebocoran/pompa atau mekanik; tidak spesifik.' },
  { id: 'R11', namaRule: 'Rule 11: G16 -> K04 (Kebocoran Selang Pneumatik)', kodeMesin: 'M04', kodeGejala: 'G16', kodeKerusakan: 'K04', mb: 0.95, md: 0.05, cfAturan: 0.90, bobot: 0.90, statusAturan: 'Aktif', kondisi: 'IF Terdapat kebocoran suara hembusan pada selang pneumatik THEN Sistem Pneumatic Bocor & Tekanan Drop', dasarTeknis: 'Hembusan selang mendukung dugaan kebocoran pneumatik.' },
  { id: 'R12', namaRule: 'Rule 12: G09 -> K05 (Berhenti Proteksi Panas)', kodeMesin: 'M01', kodeGejala: 'G09', kodeKerusakan: 'K05', mb: 0.80, md: 0.10, cfAturan: 0.70, bobot: 0.70, statusAturan: 'Aktif', kondisi: 'IF Mesin tiba-tiba berhenti saat sedang beroperasi THEN Overheat Modul Mesin & Pendingin Mati', dasarTeknis: 'Stop mendadak bisa akibat proteksi suhu, perlu bukti temperatur.' },
  { id: 'R13', namaRule: 'Rule 13: G10 -> K05 (Suhu Bodi Overheat)', kodeMesin: 'M01', kodeGejala: 'G10', kodeKerusakan: 'K05', mb: 0.95, md: 0.05, cfAturan: 0.90, bobot: 0.90, statusAturan: 'Aktif', kondisi: 'IF Suhu bodi atau modul mesin mengalami overheat THEN Overheat Modul Mesin & Pendingin Mati', dasarTeknis: 'Overheat mendukung dugaan gangguan pendinginan; penyebab lain mungkin.' },
  { id: 'R14', namaRule: 'Rule 14: G11 -> K06 (Feeder Baut Macet ASM)', kodeMesin: 'M01', kodeGejala: 'G11', kodeKerusakan: 'K06', mb: 0.90, md: 0.05, cfAturan: 0.85, bobot: 0.85, statusAturan: 'Aktif', kondisi: 'IF Baut macet di jalur keluar (feeder track) THEN Jalur Feeder Baut Tersumbat & Silicone NG', dasarTeknis: 'Baut macet mendukung gangguan jalur feeder.' },
  { id: 'R15', namaRule: 'Rule 15: G12 -> K06 (Posisi Silicone NG ASM)', kodeMesin: 'M01', kodeGejala: 'G12', kodeKerusakan: 'K06', mb: 0.85, md: 0.05, cfAturan: 0.80, bobot: 0.80, statusAturan: 'Aktif', kondisi: 'IF Silicone smartphone terangkat atau pemasangan tidak rapi THEN Jalur Feeder Baut Tersumbat & Silicone NG', dasarTeknis: 'Silicone NG adalah gejala hasil proses; tidak membuktikan feeder macet.' },
  { id: 'R16', namaRule: 'Rule 16: G13 -> K07 (Lampu Kuning AGM)', kodeMesin: 'M02', kodeGejala: 'G13', kodeKerusakan: 'K07', mb: 0.85, md: 0.05, cfAturan: 0.80, bobot: 0.80, statusAturan: 'Aktif', kondisi: 'IF Lampu indikator kuning menyala (Status NG Ringan) THEN Conveyor Jammed Ringan (Reset Panel)', dasarTeknis: 'Lampu kuning membutuhkan arti alarm sebelum menyimpulkan jam.' },
  { id: 'R17', namaRule: 'Rule 17: G03 -> K07 (Conveyor Hambatan Ringan)', kodeMesin: 'M02', kodeGejala: 'G03', kodeKerusakan: 'K07', mb: 0.70, md: 0.15, cfAturan: 0.55, bobot: 0.55, statusAturan: 'Aktif', kondisi: 'IF Conveyor / konveyor macet atau berhenti THEN Conveyor Jammed Ringan (Reset Panel)', dasarTeknis: 'Conveyor macet dapat karena hambatan ringan; motor tetap kandidat.' },
  { id: 'R18', namaRule: 'Rule 18: G14 -> K08 (Lem Meluber / Offset AGM)', kodeMesin: 'M02', kodeGejala: 'G14', kodeKerusakan: 'K08', mb: 0.95, md: 0.05, cfAturan: 0.90, bobot: 0.90, statusAturan: 'Aktif', kondisi: 'IF Hasil lem meluber ke samping / penyebaran tidak presisi THEN Parameter Dispenser Lem Tidak Presisi / Meluber', dasarTeknis: 'Lem meluber mendukung gangguan proses dispensing; material/parameter lain mungkin.' },
  { id: 'R19', namaRule: 'Rule 19: G13 -> K08 (Lampu Kuning Dispenser AGM)', kodeMesin: 'M02', kodeGejala: 'G13', kodeKerusakan: 'K08', mb: 0.75, md: 0.10, cfAturan: 0.65, bobot: 0.65, statusAturan: 'Aktif', kondisi: 'IF Lampu indikator kuning menyala (Status NG Ringan) THEN Parameter Dispenser Lem Tidak Presisi / Meluber', dasarTeknis: 'Lampu kuning tidak spesifik; kaitan dispenser perlu kode alarm.' },
  { id: 'R20', namaRule: 'Rule 20: G17 -> K09 (Tekanan Press >418)', kodeMesin: 'M03', kodeGejala: 'G17', kodeKerusakan: 'K09', mb: 0.95, md: 0.05, cfAturan: 0.90, bobot: 0.90, statusAturan: 'Aktif', kondisi: 'IF Angka tekanan silinder belakang melebihi batas (>418) THEN Sensor Tekanan Press Overpressure Drift (>418)', dasarTeknis: 'Overpressure mendukung gangguan tekanan/pembacaan; ambang 418 belum terverifikasi.' },
  { id: 'R21', namaRule: 'Rule 21: G06 -> K09 (Alarm Overpressure Press)', kodeMesin: 'M03', kodeGejala: 'G06', kodeKerusakan: 'K09', mb: 0.80, md: 0.10, cfAturan: 0.70, bobot: 0.70, statusAturan: 'Aktif', kondisi: 'IF Alarm mesin aktif berbunyi terus menerus THEN Sensor Tekanan Press Overpressure Drift (>418)', dasarTeknis: 'Alarm dapat berkaitan tekanan; cek kode dan nilai aktual.' },
  { id: 'R22', namaRule: 'Rule 22: G18 -> K10 (Barcode Camera Error)', kodeMesin: 'M05', kodeGejala: 'G18', kodeKerusakan: 'K10', mb: 0.90, md: 0.05, cfAturan: 0.85, bobot: 0.85, statusAturan: 'Aktif', kondisi: 'IF Kamera sensor tidak dapat membaca barcode pada baterai THEN Kamera Barcode Reader Kotor / Silinder Macet', dasarTeknis: 'Gagal barcode mendukung gangguan vision; label/koneksi juga mungkin.' },
  { id: 'R23', namaRule: 'Rule 23: G19 -> K10 (Press Dingin Tertahan)', kodeMesin: 'M05', kodeGejala: 'G19', kodeKerusakan: 'K10', mb: 0.90, md: 0.05, cfAturan: 0.85, bobot: 0.85, statusAturan: 'Aktif', kondisi: 'IF Bagian press dingin tidak mau turun saat siklus dimulai THEN Kamera Barcode Reader Kotor / Silinder Macet', dasarTeknis: 'Press tidak turun mendukung gangguan siklus/aktuator; cek interlock.' },
  { id: 'R24', namaRule: 'Rule 24: G20 -> K10 (Alarm Berkala ~4 Jam)', kodeMesin: 'M05', kodeGejala: 'G20', kodeKerusakan: 'K10', mb: 0.85, md: 0.10, cfAturan: 0.75, bobot: 0.75, statusAturan: 'Aktif', kondisi: 'IF Alarm gangguan muncul berulang secara berkala (~4 jam kerja) THEN Kamera Barcode Reader Kotor / Silinder Macet', dasarTeknis: 'Alarm berkala tidak spesifik; perlu histori kode alarm.' },
  { id: 'R25', namaRule: 'Rule 25: G21 -> K11 (Suhu Nozzle Drop AGM)', kodeMesin: 'M02', kodeGejala: 'G21', kodeKerusakan: 'K11', mb: 0.95, md: 0.05, cfAturan: 0.90, bobot: 0.90, statusAturan: 'Aktif', kondisi: 'IF Suhu pemanas nozzle lem tidak mencapai target setpoint THEN Heater / Pemanas Nozzle Dispenser Lem Putus', dasarTeknis: 'Suhu di bawah setpoint mendukung gangguan heater; sensor/suplai juga mungkin.' },
  { id: 'R26', namaRule: 'Rule 26: G14 -> K11 [Ditahan]', kodeMesin: 'M02', kodeGejala: 'G14', kodeKerusakan: 'K11', mb: 0.75, md: 0.15, cfAturan: 0.60, bobot: 0.60, statusAturan: 'Ditahan', kondisi: 'IF Hasil lem meluber ke samping THEN Heater Putus (Ditahan)', dasarTeknis: 'G14 adalah lem meluber, bukan bukti heater gagal. G21 tetap menjadi premis K11.' },
  { id: 'R27', namaRule: 'Rule 27: G22 -> K12 (Vakum Chamber Lambat)', kodeMesin: 'M04', kodeGejala: 'G22', kodeKerusakan: 'K12', mb: 0.90, md: 0.05, cfAturan: 0.85, bobot: 0.85, statusAturan: 'Aktif', kondisi: 'IF Ruang chamber uji lambat mencapai tingkat kevakuman standar THEN Gasket Seal Ruang Uji AirTightness Aus / Deformasi', dasarTeknis: 'Vakum lambat dapat terkait seal chamber; pompa/kebocoran lain mungkin.' },
  { id: 'R28', namaRule: 'Rule 28: G15 -> K12 (Uji Kebocoran NG Berulang)', kodeMesin: 'M04', kodeGejala: 'G15', kodeKerusakan: 'K12', mb: 0.80, md: 0.10, cfAturan: 0.70, bobot: 0.70, statusAturan: 'Aktif', kondisi: 'IF Hasil uji AirTightness muncul status NG secara terus menerus THEN Gasket Seal Ruang Uji AirTightness Aus / Deformasi', dasarTeknis: 'NG berulang dapat terkait seal; perlu uji pembanding.' },
  { id: 'R29', namaRule: 'Rule 29: G23 -> K13 (Silinder Lambat Kembali)', kodeMesin: 'M03', kodeGejala: 'G23', kodeKerusakan: 'K13', mb: 0.90, md: 0.05, cfAturan: 0.85, bobot: 0.85, statusAturan: 'Aktif', kondisi: 'IF Silinder pneumatik press lambat kembali ke posisi atas THEN Solenoid Valve Pneumatik Macet / Spool Aus', dasarTeknis: 'Silinder lambat kembali mendukung dugaan valve/aktuator; suplai/hambatan juga mungkin.' },
  { id: 'R30', namaRule: 'Rule 30: G07 -> K13 [Ditahan - Lintas Mesin]', kodeMesin: 'M04', kodeGejala: 'G07', kodeKerusakan: 'K13', mb: 0.75, md: 0.15, cfAturan: 0.60, bobot: 0.60, statusAturan: 'Ditahan', kondisi: 'IF Tekanan udara drop (M04) THEN Solenoid Valve M03 (Ditahan)', dasarTeknis: 'G07 berasal dari M04; K13 hanya untuk M03. Relasi lintas mesin tidak dipakai.' },
  { id: 'R31', namaRule: 'Rule 31: G24 -> K14 (Safety Door Interlock Merah)', kodeMesin: 'M05', kodeGejala: 'G24', kodeKerusakan: 'K14', mb: 0.95, md: 0.05, cfAturan: 0.90, bobot: 0.90, statusAturan: 'Aktif', kondisi: 'IF Lampu indikator safety door interlock berkedip merah THEN Micro Switch Safety Door Interlock Rusak', dasarTeknis: 'Indikator interlock mendukung dugaan gangguan rangkaian pengaman; jangan langsung simpulkan switch rusak.' },
  { id: 'R32', namaRule: 'Rule 32: G19 -> K14 [Ditahan - Tidak Spesifik]', kodeMesin: 'M05', kodeGejala: 'G19', kodeKerusakan: 'K14', mb: 0.80, md: 0.10, cfAturan: 0.70, bobot: 0.70, statusAturan: 'Ditahan', kondisi: 'IF Press tidak turun THEN Micro Switch Safety Door (Ditahan)', dasarTeknis: 'G19 tidak spesifik terhadap interlock. Gunakan G24 untuk K14 hingga ada bukti tambahan.' }
];

// Lima Kasus Simulasi Resmi (Bab IV Subbab 4.6 & Form Wawancara No. 33)
export const SIMULASI_KASUS_RESMI = [
  {
    id: 'C01',
    nama: 'Kasus 1 (C01): Mesin ASM - Power Supply Rusak',
    mesinId: 'M01',
    userConfidenceMap: { G01: 1.0, G02: 0.8, G09: 0.6, G10: 0.0, G11: 0.0, G12: 0.0 },
    expectedTopKode: 'K01',
    expectedCf: 0.96544,
    expectedPersen: 96.54,
    expectedTingkat: 'Parah',
    keterangan: 'G01=1.00, G02=0.80, G09=0.60 → K01 (96,54%), K05 (42,00%)'
  },
  {
    id: 'C02',
    nama: 'Kasus 2 (C02): Mesin AGM - Motor Conveyor Rusak',
    mesinId: 'M02',
    userConfidenceMap: { G03: 1.0, G04: 0.8, G13: 0.0, G14: 0.6, G21: 0.0 },
    expectedTopKode: 'K02',
    expectedCf: 0.958,
    expectedPersen: 95.8,
    expectedTingkat: 'Parah',
    keterangan: 'G03=1.00, G04=0.80, G14=0.60 → K02 (95,80%), K07 (55,00%), K08 (54,00%) [R26 Ditahan]'
  },
  {
    id: 'C03',
    nama: 'Kasus 3 (C03): Mesin Press 3 in 1 - Overpressure Drift',
    mesinId: 'M03',
    userConfidenceMap: { G05: 0.8, G06: 0.8, G17: 1.0, G23: 0.0 },
    expectedTopKode: 'K09',
    expectedCf: 0.956,
    expectedPersen: 95.6,
    expectedTingkat: 'Parah',
    keterangan: 'G05=0.80, G06=0.80, G17=1.00 → K09 (95,60%), K03 (84,16%)'
  },
  {
    id: 'C04',
    nama: 'Kasus 4 (C04): Mesin AirTightness - Sistem Pneumatic Bocor',
    mesinId: 'M04',
    userConfidenceMap: { G07: 1.0, G08: 0.6, G15: 0.0, G16: 0.8, G22: 0.0 },
    expectedTopKode: 'K04',
    expectedCf: 0.97564,
    expectedPersen: 97.56,
    expectedTingkat: 'Parah',
    keterangan: 'G07=1.00, G08=0.60, G16=0.80 → K04 (97,56%) [R30 Ditahan]'
  },
  {
    id: 'C05',
    nama: 'Kasus 5 (C05): Mesin Coldpress - Barcode / Silinder & Interlock',
    mesinId: 'M05',
    userConfidenceMap: { G18: 1.0, G19: 1.0, G20: 0.8, G24: 0.6 },
    expectedTopKode: 'K10',
    expectedCf: 0.991,
    expectedPersen: 99.1,
    expectedTingkat: 'Parah',
    keterangan: 'G18=1.00, G19=1.00, G20=0.80, G24=0.60 → K10 (99,10%), K14 (54,00% - Prioritas Keselamatan) [R32 Ditahan]'
  }
];

export const INITIAL_DIAGNOSA_HISTORY = [
  {
    id: 'DIAG-001',
    idUser: 'U01',
    namaUser: 'Budi Santoso',
    idMesin: 'M01',
    namaMesin: 'Mesin ASM (Automatic Screw Manual)',
    gejalaTerpilih: ['G01', 'G02', 'G09'],
    idKerusakan: 'K01',
    namaKerusakan: 'Power Supply Rusak',
    tingkat: 'Parah',
    cfAkhir: 0.96544,
    persentase: 96.54,
    solusi: 'Amankan mesin sesuai SOP dan lakukan pemeriksaan suplai daya serta rangkaian listrik oleh teknisi berwenang.',
    waktu: '2026-12-01 08:30',
    statusPanggilan: 'Selesai',
    catatanOperator: 'Simulasi Kasus 1 (C01): G01=1.00, G02=0.80, G09=0.60 -> CF 96.54%'
  },
  {
    id: 'DIAG-002',
    idUser: 'U01',
    namaUser: 'Budi Santoso',
    idMesin: 'M02',
    namaMesin: 'Mesin AGM (Automatic Glue Manual)',
    gejalaTerpilih: ['G03', 'G04', 'G14'],
    idKerusakan: 'K02',
    namaKerusakan: 'Motor Conveyor Rusak',
    tingkat: 'Parah',
    cfAkhir: 0.958,
    persentase: 95.8,
    solusi: 'Hentikan pengoperasian conveyor dan lakukan pemeriksaan motor, drive penggerak, serta hambatan mekanis oleh teknisi.',
    waktu: '2026-12-01 11:15',
    statusPanggilan: 'Sedang Ditangani',
    catatanOperator: 'Simulasi Kasus 2 (C02): G03=1.00, G04=0.80, G14=0.60 -> CF 95.80%'
  },
  {
    id: 'DIAG-003',
    idUser: 'U01',
    namaUser: 'Budi Santoso',
    idMesin: 'M03',
    namaMesin: 'Mesin Press 3 in 1',
    gejalaTerpilih: ['G05', 'G06', 'G17'],
    idKerusakan: 'K09',
    namaKerusakan: 'Sensor Tekanan Press Overpressure Drift (>418)',
    tingkat: 'Parah',
    cfAkhir: 0.956,
    persentase: 95.6,
    solusi: 'Hentikan proses press sesuai SOP; teknisi memverifikasi tekanan aktual, sensor, dan batas setpoint resmi.',
    waktu: '2026-12-01 14:00',
    statusPanggilan: 'Menunggu Teknisi',
    catatanOperator: 'Simulasi Kasus 3 (C03): G05=0.80, G06=0.80, G17=1.00 -> CF 95.60%'
  },
  {
    id: 'DIAG-004',
    idUser: 'U01',
    namaUser: 'Budi Santoso',
    idMesin: 'M04',
    namaMesin: 'Mesin AirTightness',
    gejalaTerpilih: ['G07', 'G08', 'G16'],
    idKerusakan: 'K04',
    namaKerusakan: 'Sistem Pneumatic Bocor & Tekanan Drop',
    tingkat: 'Parah',
    cfAkhir: 0.97564,
    persentase: 97.56,
    solusi: 'Amankan proses dan lakukan pemeriksaan kebocoran selang, fitting, dan tekanan udara dengan prosedur isolasi energi pneumatik.',
    waktu: '2026-12-02 07:45',
    statusPanggilan: 'Menunggu Teknisi',
    catatanOperator: 'Simulasi Kasus 4 (C04): G07=1.00, G08=0.60, G16=0.80 -> CF 97.56%'
  },
  {
    id: 'DIAG-005',
    idUser: 'U01',
    namaUser: 'Budi Santoso',
    idMesin: 'M05',
    namaMesin: 'Mesin Control Coldpress Pressure',
    gejalaTerpilih: ['G18', 'G19', 'G20', 'G24'],
    idKerusakan: 'K10',
    namaKerusakan: 'Kamera Barcode Reader Kotor / Silinder Macet',
    tingkat: 'Parah',
    cfAkhir: 0.991,
    persentase: 99.1,
    solusi: 'Catat kode alarm dan status siklus; teknisi memeriksa terpisah kamera vision, input sensor, status interlock, dan aktuator silinder press.',
    waktu: '2026-12-02 08:05',
    statusPanggilan: 'Menunggu Teknisi',
    catatanOperator: 'Simulasi Kasus 5 (C05): G18=1.00, G19=1.00, G20=0.80, G24=0.60 -> CF 99.10%'
  }
];

export const INITIAL_TICKETS = [
  {
    id: 'TCK-2026-001',
    idDiagnosa: 'DIAG-002',
    idOperator: 'U01',
    namaOperator: 'Budi Santoso (Operator)',
    idMesin: 'M02',
    namaMesin: 'Mesin AGM (Automatic Glue Manual)',
    lokasi: 'Line Dispensing 2',
    kerusakan: 'Motor Conveyor Rusak',
    tingkat: 'Parah',
    persentase: 95.8,
    catatanOperator: 'Conveyor mati total dan motor penggerak terasa sangat panas. CF model: 95.80%.',
    urgensi: 'Urgent',
    waktuPanggilan: '2026-12-01 11:20',
    status: 'Sedang Ditangani',
    teknisiPenanggung: 'Rian Kurniawan (Teknisi)',
    waktuMulai: '2026-12-01 11:35',
    waktuSelesai: null,
    tindakanTeknisi: 'Sedang melakukan pelepasan motor conveyor dan pemeriksaan hambatan drive mekanis.',
    rekomendasiTeknisi: 'Periksa ketegangan belt dan penggantian motor bila kumparan bermasalah.'
  },
  {
    id: 'TCK-2026-002',
    idDiagnosa: 'DIAG-004',
    idOperator: 'U01',
    namaOperator: 'Budi Santoso (Operator)',
    idMesin: 'M04',
    namaMesin: 'Mesin AirTightness',
    lokasi: 'Line QC & Reliability',
    kerusakan: 'Sistem Pneumatic Bocor & Tekanan Drop',
    tingkat: 'Parah',
    persentase: 97.56,
    catatanOperator: 'Tekanan udara turun drastis dan terdengar hembusan bocor pada selang pneumatik. CF model: 97.56%.',
    urgensi: 'Emergency',
    waktuPanggilan: '2026-12-02 07:50',
    status: 'Menunggu Teknisi',
    teknisiPenanggung: null,
    waktuMulai: null,
    waktuSelesai: null,
    tindakanTeknisi: '',
    rekomendasiTeknisi: ''
  },
  {
    id: 'TCK-2026-003',
    idDiagnosa: 'DIAG-001',
    idOperator: 'U01',
    namaOperator: 'Budi Santoso (Operator)',
    idMesin: 'M01',
    namaMesin: 'Mesin ASM (Automatic Screw Manual)',
    lokasi: 'Line Assembly 1',
    kerusakan: 'Power Supply Rusak',
    tingkat: 'Parah',
    persentase: 96.54,
    catatanOperator: 'Mesin tidak menyala dan lampu indikator panel padam total saat awal shift. CF model: 96.54%.',
    urgensi: 'Urgent',
    waktuPanggilan: '2026-12-01 08:35',
    status: 'Selesai',
    teknisiPenanggung: 'Rian Kurniawan (Teknisi)',
    waktuMulai: '2026-12-01 08:45',
    waktuSelesai: '2026-12-01 09:20',
    tindakanTeknisi: 'Pemeriksaan suplai daya, penggantian sekring, dan pengujian tegangan output switching 24V DC.',
    rekomendasiTeknisi: 'Tegangan teruji stabil sesuai spesifikasi panel mesin. Unit siap beroperasi.'
  }
];
