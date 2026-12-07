import React, { useState, useMemo, useRef } from 'react';
import { 
  Activity, 
  Wrench, 
  AlertCircle, 
  CheckCircle2, 
  Search, 
  Printer, 
  RefreshCw, 
  Info,
  Send,
  Layers,
  SlidersHorizontal,
  Eye,
  ShieldAlert
} from 'lucide-react';
import { runForwardChaining, SKALA_KEYAKINAN, getConfidenceLabel } from '../utils/forwardChaining';
import { SIMULASI_KASUS_RESMI } from '../data/initialData';

export const FIELD_TEST_CASES = SIMULASI_KASUS_RESMI;

export default function DiagnosaView({ 
  machines, 
  gejalaList, 
  kerusakanList, 
  rules, 
  currentUser, 
  onSaveDiagnosa, 
  onOpenCallTechnicianModal,
  onPrintSpk,
  diagnosaHistory = []
}) {
  const [selectedMachineId, setSelectedMachineId] = useState('M01');
  // Peta keyakinan pengguna { [kodeGejala]: number (0..1) }, default kasus C01 (G01=1.00, G02=0.80, G09=0.60)
  const [confidenceMap, setConfidenceMap] = useState({
    G01: 1.0,
    G02: 0.8,
    G09: 0.6
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReasoningModal, setShowReasoningModal] = useState(true);
  const resultRef = useRef(null);

  const selectedMachine = useMemo(() => {
    return machines.find(m => m.id === selectedMachineId) || machines[0] || { id: 'M01', kode: 'ASM', nama: 'Mesin ASM' };
  }, [machines, selectedMachineId]);

  const machineGejala = useMemo(() => {
    return gejalaList.filter(g => (selectedMachineId ? g.mesinId === selectedMachineId : true));
  }, [gejalaList, selectedMachineId]);

  const filteredGejala = useMemo(() => {
    return machineGejala.filter(g => {
      const matchSearch = g.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          g.kode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (g.indikatorAwal || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory = filterCategory === 'ALL' || g.kategori === filterCategory;
      return matchSearch && matchCategory;
    });
  }, [machineGejala, searchQuery, filterCategory]);

  const categories = useMemo(() => {
    const set = new Set(machineGejala.map(g => g.kategori).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [machineGejala]);

  // Daftar kode gejala aktif pada mesin terpilih dengan CF > 0
  const activeSymptoms = useMemo(() => {
    return machineGejala
      .filter(g => Number(confidenceMap[g.kode] || 0) > 0)
      .map(g => ({
        kode: g.kode,
        nama: g.nama,
        cfUser: Number(confidenceMap[g.kode])
      }));
  }, [machineGejala, confidenceMap]);

  const handleSetConfidence = (kode, value) => {
    const num = Number(value);
    setConfidenceMap(prev => {
      const next = { ...prev };
      if (num <= 0) {
        delete next[kode];
      } else {
        next[kode] = num;
      }
      return next;
    });
  };

  const handleToggleCheckbox = (kode) => {
    const current = Number(confidenceMap[kode] || 0);
    handleSetConfidence(kode, current > 0 ? 0.0 : 1.0);
  };

  const handleSelectAllVisible = () => {
    const next = { ...confidenceMap };
    filteredGejala.forEach(g => {
      if (!next[g.kode] || next[g.kode] === 0) {
        next[g.kode] = 1.0;
      }
    });
    setConfidenceMap(next);
  };

  const handleClearSelections = () => {
    setConfidenceMap({});
    setDiagnosisResult(null);
  };

  const handleApplyFieldCase = (c) => {
    setSelectedMachineId(c.mesinId);
    setFilterCategory('ALL');
    setSearchQuery('');
    const nextMap = {};
    Object.entries(c.userConfidenceMap || {}).forEach(([k, v]) => {
      if (Number(v) > 0) nextMap[k] = Number(v);
    });
    setConfidenceMap(nextMap);
    setDiagnosisResult(null);
  };

  const handleRunDiagnosa = () => {
    if (activeSymptoms.length === 0) {
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      try {
        const machineConfMap = {};
        activeSymptoms.forEach(s => {
          machineConfMap[s.kode] = s.cfUser;
        });

        const result = runForwardChaining({
          selectedGejalaIds: activeSymptoms.map(s => s.kode),
          rules: Array.isArray(rules) ? rules : [],
          kerusakanList: Array.isArray(kerusakanList) ? kerusakanList : [],
          gejalaList: Array.isArray(gejalaList) ? gejalaList : [],
          selectedMachineId,
          userConfidenceMap: machineConfMap
        });

        setDiagnosisResult(result);
        setIsProcessing(false);

        setTimeout(() => {
          if (resultRef.current) {
            resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);

        if (result.success && result.topDiagnosis) {
          const newRecord = {
            id: `DIAG-${Date.now().toString().slice(-4)}`,
            idUser: currentUser?.id || 'U01',
            namaUser: currentUser?.nama || 'Operator',
            idMesin: selectedMachine?.id || selectedMachineId || 'M01',
            namaMesin: selectedMachine?.nama || 'Mesin Produksi',
            gejalaTerpilih: activeSymptoms.map(s => `${s.kode}(${s.cfUser.toFixed(2)})`),
            idKerusakan: result.topDiagnosis.kodeKerusakan,
            namaKerusakan: result.topDiagnosis.namaKerusakan,
            tingkat: result.topDiagnosis.tingkat,
            cfAkhir: result.topDiagnosis.cfScore,
            persentase: result.topDiagnosis.cfPercentage,
            solusi: result.topDiagnosis.solusi,
            waktu: new Date().toLocaleString('id-ID'),
            statusPanggilan: result.topDiagnosis.butuhTeknisi ? 'Menunggu Teknisi' : 'Mandiri Selesai',
            catatanOperator: `Konsultasi FC-CF: CF akhir ${result.topDiagnosis.cfScore.toFixed(5)} (${result.topDiagnosis.cfPercentage}%)`,
            diagnosaGejala: activeSymptoms.map(s => ({
              kodeGejala: s.kode,
              cfPengguna: s.cfUser
            })),
            diagnosaKandidat: result.allCandidates.map(c => ({
              kodeKerusakan: c.kodeKerusakan,
              cfAkhir: c.cfScore
            }))
          };

          if (onSaveDiagnosa) {
            onSaveDiagnosa(newRecord);
          }
        }
      } catch (err) {
        console.error('Error saat evaluasi Forward Chaining & Certainty Factor:', err);
        setIsProcessing(false);
      }
    }, 250);
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Troubleshooting Mesin Produksi
              </h1>
              <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
                Forward Chaining + Certainty Factor
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Pilih unit mesin, tentukan tingkat keyakinan pengamatan gejala (skala 0,00 – 1,00), lalu jalankan penelusuran aturan Forward Chaining dan perhitungan Certainty Factor.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto text-xs">
            <span className="text-slate-500">Unit Terpilih:</span>
            <span className="font-mono font-bold bg-slate-900 text-white px-2.5 py-1 rounded">
              {selectedMachine.id} ({selectedMachine.kode})
            </span>
          </div>
        </div>

        {/* Simulasi Kasus Uji Cepat (C01 - C05 Bab IV 4.6) */}
        <div className="mt-4 pt-3.5 border-t border-slate-100">
          <div className="text-[11px] font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
            Preset Skenario Uji Simulasi (C01 – C05 Bab IV 4.6):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FIELD_TEST_CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => handleApplyFieldCase(c)}
                className="text-[11px] px-2.5 py-1 rounded bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-slate-700 border border-slate-200 transition text-left cursor-pointer"
                title={c.keterangan}
              >
                <span className="font-mono font-bold text-slate-900">{c.id}</span>
                <span className="mx-1 text-slate-300">•</span>
                <span className="font-medium">{c.nama.split(':')[1]?.trim() || c.nama}</span>
                <span className="text-slate-400 font-mono ml-1">({c.mesinId})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-Column Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Kolom Kiri: Pemilihan Mesin (4 Kolom) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                1. Pilih Unit Mesin
              </h2>
              <span className="text-[11px] text-slate-400 font-mono">{machines.length} Mesin Aktif</span>
            </div>

            <div className="space-y-2">
              {machines.map((mesin) => {
                const isSelected = selectedMachineId === mesin.id;
                return (
                  <div
                    key={mesin.id}
                    onClick={() => {
                      setSelectedMachineId(mesin.id);
                      setFilterCategory('ALL');
                      setDiagnosisResult(null);
                      const firstMachineGejala = gejalaList.find(g => g.mesinId === mesin.id);
                      setConfidenceMap(firstMachineGejala ? { [firstMachineGejala.kode]: 1.0 } : {});
                    }}
                    className={`p-3 rounded-lg cursor-pointer transition text-left border ${
                      isSelected
                        ? 'border-slate-900 bg-slate-50/70 shadow-sm ring-1 ring-slate-900'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isSelected ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {mesin.id} • {mesin.kode}
                      </span>
                      <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                        {mesin.status}
                      </span>
                    </div>

                    <div className="font-semibold text-xs text-slate-900 mt-1.5">
                      {mesin.nama}
                    </div>

                    <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                      {mesin.fungsi}
                    </div>

                    <div className="text-[10px] text-slate-400 mt-2 font-mono">
                      {mesin.lokasi}
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedMachine && (
              <div className="mt-3.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                <div className="font-semibold text-slate-800 text-[11px] mb-1 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-slate-500" />
                  Profil Operasional Unit:
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {selectedMachine.deskripsi}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Checklist Gejala + Skala Keyakinan 6 Tingkat (8 Kolom) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 mb-3">
              <div>
                <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  2. Konfirmasi Gejala & Skala Keyakinan Pengamatan (Tabel 3.9)
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Pilih gejala dan tentukan tingkat keyakinan (0,20 s/d 1,00). Gejala bernilai 0,00 (Tidak) tidak memicu aturan.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSelectAllVisible}
                  className="text-[11px] px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition cursor-pointer"
                >
                  Pilih Semua (1.00)
                </button>
                <button
                  type="button"
                  onClick={handleClearSelections}
                  className="text-[11px] px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Filter and Search */}
            <div className="flex flex-col sm:flex-row gap-2 mb-3">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari kode gejala (G01), kata kunci, atau indikator..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterCategory(cat)}
                    className={`text-[11px] px-2 py-1 rounded font-medium whitespace-nowrap transition cursor-pointer ${
                      filterCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {cat === 'ALL' ? 'Semua Kategori' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Symptoms List with 6-level Certainty Factor Scale */}
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredGejala.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  Tidak ada gejala yang cocok dengan filter pencarian untuk unit mesin ini.
                </div>
              ) : (
                filteredGejala.map((g) => {
                  const currentCf = Number(confidenceMap[g.kode] || 0);
                  const isActive = currentCf > 0;
                  return (
                    <div
                      key={g.kode}
                      className={`p-3 rounded-lg border transition text-xs ${
                        isActive
                          ? 'border-slate-900 bg-slate-50/80 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                          <input
                            type="checkbox"
                            checked={isActive}
                            onChange={() => handleToggleCheckbox(g.kode)}
                            className="mt-0.5 h-3.5 w-3.5 rounded text-slate-900 focus:ring-slate-900 border-slate-300 cursor-pointer"
                          />
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono font-bold text-slate-900 text-[11px]">
                                [{g.kode}]
                              </span>
                              <span className={`font-medium ${isActive ? 'text-slate-900 font-semibold' : 'text-slate-700'}`}>
                                {g.nama}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 mt-1">
                              <span className="bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                                {g.kategori}
                              </span>
                              {g.indikatorAwal && (
                                <span className="bg-amber-50 text-amber-800 px-1.5 py-0.2 rounded border border-amber-200 font-medium">
                                  Indikator: {g.indikatorAwal}
                                </span>
                              )}
                            </div>
                          </div>
                        </label>

                        {/* 6-Level User Confidence Selector (Tabel 3.9) */}
                        <div className="flex items-center gap-1.5 shrink-0 pl-6 sm:pl-0">
                          <span className="text-[10px] text-slate-500 font-medium">Keyakinan:</span>
                          <select
                            value={currentCf.toFixed(1)}
                            onChange={(e) => handleSetConfidence(g.kode, parseFloat(e.target.value))}
                            className={`text-[11px] font-medium px-2 py-1 rounded-md border focus:outline-none focus:ring-1 focus:ring-slate-900 cursor-pointer ${
                              isActive
                                ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                                : 'bg-white border-slate-200 text-slate-500'
                            }`}
                          >
                            {SKALA_KEYAKINAN.map((skala) => (
                              <option key={skala.value} value={skala.value.toFixed(1)}>
                                {skala.value.toFixed(2)} — {skala.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Actions */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-xs text-slate-600">
                {activeSymptoms.length === 0 ? (
                  <span className="text-amber-600 font-medium flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Pilih minimal 1 gejala dengan keyakinan &gt; 0 untuk mendiagnosa
                  </span>
                ) : (
                  <div className="flex flex-wrap items-center gap-1">
                    <span>Fakta aktif ({activeSymptoms.length}):</span>
                    {activeSymptoms.map(s => (
                      <span key={s.kode} className="font-mono text-[10px] bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded border border-slate-200">
                        {s.kode}: {s.cfUser.toFixed(2)}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleRunDiagnosa}
                disabled={isProcessing || activeSymptoms.length === 0}
                className="w-full sm:w-auto px-5 py-2 rounded-lg font-semibold text-xs text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition active:scale-[0.99] flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Menelusuri Aturan & CF...</span>
                  </>
                ) : (
                  <>
                    <Activity className="w-3.5 h-3.5" />
                    <span>Proses Diagnosis (Forward Chaining + CF)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* HASIL DIAGNOSA KELUARAN */}
      {diagnosisResult && (
        <div ref={resultRef} className="bg-white border border-slate-300 rounded-xl p-5 shadow-sm space-y-5 animate-fadeIn scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wider flex items-center gap-1.5">
                <span>Hasil Inferensi Forward Chaining & Certainty Factor</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.2 rounded font-mono font-semibold border border-emerald-200">
                  Inferensi Selesai
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                Dugaan Kerusakan & Nilai Keyakinan Model
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReasoningModal(!showReasoningModal)}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium transition flex items-center gap-1.5 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                {showReasoningModal ? 'Tutup Jejak Perhitungan' : 'Lihat Jejak Aturan & CF'}
              </button>

              {diagnosisResult.success && diagnosisResult.topDiagnosis && (
                <button
                  type="button"
                  onClick={() => onPrintSpk && onPrintSpk({
                    machine: selectedMachine,
                    diagnosis: diagnosisResult.topDiagnosis,
                    selectedGejala: activeSymptoms.map(s => `${s.kode} — ${s.nama} (CF Pengguna: ${s.cfUser.toFixed(2)})`),
                    currentUser
                  })}
                  className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Cetak Lembar SPK
                </button>
              )}
            </div>
          </div>

          {diagnosisResult.success && diagnosisResult.topDiagnosis ? (
            <div className="space-y-4">
              {/* Peringatan Prioritas Keselamatan (Bab IV 4.6.6 - Misal K14 pada C05) */}
              {diagnosisResult.safetyAlerts?.length > 0 && (
                <div className="p-3.5 rounded-lg bg-rose-50 border-2 border-rose-300 flex items-start gap-3 text-xs">
                  <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <div className="font-bold text-rose-950">
                      Peringatan Prioritas Keselamatan (SOP Interlock / Risiko Parah):
                    </div>
                    <p className="text-rose-800 leading-relaxed text-[11px]">
                      Terdeteksi indikasi bahaya / pengaman pada kandidat:{' '}
                      {diagnosisResult.safetyAlerts.map(a => (
                        <strong key={a.kodeKerusakan} className="mr-2">
                          [{a.kodeKerusakan}] {a.namaKerusakan} (CF {a.cfPercentage.toFixed(2)}% • Tingkat {a.tingkat})
                        </strong>
                      ))}
                      . Meskipun nilai CF kandidat tersebut lebih rendah dari kandidat peringkat pertama, hentikan mesin sesuai SOP keselamatan, dilarang mem-bypass interlock, dan segera panggil teknisi tanpa menunggu hasil peringkat.
                    </p>
                  </div>
                </div>
              )}

              {/* Primary Card */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-8 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-xs bg-slate-900 text-white px-2 py-0.5 rounded">
                        {diagnosisResult.topDiagnosis.kodeKerusakan}
                      </span>
                      <span className="text-[10px] font-semibold bg-blue-100 text-blue-800 px-2 py-0.5 rounded border border-blue-200">
                        Kandidat Utama (Peringkat 1)
                      </span>
                      <h4 className="text-base font-bold text-slate-900">
                        {diagnosisResult.topDiagnosis.namaKerusakan}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
                      <span className="text-slate-500">Tingkat Kerusakan (Master):</span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${
                        diagnosisResult.topDiagnosis.tingkat === 'Parah'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : diagnosisResult.topDiagnosis.tingkat === 'Sedang'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}>
                        {diagnosisResult.topDiagnosis.tingkat}
                      </span>

                      <span className="text-slate-300">|</span>

                      <span className="text-slate-500">Kewenangan:</span>
                      <span className="font-medium text-slate-800">
                        {diagnosisResult.topDiagnosis.penangananOleh}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-600 font-mono pt-1">
                      Aturan Terpicu: {diagnosisResult.topDiagnosis.rulesTriggered.map(r => `${r.id}(${r.kodeGejala})`).join(', ')}
                    </div>
                  </div>

                  {/* Calculation Box CF */}
                  <div className="md:col-span-4 bg-white p-3.5 rounded-lg border border-slate-200 text-center shadow-xs">
                    <div className="text-[10px] text-slate-500 uppercase font-semibold">
                      Nilai Keyakinan Certainty Factor
                    </div>
                    <div className="text-2xl font-mono font-bold text-slate-900 mt-1 tabular-nums">
                      {diagnosisResult.topDiagnosis.cfPercentage.toFixed(2)}%
                    </div>
                    <div className="text-[11px] font-mono text-blue-700 font-semibold mt-0.5">
                      CF Akhir = {diagnosisResult.topDiagnosis.cfScore.toFixed(5)}
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-2 overflow-hidden">
                      <div 
                        className={`h-1.5 rounded-full ${
                          diagnosisResult.topDiagnosis.tingkat === 'Parah' ? 'bg-rose-600' :
                          diagnosisResult.topDiagnosis.tingkat === 'Sedang' ? 'bg-amber-600' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${Math.min(100, diagnosisResult.topDiagnosis.cfPercentage)}%` }}
                      ></div>
                    </div>
                    <div className="text-[9px] text-slate-400 mt-1.5 leading-tight">
                      Nilai CF menyatakan peringkat keyakinan model, bukan ukuran akurasi lapangan maupun tingkat keparahan.
                    </div>
                  </div>
                </div>

                {/* SOP Actions Grid */}
                <div className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Tindakan Awal Operator (Sesuai SOP):
                    </div>
                    <p className="text-slate-600 leading-relaxed text-[11px]">
                      {diagnosisResult.topDiagnosis.tindakanOperator || diagnosisResult.topDiagnosis.solusi}
                    </p>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200">
                    <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-amber-600" />
                      Pemeriksaan & Tindakan Teknisi:
                    </div>
                    <p className="text-slate-600 leading-relaxed text-[11px]">
                      {diagnosisResult.topDiagnosis.rekomendasiTeknisi || diagnosisResult.topDiagnosis.solusi}
                    </p>
                  </div>
                </div>

                {/* Escalation Button */}
                {diagnosisResult.topDiagnosis.butuhTeknisi && (
                  <div className="mt-3.5 p-3 rounded-lg bg-rose-50 border border-rose-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <div>
                        <div className="font-semibold text-rose-900">
                          Kategori {diagnosisResult.topDiagnosis.tingkat}: Memerlukan Penanganan Teknisi ({diagnosisResult.topDiagnosis.penangananOleh})
                        </div>
                        <p className="text-[11px] text-rose-700">
                          Hasil diagnosis merupakan pendukung keputusan awal. Ajukan tiket antrean agar teknisi melakukan pemeriksaan fisik.
                        </p>
                      </div>
                    </div>

                    {(currentUser?.role === 'Admin' || currentUser?.role === 'Supervisor') ? (
                      <div className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 font-medium text-xs flex items-center gap-1.5 whitespace-nowrap">
                        <Eye className="w-3.5 h-3.5 text-purple-600" />
                        <span>Mode Admin: Monitoring (Hanya Lihat)</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenCallTechnicianModal && onOpenCallTechnicianModal({
                          machine: selectedMachine,
                          diagnosis: diagnosisResult.topDiagnosis,
                          selectedGejala: activeSymptoms.map(s => `${s.kode}(${s.cfUser.toFixed(2)})`)
                        })}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition flex items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {currentUser?.role === 'Operator' ? 'Panggil Teknisi (Buat Antrean)' : 'Kirim Tiket Penanganan'}
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Semua Kandidat Dukungan Positif (Sesuai Bab IV 4.4.2 & 4.6) */}
              {diagnosisResult.allCandidates.length > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-slate-100 px-3.5 py-2 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      Daftar Semua Kandidat Kerusakan Dengan Dukungan Positif ({diagnosisResult.allCandidates.length})
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Diurutkan menurut CF Akhir tertinggi
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                          <th className="py-2 px-3">Peringkat</th>
                          <th className="py-2 px-3">Kode</th>
                          <th className="py-2 px-3">Dugaan Kerusakan</th>
                          <th className="py-2 px-3 text-center">Aturan Terpicu</th>
                          <th className="py-2 px-3 text-center">Tingkat (Master)</th>
                          <th className="py-2 px-3">Penanggung Jawab</th>
                          <th className="py-2 px-3 text-right font-mono">CF Akhir</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-700">
                        {diagnosisResult.allCandidates.map((cand, idx) => (
                          <tr key={cand.kodeKerusakan} className={idx === 0 ? 'bg-blue-50/40' : 'hover:bg-slate-50'}>
                            <td className="py-2 px-3 font-mono font-bold text-slate-900">#{idx + 1}</td>
                            <td className="py-2 px-3 font-mono font-bold text-slate-800">{cand.kodeKerusakan}</td>
                            <td className="py-2 px-3 font-medium text-slate-900">
                              {cand.namaKerusakan}
                              {cand.isSafetyCritical && (
                                <span className="ml-2 text-[9px] bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded border border-rose-200 font-bold">
                                  PRIORITAS SAFETY
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-3 text-center font-mono text-[11px] text-slate-600">
                              {cand.rulesTriggered.map(r => r.id).join(', ')}
                            </td>
                            <td className="py-2 px-3 text-center">
                              <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                                cand.tingkat === 'Parah' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                                cand.tingkat === 'Sedang' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                'bg-emerald-50 text-emerald-800 border-emerald-200'
                              }`}>
                                {cand.tingkat}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-[11px]">{cand.penangananOleh}</td>
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                              {cand.cfPercentage.toFixed(2)}% ({cand.cfScore.toFixed(5)})
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Rantai Penalaran & Kalkulasi Trace Log */}
              {showReasoningModal && (
                <div className="p-4 rounded-lg bg-slate-900 text-slate-200 text-xs font-mono space-y-3">
                  <div className="text-[11px] font-bold text-slate-300 pb-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <span>JEJAK PENALARAN FORWARD CHAINING & CERTAINTY FACTOR</span>
                    <span className="text-[10px] text-emerald-400 font-normal">
                      CF_aturan = MB - MD | CF_gab = CF_lama + CF_baru × (1 - CF_lama)
                    </span>
                  </div>

                  {diagnosisResult.reasoningSteps.map((step, idx) => (
                    <div key={idx} className="space-y-0.5">
                      <div className="text-blue-400 font-semibold flex items-center gap-2">
                        <span>{step.step}. {step.title}</span>
                        {step.method && (
                          <span className="text-[9px] bg-slate-800 text-slate-300 px-1.5 py-0.2 rounded">
                            {step.method}
                          </span>
                        )}
                      </div>
                      <div className="text-slate-400 text-[11px] pl-3 border-l border-slate-800 leading-relaxed">
                        {step.description}
                      </div>
                    </div>
                  ))}

                  {/* Rincian Evaluasi Aturan pada Unit Ini */}
                  {diagnosisResult.ruleTrace?.length > 0 && (
                    <div className="pt-2 border-t border-slate-800 text-[11px] space-y-1.5">
                      <div className="text-amber-400 font-semibold">
                        Evaluasi Kaidah Unit {selectedMachine.id} (Aktif vs Ditahan):
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[10px] border-collapse text-slate-300">
                          <thead>
                            <tr className="border-b border-slate-700 text-slate-400">
                              <th className="py-1 pr-2">Aturan</th>
                              <th className="py-1 pr-2">Relasi</th>
                              <th className="py-1 pr-2 text-right">CF User</th>
                              <th className="py-1 pr-2 text-right">MB - MD</th>
                              <th className="py-1 pr-2 text-right">CF Aturan</th>
                              <th className="py-1 pr-2 text-center">Status FC</th>
                              <th className="py-1 text-right">CF Kontribusi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800">
                            {diagnosisResult.ruleTrace.map(rt => (
                              <tr key={rt.ruleId}>
                                <td className="py-1 pr-2 font-bold text-slate-200">{rt.ruleId}</td>
                                <td className="py-1 pr-2">{rt.kodeGejala} → {rt.kodeKerusakan}</td>
                                <td className="py-1 pr-2 text-right">{rt.cfPengguna.toFixed(2)}</td>
                                <td className="py-1 pr-2 text-right text-slate-400">
                                  {rt.mb != null && rt.md != null ? `${rt.mb.toFixed(2)} - ${rt.md.toFixed(2)}` : '-'}
                                </td>
                                <td className="py-1 pr-2 text-right">{rt.cfAturan.toFixed(2)}</td>
                                <td className="py-1 pr-2 text-center">
                                  <span className={
                                    rt.statusAturan === 'Ditahan' ? 'text-slate-500' :
                                    rt.terpicu ? 'text-emerald-400 font-bold' : 'text-slate-500'
                                  }>
                                    {rt.statusLabel}
                                  </span>
                                </td>
                                <td className="py-1 text-right text-blue-300">{rt.cfKontribusi.toFixed(4)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Rincian Langkah Kombinasi per Kandidat */}
                  <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-300 space-y-1.5">
                    <div className="text-emerald-400 font-semibold">Langkah Penggabungan Certainty Factor per Hipotesis:</div>
                    {diagnosisResult.allCandidates.map(cand => (
                      <div key={cand.kodeKerusakan} className="pl-2 space-y-0.5">
                        <div className="text-slate-200 font-semibold">
                          [{cand.kodeKerusakan}] {cand.namaKerusakan} → CF Akhir: {cand.cfScore.toFixed(5)} ({cand.cfPercentage.toFixed(2)}%)
                        </div>
                        {cand.cfSteps.map((st, idx) => (
                          <div key={idx} className="text-slate-400 pl-3 border-l border-slate-700 text-[10px]">
                            • {st}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-center text-xs text-amber-900">
              {diagnosisResult.message || 'Bukti belum cukup; periksa kembali gejala yang teramati pada unit mesin.'}
            </div>
          )}
        </div>
      )}

      {/* Riwayat Diagnosa Terkini */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Log Riwayat Konsultasi Terkini
            </h3>
            <p className="text-[11px] text-slate-500">Rekapitulasi diagnosis mesin tersimpan pada tabel diagnosa MySQL</p>
          </div>
          <span className="text-[11px] font-mono text-slate-500">
            {diagnosaHistory.length} Record
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2 px-2.5 font-mono">ID</th>
                <th className="py-2 px-2.5">Mesin</th>
                <th className="py-2 px-2.5">Gejala</th>
                <th className="py-2 px-2.5">Kerusakan</th>
                <th className="py-2 px-2.5 text-center">Tingkat</th>
                <th className="py-2 px-2.5 text-center font-mono">CF (%)</th>
                <th className="py-2 px-2.5">Status</th>
                <th className="py-2 px-2.5">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {diagnosaHistory.slice(0, 6).map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition">
                  <td className="py-2 px-2.5 font-mono font-medium text-slate-900">{item.id}</td>
                  <td className="py-2 px-2.5 font-medium">{item.namaMesin}</td>
                  <td className="py-2 px-2.5 font-mono text-[11px] text-slate-500">
                    {Array.isArray(item.gejalaTerpilih) ? item.gejalaTerpilih.join(', ') : item.gejalaTerpilih}
                  </td>
                  <td className="py-2 px-2.5 font-semibold text-slate-900">{item.namaKerusakan}</td>
                  <td className="py-2 px-2.5 text-center">
                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-medium border ${
                      item.tingkat === 'Parah' ? 'bg-rose-50 text-rose-800 border-rose-200' :
                      item.tingkat === 'Sedang' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                      'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {item.tingkat}
                    </span>
                  </td>
                  <td className="py-2 px-2.5 text-center font-mono font-bold text-slate-900 tabular-nums">
                    {Number(item.persentase || 0).toFixed(2)}%
                  </td>
                  <td className="py-2 px-2.5 text-[11px]">
                    <span className={`px-1.5 py-0.2 rounded font-medium ${
                      item.statusPanggilan === 'Selesai' ? 'bg-emerald-50 text-emerald-700' :
                      item.statusPanggilan === 'Sedang Ditangani' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {item.statusPanggilan}
                    </span>
                  </td>
                  <td className="py-2 px-2.5 text-slate-400 font-mono text-[10px]">{item.waktu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
