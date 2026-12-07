-- ============================================================================
-- DATABASE SISTEM PAKAR TROUBLESHOOTING MESIN PRODUKSI (3NF)
-- Metode: Kombinasi Forward Chaining & Certainty Factor (FC-CF)
-- Studi Kasus: PT Vivo Mobile Indonesia
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `db_sistem_pakar_mesin`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `db_sistem_pakar_mesin`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `tb_diagnosa_kandidat`;
DROP TABLE IF EXISTS `tb_diagnosa_gejala`;
DROP TABLE IF EXISTS `tb_tiket_perbaikan`;
DROP TABLE IF EXISTS `tb_diagnosa`;
DROP TABLE IF EXISTS `tb_rule`;
DROP TABLE IF EXISTS `tb_kerusakan`;
DROP TABLE IF EXISTS `tb_gejala`;
DROP TABLE IF EXISTS `tb_mesin`;
DROP TABLE IF EXISTS `tb_user`;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. TABEL USER (3 Aktor: Operator, Teknisi, Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_user` (
  `id` VARCHAR(20) NOT NULL,
  `username` VARCHAR(60) NOT NULL,
  `password` VARCHAR(100) NOT NULL,
  `role` ENUM('Operator', 'Teknisi', 'Admin') NOT NULL DEFAULT 'Operator',
  `nama` VARCHAR(120) NOT NULL,
  `jabatan` VARCHAR(150) NOT NULL,
  `avatar` VARCHAR(10) NOT NULL DEFAULT 'OP',
  `nip` VARCHAR(40) NOT NULL,
  `shift` VARCHAR(50) NOT NULL DEFAULT 'Shift 1 (Pagi)',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tb_user` (`id`, `username`, `password`, `role`, `nama`, `jabatan`, `avatar`, `nip`, `shift`) VALUES
('U01', 'Operator', 'Operator1', 'Operator', 'Budi Santoso', 'Operator Lini Assembly (ASM)', 'BS', 'EMP-VVO-2024-081', 'Shift 1 (Pagi)'),
('U02', 'Teknisi', 'Teknisi1', 'Teknisi', 'Rian Kurniawan', 'Lead Maintenance & Automation Engineer', 'RK', 'ENG-VVO-2021-019', 'General Maintenance'),
('U03', 'operator.dispensing', 'Dispensing2026', 'Operator', 'Dimas Pratama', 'Operator Lini Dispensing Lem (AGM)', 'DP', 'EMP-VVO-2025-112', 'Shift 1 (Pagi)'),
('U04', 'operator.qc', 'Airtight2026', 'Operator', 'Siti Nurhaliza', 'Quality Control & AirTightness Tester', 'SN', 'QC-VVO-2024-044', 'Shift 2 (Siang)'),
('U05', 'Admin', 'Admin1', 'Admin', 'Hendra Wijaya', 'System Administrator & Plant Engineering Lead', 'HW', 'ADM-VVO-2019-001', 'General / All Shifts');

-- ----------------------------------------------------------------------------
-- 2. TABEL MESIN PRODUKSI (5 Mesin Utama PT Vivo Mobile Indonesia)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_mesin` (
  `id` VARCHAR(20) NOT NULL,
  `kode` VARCHAR(30) NOT NULL,
  `nama` VARCHAR(120) NOT NULL,
  `fungsi` TEXT NOT NULL,
  `lokasi` VARCHAR(150) NOT NULL,
  `icon` VARCHAR(40) DEFAULT 'Wrench',
  `status` VARCHAR(30) NOT NULL DEFAULT 'Aktif',
  `deskripsi` TEXT,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_mesin_kode` (`kode`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tb_mesin` (`id`, `kode`, `nama`, `fungsi`, `lokasi`, `icon`, `status`, `deskripsi`) VALUES
('M01', 'ASM', 'Mesin ASM (Automatic Screw Manual)', 'Pemasangan baut modul/casing smartphone otomatis', 'Line Assembly 1 - PT Vivo Mobile Indonesia', 'Wrench', 'Aktif', 'Mesin pemasangan baut otomatis. Komponen utama: Sensor Torsi, Track Feeder, Screw Bit. Dilengkapi indikator kuning (penanganan SOP operator) dan merah (ekskalasi teknisi).'),
('M02', 'AGM', 'Mesin AGM (Automatic Glue Manual)', 'Pemberian & dispensing lem presisi pada frame HP', 'Line Dispensing 2 - PT Vivo Mobile Indonesia', 'Droplets', 'Aktif', 'Mesin dispensing lem berkecepatan tinggi. Komponen utama: Servo Motor Conveyor, Nozzle Heater, Jarum. Memerlukan kontrol suhu setpoint & parameter dispensing presisi.'),
('M03', 'PRESS3IN1', 'Mesin Press 3 in 1', 'Penekanan komponen smartphone 3 sisi (muka, belakang, samping)', 'Line Casing Press - PT Vivo Mobile Indonesia', 'Maximize2', 'Aktif', 'Mesin multi-axis pneumatic press. Komponen utama: Pneumatik Load Cell, Multi-Axis Limit Switch. Data awal penelitian mencatat batas tekanan silinder belakang >418 (satuan/setpoint mengacu HMI & SOP).'),
('M04', 'AIRTIGHT', 'Mesin AirTightness', 'Uji ketahanan kedap air (waterproof IP test) tekanan udara', 'Line QC & Reliability - PT Vivo Mobile Indonesia', 'ShieldCheck', 'Aktif', 'Mesin pengujian kekedapan udara. Komponen utama: Sensor Tekanan Presisi, Vacuum Pump, Gasket Seal. Membedakan NG produk vs gangguan mesin melalui benda uji pembanding.'),
('M05', 'COLDPRESS', 'Mesin Control Coldpress Pressure', 'Penekanan dingin baterai smartphone agar presisi', 'Line Battery Assembly - PT Vivo Mobile Indonesia', 'BatteryCharging', 'Aktif', 'Mesin press dingin baterai. Komponen utama: Kamera Vision Barcode, Silinder Press Vertikal, Safety Door Interlock.');

-- ----------------------------------------------------------------------------
-- 3. TABEL GEJALA (G01 - G24)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_gejala` (
  `id` VARCHAR(20) NOT NULL,
  `kode` VARCHAR(20) NOT NULL,
  `nama` TEXT NOT NULL,
  `mesin_id` VARCHAR(20) NOT NULL,
  `mesin_nama` VARCHAR(120) NOT NULL,
  `kategori` VARCHAR(60) NOT NULL,
  `indikator_awal` VARCHAR(100) DEFAULT NULL,
  PRIMARY KEY (`kode`),
  KEY `idx_gejala_mesin` (`mesin_id`),
  CONSTRAINT `fk_gejala_mesin` FOREIGN KEY (`mesin_id`) REFERENCES `tb_mesin` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tb_gejala` (`id`, `kode`, `nama`, `mesin_id`, `mesin_nama`, `kategori`, `indikator_awal`) VALUES
('1', 'G01', 'Mesin tidak menyala sama sekali', 'M01', 'Mesin ASM', 'Elektrikal', 'Padam Total'),
('2', 'G02', 'Lampu indikator mesin mati total', 'M01', 'Mesin ASM', 'Elektrikal', 'Lampu Merah / Padam'),
('3', 'G03', 'Conveyor / konveyor macet atau berhenti', 'M02', 'Mesin AGM', 'Mekanikal', 'Lampu Kuning / Alarm'),
('4', 'G04', 'Motor penggerak conveyor terasa sangat panas', 'M02', 'Mesin AGM', 'Motor dan drive', 'Lampu Merah'),
('5', 'G05', 'Sensor pembaca gagal membaca posisi atau parameter', 'M03', 'Mesin Press 3 in 1', 'Sensorik', 'Lampu Kuning Berkedip'),
('6', 'G06', 'Alarm mesin aktif berbunyi terus menerus', 'M03', 'Mesin Press 3 in 1', 'Sistem kontrol', 'Alarm Buzzer Aktif'),
('7', 'G07', 'Tekanan udara tidak stabil atau turun drastis', 'M04', 'Mesin AirTightness', 'Pneumatik', 'Manometer < Standar'),
('8', 'G08', 'Suara mesin terdengar kasar dan berisik', 'M04', 'Mesin AirTightness', 'Mekanikal', 'Getaran Tinggi'),
('9', 'G09', 'Mesin tiba-tiba berhenti saat sedang beroperasi', 'M01', 'Mesin ASM', 'Sistem kontrol / proteksi', 'Line Stop'),
('10', 'G10', 'Suhu bodi atau modul mesin mengalami overheat', 'M01', 'Mesin ASM', 'Termal', 'Indikator Suhu Panas'),
('11', 'G11', 'Baut macet di jalur keluar (feeder track)', 'M01', 'Mesin ASM', 'Mekanikal', 'Lampu Kuning (Mandiri)'),
('12', 'G12', 'Silicone smartphone terangkat atau pemasangan tidak rapi', 'M01', 'Mesin ASM', 'Proses / material', 'Visual NG'),
('13', 'G13', 'Lampu indikator kuning menyala (Status NG Ringan)', 'M02', 'Mesin AGM', 'Sistem kontrol', 'Lampu Kuning Standby'),
('14', 'G14', 'Hasil lem meluber ke samping / penyebaran tidak presisi', 'M02', 'Mesin AGM', 'Proses / dispenser', 'Dispensing NG'),
('15', 'G15', 'Hasil uji AirTightness muncul status NG secara terus menerus', 'M04', 'Mesin AirTightness', 'Proses / mutu', 'Layar Tester NG'),
('16', 'G16', 'Terdapat kebocoran suara hembusan pada selang pneumatik', 'M04', 'Mesin AirTightness', 'Pneumatik', 'Suara Hembusan Angin'),
('17', 'G17', 'Angka tekanan silinder belakang melebihi batas (>418)', 'M03', 'Mesin Press 3 in 1', 'Pneumatik / sensorik', 'Overpressure Alarm'),
('18', 'G18', 'Kamera sensor tidak dapat membaca barcode pada baterai', 'M05', 'Mesin Control Coldpress Pressure', 'Sensorik / vision', 'Scanner Error'),
('19', 'G19', 'Bagian press dingin tidak mau turun saat siklus dimulai', 'M05', 'Mesin Control Coldpress Pressure', 'Pneumatik', 'Siklus Tertahan'),
('20', 'G20', 'Alarm gangguan muncul berulang secara berkala (~4 jam kerja)', 'M05', 'Mesin Control Coldpress Pressure', 'Sistem kontrol', 'Alarm Intermittent'),
('21', 'G21', 'Suhu pemanas nozzle lem tidak mencapai target setpoint', 'M02', 'Mesin AGM', 'Termal', 'Heater Error'),
('22', 'G22', 'Ruang chamber uji lambat mencapai tingkat kevakuman standar', 'M04', 'Mesin AirTightness', 'Pneumatik', 'Vakum Lambat'),
('23', 'G23', 'Silinder pneumatik press lambat kembali ke posisi atas', 'M03', 'Mesin Press 3 in 1', 'Pneumatik', 'Solenoid Lag'),
('24', 'G24', 'Lampu indikator safety door interlock berkedip merah', 'M05', 'Mesin Control Coldpress Pressure', 'Sistem proteksi', 'Safety Lock');

-- ----------------------------------------------------------------------------
-- 4. TABEL KERUSAKAN & SOLUSI (K01 - K14)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_kerusakan` (
  `id` VARCHAR(20) NOT NULL,
  `kode` VARCHAR(20) NOT NULL,
  `nama` VARCHAR(180) NOT NULL,
  `tingkat` ENUM('Ringan', 'Sedang', 'Parah') NOT NULL,
  `kategori` VARCHAR(60) NOT NULL,
  `penanganan_oleh` VARCHAR(60) NOT NULL,
  `solusi` TEXT NOT NULL,
  `tindakan_operator` TEXT,
  `rekomendasi_teknisi` TEXT,
  PRIMARY KEY (`kode`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tb_kerusakan` (`id`, `kode`, `nama`, `tingkat`, `kategori`, `penanganan_oleh`, `solusi`, `tindakan_operator`, `rekomendasi_teknisi`) VALUES
('1', 'K01', 'Power Supply Rusak', 'Parah', 'Elektrikal Kritis', 'Teknisi', 'Amankan mesin sesuai SOP dan lakukan pemeriksaan suplai daya serta rangkaian listrik oleh teknisi berwenang.', 'Amankan area mesin, matikan switch utama sesuai SOP, jangan melakukan pemeriksaan listrik terbuka, segera lapor teknisi.', 'Periksa kabel power, tegangan sumber listrik/regulator, modul switching 24V DC (sesuaikan dengan label komponen aktual), sekring, dan trafo internal.'),
('2', 'K02', 'Motor Conveyor Rusak', 'Parah', 'Mekanik & Drive', 'Teknisi', 'Hentikan pengoperasian conveyor dan lakukan pemeriksaan motor, drive penggerak, serta hambatan mekanis oleh teknisi.', 'Amankan conveyor melalui tombol Stop/Emergency sesuai SOP dan laporkan ke teknisi.', 'Periksa hambatan mekanis belt/gearbox, tahanan kumparan motor stepper/servo, alarm drive, dan pelumasan bearing.'),
('3', 'K03', 'Sensor Error / Proximity Deteksi Rusak', 'Sedang', 'Sensorik & Instrumen', 'Teknisi', 'Catat kode alarm pada HMI dan lakukan verifikasi sinyal, kabel, serta kalibrasi sensor oleh teknisi.', 'Catat kode alarm dan bersihkan permukaan sensor luar hanya jika aman dan diizinkan SOP, lalu panggil teknisi.', 'Verifikasi status I/O PLC, alignment sensor proximity/optik, cek kabel konektor, serta lakukan uji pembanding bila pada unit AirTightness.'),
('4', 'K04', 'Sistem Pneumatic Bocor & Tekanan Drop', 'Parah', 'Pneumatik & Tekanan', 'Teknisi', 'Amankan proses dan lakukan pemeriksaan kebocoran selang, fitting, dan tekanan udara dengan prosedur isolasi energi pneumatik.', 'Jangan membuka selang bertekanan. Catat pembacaan manometer dan segera lapor ke teknisi.', 'Lakukan isolasi suplai udara sesuai SOP, deteksi titik kebocoran dengan spray uji, ganti fitting/selang rusak, dan setel regulator ke setpoint resmi.'),
('5', 'K05', 'Overheat Modul Mesin & Pendingin Mati', 'Sedang', 'Termal & Pendinginan', 'Operator amankan; teknisi periksa', 'Hentikan mesin sementara sesuai SOP untuk pengamanan awal, lalu teknisi memeriksa temperatur aktual dan sistem pendingin.', 'Lakukan penghentian awal mesin sesuai SOP jika aman dan laporkan kondisi suhu berlebih ke teknisi.', 'Periksa batas suhu resmi pada manual mesin, bersihkan kipas exhaust dan heatsink kontroler, serta periksa fungsi pendingin.'),
('6', 'K06', 'Jalur Feeder Baut Tersumbat & Silicone NG', 'Ringan', 'Operasional Ringan', 'Operator (sesuai SOP)', 'Lakukan pemeriksaan visual dan tindakan rutin pemulihan feeder baut atau posisi silicone sesuai izin SOP operator; eskalasi ke teknisi bila berulang.', 'Jika kondisi aman dan diizinkan SOP: rapikan posisi silicone atau ketuk ringan jalur feeder baut agar peluncuran kembali lancar; jika tidak pulih, segera lapor teknisi.', 'Jika kemacetan terjadi berulang, bersihkan rel trek feeder dari serpihan/debu magnetik dan periksa alignment feeder.'),
('7', 'K07', 'Conveyor Jammed Ringan (Reset Panel)', 'Ringan', 'Operasional Ringan', 'Operator (sesuai SOP)', 'Pulihkan conveyor melalui prosedur rutin panel kontrol AGM (Stop -> Reset -> Run) hanya setelah memastikan area aman dan sesuai SOP; jika gagal, eskalasi.', 'Pastikan tidak ada bahaya atau panas berlebih, lalu jalankan prosedur panel kontrol: STOP -> RESET -> RUN sesuai SOP. Jika tetap macet atau muncul alarm drive, panggil teknisi.', 'Periksa ketegangan belt conveyor dan sensor penghitung saat preventive maintenance.'),
('8', 'K08', 'Parameter Dispenser Lem Tidak Presisi / Meluber', 'Parah', 'Kalibrasi Dispenser', 'Teknisi', 'Catat bentuk NG dan hentikan siklus dispensing; teknisi memeriksa parameter dispensing, nozzle, dan koordinat sesuai standar proses.', 'Catat kondisi NG, tekan Stop sesuai SOP, jangan mengubah parameter koordinat atau tekanan dispenser sendiri, dan panggil teknisi.', 'Periksa parameter dispensing pada komputer kontrol AGM, lakukan zero-point calibration, dan bersihkan residu lem mengering di tip nozzle.'),
('9', 'K09', 'Sensor Tekanan Press Overpressure Drift (>418)', 'Parah', 'Kalibrasi Tekanan', 'Teknisi', 'Hentikan proses press sesuai SOP; teknisi memverifikasi tekanan aktual, sensor, dan batas setpoint resmi tanpa mengubah ambang proteksi secara sembarangan.', 'Hentikan proses penekanan sesuai SOP untuk mencegah kerusakan produk atau bahaya mekanis, dan panggil teknisi. Jangan ubah batas proteksi.', 'Verifikasi satuan dan nilai setpoint resmi pada HMI/manual (batas 418 pada data awal perlu dikonfirmasi), uji load cell, dan kalibrasi ulang sesuai standar.'),
('10', 'K10', 'Kamera Barcode Reader Kotor / Silinder Macet', 'Parah', 'Vision & Aktuator', 'Teknisi', 'Catat kode alarm dan status siklus; teknisi memeriksa terpisah kamera vision, input sensor, status interlock, dan aktuator silinder press.', 'Catat kode alarm dan waktu kejadian. Jangan memaksa aktuator turun atau mem-bypass pengaman; segera panggil teknisi.', 'Pisahkan diagnosis komponen: periksa pembacaan kamera barcode/pencahayaan/label, status input interlock PLC, dan gerak mekanik/pelumasan rod silinder press.'),
('11', 'K11', 'Heater / Pemanas Nozzle Dispenser Lem Putus', 'Sedang', 'Termal Dispenser', 'Teknisi', 'Catat setpoint dan suhu aktual nozzle; teknisi memeriksa elemen heater dan sensor suhu sesuai SOP.', 'Hentikan siklus dispensing jika suhu tidak tercapai agar lem tidak membeku di nozzle, lalu laporkan teknisi.', 'Periksa kontinuitas cartridge heater (misal 24V DC sesuai label aktual) dan verifikasi sensor suhu (PT100/RTD sesuai manual komponen).'),
('12', 'K12', 'Gasket Seal Ruang Uji AirTightness Aus / Deformasi', 'Sedang', 'Pneumatik & Seal', 'Teknisi', 'Catat hasil uji vakum/NG dan lakukan uji pembanding; teknisi memeriksa gasket seal chamber serta kemungkinan kebocoran lain.', 'Catat hasil pengujian NG dan waktu vakum; ikuti SOP uji benda pembanding sebelum eskalasi ke teknisi.', 'Periksa kondisi O-ring / gasket seal ruang uji, bersihkan bibir chamber, dan ganti seal atau periksa pompa vakum jika bocor.'),
('13', 'K13', 'Solenoid Valve Pneumatik Macet / Spool Aus', 'Parah', 'Pneumatik Aktuator', 'Teknisi', 'Amankan mesin; teknisi memeriksa aktuator, suplai udara, dan katup solenoid setelah isolasi energi pneumatik sesuai SOP.', 'Hentikan siklus dan laporkan teknisi. Jangan membongkar katup atau selang bertekanan secara langsung.', 'Lakukan lockout/isolasi tekanan udara sesuai SOP, periksa katup solenoid (misal tipe 5/2 sesuai manual aktual), bersihkan spool atau ganti seal aus.'),
('14', 'K14', 'Micro Switch Safety Door Interlock Rusak', 'Parah', 'Safety Interlock', 'Teknisi', 'Hentikan mesin sesuai SOP dan panggil teknisi berwenang; keselamatan pengaman pintu harus diprioritaskan dan tidak boleh di-bypass.', 'Hentikan pengoperasian mesin sesuai SOP, pastikan pintu penutup dalam kondisi tertutup, DILARANG mem-bypass interlock, dan segera panggil teknisi.', 'Periksa rangkaian pengaman pintu (ISO 13849-1), tegangan input interlock pada modul PLC, dan ganti micro switch pengaman jika bermasalah.');

-- ----------------------------------------------------------------------------
-- 5. TABEL RULE FORWARD CHAINING & CERTAINTY FACTOR (R01 - R32)
-- Sesuai Tabel 3.10 Basis Aturan dan Bobot Awal (29 Aktif, 3 Ditahan)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_rule` (
  `id` VARCHAR(20) NOT NULL,
  `nama_rule` VARCHAR(180) NOT NULL,
  `kode_mesin` VARCHAR(20) NOT NULL,
  `kode_gejala` VARCHAR(20) NOT NULL,
  `kode_kerusakan` VARCHAR(20) NOT NULL,
  `mb` DECIMAL(5,4) NOT NULL DEFAULT 0.0000,
  `md` DECIMAL(5,4) NOT NULL DEFAULT 0.0000,
  `cf_aturan` DECIMAL(5,4) NOT NULL DEFAULT 0.0000,
  `bobot` DECIMAL(5,4) NOT NULL DEFAULT 0.0000,
  `status_aturan` ENUM('Aktif', 'Ditahan') NOT NULL DEFAULT 'Aktif',
  `kondisi` TEXT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_rule_mesin` (`kode_mesin`),
  KEY `idx_rule_gejala` (`kode_gejala`),
  KEY `idx_rule_kerusakan` (`kode_kerusakan`),
  CONSTRAINT `fk_rule_mesin` FOREIGN KEY (`kode_mesin`) REFERENCES `tb_mesin` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rule_gejala` FOREIGN KEY (`kode_gejala`) REFERENCES `tb_gejala` (`kode`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rule_kerusakan` FOREIGN KEY (`kode_kerusakan`) REFERENCES `tb_kerusakan` (`kode`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tb_rule` (`id`, `nama_rule`, `kode_mesin`, `kode_gejala`, `kode_kerusakan`, `mb`, `md`, `cf_aturan`, `bobot`, `status_aturan`, `kondisi`) VALUES
('R01', 'Rule 01: G01 -> K01 (Power Supply Mati Total)', 'M01', 'G01', 'K01', 0.9000, 0.0500, 0.8500, 0.8500, 'Aktif', 'IF Mesin tidak menyala sama sekali THEN Power Supply Rusak'),
('R02', 'Rule 02: G02 -> K01 (Lampu Indikator Padam)', 'M01', 'G02', 'K01', 0.8500, 0.0500, 0.8000, 0.8000, 'Aktif', 'IF Lampu indikator mesin mati total THEN Power Supply Rusak'),
('R03', 'Rule 03: G09 -> K01 (Berhenti Mendadak Suplai)', 'M01', 'G09', 'K01', 0.7000, 0.1000, 0.6000, 0.6000, 'Aktif', 'IF Mesin tiba-tiba berhenti saat sedang beroperasi THEN Power Supply Rusak'),
('R04', 'Rule 04: G03 -> K02 (Conveyor Macet / Berhenti)', 'M02', 'G03', 'K02', 0.9000, 0.0500, 0.8500, 0.8500, 'Aktif', 'IF Conveyor / konveyor macet atau berhenti THEN Motor Conveyor Rusak'),
('R05', 'Rule 05: G04 -> K02 (Overheating Motor Conveyor)', 'M02', 'G04', 'K02', 0.9500, 0.0500, 0.9000, 0.9000, 'Aktif', 'IF Motor penggerak conveyor terasa sangat panas THEN Motor Conveyor Rusak'),
('R06', 'Rule 06: G05 -> K03 (Sensor Gagal Membaca)', 'M03', 'G05', 'K03', 0.8500, 0.0500, 0.8000, 0.8000, 'Aktif', 'IF Sensor pembaca gagal membaca posisi atau parameter THEN Sensor Error / Proximity Deteksi Rusak'),
('R07', 'Rule 07: G06 -> K03 (Alarm Buzzer Sensor Aktif)', 'M03', 'G06', 'K03', 0.8000, 0.1000, 0.7000, 0.7000, 'Aktif', 'IF Alarm mesin aktif berbunyi terus menerus THEN Sensor Error / Proximity Deteksi Rusak'),
('R08', 'Rule 08: G15 -> K03 (NG AirTightness Berulang)', 'M04', 'G15', 'K03', 0.7500, 0.1000, 0.6500, 0.6500, 'Aktif', 'IF Hasil uji AirTightness muncul status NG secara terus menerus THEN Sensor Error / Proximity Deteksi Rusak'),
('R09', 'Rule 09: G07 -> K04 (Tekanan Udara Drop)', 'M04', 'G07', 'K04', 0.9000, 0.0500, 0.8500, 0.8500, 'Aktif', 'IF Tekanan udara tidak stabil atau turun drastis THEN Sistem Pneumatic Bocor & Tekanan Drop'),
('R10', 'Rule 10: G08 -> K04 (Suara Kasar Pneumatik)', 'M04', 'G08', 'K04', 0.8000, 0.1000, 0.7000, 0.7000, 'Aktif', 'IF Suara mesin terdengar kasar dan berisik THEN Sistem Pneumatic Bocor & Tekanan Drop'),
('R11', 'Rule 11: G16 -> K04 (Kebocoran Selang Pneumatik)', 'M04', 'G16', 'K04', 0.9500, 0.0500, 0.9000, 0.9000, 'Aktif', 'IF Terdapat kebocoran suara hembusan pada selang pneumatik THEN Sistem Pneumatic Bocor & Tekanan Drop'),
('R12', 'Rule 12: G09 -> K05 (Berhenti Proteksi Panas)', 'M01', 'G09', 'K05', 0.8000, 0.1000, 0.7000, 0.7000, 'Aktif', 'IF Mesin tiba-tiba berhenti saat sedang beroperasi THEN Overheat Modul Mesin & Pendingin Mati'),
('R13', 'Rule 13: G10 -> K05 (Suhu Bodi Overheat)', 'M01', 'G10', 'K05', 0.9500, 0.0500, 0.9000, 0.9000, 'Aktif', 'IF Suhu bodi atau modul mesin mengalami overheat THEN Overheat Modul Mesin & Pendingin Mati'),
('R14', 'Rule 14: G11 -> K06 (Feeder Baut Macet ASM)', 'M01', 'G11', 'K06', 0.9000, 0.0500, 0.8500, 0.8500, 'Aktif', 'IF Baut macet di jalur keluar (feeder track) THEN Jalur Feeder Baut Tersumbat & Silicone NG'),
('R15', 'Rule 15: G12 -> K06 (Posisi Silicone NG ASM)', 'M01', 'G12', 'K06', 0.8500, 0.0500, 0.8000, 0.8000, 'Aktif', 'IF Silicone smartphone terangkat atau pemasangan tidak rapi THEN Jalur Feeder Baut Tersumbat & Silicone NG'),
('R16', 'Rule 16: G13 -> K07 (Lampu Kuning AGM)', 'M02', 'G13', 'K07', 0.8500, 0.0500, 0.8000, 0.8000, 'Aktif', 'IF Lampu indikator kuning menyala (Status NG Ringan) THEN Conveyor Jammed Ringan (Reset Panel)'),
('R17', 'Rule 17: G03 -> K07 (Conveyor Hambatan Ringan)', 'M02', 'G03', 'K07', 0.7000, 0.1500, 0.5500, 0.5500, 'Aktif', 'IF Conveyor / konveyor macet atau berhenti THEN Conveyor Jammed Ringan (Reset Panel)'),
('R18', 'Rule 18: G14 -> K08 (Lem Meluber / Offset AGM)', 'M02', 'G14', 'K08', 0.9500, 0.0500, 0.9000, 0.9000, 'Aktif', 'IF Hasil lem meluber ke samping / penyebaran tidak presisi THEN Parameter Dispenser Lem Tidak Presisi / Meluber'),
('R19', 'Rule 19: G13 -> K08 (Lampu Kuning Dispenser AGM)', 'M02', 'G13', 'K08', 0.7500, 0.1000, 0.6500, 0.6500, 'Aktif', 'IF Lampu indikator kuning menyala (Status NG Ringan) THEN Parameter Dispenser Lem Tidak Presisi / Meluber'),
('R20', 'Rule 20: G17 -> K09 (Tekanan Press >418)', 'M03', 'G17', 'K09', 0.9500, 0.0500, 0.9000, 0.9000, 'Aktif', 'IF Angka tekanan silinder belakang melebihi batas (>418) THEN Sensor Tekanan Press Overpressure Drift (>418)'),
('R21', 'Rule 21: G06 -> K09 (Alarm Overpressure Press)', 'M03', 'G06', 'K09', 0.8000, 0.1000, 0.7000, 0.7000, 'Aktif', 'IF Alarm mesin aktif berbunyi terus menerus THEN Sensor Tekanan Press Overpressure Drift (>418)'),
('R22', 'Rule 22: G18 -> K10 (Barcode Camera Error)', 'M05', 'G18', 'K10', 0.9000, 0.0500, 0.8500, 0.8500, 'Aktif', 'IF Kamera sensor tidak dapat membaca barcode pada baterai THEN Kamera Barcode Reader Kotor / Silinder Macet'),
('R23', 'Rule 23: G19 -> K10 (Press Dingin Tertahan)', 'M05', 'G19', 'K10', 0.9000, 0.0500, 0.8500, 0.8500, 'Aktif', 'IF Bagian press dingin tidak mau turun saat siklus dimulai THEN Kamera Barcode Reader Kotor / Silinder Macet'),
('R24', 'Rule 24: G20 -> K10 (Alarm Berkala ~4 Jam)', 'M05', 'G20', 'K10', 0.8500, 0.1000, 0.7500, 0.7500, 'Aktif', 'IF Alarm gangguan muncul berulang secara berkala (~4 jam kerja) THEN Kamera Barcode Reader Kotor / Silinder Macet'),
('R25', 'Rule 25: G21 -> K11 (Suhu Nozzle Drop AGM)', 'M02', 'G21', 'K11', 0.9500, 0.0500, 0.9000, 0.9000, 'Aktif', 'IF Suhu pemanas nozzle lem tidak mencapai target setpoint THEN Heater / Pemanas Nozzle Dispenser Lem Putus'),
('R26', 'Rule 26: G14 -> K11 [Ditahan - Lem Meluber]', 'M02', 'G14', 'K11', 0.7500, 0.1500, 0.6000, 0.6000, 'Ditahan', 'IF Hasil lem meluber ke samping THEN Heater Putus (Ditahan: bukan bukti gagal pemanas)'),
('R27', 'Rule 27: G22 -> K12 (Vakum Chamber Lambat)', 'M04', 'G22', 'K12', 0.9000, 0.0500, 0.8500, 0.8500, 'Aktif', 'IF Ruang chamber uji lambat mencapai tingkat kevakuman standar THEN Gasket Seal Ruang Uji AirTightness Aus / Deformasi'),
('R28', 'Rule 28: G15 -> K12 (Uji Kebocoran NG Berulang)', 'M04', 'G15', 'K12', 0.8000, 0.1000, 0.7000, 0.7000, 'Aktif', 'IF Hasil uji AirTightness muncul status NG secara terus menerus THEN Gasket Seal Ruang Uji AirTightness Aus / Deformasi'),
('R29', 'Rule 29: G23 -> K13 (Silinder Lambat Kembali)', 'M03', 'G23', 'K13', 0.9000, 0.0500, 0.8500, 0.8500, 'Aktif', 'IF Silinder pneumatik press lambat kembali ke posisi atas THEN Solenoid Valve Pneumatik Macet / Spool Aus'),
('R30', 'Rule 30: G07 -> K13 [Ditahan - Lintas Mesin]', 'M04', 'G07', 'K13', 0.7500, 0.1500, 0.6000, 0.6000, 'Ditahan', 'IF Tekanan udara tidak stabil (M04) THEN Solenoid Valve M03 (Ditahan: relasi lintas mesin tidak aktif)'),
('R31', 'Rule 31: G24 -> K14 (Safety Door Interlock Merah)', 'M05', 'G24', 'K14', 0.9500, 0.0500, 0.9000, 0.9000, 'Aktif', 'IF Lampu indikator safety door interlock berkedip merah THEN Micro Switch Safety Door Interlock Rusak'),
('R32', 'Rule 32: G19 -> K14 [Ditahan - Tidak Spesifik]', 'M05', 'G19', 'K14', 0.8000, 0.1000, 0.7000, 0.7000, 'Ditahan', 'IF Press tidak turun THEN Micro Switch Safety Door (Ditahan: tidak spesifik terhadap interlock)');

-- ----------------------------------------------------------------------------
-- 6. TABEL RIWAYAT DIAGNOSA (HEADER)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_diagnosa` (
  `id` VARCHAR(30) NOT NULL,
  `id_user` VARCHAR(20) NOT NULL,
  `nama_user` VARCHAR(120) NOT NULL,
  `id_mesin` VARCHAR(20) NOT NULL,
  `nama_mesin` VARCHAR(120) NOT NULL,
  `gejala_terpilih` TEXT NOT NULL,
  `id_kerusakan` VARCHAR(20) NOT NULL,
  `nama_kerusakan` VARCHAR(180) NOT NULL,
  `tingkat` VARCHAR(30) NOT NULL,
  `cf_akhir` DECIMAL(7,6) NOT NULL DEFAULT 0.000000,
  `persentase` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `solusi` TEXT,
  `waktu` VARCHAR(50) NOT NULL,
  `status_panggilan` VARCHAR(40) NOT NULL DEFAULT 'Selesai',
  `catatan_operator` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_diag_user` (`id_user`),
  KEY `idx_diag_mesin` (`id_mesin`),
  KEY `idx_diag_kerusakan` (`id_kerusakan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6B. TABEL RINCIAN GEJALA KONSULTASI (3NF - Bab IV 4.3.3)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_diagnosa_gejala` (
  `id_diagnosa` VARCHAR(30) NOT NULL,
  `kode_gejala` VARCHAR(20) NOT NULL,
  `cf_pengguna` DECIMAL(4,2) NOT NULL DEFAULT 1.00,
  PRIMARY KEY (`id_diagnosa`, `kode_gejala`),
  KEY `idx_dg_gejala` (`kode_gejala`),
  CONSTRAINT `fk_dg_diagnosa` FOREIGN KEY (`id_diagnosa`) REFERENCES `tb_diagnosa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_dg_gejala` FOREIGN KEY (`kode_gejala`) REFERENCES `tb_gejala` (`kode`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6C. TABEL RINCIAN KANDIDAT KERUSAKAN HASIL CF (3NF - Bab IV 4.3.3)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_diagnosa_kandidat` (
  `id_diagnosa` VARCHAR(30) NOT NULL,
  `kode_kerusakan` VARCHAR(20) NOT NULL,
  `cf_akhir` DECIMAL(7,6) NOT NULL DEFAULT 0.000000,
  PRIMARY KEY (`id_diagnosa`, `kode_kerusakan`),
  KEY `idx_dk_kerusakan` (`kode_kerusakan`),
  CONSTRAINT `fk_dk_diagnosa` FOREIGN KEY (`id_diagnosa`) REFERENCES `tb_diagnosa` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_dk_kerusakan` FOREIGN KEY (`kode_kerusakan`) REFERENCES `tb_kerusakan` (`kode`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tb_diagnosa` (`id`, `id_user`, `nama_user`, `id_mesin`, `nama_mesin`, `gejala_terpilih`, `id_kerusakan`, `nama_kerusakan`, `tingkat`, `cf_akhir`, `persentase`, `solusi`, `waktu`, `status_panggilan`, `catatan_operator`) VALUES
('DIAG-001', 'U01', 'Budi Santoso', 'M01', 'Mesin ASM (Automatic Screw Manual)', '["G01","G02","G09"]', 'K01', 'Power Supply Rusak', 'Parah', 0.965440, 96.54, 'Amankan mesin sesuai SOP dan lakukan pemeriksaan suplai daya serta rangkaian listrik oleh teknisi berwenang.', '2026-12-01 08:30', 'Selesai', 'Simulasi Kasus 1 (C01): G01=1.00, G02=0.80, G09=0.60 -> CF 96.54%'),
('DIAG-002', 'U01', 'Budi Santoso', 'M02', 'Mesin AGM (Automatic Glue Manual)', '["G03","G04","G14"]', 'K02', 'Motor Conveyor Rusak', 'Parah', 0.958000, 95.80, 'Hentikan pengoperasian conveyor dan lakukan pemeriksaan motor, drive penggerak, serta hambatan mekanis oleh teknisi.', '2026-12-01 11:15', 'Sedang Ditangani', 'Simulasi Kasus 2 (C02): G03=1.00, G04=0.80, G14=0.60 -> CF 95.80%'),
('DIAG-003', 'U01', 'Budi Santoso', 'M03', 'Mesin Press 3 in 1', '["G05","G06","G17"]', 'K09', 'Sensor Tekanan Press Overpressure Drift (>418)', 'Parah', 0.956000, 95.60, 'Hentikan proses press sesuai SOP; teknisi memverifikasi tekanan aktual, sensor, dan batas setpoint resmi.', '2026-12-01 14:00', 'Menunggu Teknisi', 'Simulasi Kasus 3 (C03): G05=0.80, G06=0.80, G17=1.00 -> CF 95.60%'),
('DIAG-004', 'U01', 'Budi Santoso', 'M04', 'Mesin AirTightness', '["G07","G08","G16"]', 'K04', 'Sistem Pneumatic Bocor & Tekanan Drop', 'Parah', 0.975640, 97.56, 'Amankan proses dan lakukan pemeriksaan kebocoran selang, fitting, dan tekanan udara dengan prosedur isolasi energi pneumatik.', '2026-12-02 07:45', 'Menunggu Teknisi', 'Simulasi Kasus 4 (C04): G07=1.00, G08=0.60, G16=0.80 -> CF 97.56%'),
('DIAG-005', 'U01', 'Budi Santoso', 'M05', 'Mesin Control Coldpress Pressure', '["G18","G19","G20","G24"]', 'K10', 'Kamera Barcode Reader Kotor / Silinder Macet', 'Parah', 0.991000, 99.10, 'Catat kode alarm dan status siklus; teknisi memeriksa terpisah kamera vision, input sensor, status interlock, dan aktuator silinder press.', '2026-12-02 08:05', 'Menunggu Teknisi', 'Simulasi Kasus 5 (C05): G18=1.00, G19=1.00, G20=0.80, G24=0.60 -> CF 99.10% (Prioritas keselamatan K14 54.00%)');

INSERT INTO `tb_diagnosa_gejala` (`id_diagnosa`, `kode_gejala`, `cf_pengguna`) VALUES
('DIAG-001', 'G01', 1.00), ('DIAG-001', 'G02', 0.80), ('DIAG-001', 'G09', 0.60),
('DIAG-002', 'G03', 1.00), ('DIAG-002', 'G04', 0.80), ('DIAG-002', 'G14', 0.60),
('DIAG-003', 'G05', 0.80), ('DIAG-003', 'G06', 0.80), ('DIAG-003', 'G17', 1.00),
('DIAG-004', 'G07', 1.00), ('DIAG-004', 'G08', 0.60), ('DIAG-004', 'G16', 0.80),
('DIAG-005', 'G18', 1.00), ('DIAG-005', 'G19', 1.00), ('DIAG-005', 'G20', 0.80), ('DIAG-005', 'G24', 0.60);

INSERT INTO `tb_diagnosa_kandidat` (`id_diagnosa`, `kode_kerusakan`, `cf_akhir`) VALUES
('DIAG-001', 'K01', 0.965440), ('DIAG-001', 'K05', 0.420000),
('DIAG-002', 'K02', 0.958000), ('DIAG-002', 'K07', 0.550000), ('DIAG-002', 'K08', 0.540000),
('DIAG-003', 'K09', 0.956000), ('DIAG-003', 'K03', 0.841600),
('DIAG-004', 'K04', 0.975640),
('DIAG-005', 'K10', 0.991000), ('DIAG-005', 'K14', 0.540000);

-- ----------------------------------------------------------------------------
-- 7. TABEL TIKET PERBAIKAN (ANTREAN MAINTENANCE)
-- ----------------------------------------------------------------------------
CREATE TABLE `tb_tiket_perbaikan` (
  `id` VARCHAR(30) NOT NULL,
  `id_diagnosa` VARCHAR(30) DEFAULT NULL,
  `id_operator` VARCHAR(20) NOT NULL,
  `nama_operator` VARCHAR(120) NOT NULL,
  `id_mesin` VARCHAR(20) NOT NULL,
  `nama_mesin` VARCHAR(120) NOT NULL,
  `lokasi` VARCHAR(150) NOT NULL,
  `kerusakan` VARCHAR(180) NOT NULL,
  `tingkat` VARCHAR(30) NOT NULL DEFAULT 'Parah',
  `persentase` DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  `catatan_operator` TEXT,
  `urgensi` ENUM('Normal', 'Urgent', 'Emergency') NOT NULL DEFAULT 'Urgent',
  `waktu_panggilan` VARCHAR(50) NOT NULL,
  `status` ENUM('Menunggu Teknisi', 'Sedang Ditangani', 'Selesai') NOT NULL DEFAULT 'Menunggu Teknisi',
  `teknisi_penanggung` VARCHAR(120) DEFAULT NULL,
  `waktu_mulai` VARCHAR(50) DEFAULT NULL,
  `waktu_selesai` VARCHAR(50) DEFAULT NULL,
  `tindakan_teknisi` TEXT,
  `rekomendasi_teknisi` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tiket_operator` (`id_operator`),
  KEY `idx_tiket_mesin` (`id_mesin`),
  KEY `idx_tiket_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tb_tiket_perbaikan` (`id`, `id_diagnosa`, `id_operator`, `nama_operator`, `id_mesin`, `nama_mesin`, `lokasi`, `kerusakan`, `tingkat`, `persentase`, `catatan_operator`, `urgensi`, `waktu_panggilan`, `status`, `teknisi_penanggung`, `waktu_mulai`, `waktu_selesai`, `tindakan_teknisi`, `rekomendasi_teknisi`) VALUES
('TCK-2026-001', 'DIAG-002', 'U01', 'Budi Santoso (Operator)', 'M02', 'Mesin AGM (Automatic Glue Manual)', 'Line Dispensing 2', 'Motor Conveyor Rusak', 'Parah', 95.80, 'Conveyor mati total dan motor penggerak terasa sangat panas. CF model: 95.80%.', 'Urgent', '2026-12-01 11:20', 'Sedang Ditangani', 'Rian Kurniawan (Teknisi)', '2026-12-01 11:35', NULL, 'Sedang melakukan pelepasan motor conveyor dan pemeriksaan hambatan drive mekanis.', 'Periksa ketegangan belt dan penggantian motor bila kumparan bermasalah.'),
('TCK-2026-002', 'DIAG-004', 'U01', 'Budi Santoso (Operator)', 'M04', 'Mesin AirTightness', 'Line QC & Reliability', 'Sistem Pneumatic Bocor & Tekanan Drop', 'Parah', 97.56, 'Tekanan udara turun drastis dan terdengar hembusan bocor pada selang pneumatik. CF model: 97.56%.', 'Emergency', '2026-12-02 07:50', 'Menunggu Teknisi', NULL, NULL, NULL, '', ''),
('TCK-2026-003', 'DIAG-001', 'U01', 'Budi Santoso (Operator)', 'M01', 'Mesin ASM (Automatic Screw Manual)', 'Line Assembly 1', 'Power Supply Rusak', 'Parah', 96.54, 'Mesin tidak menyala dan lampu indikator panel padam total saat awal shift. CF model: 96.54%.', 'Urgent', '2026-12-01 08:35', 'Selesai', 'Rian Kurniawan (Teknisi)', '2026-12-01 08:45', '2026-12-01 09:20', 'Pemeriksaan suplai daya, penggantian sekring, dan pengujian tegangan output switching 24V DC.', 'Tegangan teruji stabil sesuai spesifikasi panel mesin. Unit siap beroperasi.');
