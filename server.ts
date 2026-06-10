import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const PORT = 3000;

// Lazy initialization of Gemini SDK to prevent crash if key is missing during startup
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("Persandian GEMINI_API_KEY belum dikonfigurasi. Silakan tambahkan kunci API Anda di menu 'Settings > Secrets' di AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  
  // standard body parsing with large limit for manual files copy-paste or material
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // API router configuration
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Main Generator API Route
  app.post("/api/generate", async (req, res) => {
    try {
      const {
        jenisUjian,
        mapel,
        jenjang,
        kelas,
        fase,
        semester,
        kurikulum,
        alokasiWaktu,
        tahunPelajaran,
        topik, // Array of { topik, tujuan, indikator }
        sumberReferensi, // 'ai' | 'upload' | 'manual'
        referensiFileNama,
        referensiFileIsi,
        referensiManual,
        kesulitan,
        levelKognitif, // Array of e.g. ["C1", "C2"]
        jenisSoalDetail, // Array of { type, enabled, count }
        opsiCount, // 4 or 5
        acakSoal,
        ilustrasiSoal,
        bahasa,
        tingkatHots, // 'rendah' | 'sedang' | 'tinggi'
        literasiMode,
        numerasiMode,
        profilPancasila,
        kontekstualMode,
        berbasisGambar
      } = req.body;

      // Check Gemini client availability
      const ai = getGeminiClient();

      // Convert levels to readable string
      const levelsText = (levelKognitif || []).join(", ");
      
      // Convert topics to clear list
      const topicsText = (topik || [])
        .map((t: any, index: number) => `Topik ${index + 1}: ${t.topik || ""}\nTujuan Pembelajaran: ${t.tujuan || ""}\nIndikator Soal: ${t.indikator || ""}`)
        .join("\n\n");

      // Build context about the raw reference materials
      let materialText = "";
      if (sumberReferensi === "manual" && referensiManual) {
        materialText = `MATERI ACUAN INPUT MANUAL GURU:\n${referensiManual}\n`;
      } else if (sumberReferensi === "upload" && referensiFileIsi) {
        materialText = `MATERI ACUAN DARI DOKUMEN YANG DIUNGGAH (Nama File: ${referensiFileNama}):\n${referensiFileIsi}\n`;
      } else {
        materialText = `Gunakan pengetahuan AI untuk membuat materi orisinal yang valid dan kaya substansi.\n`;
      }

      // Settings regarding types of questions
      const questionTypesText = (jenisSoalDetail || [])
        .filter((j: any) => j.enabled && j.count > 0)
        .map((j: any) => `- ${j.type}: ${j.count} soal`)
        .join("\n");

      // Special settings instructions
      const specialSettings = [];
      if (literasiMode) specialSettings.push("Wajib mengandung stimulasi teks literasi (bacaan berita, narasi, dialog, data ilmiah pendek) sebelum pertanyaan.");
      if (numerasiMode) specialSettings.push("Wajib mengandung stimulasi numerasi (tabel data, grafik sederhana, atau hitungan matematika terapan yang kontekstual).");
      if (profilPancasila) specialSettings.push("Harus dihubungkan dengan nilai Profil Pelajar Pancasila (Kebinekaan Global, Gotong Royong, Mandiri, Bernalar Kritis, Kreatif).");
      if (kontekstualMode) specialSettings.push("Hubungkan soal dengan fenomena dunia nyata yang dekat dengan kehidupan sehari-hari peserta didik.");
      if (berbasisGambar) specialSettings.push("Beberapa soal berikan deskripsi visual [PANDUAN VISUAL/DESKRIPSI GAMBAR: ...] yang sangat jelas sehingga guru bisa menggambar/menyisipkan ilustrasi yang sesuai dengan instruksi AI.");

      const systemPrompt = `Anda adalah seorang desainer kurikulum dan spesialis asesmen pendidikan profesional untuk Kurikulum Merdeka dan Kurikulum 2013 di Indonesia.
Tugas Anda adalah memformulasikan materi asesmen berupa:
1. Kisi-kisi soal dalam bentuk tabel terstruktur.
2. Butir-butir soal ujian lengkap dengan stimulus yang relevan (sesuai spesifikasi).
3. Kunci jawaban dan pembahasan rasional pedagogis.
4. Pedoman Penskoran menyeluruh.

Bahasa yang digunakan: Bahasa Indonesia yang formal, baku, santun, bebas typo, dan sesuai dengan tingkat kedewasaan kognitif/lingkungan peserta didik tingkat sekolah bersangkutan.
Gunakan prinsip asesmen otentik, kualitas HOTS (Higher Order Thinking Skills) tinggi, sinkronisasi total antarkisi-kisi, soal, dan kunci jawaban.
Pastikan nomor soal pada kisi-kisi, lembar soal, dan kunci jawaban benar-benar sinkron tanpa cacat.`;

      const prompt = `Buatlah paket instrumen asesmen lengkap dengan parameter berikut:
---
INFORMASI KELAS & UJIAN:
- Jenis Ujian: ${jenisUjian}
- Jenjang & Kelas: ${jenjang} - Kelas ${kelas} (Fase ${fase})
- Semester: ${semester} (Tahun Pelajaran: ${tahunPelajaran})
- Mata Pelajaran: ${mapel}
- Kurikulum: ${kurikulum}
- Alokasi Waktu: ${alokasiWaktu} menit
- Tingkat Kesulitan: ${kesulitan}
- Level Kognitif Bloom yang diujikan: ${levelsText}
- Tingkat HOTS: ${tingkatHots}
- Opsi Pilihan Ganda: A-D untuk SD, dan A-E untuk SMP/SMA/Sederajat (Saat ini diset ${opsiCount} opsi).
- Acak Soal: ${acakSoal ? "Ya" : "Tidak"}
- Tampilkan Ilustrasi Deskripsi: ${ilustrasiSoal ? "Ya" : "Tidak"}
- Bahasa: ${bahasa}

TOPIK & TUJUAN PEMBELAJARAN:
${topicsText}

SUMBER REFERENSI:
${materialText}

FORMAT DAN JUMLAH SOAL YANG HARUS DIBUAT:
${questionTypesText}

MODUS DAN FITUR DIAGNOSTIK KHUSUS:
${specialSettings.length > 0 ? specialSettings.join("\n") : "Tidak ada setelan khusus."}
---

Format output WAJIB berupa JSON utuh yang valid tanpa karakter bungkus aneh di luar format JSON. Skema JSON harus mengikuti struktur berikut:
{
  "kisiKisi": [
    {
      "mataPelajaran": "Nama Mapel",
      "faseKelas": "Fase/Kelas",
      "materi": "Materi/Topik",
      "tujuanPembelajaran": "Tujuan Pembelajaran",
      "indikatorSoal": "Rumusan Indikator Soal",
      "levelKognitif": "C1/C2/C3/C4/C5/C6",
      "bentukSoal": "Pilihan Ganda / Uraian / Isian Singkat dsb",
      "nomorSoal": 1,
      "kunciJawaban": "Kunci atau jawaban ringkas"
    }
  ],
  "soal": [
    {
      "nomor": 1,
      "jenis": "Pilihan Ganda / Isian Singkat / Uraian / dsb",
      "stimulus": "Teks bacaan, dialog, paragraf literasi, narasi studi kasus, atau data numerik yang diletakkan di sebelum pertanyaan. Jika tidak ada stimulus di nomor ini tulis null atau kosong.",
      "pertanyaan": "Kalimat pertanyaan yang jelas",
      "opsi": ["A. pilihan1", "B. pilihan2", "C. pilihan3", "D. pilihan4"], // Berikan null jika bukan Pilihan Ganda/Pilihan Ganda Kompleks
      "panduanVisual": "Instruksi visual atau deskripsi gambar jika modul berbasis gambar aktif atau diperlukan, misalnya [visual: Diagram usus halus manusia bagian duodenum], berikan null jika tidak ada.",
      "bobot": 10 // Bobot nilai default untuk nomor soal ini berdasarkan jenisnya
    }
  ],
  "kunciJawaban": [
    {
      "nomor": 1,
      "jawabanBenar": "Jawaban yang benar, misalnya 'A' untuk pilihan ganda, atau kalimat kunci untuk uraian.",
      "pembahasan": "Penjelasan pedagogis mengapa jawaban tersebut benar dan referensi pembelajarannya.",
      "skor": 10
    }
  ],
  "pedomanPenskoran": "Berikan penjelasan cara guru melakukan rekap nilai keseluruhan, rumus perhitungan nilai akhir, dan bobot tiap bagian."
}

Harap penuhi jumlah soal yang diminta secara presisi sesuai format jenis soal masing-masing. Jangan menghentikan output di tengah jalan. Pastikan soal bervariasi dan tidak duplikat.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          temperature: 0.7
        }
      });

      const responseText = response.text || "{}";
      res.json(JSON.parse(responseText.trim()));
    } catch (error: any) {
      console.error("Kesalahan pembuatan soal AI:", error);
      res.status(500).json({ 
        error: error.message || "Gagal memproses pembuatan soal otomatis." 
      });
    }
  });

  // Serve Vite in development mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server "Generator Soal AI" sedang berjalan di http://localhost:${PORT}`);
  });
}

startServer();
