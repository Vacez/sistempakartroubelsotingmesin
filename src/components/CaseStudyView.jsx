import React, { useState } from 'react';
import { 
  Wrench, 
  CheckCircle2, 
  AlertTriangle
} from 'lucide-react';

export default function CaseStudyView({ machines = [] }) {
  const [selectedMachineTab, setSelectedMachineTab] = useState('M01');

  const machineDetails = {
    M01: {
      nama: 'Mesin ASM (Automatic Screw Manual)',
      tipe: 'Screw Fastener & Torque Control',
      lini: 'Line Assembly 1 - PT Vivo Mobile Indonesia',
      komponen: 'Sensor Torsi, Track Feeder, Screw Bit',
      gejalaKhas: [
        '[G01] Mesin tidak menyala sama sekali (Padam Total)',
        '[G02] Lampu indikator mesin mati total (Lampu Merah / Padam)',
        '[G09] Mesin tiba-tiba berhenti saat sedang beroperasi (Line Stop)',
        '[G10] Suhu bodi atau modul mesin mengalami overheat (Indikator Suhu Panas)',
        '[G11] Baut macet di jalur keluar / feeder track (Lampu Kuning Mandiri)',
        '[G12] Silicone smartphone terangkat atau pemasangan tidak rapi (Visual NG)'
      ],
      tindakanOperator: [
        'Gangguan ringan (K06: Baut macet feeder / Silicone NG) dapat ditangani operator apabila prosedurnya diizinkan SOP dan mesin dalam kondisi aman.',
        'Lakukan pemeriksaan visual/tindakan rutin sesuai SOP (rapikan silicone / ketuk ringan rel jalur baut) tanpa memanggil teknisi bila langsung pulih.',
        'Untuk overheat (K05), lakukan penghentian awal mesin sesuai SOP jika aman dan laporkan suhu berlebih ke teknisi.'
      ],
      tindakanTeknisi: [
        'Jika mesin tidak menyala / lampu indikator padam (K01 - Parah) atau gangguan listrik: operator dilarang memeriksa listrik terbuka; segera amankan dan lapor teknisi.',
        'Teknisi memeriksa kabel power, sumber listrik, switching 24V DC (sesuaikan label aktual), pendinginan modul, atau komponen feeder bila berulang.',
        'Aturan terkait pada basis pengetahuan: R01, R02, R03 (K01), R12, R13 (K05), R14, R15 (K06).'
      ],
      kutipanDokumen: 'Form Wawancara No. 6–7 & Tabel 3.12 (Reynaldi, Leader Teknisi): "Gangguan feeder atau posisi silicone dapat ditangani operator apabila prosedurnya tercantum dalam SOP dan mesin berada pada kondisi aman. Jika mesin mati total, overheat berulang, atau terdapat gangguan listrik, operator mengamankan mesin dan memanggil teknisi."'
    },
    M02: {
      nama: 'Mesin AGM (Automatic Glue Manual)',
      tipe: 'Automated Adhesive Dispenser & Conveyor',
      lini: 'Line Dispensing 2 - PT Vivo Mobile Indonesia',
      komponen: 'Servo Motor Conveyor, Nozzle Heater, Jarum',
      gejalaKhas: [
        '[G03] Conveyor / konveyor macet atau berhenti (Lampu Kuning / Alarm)',
        '[G04] Motor penggerak conveyor terasa sangat panas (Lampu Merah)',
        '[G13] Lampu indikator kuning menyala - Status NG Ringan (Lampu Kuning Standby)',
        '[G14] Hasil lem meluber ke samping / penyebaran tidak presisi (Dispensing NG)',
        '[G21] Suhu pemanas nozzle lem tidak mencapai target setpoint (Heater Error)'
      ],
      tindakanOperator: [
        'Conveyor macet ringan (K07) hanya ditangani mandiri melalui panel kontrol AGM (STOP -> RESET -> RUN) bila tanpa bahaya dan diizinkan SOP.',
        'Jika terdapat panas berlebih pada motor, alarm drive, atau conveyor gagal pulih setelah prosedur SOP, segera hentikan dan eskalasi ke teknisi.',
        'Jika lem meluber (K08) atau suhu pemanas nozzle tidak mencapai setpoint (K11), tekan Stop sesuai SOP dan jangan ubah koordinat/parameter sendiri.'
      ],
      tindakanTeknisi: [
        'Pemeriksaan penggerak, drive, hambatan mekanis motor conveyor (K02 - Parah), serta kalibrasi parameter dispensing AGM (K08 - Parah).',
        'Pemeriksaan cartridge heater (misal 24V) dan sensor suhu (PT100/RTD sesuai manual komponen aktual) untuk K11 (Sedang).',
        'Aturan terkait: R04, R05 (K02), R16, R17 (K07), R18, R19 (K08), R25 (K11). Catatan: R26 (G14 -> K11) berstatus Ditahan.'
      ],
      kutipanDokumen: 'Form Wawancara No. 8–9 & Tabel 3.10: "Gangguan ringan dapat berupa hambatan yang dapat dipulihkan melalui prosedur operator yang sah. Jika terdapat panas berlebih, alarm drive, gangguan berulang, atau conveyor tidak pulih, diperlukan pemeriksaan teknisi."'
    },
    M03: {
      nama: 'Mesin Press 3 in 1',
      tipe: 'Multi-Axis Casing & Screen Press',
      lini: 'Line Casing Press - PT Vivo Mobile Indonesia',
      komponen: 'Pneumatik Load Cell, Multi-Axis Limit Switch',
      gejalaKhas: [
        '[G05] Sensor pembaca gagal membaca posisi atau parameter (Lampu Kuning Berkedip)',
        '[G06] Alarm mesin aktif berbunyi terus menerus (Alarm Buzzer Aktif)',
        '[G17] Angka tekanan silinder belakang melebihi batas >418 (Overpressure Alarm)',
        '[G23] Silinder pneumatik press lambat kembali ke posisi atas (Solenoid Lag)'
      ],
      tindakanOperator: [
        'Catat kode alarm dan waktu kejadian di HMI; alarm saja tidak otomatis menentukan penyebab tunggal kerusakan.',
        'Bila muncul indikasi overpressure (>418, satuan/setpoint wajib dikonfirmasi ke HMI/manual resmi), segera hentikan proses press sesuai SOP.',
        'Jangan mengubah ambang batas proteksi ataupun membongkar katup pneumatik secara langsung.'
      ],
      tindakanTeknisi: [
        'Verifikasi sensor, kabel I/O PLC, dan kalibrasi pembacaan untuk K03 (Sedang), serta cek tekanan aktual, load cell, dan batas setpoint resmi untuk K09 (Parah).',
        'Untuk K13 Solenoid Valve Macet (Parah): amankan mesin dan lakukan isolasi energi pneumatik (ISO 4414) sebelum memeriksa katup solenoid (mis. tipe 5/2 sesuai manual) dan aktuator.',
        'Aturan terkait: R06, R07 (K03), R20, R21 (K09), R29 (K13). Catatan: R30 (G07 -> K13) berstatus Ditahan (lintas mesin).'
      ],
      kutipanDokumen: 'Form Wawancara No. 10–11 & 27: "Data penelitian mencatat batas 418 pada silinder belakang mesin Press 3 in 1... Teknisi perlu memverifikasi tekanan, sensor, dan batas resmi tanpa mengubah ambang batas proteksi."'
    },
    M04: {
      nama: 'Mesin AirTightness',
      tipe: 'Waterproof Leakage Tester (Pneumatic)',
      lini: 'Line QC & Reliability - PT Vivo Mobile Indonesia',
      komponen: 'Sensor Tekanan Presisi, Vacuum Pump, Gasket Seal',
      gejalaKhas: [
        '[G07] Tekanan udara tidak stabil atau turun drastis (Manometer < Standar)',
        '[G08] Suara mesin terdengar kasar dan berisik (Getaran Tinggi)',
        '[G15] Hasil uji AirTightness muncul status NG secara terus menerus (Layar Tester NG)',
        '[G16] Terdapat kebocoran suara hembusan pada selang pneumatik (Suara Hembusan Angin)',
        '[G22] Ruang chamber uji lambat mencapai tingkat kevakuman standar (Vakum Lambat)'
      ],
      tindakanOperator: [
        'Lakukan uji pembanding dengan benda uji referensi sesuai SOP tester untuk membedakan produk NG vs gangguan mesin.',
        'Jangan membuka selang bertekanan saat terdengar hembusan udara.',
        'Catat hasil uji vakum/tekanan manometer dan segera eskalasi ke teknisi.'
      ],
      tindakanTeknisi: [
        'Verifikasi kebocoran dan tekanan dengan prosedur isolasi energi pneumatik untuk K04 (Parah).',
        'Periksa seal gasket chamber / O-ring serta pompa vakum (K12 - Sedang) dan verifikasi pembacaan sensor tekanan (K03 - Sedang).',
        'Aturan terkait: R08 (K03), R09, R10, R11 (K04), R27, R28 (K12).'
      ],
      kutipanDokumen: 'Form Wawancara No. 12–13: "Pemeriksaan mengikuti prosedur uji pembanding yang disahkan... Status NG sendiri tidak langsung membuktikan kerusakan mesin."'
    },
    M05: {
      nama: 'Mesin Control Coldpress Pressure',
      tipe: 'Battery Cold Press & Vision Barcode Inspector',
      lini: 'Line Battery Assembly - PT Vivo Mobile Indonesia',
      komponen: 'Kamera Vision Barcode, Silinder Press Vertikal, Safety Door Interlock',
      gejalaKhas: [
        '[G18] Kamera sensor tidak dapat membaca barcode pada baterai (Scanner Error)',
        '[G19] Bagian press dingin tidak mau turun saat siklus dimulai (Siklus Tertahan)',
        '[G20] Alarm gangguan muncul berulang secara berkala ~4 jam kerja (Alarm Intermittent)',
        '[G24] Lampu indikator safety door interlock berkedip merah (Safety Lock)'
      ],
      tindakanOperator: [
        'Catat waktu kejadian, status barcode/siklus, dan kode alarm di HMI.',
        'JANGAN memaksa aktuator turun dan DILARANG keras mem-bypass perangkat pengaman (safety door interlock).',
        'Jika indikator safety door interlock berkedip merah (K14 - Parah), segera hentikan sesuai SOP keselamatan dan panggil teknisi tanpa menunggu peringkat CF.'
      ],
      tindakanTeknisi: [
        'Pisahkan pemeriksaan kamera barcode/label/pencahayaan, status I/O sensor, status interlock, dan aktuator silinder press untuk K10 (Parah).',
        'Prioritaskan pemeriksaan rangkaian pengaman pintu (ISO 13849-1 / ISO 12100) untuk K14 (Parah) sebelum mengganti micro switch.',
        'Aturan terkait: R22, R23, R24 (K10), R31 (K14). Catatan: R32 (G19 -> K14) berstatus Ditahan.'
      ],
      kutipanDokumen: 'Form Wawancara No. 14 & Bab IV 4.6.6: "Jika press tidak turun, status interlock, input sensor dan kondisi aktuator perlu diperiksa sebelum menentukan penyebab... Kondisi pengaman pintu tetap perlu diprioritaskan sesuai SOP keselamatan."'
    }
  };

  const currentDetail = machineDetails[selectedMachineTab] || machineDetails.M01;

  return (
    <div className="space-y-6">
      {/* Header Studi Kasus */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Profil Mesin Produksi & Panduan Indikator (Tabel 3.6 & 3.12)
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Rujukan teknis lima unit mesin produksi PT Vivo Mobile Indonesia: komponen utama, definisi gejala, SOP operator, dan kriteria eskalasi teknisi.
            </p>
          </div>
        </div>

        {/* Machine Tabs */}
        <div className="flex items-center gap-1.5 mt-3.5 overflow-x-auto pb-1 scrollbar-none">
          {machines.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMachineTab(m.id)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                selectedMachineTab === m.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span className="font-mono font-bold">{m.kode}</span>
              <span className="hidden sm:inline font-normal">({m.nama.split('(')[0].trim()})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Machine Detail Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200 px-2 py-0.5 rounded">
                {selectedMachineTab}
              </span>
              <h2 className="text-base font-bold text-slate-900">{currentDetail.nama}</h2>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Tipe: <strong>{currentDetail.tipe}</strong> • Lokasi: <strong>{currentDetail.lini}</strong> • Komponen Utama: <strong>{currentDetail.komponen}</strong>
            </div>
          </div>
        </div>

        {/* Kutipan Resmi Wawancara & Basis Pengetahuan */}
        <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg text-xs text-slate-800">
          <div className="font-semibold text-slate-700 text-[11px] mb-1">
            Acuan Penelitian & Wawancara Stakeholder:
          </div>
          <p className="italic text-slate-600 leading-relaxed font-sans">
            {currentDetail.kutipanDokumen}
          </p>
        </div>

        {/* Grid: Gejala Khas vs Penanganan Operator vs Teknisi */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50/60 border border-slate-200 rounded-lg p-3.5 space-y-2.5">
            <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-slate-600" />
              Daftar Gejala & Indikator Awal:
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {currentDetail.gejalaKhas.map((g, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-white p-2 rounded border border-slate-200">
                  <span className="font-mono font-bold text-slate-500 text-[10px] shrink-0 mt-0.5">
                    {idx + 1}.
                  </span>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-emerald-50/40 border border-emerald-200 rounded-lg p-3.5 space-y-2.5">
            <h3 className="font-bold text-xs text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              SOP Tindakan Awal Operator:
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {currentDetail.tindakanOperator.map((to, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-white p-2 rounded border border-emerald-200/80">
                  <span className="text-emerald-600 font-bold">✓</span>
                  <span>{to}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-rose-50/40 border border-rose-200 rounded-lg p-3.5 space-y-2.5">
            <h3 className="font-bold text-xs text-rose-900 uppercase tracking-wider flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-rose-600" />
              Kriteria Wajib Teknisi & Relasi Aturan:
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {currentDetail.tindakanTeknisi.map((tt, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-white p-2 rounded border border-rose-200/80">
                  <span className="text-rose-600 font-bold">•</span>
                  <span>{tt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Ringkasan Batasan SOP & Keselamatan */}
        <div className="bg-slate-900 text-white rounded-lg p-4 text-xs">
          <div className="font-semibold text-slate-200 mb-1.5">
            Prinsip Keselamatan & Pendukung Keputusan (ISO 12100 / IEC 60204-1 / ISO 4414):
          </div>
          <p className="text-slate-300 leading-relaxed text-[11px]">
            Operator hanya diperbolehkan melakukan tindakan pemulihan rutin yang tercantum dalam SOP dan berada pada kondisi aman. 
            Operator dilarang melakukan pemeriksaan kelistrikan terbuka, membuka selang pneumatik bertekanan, atau mem-bypass interlock pengaman. 
            Hasil diagnosis sistem merupakan pendukung keputusan awal; pemeriksaan fisik oleh teknisi tetap menjadi acuan final.
          </p>
        </div>
      </div>
    </div>
  );
}
