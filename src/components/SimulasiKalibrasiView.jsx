import React, { useState, useMemo } from 'react';
import {
  Sliders,
  Play,
  CheckCircle2,
  ShieldAlert,
  BookOpen,
  RotateCcw,
  AlertCircle,
  Lock
} from 'lucide-react';
import { runForwardChaining, SKALA_KEYAKINAN } from '../utils/forwardChaining';
import { SIMULASI_KASUS_RESMI } from '../data/initialData';

export default function SimulasiKalibrasiView({
  machines = [],
  gejalaList = [],
  kerusakanList = [],
  rules = [],
  currentUser
}) {
  const [selectedCaseId, setSelectedCaseId] = useState('C01');
  const [selectedMachineId, setSelectedMachineId] = useState('M01');
  const [simConfidenceMap, setSimConfidenceMap] = useState({
    G01: 1.0,
    G02: 0.8,
    G09: 0.6
  });
  const [simResult, setSimResult] = useState(() =>
    runForwardChaining({
      rules,
      kerusakanList,
      gejalaList,
      selectedMachineId: 'M01',
      userConfidenceMap: { G01: 1.0, G02: 0.8, G09: 0.6 }
    })
  );
  const [showAllRulesTab, setShowAllRulesTab] = useState(false);

  // Verifikasi otomatis 5 skenario kasus C01-C05
  const benchmarkResults = useMemo(() => {
    return SIMULASI_KASUS_RESMI.map(c => {
      const res = runForwardChaining({
        rules,
        kerusakanList,
        gejalaList,
        selectedMachineId: c.mesinId,
        userConfidenceMap: c.userConfidenceMap
      });
      const top = res.topDiagnosis;
      const matchesKode = top?.kodeKerusakan === c.expectedTopKode;
      const matchesPersen = top && Math.abs(top.cfPercentage - c.expectedPersen) < 0.02;
      return {
        ...c,
        actualTopKode: top?.kodeKerusakan || '-',
        actualCf: top?.cfScore || 0,
        actualPersen: top?.cfPercentage || 0,
        actualTingkat: top?.tingkat || '-',
        allCandidates: res.allCandidates,
        pass: matchesKode && matchesPersen
      };
    });
  }, [rules, kerusakanList, gejalaList]);

  const machineGejala = useMemo(() => {
    return gejalaList.filter(g => g.mesinId === selectedMachineId);
  }, [gejalaList, selectedMachineId]);

  const handleLoadCase = (caseId) => {
    setSelectedCaseId(caseId);
    const found = SIMULASI_KASUS_RESMI.find(c => c.id === caseId);
    if (!found) return;
    setSelectedMachineId(found.mesinId);
    const cleanMap = {};
    Object.entries(found.userConfidenceMap).forEach(([k, v]) => {
      if (Number(v) > 0) cleanMap[k] = Number(v);
    });
    setSimConfidenceMap(cleanMap);
    const res = runForwardChaining({
      rules,
      kerusakanList,
      gejalaList,
      selectedMachineId: found.mesinId,
      userConfidenceMap: cleanMap
    });
    setSimResult(res);
  };

  const handleRunCustomSimulation = () => {
    const activeMap = {};
    machineGejala.forEach(g => {
      const val = Number(simConfidenceMap[g.kode] || 0);
      if (val > 0) activeMap[g.kode] = val;
    });
    const res = runForwardChaining({
      rules,
      kerusakanList,
      gejalaList,
      selectedMachineId,
      userConfidenceMap: activeMap
    });
    setSimResult(res);
  };

  const activeRulesCount = rules.filter(r => (r.statusAturan || 'Aktif') === 'Aktif').length;
  const heldRulesCount = rules.filter(r => r.statusAturan === 'Ditahan').length;

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header Banner Teknisi */}
      <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-600 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-amber-950 flex flex-wrap items-center gap-2">
              <span>Simulasi Kalibrasi Diagnosis (Use Case Teknisi)</span>
              <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded font-mono font-semibold border border-amber-200">
                Mode Kalibrasi • Tanpa Simpan Tiket
              </span>
            </div>
            <p className="text-amber-800 text-[11px] mt-0.5">
              Menguji kombinasi gejala & skala keyakinan untuk memverifikasi kesesuaian aturan Forward Chaining ({activeRulesCount} Aktif, {heldRulesCount} Ditahan) dan perhitungan Certainty Factor terhadap perhitungan manual.
            </p>
          </div>
        </div>
        <div className="text-[11px] font-mono text-amber-900 bg-white px-3 py-1.5 rounded-lg border border-amber-200 shrink-0">
          Teknisi: <strong>{currentUser?.nama || 'Rian Kurniawan'}</strong>
        </div>
      </div>

      {/* Ringkasan Benchmark 5 Kasus (Tabel 4.33) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Verifikasi Lima Kasus Simulasi (C01 – C05 Bab IV Subbab 4.6)
            </h2>
            <p className="text-xs text-slate-500">
              Pembandingan keluaran mesin inferensi terhadap perhitungan manual penelitian (dengan bobot awal MB dan MD).
            </p>
          </div>
          <span className="text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded self-start">
            {benchmarkResults.filter(b => b.pass).length} / {benchmarkResults.length} Skenario Sesuai Manual
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <th className="py-2 px-3">Kasus</th>
                <th className="py-2 px-3">Unit Mesin</th>
                <th className="py-2 px-3">Masukan Gejala & CF Pengguna</th>
                <th className="py-2 px-3 text-center">Kandidat Utama</th>
                <th className="py-2 px-3 text-right font-mono">Target Manual</th>
                <th className="py-2 px-3 text-right font-mono">Aktual Sistem</th>
                <th className="py-2 px-3 text-center">Status</th>
                <th className="py-2 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {benchmarkResults.map((b) => (
                <tr key={b.id} className={selectedCaseId === b.id ? 'bg-blue-50/40' : 'hover:bg-slate-50'}>
                  <td className="py-2 px-3 font-mono font-bold text-slate-900">{b.id}</td>
                  <td className="py-2 px-3 font-medium">{b.mesinId}</td>
                  <td className="py-2 px-3 font-mono text-[10px] text-slate-600">
                    {Object.entries(b.userConfidenceMap)
                      .filter(([_, v]) => v > 0)
                      .map(([k, v]) => `${k}=${v.toFixed(2)}`)
                      .join(', ')}
                  </td>
                  <td className="py-2 px-3 text-center font-mono font-bold text-slate-900">
                    {b.actualTopKode} ({b.actualTingkat})
                  </td>
                  <td className="py-2 px-3 text-right font-mono text-slate-500">
                    {b.expectedPersen.toFixed(2)}%
                  </td>
                  <td className="py-2 px-3 text-right font-mono font-bold text-slate-900">
                    {b.actualPersen.toFixed(2)}% ({b.actualCf.toFixed(5)})
                  </td>
                  <td className="py-2 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      b.pass ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}>
                      {b.pass ? 'SESUAI' : 'BEDA'}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleLoadCase(b.id)}
                      className="text-[11px] px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-medium cursor-pointer"
                    >
                      Muat & Uji
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simulator Kustom Teknisi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Parameter Uji Simulasi Kalibrasi
            </h3>
            <button
              type="button"
              onClick={() => {
                setSimConfidenceMap({});
                setSimResult(null);
                setSelectedCaseId('');
              }}
              className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Unit Mesin:</label>
            <select
              value={selectedMachineId}
              onChange={(e) => {
                setSelectedMachineId(e.target.value);
                setSelectedCaseId('');
                setSimConfidenceMap({});
                setSimResult(null);
              }}
              className="w-full p-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-slate-900"
            >
              {machines.map(m => (
                <option key={m.id} value={m.id}>
                  {m.id} — {m.nama}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {machineGejala.map(g => {
              const val = Number(simConfidenceMap[g.kode] || 0);
              return (
                <div key={g.kode} className={`p-2.5 rounded-lg border text-xs ${val > 0 ? 'border-slate-900 bg-slate-50' : 'border-slate-200'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium text-slate-800">
                      <span className="font-mono font-bold mr-1">[{g.kode}]</span>
                      {g.nama}
                    </div>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] text-slate-400">{g.kategori}</span>
                    <select
                      value={val.toFixed(1)}
                      onChange={(e) => {
                        setSelectedCaseId('');
                        const num = parseFloat(e.target.value);
                        setSimConfidenceMap(prev => {
                          const n = { ...prev };
                          if (num <= 0) delete n[g.kode];
                          else n[g.kode] = num;
                          return n;
                        });
                      }}
                      className="text-[11px] p-1 rounded border border-slate-200 bg-white font-mono cursor-pointer"
                    >
                      {SKALA_KEYAKINAN.map(sk => (
                        <option key={sk.value} value={sk.value.toFixed(1)}>
                          {sk.value.toFixed(2)} — {sk.shortLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRunCustomSimulation}
            className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Jalankan Simulasi Kalibrasi (Tanpa Simpan Tiket)
          </button>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Hasil Penalaran & Rincian Certainty Factor
            </h3>
            <span className="text-[10px] font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              Simulasi Tidak Disimpan ke Tiket
            </span>
          </div>

          {!simResult ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Pilih skenario C01–C05 atau atur nilai CF pengguna lalu tekan "Jalankan Simulasi Kalibrasi".
            </div>
          ) : !simResult.success ? (
            <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{simResult.message}</span>
            </div>
          ) : (
            <div className="space-y-3.5">
              {simResult.safetyAlerts?.length > 0 && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 text-xs text-rose-900 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                  <div>
                    <strong>Catatan SOP Keselamatan:</strong> Kandidat{' '}
                    {simResult.safetyAlerts.map(a => `${a.kodeKerusakan} (${a.cfPercentage.toFixed(2)}%)`).join(', ')}{' '}
                    termasuk prioritas pengamanan (Parah/Safety Interlock) dan tetap wajib diprioritaskan meskipun nilainya di bawah kandidat utama.
                  </div>
                </div>
              )}

              {/* Kandidat Dukungan Positif */}
              <div className="space-y-2">
                {simResult.allCandidates.map((cand, idx) => (
                  <div key={cand.kodeKerusakan} className={`p-3 rounded-lg border text-xs ${idx === 0 ? 'bg-slate-50 border-slate-900' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-slate-900">
                        #{idx + 1} [{cand.kodeKerusakan}] {cand.namaKerusakan}
                      </div>
                      <div className="font-mono font-bold text-slate-900">
                        {cand.cfPercentage.toFixed(2)}% ({cand.cfScore.toFixed(5)})
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      Tingkat Master: <strong>{cand.tingkat}</strong> • Penanganan: {cand.penangananOleh}
                    </div>
                    <div className="mt-2 bg-slate-900 text-slate-300 p-2 rounded font-mono text-[10px] space-y-0.5">
                      {cand.cfSteps.map((s, i) => (
                        <div key={i}>• {s}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Aturan Terpicu / Ditahan pada Unit Ini */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-200 text-[11px] font-bold text-slate-700">
                  Jejak Evaluasi Kaidah Unit {selectedMachineId}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px] border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <th className="py-1.5 px-2.5">Rule</th>
                        <th className="py-1.5 px-2.5">Relasi</th>
                        <th className="py-1.5 px-2.5 text-right">CF User</th>
                        <th className="py-1.5 px-2.5 text-right">CF Aturan</th>
                        <th className="py-1.5 px-2.5 text-center">Status FC</th>
                        <th className="py-1.5 px-2.5 text-right">CF Kontribusi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {simResult.ruleTrace.map(rt => (
                        <tr key={rt.ruleId}>
                          <td className="py-1.5 px-2.5 font-mono font-bold">{rt.ruleId}</td>
                          <td className="py-1.5 px-2.5 font-mono">{rt.kodeGejala} → {rt.kodeKerusakan}</td>
                          <td className="py-1.5 px-2.5 text-right font-mono">{rt.cfPengguna.toFixed(2)}</td>
                          <td className="py-1.5 px-2.5 text-right font-mono">{rt.cfAturan.toFixed(2)}</td>
                          <td className="py-1.5 px-2.5 text-center">
                            <span className={`px-1.5 py-0.2 rounded text-[10px] font-semibold ${
                              rt.statusAturan === 'Ditahan'
                                ? 'bg-slate-200 text-slate-700'
                                : rt.terpicu
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-500'
                            }`}>
                              {rt.statusLabel}
                            </span>
                          </td>
                          <td className="py-1.5 px-2.5 text-right font-mono font-semibold">{rt.cfKontribusi.toFixed(4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Basis Aturan Lengkap (32 Aturan: 29 Aktif, 3 Ditahan) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-slate-600" />
              <span>Basis Aturan & Bobot Awal (Tabel 3.10: {rules.length} Relasi)</span>
            </h3>
            <p className="text-xs text-slate-500">
              {activeRulesCount} aturan berstatus <strong>Aktif</strong> untuk simulasi dan {heldRulesCount} aturan berstatus <strong>Ditahan</strong> (R26, R30, R32).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllRulesTab(!showAllRulesTab)}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium text-slate-700 cursor-pointer"
          >
            {showAllRulesTab ? 'Sembunyikan Tabel Aturan' : 'Tampilkan Semua 32 Aturan'}
          </button>
        </div>

        {showAllRulesTab && (
          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                  <th className="py-2 px-3">Aturan</th>
                  <th className="py-2 px-3">Mesin</th>
                  <th className="py-2 px-3">IF → THEN</th>
                  <th className="py-2 px-3 text-right font-mono">MB</th>
                  <th className="py-2 px-3 text-right font-mono">MD</th>
                  <th className="py-2 px-3 text-right font-mono">CF Aturan</th>
                  <th className="py-2 px-3 text-center">Status</th>
                  <th className="py-2 px-3">Alasan Teknis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {rules.map(r => (
                  <tr key={r.id} className={r.statusAturan === 'Ditahan' ? 'bg-slate-100/80 text-slate-500' : 'hover:bg-slate-50'}>
                    <td className="py-2 px-3 font-mono font-bold text-slate-900">{r.id}</td>
                    <td className="py-2 px-3 font-mono">{r.kodeMesin || '-'}</td>
                    <td className="py-2 px-3 font-mono">{r.kodeGejala} → {r.kodeKerusakan}</td>
                    <td className="py-2 px-3 text-right font-mono">{r.mb != null ? Number(r.mb).toFixed(2) : '-'}</td>
                    <td className="py-2 px-3 text-right font-mono">{r.md != null ? Number(r.md).toFixed(2) : '-'}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold">{Number(r.cfAturan ?? r.bobot ?? 0).toFixed(2)}</td>
                    <td className="py-2 px-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                        r.statusAturan === 'Ditahan'
                          ? 'bg-slate-200 text-slate-700 border-slate-300'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      }`}>
                        {r.statusAturan === 'Ditahan' && <Lock className="w-2.5 h-2.5" />}
                        {r.statusAturan || 'Aktif'}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-[11px]">{r.dasarTeknis || r.kondisi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
