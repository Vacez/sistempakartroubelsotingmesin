/**
 * Hybrid Forward Chaining & Certainty Factor Inference Engine
 * Sistem Pakar Troubleshooting Mesin Produksi - PT Vivo Mobile Indonesia
 *
 * Alur Penalaran (Bab II 2.2.3 - 2.2.4 & Bab IV Gambar 4.55):
 * 1. Penegasan Fakta: Ambil unit mesin dan fakta gejala dengan CF_pengguna > 0.
 * 2. Forward Chaining: Telusuri kaidah produksi IF-THEN yang berstatus 'Aktif'
 *    serta sesuai unit mesin (aturan 'Ditahan' seperti R26, R30, R32 tidak dipicu).
 * 3. Certainty Factor:
 *    - CF_aturan = MB(H, E) - MD(H, E)
 *    - CF_kontribusi = CF_pengguna(E) * CF_aturan(H, E)
 *    - CF_gabungan = CF_lama + CF_baru * (1 - CF_lama)  [CF_lama awal = 0]
 * 4. Kesimpulan & Prioritas Keselamatan:
 *    - Urutkan kandidat berdasarkan CF_akhir tertinggi.
 *    - Tingkat kerusakan & kewenangan diambil langsung dari master kerusakan
 *      (TIDAK ditentukan dari besarnya nilai CF).
 *    - Kandidat dengan tingkat Parah / safety interlock tetap memicu peringatan SOP keselamatan.
 */

export const SKALA_KEYAKINAN = [
  { label: 'Pasti Ya (Definitely)', value: 1.0, shortLabel: 'Pasti Ya', kriteria: 'Gejala terlihat sangat jelas & terkonfirmasi fisik/indikator pasti' },
  { label: 'Hampir Pasti (Almost Certain)', value: 0.8, shortLabel: 'Hampir Pasti', kriteria: 'Gejala terlihat dengan bukti kuat pada layar monitor mesin' },
  { label: 'Kemungkinan Besar (Probably)', value: 0.6, shortLabel: 'Kem. Besar', kriteria: 'Gejala teramati namun terjadi secara berkala / intermittent' },
  { label: 'Mungkin (Possibly)', value: 0.4, shortLabel: 'Mungkin', kriteria: 'Gejala samar-samar atau indikasi awal yang belum konsisten' },
  { label: 'Ragu-ragu / Tidak Yakin', value: 0.2, shortLabel: 'Ragu-ragu', kriteria: 'Operator belum yakin apakah gejala benar terjadi pada unit tersebut' },
  { label: 'Tidak (Definitely Not)', value: 0.0, shortLabel: 'Tidak', kriteria: 'Gejala dipastikan tidak terjadi sama sekali pada mesin' }
];

export function getConfidenceLabel(val) {
  const num = Number(val);
  const found = SKALA_KEYAKINAN.find(s => Math.abs(s.value - num) < 0.001);
  return found ? found.label : `${(num * 100).toFixed(0)}%`;
}

export function runForwardChaining({
  selectedGejalaIds = [],
  rules = [],
  kerusakanList = [],
  gejalaList = [],
  selectedMachineId = null,
  userConfidenceMap = null
}) {
  const safeRules = Array.isArray(rules) ? rules : [];
  const safeKerusakanList = Array.isArray(kerusakanList) ? kerusakanList : [];
  const safeGejalaList = Array.isArray(gejalaList) ? gejalaList : [];

  // Bangun peta keyakinan pengguna efektif (hanya CF_pengguna > 0 yang masuk working memory)
  const effectiveConfidence = {};
  if (userConfidenceMap && typeof userConfidenceMap === 'object' && Object.keys(userConfidenceMap).length > 0) {
    Object.entries(userConfidenceMap).forEach(([kode, val]) => {
      const num = Number(val);
      if (num > 0) {
        effectiveConfidence[kode] = Number(num.toFixed(2));
      }
    });
  } else if (Array.isArray(selectedGejalaIds)) {
    selectedGejalaIds.forEach(kode => {
      effectiveConfidence[kode] = 1.0;
    });
  }

  const activeSymptomCodes = Object.keys(effectiveConfidence);

  if (activeSymptomCodes.length === 0) {
    return {
      success: false,
      message: 'Belum ada gejala dengan nilai keyakinan > 0 yang dipilih untuk proses inferensi.',
      topDiagnosis: null,
      allCandidates: [],
      safetyAlerts: [],
      ruleTrace: [],
      reasoningSteps: []
    };
  }

  const steps = [];
  const factSummary = activeSymptomCodes
    .map(kode => `${kode} (${effectiveConfidence[kode].toFixed(2)})`)
    .join(', ');

  steps.push({
    step: 1,
    title: 'Penegasan Fakta & Skala Keyakinan (Working Memory)',
    method: 'Forward Chaining',
    description: `Menerima ${activeSymptomCodes.length} fakta gejala dengan CF_pengguna > 0${selectedMachineId ? ` pada unit ${selectedMachineId}` : ''}: [${factSummary}].`
  });

  // Lookup cepat mesin per gejala jika rule belum menyertakan kodeMesin
  const gejalaMachineMap = {};
  safeGejalaList.forEach(g => {
    gejalaMachineMap[g.kode] = g.mesinId;
  });

  // Siapkan peta kandidat kerusakan
  const damageMap = {};
  safeKerusakanList.forEach(k => {
    damageMap[k.kode] = {
      kerusakan: k,
      associatedActiveRules: [],
      triggeredRules: []
    };
  });

  const ruleTrace = [];
  let activeRulesEvaluatedCount = 0;
  let heldRulesCount = 0;

  safeRules.forEach(rule => {
    if (!rule || !rule.kodeKerusakan) return;

    const ruleStatus = rule.statusAturan || 'Aktif';
    const ruleMachine = rule.kodeMesin || gejalaMachineMap[rule.kodeGejala] || null;

    // Filter unit mesin bila selectedMachineId ditentukan
    const machineMatches = !selectedMachineId || !ruleMachine || ruleMachine === selectedMachineId;
    if (!machineMatches) return;

    const mb = rule.mb != null ? Number(rule.mb) : null;
    const md = rule.md != null ? Number(rule.md) : null;
    const cfAturan = (mb !== null && md !== null)
      ? Number((mb - md).toFixed(4))
      : Number((rule.cfAturan ?? rule.bobot ?? 0.8));

    if (!damageMap[rule.kodeKerusakan]) {
      damageMap[rule.kodeKerusakan] = {
        kerusakan: {
          kode: rule.kodeKerusakan,
          nama: `Kerusakan ${rule.kodeKerusakan}`,
          tingkat: 'Sedang',
          penangananOleh: 'Teknisi',
          solusi: 'Pemeriksaan lanjutan oleh teknisi maintenance.'
        },
        associatedActiveRules: [],
        triggeredRules: []
      };
    }

    if (ruleStatus !== 'Aktif') {
      heldRulesCount++;
      ruleTrace.push({
        ruleId: rule.id,
        kodeMesin: ruleMachine || '-',
        kodeGejala: rule.kodeGejala,
        kodeKerusakan: rule.kodeKerusakan,
        cfPengguna: effectiveConfidence[rule.kodeGejala] || 0,
        mb,
        md,
        cfAturan,
        statusAturan: ruleStatus,
        terpicu: false,
        statusLabel: 'Ditahan',
        cfKontribusi: 0,
        kondisi: rule.kondisi
      });
      return;
    }

    activeRulesEvaluatedCount++;
    damageMap[rule.kodeKerusakan].associatedActiveRules.push(rule);

    const cfUser = effectiveConfidence[rule.kodeGejala] || 0;
    const isTriggered = cfUser > 0;
    const cfKontribusi = isTriggered ? Number((cfUser * cfAturan).toFixed(5)) : 0;

    if (isTriggered) {
      damageMap[rule.kodeKerusakan].triggeredRules.push({
        ...rule,
        mb,
        md,
        cfAturan,
        cfUser,
        cfKontribusi
      });
    }

    ruleTrace.push({
      ruleId: rule.id,
      kodeMesin: ruleMachine || '-',
      kodeGejala: rule.kodeGejala,
      kodeKerusakan: rule.kodeKerusakan,
      cfPengguna: cfUser,
      mb,
      md,
      cfAturan,
      statusAturan: 'Aktif',
      terpicu: isTriggered,
      statusLabel: isTriggered ? 'Terpicu (Ya)' : 'Tidak Terpicu',
      cfKontribusi,
      kondisi: rule.kondisi
    });
  });

  steps.push({
    step: 2,
    title: 'Penelusuran Kaidah Produksi Aktif (Rule Matching)',
    method: 'Forward Chaining',
    description: `Mengevaluasi ${activeRulesEvaluatedCount} aturan berstatus Aktif${heldRulesCount > 0 ? ` (${heldRulesCount} aturan berstatus Ditahan tidak dilibatkan)` : ''} terhadap fakta gejala unit terpilih.`
  });

  const evaluationList = [];

  Object.keys(damageMap).forEach(kodeK => {
    const entry = damageMap[kodeK];
    if (entry.triggeredRules.length === 0) return;

    // Urutkan aturan terpicu berdasarkan ID aturan (R01, R02, dst.)
    const orderedRules = [...entry.triggeredRules].sort((a, b) => a.id.localeCompare(b.id));

    let cfCombine = 0;
    const cfSteps = [];
    const ruleBreakdown = [];

    orderedRules.forEach((tr, idx) => {
      const cfOld = cfCombine;
      const cfContrib = Number((tr.cfUser * tr.cfAturan).toFixed(5));
      cfCombine = idx === 0
        ? cfContrib
        : cfOld + cfContrib * (1 - cfOld);
      const cfCombineRounded = Number(cfCombine.toFixed(5));

      ruleBreakdown.push({
        ruleId: tr.id,
        kodeGejala: tr.kodeGejala,
        cfUser: tr.cfUser,
        mb: tr.mb,
        md: tr.md,
        cfAturan: tr.cfAturan,
        cfKontribusi: Number(cfContrib.toFixed(4)),
        cfGabungan: cfCombineRounded
      });

      if (idx === 0) {
        cfSteps.push(
          `${tr.id} (${tr.kodeGejala} → ${kodeK}): CF_kontribusi = ${tr.cfUser.toFixed(2)} × ${tr.cfAturan.toFixed(2)} = ${cfContrib.toFixed(4)} | CF_gabungan = ${cfCombineRounded.toFixed(5)}`
        );
      } else {
        cfSteps.push(
          `${tr.id} (${tr.kodeGejala} → ${kodeK}): CF_kontribusi = ${tr.cfUser.toFixed(2)} × ${tr.cfAturan.toFixed(2)} = ${cfContrib.toFixed(4)} | CF_gabungan = ${cfOld.toFixed(5)} + ${cfContrib.toFixed(4)} × (1 - ${cfOld.toFixed(5)}) = ${cfCombineRounded.toFixed(5)}`
        );
      }
    });

    const cfScore = Number(cfCombine.toFixed(5));
    const cfPercentage = Number((cfCombine * 100).toFixed(2));
    const totalActiveRequired = new Set(entry.associatedActiveRules.map(r => r.kodeGejala)).size || orderedRules.length;
    const matchedSymptoms = Array.from(new Set(orderedRules.map(r => r.kodeGejala)));
    const fcPercentage = Math.round((matchedSymptoms.length / totalActiveRequired) * 100);

    // Tingkat kerusakan & kewenangan diambil langsung dari master kerusakan (Bab II 2.2.4.4 & 2.2.6)
    const tingkat = entry.kerusakan.tingkat || 'Sedang';
    const penangananOleh = entry.kerusakan.penangananOleh || 'Teknisi';
    const butuhTeknisi =
      tingkat === 'Parah' ||
      tingkat === 'Sedang' ||
      penangananOleh.toLowerCase().includes('teknisi');

    evaluationList.push({
      kodeKerusakan: kodeK,
      namaKerusakan: entry.kerusakan.nama,
      kategori: entry.kerusakan.kategori || '-',
      solusi: entry.kerusakan.solusi,
      tindakanOperator: entry.kerusakan.tindakanOperator,
      rekomendasiTeknisi: entry.kerusakan.rekomendasiTeknisi,
      penangananOleh,
      tingkat,
      butuhTeknisi,
      isSafetyCritical: kodeK === 'K14' || (entry.kerusakan.kategori || '').toLowerCase().includes('safety'),
      matchCount: matchedSymptoms.length,
      totalRequired: totalActiveRequired,
      matchedSymptoms,
      fcPercentage,
      cfScore,
      cfPercentage,
      percentage: cfPercentage,
      cfSteps,
      ruleBreakdown,
      rulesTriggered: orderedRules
    });
  });

  // Urutkan kandidat berdasarkan nilai CF akhir tertinggi
  evaluationList.sort((a, b) => {
    if (Math.abs(b.cfScore - a.cfScore) > 1e-6) return b.cfScore - a.cfScore;
    if (b.fcPercentage !== a.fcPercentage) return b.fcPercentage - a.fcPercentage;
    return b.matchCount - a.matchCount;
  });

  // Deteksi indikasi bahaya / safety interlock pada seluruh kandidat positif (mis. K14)
  const safetyAlerts = evaluationList.filter(
    c => c.isSafetyCritical || (c.tingkat === 'Parah' && c.kodeKerusakan !== evaluationList[0]?.kodeKerusakan)
  );

  if (evaluationList.length > 0) {
    const top = evaluationList[0];
    steps.push({
      step: 3,
      title: 'Perhitungan Kontribusi & Kombinasi Certainty Factor',
      method: 'Certainty Factor',
      description: `Kandidat utama [${top.kodeKerusakan}] ${top.namaKerusakan}: ${top.cfSteps.join(' → ')}`
    });

    steps.push({
      step: 4,
      title: 'Pemeringkatan Kandidat & Penentuan Tindakan SOP',
      method: 'Forward Chaining + CF',
      description: `Ditemukan ${evaluationList.length} kandidat dengan dukungan positif. Peringkat teratas: [${top.kodeKerusakan}] ${top.namaKerusakan} (CF = ${top.cfScore.toFixed(5)} / ${top.cfPercentage.toFixed(2)}%, Tingkat: ${top.tingkat} dari master kerusakan).`
    });
  } else {
    steps.push({
      step: 3,
      title: 'Bukti Belum Cukup',
      method: 'Forward Chaining',
      description: 'Tidak ada aturan aktif yang terpicu. Periksa kembali gejala yang teramati pada unit mesin.'
    });
  }

  return {
    success: evaluationList.length > 0,
    message: evaluationList.length > 0
      ? 'Inferensi selesai.'
      : 'Bukti belum cukup; periksa kembali gejala pada unit mesin.',
    topDiagnosis: evaluationList[0] || null,
    allCandidates: evaluationList,
    safetyAlerts,
    ruleTrace,
    effectiveConfidence,
    reasoningSteps: steps
  };
}
