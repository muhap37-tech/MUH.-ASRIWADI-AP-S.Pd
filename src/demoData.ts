import { GeneratedResult, GeneratorParams } from "./types";

export const DEMO_ASSESSMENT_SETS: {
  title: string;
  subject: string;
  grade: string;
  params: GeneratorParams;
  result: GeneratedResult;
}[] = [
  {
    title: "Sumatif Harian IPA - Organ Pencernaan Manusia (Kelas 5)",
    subject: "Ilmu Pengetahuan Alam (IPA)",
    grade: "SD - Kelas 5",
    params: {
      jenisUjian: "Sumatif Harian",
      mapel: "Ilmu Pengetahuan Alam (IPA)",
      jenjang: "SD",
      kelas: "5",
      fase: "C",
      semester: "Ganjil",
      kurikulum: "Kurikulum Merdeka",
      alokasiWaktu: "45",
      tahunPelajaran: "2025/2026",
      topik: [
        {
          id: "tp1",
          topik: "Organ Pencernaan Manusia",
          tujuan: "Menganalisis sistem organ pencernaan manusia dan fungsinya.",
          indikator: "Peserta didik dapat mengidentifikasi fungsi lambung dan usus halus."
        }
      ],
      sumberReferensi: "ai",
      kesulitan: "Sedang",
      levelKognitif: ["C2", "C4"],
      jenisSoalDetail: [
        { type: "Pilihan Ganda", label: "Pilihan Ganda", enabled: true, count: 3 },
        { type: "Pilihan Ganda Kompleks", label: "Pilihan Ganda Kompleks", enabled: true, count: 1 },
        { type: "Uraian", label: "Uraian", enabled: true, count: 1 }
      ],
      opsiCount: 4,
      acakSoal: false,
      ilustrasiSoal: true,
      bahasa: "Bahasa Indonesia",
      tingkatHots: "Sedang",
      literasiMode: true,
      numerasiMode: false,
      profilPancasila: true,
      kontekstualMode: true,
      berbasisGambar: false
    },
    result: {
      kisiKisi: [
        {
          mataPelajaran: "Ilmu Pengetahuan Alam (IPA)",
          faseKelas: "Fase C / Kelas 5",
          materi: "Organ Pencernaan Manusia",
          tujuanPembelajaran: "Menganalisis sistem organ pencernaan manusia dan fungsinya.",
          indikatorSoal: "Disajikan teks bacaan literasi tentang pencernaan mekanis, peserta didik mampu mengidentifikasi organ yang memicu proses tersebut dengan tepat.",
          levelKognitif: "C2",
          bentukSoal: "Pilihan Ganda",
          nomorSoal: 1,
          kunciJawaban: "B"
        },
        {
          mataPelajaran: "Ilmu Pengetahuan Alam (IPA)",
          faseKelas: "Fase C / Kelas 5",
          materi: "Organ Pencernaan Manusia",
          tujuanPembelajaran: "Menganalisis sistem organ pencernaan manusia dan fungsinya.",
          indikatorSoal: "Disajikan studi kasus tentang gangguan asam lambung, peserta didik mampu mengaitkan fungsi asam klorida (HCl) di dalam organ lambung secara relevan.",
          levelKognitif: "C4",
          bentukSoal: "Pilihan Ganda",
          nomorSoal: 2,
          kunciJawaban: "C"
        },
        {
          mataPelajaran: "Ilmu Pengetahuan Alam (IPA)",
          faseKelas: "Fase C / Kelas 5",
          materi: "Organ Pencernaan Manusia",
          tujuanPembelajaran: "Menganalisis sistem organ pencernaan manusia dan fungsinya.",
          indikatorSoal: "Disajikan deskripsi tentang penyerapan sari makanan, peserta didik mampu menyimpulkan peran usus halus sebagai organ penyerapan utama.",
          levelKognitif: "C2",
          bentukSoal: "Pilihan Ganda",
          nomorSoal: 3,
          kunciJawaban: "D"
        },
        {
          mataPelajaran: "Ilmu Pengetahuan Alam (IPA)",
          faseKelas: "Fase C / Kelas 5",
          materi: "Organ Pencernaan Manusia",
          tujuanPembelajaran: "Menganalisis sistem organ pencernaan manusia dan fungsinya.",
          indikatorSoal: "Peserta didik mampu memilih lebih dari satu fungsi benar dari enzim-enzim pencernaan kimiawi yang diproduksi oleh getah pankreas.",
          levelKognitif: "C4",
          bentukSoal: "Pilihan Ganda Kompleks",
          nomorSoal: 4,
          kunciJawaban: "A dan C"
        },
        {
          mataPelajaran: "Ilmu Pengetahuan Alam (IPA)",
          faseKelas: "Fase C / Kelas 5",
          materi: "Organ Pencernaan Manusia",
          tujuanPembelajaran: "Menganalisis sistem organ pencernaan manusia dan fungsinya.",
          indikatorSoal: "Disajikan narasi singkat tentang pola makan rendah serat, peserta didik mampu menganalisis dampaknya bagi proses pencernaan di usus besar.",
          levelKognitif: "C4",
          bentukSoal: "Uraian",
          nomorSoal: 5,
          kunciJawaban: "Penjelasan mengenai peran serat dalam melunakkan feses dan memicu gerakan peristaltik di usus besar agar tidak sembelit."
        }
      ],
      soal: [
        {
          nomor: 1,
          jenis: "Pilihan Ganda",
          stimulus: "Raka sedang menikmati jagung rebus hangat untuk menu sarapan pagi di rumahnya. Di dalam rongga mulut, gigi Raka memotong dan mengunyah jagung menjadi bagian-bagian kecil sehingga teksturnya menjadi halus dan mudah ditelan.",
          pertanyaan: "Berdasarkan stimulus tersebut, proses pencernaan jagung secara mekanis dibantu secara dominan oleh organ...",
          opsi: [
            "A. Amilase dalam air liur",
            "B. Gigi seri dan gigi geraham",
            "C. Gerakan peristaltik kerongkongan",
            "D. Asam klorida dalam lambung"
          ],
          panduanVisual: null,
          bobot: 10
        },
        {
          nomor: 2,
          jenis: "Pilihan Ganda",
          stimulus: "Penyakit maag (gastritis) sering timbul ketika pola makan tidak teratur, menyebabkan sel-sel dinding lambung melepaskan asam klorida (HCl) secara berlebihan pada kondisi lambung yang kosong.",
          pertanyaan: "Fungsi utama larutan asam lambung (HCl) yang dilepaskan tersebut saat proses pencernaan normal berlangsung adalah untuk...",
          opsi: [
            "A. Mengubah protein kompleks menjadi pepton",
            "B. Menghidrolisis pati jagung menjadi glukosa",
            "C. Membunuh kuman penyakit dalam makanan dan mengaktifkan pepsinogen",
            "D. Mengemulsikan lemak menjadi asam lemak"
          ],
          panduanVisual: null,
          bobot: 10
        },
        {
          nomor: 3,
          jenis: "Pilihan Ganda",
          stimulus: "Setelah makanan mengalami proses pencernaan kimiawi secara intensif di lambung, makanan tersebut berubah tekstur menjadi bubur halus yang dinamakan kimus. Bubur ini kemudian didorong masuk ke organ berliku-liku sepanjang 6 meter.",
          pertanyaan: "Organ panjang berliku tersebut merupakan tempat berlangsungnya penyerapan sari-sari makanan ke dalam pembuluh darah, yaitu...",
          opsi: [
            "A. Kerongkongan",
            "B. Lambung",
            "C. Usus besar",
            "D. Usus halus"
          ],
          panduanVisual: null,
          bobot: 10
        },
        {
          nomor: 4,
          jenis: "Pilihan Ganda Kompleks",
          stimulus: "Pankreas merupakan salah satu organ pencernaan tambahan yang sangat penting. Walau tidak dilewati langsung oleh makanan, pankreas menyalurkan getah pankreas berisi berbagai enzim pencernaan kimiawi ke dalam usus dua belas jari.",
          pertanyaan: "Pilihlah dua pernyataan yang benar mengenai kegunaan enzim-enzim yang terkandung dalam cairan pankreas tersebut! (Pilih 2 jawaban)",
          opsi: [
            "A. Enzim Amilase berfungsi mengubah zat tepung menjadi zat gula.",
            "B. Enzim Pepsin memecah protein langsung dalam lambung.",
            "C. Enzim Lipase mencerna lemak menjadi asam lemak dan gliserol.",
            "D. Enzim Renin mengendapkan protein susu kasein."
          ],
          panduanVisual: null,
          bobot: 20
        },
        {
          nomor: 5,
          jenis: "Uraian",
          stimulus: "Siti sering mengalami kesulitan buang air besar (sembelit) akhir-akhir ini. Setelah diperiksa, ia jarang mengonsumsi buah-buahan dan sayur, serta kurang minum air putih hangat setiap hari.",
          pertanyaan: "Analisislah hubungan antara konsumsi serat yang rendah dengan proses penyerapan sisa sari makanan yang terjadi di dalam organ usus besar Siti!",
          opsi: null,
          panduanVisual: null,
          bobot: 50
        }
      ],
      kunciJawaban: [
        {
          nomor: 1,
          jawabanBenar: "B. Gigi seri dan gigi geraham",
          pembahasan: "Pencernaan mekanis di mulut dilakukan oleh gigi untuk mencabik dan mengunyah makanan. Pilihan A merupakan enzim (pencernaan kimiawi). C terjadi di kerongkongan, dan D terjadi di lambung.",
          skor: 10
        },
        {
          nomor: 2,
          jawabanBenar: "C. Membunuh kuman penyakit dalam makanan dan mengaktifkan pepsinogen",
          pembahasan: "Asam klorida (HCl) di lambung bersifat asam kuat yang berfungsi mensterilkan makanan dari kuman asing yang masuk dan memicu perubahan pepsinogen pasif menjadi enzim pepsin aktif.",
          skor: 10
        },
        {
          nomor: 3,
          jawabanBenar: "D. Usus halus",
          pembahasan: "Proses penyerapan (absorpsi) sari makanan terjadi di dinding usus halus (villi atau jonjot usus) agar dapat diedarkan oleh darah ke seluruh jaringan tubuh.",
          skor: 10
        },
        {
          nomor: 4,
          jawabanBenar: "A dan C",
          pembahasan: "Getah pankreas mengandung Amilopsin/Amilase (pemecah pati), Tripsin (pemecah protein), dan Lipase (pemecah lemak). Pepsin dan Renin diproduksi oleh kelenjar lambung.",
          skor: 20
        },
        {
          nomor: 5,
          jawabanBenar: "Kriteria Penilaian:\n1. Mengaitkan fungsi usus besar sebagai penyerap air dari ampas makanan (Skor maks: 15).\n2. Menjelaskan serat menahan air sehingga feses tetap lunak (Skor maks: 20).\n3. Menyimpulkan kurang serat menyebabkan penyerapan air berlebihan, menyebabkan feses mengeras dan sembelit (Skor maks: 15).",
          pembahasan: "Ketika asupan serat rendah, feses bergerak lambat di usus besar, menyebabkan reabsorpsi air berlangsung terlalu lama. Hal ini membuat sisa makanan mengeras dan memicu gangguan konstipasi (sembelit).",
          skor: 50
        }
      ],
      pedomanPenskoran: "Rumus Rekapitulasi Nilai Akhir:\nNilai Akhir = (Total Skor yang Diperoleh / Total Skor Maksimal) x 100\n\nTotal Skor Maksimal = 10 + 10 + 10 + 20 + 50 = 100.\n\nKategori Ketuntasan:\n- 85 - 100: Sangat Baik (Mahir)\n- 70 - 84: Baik (Cakap)\n- 60 - 69: Cukup (Layak)\n- < 60: Perlu Bimbingan (Baru Berkembang)"
    }
  }
];
