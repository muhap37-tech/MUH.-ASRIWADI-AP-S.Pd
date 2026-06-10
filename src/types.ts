export interface TopicItem {
  id: string;
  topik: string;
  tujuan: string;
  indikator: string;
}

export interface QuestionTypeDetail {
  type: string;
  label: string;
  enabled: boolean;
  count: number;
}

export interface GeneratorParams {
  jenisUjian: string;
  mapel: string;
  jenjang: string;
  kelas: string;
  fase: string;
  semester: string;
  kurikulum: string;
  alokasiWaktu: string;
  tahunPelajaran: string;
  topik: TopicItem[];
  sumberReferensi: "ai" | "upload" | "manual";
  referensiFileNama?: string;
  referensiFileIsi?: string;
  referensiManual?: string;
  kesulitan: "Mudah" | "Sedang" | "Sulit" | "Campuran";
  levelKognitif: string[]; // e.g. ["C1", "C2", "C3", "C4", "C5", "C6"]
  jenisSoalDetail: QuestionTypeDetail[];
  opsiCount: 4 | 5;
  acakSoal: boolean;
  ilustrasiSoal: boolean;
  bahasa: string;
  tingkatHots: "Rendah" | "Sedang" | "Tinggi";
  literasiMode: boolean;
  numerasiMode: boolean;
  profilPancasila: boolean;
  kontekstualMode: boolean;
  berbasisGambar: boolean;
}

export interface KisiKisiItem {
  mataPelajaran: string;
  faseKelas: string;
  materi: string;
  tujuanPembelajaran: string;
  indikatorSoal: string;
  levelKognitif: string;
  bentukSoal: string;
  nomorSoal: number;
  kunciJawaban: string;
}

export interface SoalItem {
  nomor: number;
  jenis: string;
  stimulus: string | null;
  pertanyaan: string;
  opsi: string[] | null;
  panduanVisual: string | null;
  bobot: number;
}

export interface KunciJawabanItem {
  nomor: number;
  jawabanBenar: string;
  pembahasan: string;
  skor: number;
}

export interface GeneratedResult {
  kisiKisi: KisiKisiItem[];
  soal: SoalItem[];
  kunciJawaban: KunciJawabanItem[];
  pedomanPenskoran: string;
}

export interface DocumentHistory {
  id: string;
  timestamp: string;
  params: GeneratorParams;
  result: GeneratedResult;
}

export interface TeacherProfile {
  name: string;
  email: string;
  school: string;
  avatarUrl: string;
  role: string;
}
