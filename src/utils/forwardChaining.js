/**
 * Hybrid Forward Chaining & Certainty Factor Inference Engine
 * Sistem Pakar Troubleshooting Mesin Pabrik - PT Vivo Mobile Indonesia
 *
 * Menggabungkan alur penalaran runut maju (Forward Chaining) untuk penelusuran fakta
 * dengan Certainty Factor (CF) untuk mengukur tingkat kepastian / keyakinan pakar.
 *
 * Rumus CF:
 * 1. CF Tunggal: CF(H, E) = CF(E) * CF(Rule), di mana CF(Rule) = MB - MD
 * 2. CF Kombinasi (Bukti Majemuk):
 *    CF_combine(CF1, CF2) = CF1 + CF2 * (1 - CF1)
 *    CF_combine(CF_old, CF_k) = CF_old + CF_k * (1 - CF_old)
 */

export function runForwardChaining({ 
  selectedGejalaIds = [], 
  rules = [], 
  kerusakanList = [], 
  selectedMachineId = null,
  userConfidenceMap = {} 
}) {
  const safeSelectedGejala = Array.isArray(selectedGejalaIds) ? selectedGejalaIds : [];
  const safeRules = Array.isArray(rules) ? rules : [];
  const safeKerusakanList = Array.isArray(kerusakanList) ? kerusakanList : [];

  if (safeSelectedGejala.length === 0) {
    return {
      success: false,
      message: 'Belum ada gejala yang dipilih untuk proses inferensi.',
      results: [],
      allCandidates: [],
      topDiagnosis: null,
      reasoningSteps: []
    };
  }

  const steps = [];

  // LANGKAH 1: Penegasan Fakta (Fact Assertion - Forward Chaining)
  steps.push({
    step: 1,
    title: 'Penegasan Fakta Lapangan (Fact Assertion)',
    method: 'Forward Chaining',
    description: `Menerima ${safeSelectedGejala.length} fakta gejala terkonfirmasi dari operator: [${safeSelectedGejala.join(', ')}]`
  });

  // Map kerusakan & aturan terkait
  const damageRuleMap = {};
  safeKerusakanList.forEach(k => {
    damageRuleMap[k.kode] = {
      kerusakan: k,
      associatedRules: [],
      requiredSymptoms: new Set(),
      matchedSymptoms: new Set()
    };
  });

  // Hubungkan aturan dengan kerusakan
  safeRules.forEach(rule => {
    if (!rule || !rule.kodeKerusakan) return;

    if (!damageRuleMap[rule.kodeKerusakan]) {
      // Fallback jika kodeKerusakan belum ada di list kerusakan
      damageRuleMap[rule.kodeKerusakan] = {
        kerusakan: {
          kode: rule.kodeKerusakan,
          nama: `Kerusakan ${rule.kodeKerusakan}`,
          tingkat: 'Sedang',
          penangananOleh: 'Teknisi',
          solusi: 'Pemeriksaan lanjutan oleh teknisi maintenance.'
        },
        associatedRules: [],
        requiredSymptoms: new Set(),
        matchedSymptoms: new Set()
      };
    }

    damageRuleMap[rule.kodeKerusakan].associatedRules.push(rule);
    if (rule.kodeGejala) {
      damageRuleMap[rule.kodeKerusakan].requiredSymptoms.add(rule.kodeGejala);
    }
  });

  // LANGKAH 2: Evaluasi Aturan Maju (Rule Matching)
  steps.push({
    step: 2,
    title: 'Pencocokan Kaidah IF-THEN (Rule Matching)',
    method: 'Forward Chaining',
    description: `Mengevaluasi ${safeRules.length} aturan basis pengetahuan terhadap fakta gejala yang aktif.`
  });

  const evaluationList = [];

  Object.keys(damageRuleMap).forEach(kodeK => {
    const item = damageRuleMap[kodeK];
    const totalRequired = item.requiredSymptoms.size;
    if (totalRequired === 0) return;

    safeSelectedGejala.forEach(gejalaKode => {
      if (item.requiredSymptoms.has(gejalaKode)) {
        item.matchedSymptoms.add(gejalaKode);
      }
    });

    const matchCount = item.matchedSymptoms.size;
    if (matchCount > 0) {
      // 1. Rasio kecocokan Forward Chaining
      const fcPercentage = Math.round((matchCount / totalRequired) * 100);

      // 2. Perhitungan Certainty Factor (CF)
      // Ambil aturan-aturan yang antecedent-nya aktif (cocok dengan gejala terpilih)
      const triggeredRules = item.associatedRules.filter(r => safeSelectedGejala.includes(r.kodeGejala));

      let cfCombine = 0;
      const cfCalculationSteps = [];

      triggeredRules.forEach((rule, idx) => {
        // Bobot pakar CF(Rule) = MB - MD (tersimpan di rule.bobot)
        const cfPakar = typeof rule.bobot === 'number' ? rule.bobot : (Number(rule.bobot) || 0.8);
        // Keyakinan user CF(E) (default 1.0 jika tidak dispesifikasi)
        const cfUser = typeof userConfidenceMap[rule.kodeGejala] === 'number'
          ? userConfidenceMap[rule.kodeGejala]
          : 1.0;

        // CF tunggal untuk gejala ini: CF(H, E) = CF(E) * CF(Rule)
        const cfSymptom = Number((cfUser * cfPakar).toFixed(4));

        if (idx === 0) {
          cfCombine = cfSymptom;
          cfCalculationSteps.push(
            `Aturan awal [${rule.id} / ${rule.kodeGejala}]: CF₁ = CF(E) × CF(Rule) = ${cfUser.toFixed(2)} × ${cfPakar.toFixed(2)} = ${cfSymptom.toFixed(4)}`
          );
        } else {
          const cfOld = cfCombine;
          // Rumus kombinasi CF positif: CF_combine = CF_old + CF_new * (1 - CF_old)
          cfCombine = cfOld + cfSymptom * (1 - cfOld);
          cfCombine = Number(cfCombine.toFixed(4));
          cfCalculationSteps.push(
            `Kombinasi [${rule.id} / ${rule.kodeGejala}]: CF_combine = ${cfOld.toFixed(4)} + ${cfSymptom.toFixed(4)} × (1 - ${cfOld.toFixed(4)}) = ${cfCombine.toFixed(4)}`
          );
        }
      });

      const cfScore = cfCombine;
      const cfPercentage = Number((cfCombine * 100).toFixed(2));

      // Klasifikasi Tingkat Keparahan berdasarkan Certainty Factor & konfigurasi kerusakan
      let tingkat = item.kerusakan.tingkat || 'Sedang';
      if (cfPercentage >= 80) {
        tingkat = item.kerusakan.tingkat === 'Ringan' ? 'Ringan' : 'Parah';
      } else if (cfPercentage >= 50) {
        tingkat = item.kerusakan.tingkat === 'Ringan' ? 'Ringan' : 'Sedang';
      } else {
        tingkat = 'Ringan';
      }

      // Butuh panggil teknisi jika tingkat Parah atau penangananOleh adalah Teknisi
      const butuhTeknisi = tingkat === 'Parah' || item.kerusakan.penangananOleh === 'Teknisi';

      evaluationList.push({
        kodeKerusakan: kodeK,
        namaKerusakan: item.kerusakan.nama,
        solusi: item.kerusakan.solusi,
        tindakanOperator: item.kerusakan.tindakanOperator,
        rekomendasiTeknisi: item.kerusakan.rekomendasiTeknisi,
        penangananOleh: item.kerusakan.penangananOleh,
        matchCount,
        totalRequired,
        matchedSymptoms: Array.from(item.matchedSymptoms),
        fcPercentage,
        cfScore,
        cfPercentage,
        percentage: Math.round(cfPercentage), // Nilai utama yang ditampilkan di badge dan database
        cfSteps: cfCalculationSteps,
        tingkat,
        butuhTeknisi,
        rulesTriggered: triggeredRules
      });
    }
  });

  // Urutkan kandidat berdasarkan CF Score tertinggi, lalu kecocokan Forward Chaining
  evaluationList.sort((a, b) => {
    if (b.cfScore !== a.cfScore) return b.cfScore - a.cfScore;
    if (b.fcPercentage !== a.fcPercentage) return b.fcPercentage - a.fcPercentage;
    return b.matchCount - a.matchCount;
  });

  // LANGKAH 3: Kalkulasi Kombinasi Certainty Factor
  if (evaluationList.length > 0) {
    const top = evaluationList[0];
    steps.push({
      step: 3,
      title: 'Kalkulasi Kombinasi Certainty Factor (CF Combine)',
      method: 'Certainty Factor',
      description: `Menghitung akumulasi keyakinan untuk kandidat utama [${top.kodeKerusakan}] ${top.namaKerusakan}: ${top.cfSteps.join(' → ')}`
    });

    // LANGKAH 4: Penarikan Kesimpulan Diagnosa
    steps.push({
      step: 4,
      title: 'Penarikan Kesimpulan Diagnosa (Conclusion)',
      method: 'Forward Chaining + CF',
      description: `Sistem menyimpulkan kerusakan paling dominan adalah [${top.kodeKerusakan}] ${top.namaKerusakan} dengan Certainty Factor ${top.cfScore.toFixed(4)} (${top.cfPercentage}%). Kategori: ${top.tingkat}. Wewenang: ${top.penangananOleh}.`
    });
  } else {
    steps.push({
      step: 3,
      title: 'Tidak Ada Kaidah yang Terpenuhi',
      method: 'Forward Chaining',
      description: 'Gejala yang dipilih tidak memenuhi antecedent aturan kerusakan manapun dalam basis data.'
    });
  }

  return {
    success: evaluationList.length > 0,
    topDiagnosis: evaluationList[0] || null,
    allCandidates: evaluationList,
    reasoningSteps: steps
  };
}
