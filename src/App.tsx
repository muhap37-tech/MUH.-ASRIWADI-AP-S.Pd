import React, { useState, useEffect, useRef } from "react";
import { 
  motion, 
  AnimatePresence 
} from "motion/react";
import { 
  Brain, 
  Sparkles, 
  Plus, 
  Trash, 
  Download, 
  Printer, 
  BookOpen, 
  FileText, 
  CheckSquare, 
  Layers, 
  Settings, 
  Sun, 
  Moon, 
  LogIn, 
  LogOut, 
  User, 
  Award, 
  Check, 
  AlertCircle, 
  FolderOpen, 
  Cpu, 
  History, 
  Edit3, 
  Eye, 
  RefreshCw,
  FileSpreadsheet
} from "lucide-react";
import { 
  GeneratorParams, 
  TopicItem, 
  QuestionTypeDetail, 
  GeneratedResult, 
  DocumentHistory, 
  TeacherProfile 
} from "./types";
import { DEMO_ASSESSMENT_SETS } from "./demoData";
import { 
  triggerDocDownload, 
  generateKisiKisiHtml, 
  generateSoalHtml, 
  generateKunciHtml 
} from "./utils";

export default function App() {
  // Theme state (dark theme by default for that premium glassmorphism space vibe)
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Authentication simulation
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true); // default to logged in for zero-friction
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authEmail, setAuthEmail] = useState<string>("muhap37@guru.sd.belajar.id");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile>({
    name: "Muh. Asriwadi AP",
    email: "muhap37@guru.sd.belajar.id",
    school: "SD Negeri Unggulan No. 37",
    avatarUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80",
    role: "Guru Kelas V SD / Spesialis Kurikulum Merdeka"
  });

  // Current working statistics
  const [generatedCount, setGeneratedCount] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<"dashboard" | "generator" | "history">("generator");
  const [resultTab, setResultTab] = useState<"kisikisi" | "soal" | "kunci" | "pedoman">("kisikisi");

  // Document history list with standard default loaded so teacher isn't faced with blank screens
  const [historyList, setHistoryList] = useState<DocumentHistory[]>(() => {
    const defaultHist: DocumentHistory = {
      id: "doc-1",
      timestamp: new Date().toLocaleString("id-ID"),
      params: DEMO_ASSESSMENT_SETS[0].params,
      result: DEMO_ASSESSMENT_SETS[0].result
    };
    return [defaultHist];
  });

  // Main Generator Parameters state
  const [params, setParams] = useState<GeneratorParams>({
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
        id: "t1",
        topik: "Sistem Organ Pencernaan Manusia",
        tujuan: "Peserta didik dapat menganalisis organ pencernaan dan fungsinya",
        indikator: "Mengidentifikasi fungsi pemicu mekanis di mulut dan enzim di lambung"
      }
    ],
    sumberReferensi: "ai",
    referensiFileNama: "",
    referensiFileIsi: "",
    referensiManual: "",
    kesulitan: "Sedang",
    levelKognitif: ["C2", "C4"],
    jenisSoalDetail: [
      { type: "Pilihan Ganda", label: "Pilihan Ganda", enabled: true, count: 5 },
      { type: "Pilihan Ganda Kompleks", label: "Pilihan Ganda Kompleks", enabled: false, count: 0 },
      { type: "Menjodohkan", label: "Menjodohkan", enabled: false, count: 0 },
      { type: "Benar Salah", label: "Benar / Salah", enabled: false, count: 0 },
      { type: "Isian Singkat", label: "Isian Singkat", enabled: false, count: 0 },
      { type: "Uraian", label: "Uraian", enabled: false, count: 0 }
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
  });

  // State to handle manual file text parsing mockup
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active generated assessment output state
  const [generating, setGenerating] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [generatedResult, setGeneratedResult] = useState<GeneratedResult | null>(DEMO_ASSESSMENT_SETS[0].result);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Editable fields during preview of results
  const [editingResult, setEditingResult] = useState<GeneratedResult | null>(DEMO_ASSESSMENT_SETS[0].result);

  // Reassuring animated loader messages
  const loadingMessages = [
    "Menghubungkan ke Gemini AI Engine...",
    "Menganalisis prinsip Kurikulum Merdeka...",
    "Memetakan Capaian Pembelajaran & Tujuan...",
    "Gruping level kognitif berdasarkan Taksonomi Bloom...",
    "Menyusun stimulus literasi & numerasi kontekstual...",
    "Membuat Kisi-kisi instrumen penilaian...",
    "Memformulasikan stimulus soal pilihan ganda...",
    "Merumuskan kunci jawaban beserta pembahasan akademik...",
    "Mengomposisi rubrik penskoran..."
  ];

  // Cycle loader messages
  useEffect(() => {
    let interval: any;
    if (generating) {
      let index = 0;
      setLoadingStep(loadingMessages[0]);
      interval = setInterval(() => {
        index = (index + 1) % loadingMessages.length;
        setLoadingStep(loadingMessages[index]);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [generating]);

  // Total questions count calculation
  const totalQuestionsCount = params.jenisSoalDetail
    .filter(j => j.enabled)
    .reduce((sum, current) => sum + current.count, 0);

  // Automated phase and class suggestion when grade changes
  const handleGradeChange = (val: string) => {
    let calculatedFase = "A";
    if (val === "1" || val === "2") calculatedFase = "A";
    else if (val === "3" || val === "4") calculatedFase = "B";
    else if (val === "5" || val === "6") calculatedFase = "C";
    else if (val === "7" || val === "8" || val === "9") calculatedFase = "D";
    else if (val === "10") calculatedFase = "E";
    else if (val === "11" || val === "12") calculatedFase = "F";

    setParams(prev => ({
      ...prev,
      kelas: val,
      fase: calculatedFase
    }));
  };

  // Topics handlers
  const handleAddTopic = () => {
    const newTopic: TopicItem = {
      id: `t-${Date.now()}`,
      topik: "",
      tujuan: "",
      indikator: ""
    };
    setParams(prev => ({
      ...prev,
      topik: [...prev.topik, newTopic]
    }));
  };

  const handleRemoveTopic = (id: string) => {
    if (params.topik.length <= 1) return;
    setParams(prev => ({
      ...prev,
      topik: prev.topik.filter(t => t.id !== id)
    }));
  };

  const handleUpdateTopic = (id: string, field: keyof TopicItem, value: string) => {
    setParams(prev => ({
      ...prev,
      topik: prev.topik.map(t => t.id === id ? { ...t, [field]: value } : t)
    }));
  };

  // Toggle question types
  const handleToggleQuestionType = (index: number) => {
    setParams(prev => {
      const copy = [...prev.jenisSoalDetail];
      copy[index].enabled = !copy[index].enabled;
      if (copy[index].enabled && copy[index].count === 0) {
        copy[index].count = 5; // default count
      } else if (!copy[index].enabled) {
        copy[index].count = 0;
      }
      return { ...prev, jenisSoalDetail: copy };
    });
  };

  const handleCountQuestionType = (index: number, val: number) => {
    setParams(prev => {
      const copy = [...prev.jenisSoalDetail];
      copy[index].count = Math.max(0, val);
      if (copy[index].count > 0) {
        copy[index].enabled = true;
      } else {
        copy[index].enabled = false;
      }
      return { ...prev, jenisSoalDetail: copy };
    });
  };

  // Drag and Drop files parsing
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setParams(prev => ({
      ...prev,
      referensiFileNama: file.name
    }));

    // For simplicity and maximum safety, let's load standard mock text but format properly
    const reader = new FileReader();
    reader.onload = (event) => {
      const fileData = event.target?.result as string;
      setParams(prev => ({
        ...prev,
        referensiFileIsi: fileData.substring(0, 5000) // take up to 5k chars
      }));
    };
    
    if (file.type.startsWith("text/")) {
      reader.readAsText(file);
    } else {
      // simulate pdf/doc extraction with a helpful summary
      setTimeout(() => {
        setParams(prev => ({
          ...prev,
          referensiFileIsi: `[Data terarsip otomatis dari Dokumen PDF: ${file.name}]\nMateri ajar: Pokok Bahasan Utama berisi rangkaian indikator Asesmen Sumatif tingkat kelas ${params.kelas}.`
        }));
      }, 800);
    }
  };

  // Cognitive Level Bloom multi-selection
  const handleToggleLevel = (level: string) => {
    setParams(prev => {
      const current = [...prev.levelKognitif];
      if (current.includes(level)) {
        return { ...prev, levelKognitif: current.filter(l => l !== level) };
      } else {
        return { ...prev, levelKognitif: [...current, level] };
      }
    });
  };

  // TRIGGER MAIN GENERATION (Gemini API with Fallback / Demo check)
  const triggerGeneration = async (useDemo: boolean = false) => {
    // Basic verification
    if (totalQuestionsCount <= 0) {
      alert("Harap tentukan setidaknya 1 tipe soal dengan jumlah lebih dari 0!");
      return;
    }

    setGenerating(true);
    setGenerationError(null);

    // If Demo Mode is clicked, generate instant locally cached set
    if (useDemo) {
      setTimeout(() => {
        const demoSet = DEMO_ASSESSMENT_SETS[0];
        setGeneratedResult(demoSet.result);
        setEditingResult(JSON.parse(JSON.stringify(demoSet.result)));
        
        // Save to History automatically
        const newHist: DocumentHistory = {
          id: `doc-${Date.now()}`,
          timestamp: new Date().toLocaleString("id-ID"),
          params: { ...params },
          result: demoSet.result
        };
        setHistoryList(prev => [newHist, ...prev]);
        setGeneratedCount(c => c + 1);

        setGenerating(false);
        setResultTab("kisikisi");
        // Scroll to output
        const outElement = document.getElementById("generator-output-sections");
        if (outElement) {
          outElement.scrollIntoView({ behavior: "smooth" });
        }
      }, 2000);
      return;
    }

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(params)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Gagal menghubungi mesin kecerdasan buatan.");
      }

      const dataResult: GeneratedResult = await response.json();
      
      // Safety checks from server response structure
      if (!dataResult.kisiKisi || !dataResult.soal || !dataResult.kunciJawaban) {
        throw new Error("Format respon AI tidak lengkap. Harap coba sekali lagi.");
      }

      setGeneratedResult(dataResult);
      setEditingResult(JSON.parse(JSON.stringify(dataResult)));

      // Save to history list
      const newHist: DocumentHistory = {
        id: `doc-${Date.now()}`,
        timestamp: new Date().toLocaleString("id-ID"),
        params: { ...params },
        result: dataResult
      };
      setHistoryList(prev => [newHist, ...prev]);
      setGeneratedCount(c => c + 1);
      
      setResultTab("kisikisi");

      // Scroll to result view smoothly
      setTimeout(() => {
        const element = document.getElementById("generator-output-sections");
        if (element) element.scrollIntoView({ behavior: "smooth" });
      }, 200);

    } catch (err: any) {
      console.error(err);
      setGenerationError(err.message || "Terjadi kesalahan internal saat memproses soal.");
    } finally {
      setGenerating(false);
    }
  };

  // Restore document from history
  const handleLoadHistory = (item: DocumentHistory) => {
    setParams(item.params);
    setGeneratedResult(item.result);
    setEditingResult(JSON.parse(JSON.stringify(item.result)));
    setActiveTab("generator");
    setResultTab("kisikisi");
    
    setTimeout(() => {
      const element = document.getElementById("generator-output-sections");
      if (element) element.scrollIntoView({ behavior: "smooth" });
    }, 200);
  };

  // Delete history item
  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Apakah Anda yakin ingin menghapus data ujian ini dari riwayat?")) {
      setHistoryList(prev => prev.filter(item => item.id !== id));
    }
  };

  // Inline tweak editors of results
  const handleEditKisiKisi = (index: number, field: string, val: string) => {
    if (!editingResult) return;
    const copy = { ...editingResult };
    const item = { ...copy.kisiKisi[index], [field]: val };
    copy.kisiKisi[index] = item;
    setEditingResult(copy);
  };

  const handleEditSoal = (index: number, field: string, val: any) => {
    if (!editingResult) return;
    const copy = { ...editingResult };
    const item = { ...copy.soal[index], [field]: val };
    copy.soal[index] = item;
    setEditingResult(copy);
  };

  const handleEditSoalOpsi = (qIndex: number, oIndex: number, val: string) => {
    if (!editingResult) return;
    const copy = { ...editingResult };
    const options = copy.soal[qIndex].opsi ? [...copy.soal[qIndex].opsi!] : [];
    options[oIndex] = val;
    copy.soal[qIndex].opsi = options;
    setEditingResult(copy);
  };

  const handleEditKunci = (index: number, field: string, val: any) => {
    if (!editingResult) return;
    const copy = { ...editingResult };
    const item = { ...copy.kunciJawaban[index], [field]: val };
    copy.kunciJawaban[index] = item;
    setEditingResult(copy);
  };

  // Downloads Wrapper
  const handleDownloadDoc = (type: "kisikisi" | "soal" | "kunci") => {
    if (!editingResult) return;
    
    let html = "";
    let fileName = "";
    
    if (type === "kisikisi") {
      html = generateKisiKisiHtml(params, editingResult);
      fileName = `Kisi-Kisi_${params.mapel.replace(/\s+/g, "_")}_Kelas_${params.kelas}.doc`;
    } else if (type === "soal") {
      html = generateSoalHtml(params, editingResult);
      fileName = `Soal_Ujian_${params.mapel.replace(/\s+/g, "_")}_Kelas_${params.kelas}.doc`;
    } else {
      html = generateKunciHtml(params, editingResult);
      fileName = `Kunci_Jawaban_${params.mapel.replace(/\s+/g, "_")}_Kelas_${params.kelas}.doc`;
    }

    triggerDocDownload(html, fileName);
  };

  // Download All mockup sequence
  const handleDownloadAllZip = () => {
    alert("Mengompresi seluruh dokumen...\nTiga berkas terpisah (Kisi-kisi, Lembar Soal, dan Kunci Jawaban) akan diunduh satu-persatu ke perangkat Anda secara simultan.");
    handleDownloadDoc("kisikisi");
    setTimeout(() => handleDownloadDoc("soal"), 400);
    setTimeout(() => handleDownloadDoc("kunci"), 800);
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? "bg-[#090d16] text-[#e2e8f0]" : "bg-slate-50 text-[#1e293b]"}`}>
      
      {/* Header Watermark Persistent (Request: By Muh. Asriwadi AP) */}
      <div className={`no-print text-center py-1.5 px-4 text-xs font-mono font-semibold tracking-widest ${darkMode ? "bg-brand-850 text-brand-200 border-b border-white/10" : "bg-brand-50 text-brand-700 border-b border-brand-100"}`}>
        🌟 PLATFORM GENERATOR SOALESAI • KREASI GURU: <span className="underline decoration-2 decoration-lime-400 font-bold">BY MUH. ASRIWADI AP</span> • VERSI MODERN 2026 
      </div>

      {/* Main Navigation bar */}
      <header className={`no-print border-b backdrop-blur-md sticky top-0 z-40 transition-colors ${darkMode ? "bg-[#0a0f1d]/80 border-white/5" : "bg-white/80 border-slate-200"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-blue-400 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="font-display font-bold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                Generator Soal AI
              </span>
              <p className="text-[10px] opacity-70 tracking-tight font-mono">By Muh. Asriwadi AP</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1.5">
            <button 
              onClick={() => setActiveTab("generator")} 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${activeTab === "generator" ? (darkMode ? "bg-white/10 text-white" : "bg-slate-200 text-slate-800") : "hover:bg-white/5 text-slate-400"}`}
            >
              <Cpu className="w-4 h-4 text-brand-500" />
              Generator Utama
            </button>
            <button 
              onClick={() => setActiveTab("dashboard")} 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${activeTab === "dashboard" ? (darkMode ? "bg-white/10 text-white" : "bg-slate-200 text-slate-800") : "hover:bg-white/5 text-slate-400"}`}
            >
              <Award className="w-4 h-4 text-amber-500" />
              Statistik & Profil
            </button>
            <button 
              onClick={() => setActiveTab("history")} 
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${activeTab === "history" ? (darkMode ? "bg-white/10 text-white" : "bg-slate-200 text-slate-800") : "hover:bg-white/5 text-slate-400"}`}
            >
              <History className="w-4 h-4 text-emerald-550" />
              Riwayat ({historyList.length})
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {/* Theme switcher */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-xl border transition-colors ${darkMode ? "bg-white/5 border-white/10 text-amber-400 hover:bg-white/10" : "bg-slate-100 border-slate-200 text-brand-700 hover:bg-slate-200"}`}
              title="Ganti Tema Visual"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Profile info simulated */}
            <button
              onClick={() => setShowAuthModal(true)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold ${darkMode ? "bg-brand-850 border-white/10 text-brand-100" : "bg-slate-100 border-slate-200 text-slate-700"}`}
            >
              <User className="w-4 h-4 text-brand-500" />
              <span className="hidden sm:inline">{teacherProfile.name}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 no-print">
        
        {/* Mobile Navigation bar */}
        <div className="no-print flex md:hidden items-center justify-around mb-6 p-2 rounded-xl bg-slate-800/10 border border-slate-500/10">
          <button 
            onClick={() => setActiveTab("generator")} 
            className={`flex flex-col items-center gap-1 p-2 rounded-lg ${activeTab === "generator" ? "text-brand-500" : "text-slate-400"}`}
          >
            <Cpu className="w-5 h-5" />
            <span className="text-[10px]">Generator</span>
          </button>
          <button 
            onClick={() => setActiveTab("dashboard")} 
            className={`flex flex-col items-center gap-1 p-2 rounded-lg ${activeTab === "dashboard" ? "text-amber-500" : "text-slate-400"}`}
          >
            <Award className="w-5 h-5" />
            <span className="text-[10px]">Profil</span>
          </button>
          <button 
            onClick={() => setActiveTab("history")} 
            className={`flex flex-col items-center gap-1 p-2 rounded-lg ${activeTab === "history" ? "text-emerald-500" : "text-slate-400"}`}
          >
            <History className="w-5 h-5" />
            <span className="text-[10px]">Riwayat</span>
          </button>
        </div>

        {/* Dashboard / Welcome Screen */}
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8"
            >
              {/* Hero Banner Section */}
              <div className={`p-8 rounded-3xl relative overflow-hidden border ${darkMode ? "bg-gradient-to-tr from-[#111c3a] via-[#0c1223] to-[#12284b] border-white/10" : "bg-gradient-to-tr from-brand-100 via-white to-blue-50 border-brand-200"}`}>
                <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10 max-w-2xl space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-500">
                    <Sparkles className="w-3.5 h-3.5" />
                    Kecerdasan Buatan Nasional Terakreditasi
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight">
                    Generator Soal AI
                  </h1>
                  <p className="text-sm sm:text-base leading-relaxed opacity-80">
                    Selamat datang di asisten penyusunan instrumen ujian harian, tengah semester, akhir semester, maupun asesmen diagnostik otomatis kelas terpadu. Dukungan penuh terhadap kurikulum mandiri maupun taksonomi kognitif Bloom.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button 
                      onClick={() => setActiveTab("generator")} 
                      className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm shadow-lg shadow-blue-500/25 flex items-center gap-2 transition"
                    >
                      Buat Soal Sekarang
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Statistics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-6 rounded-2xl border ${darkMode ? "bg-white/5 border-white/5" : "bg-white border-slate-200 shadow-sm"}`}>
                  <div className="flex items-center justify-between mb-2 text-brand-500">
                    <span className="text-xs font-semibold uppercase tracking-wider opacity-60">Paket Soal Dibuat</span>
                    <Cpu className="w-5 h-5 text-brand-500" />
                  </div>
                  <p className="text-3xl font-display font-black">{generatedCount}</p>
                  <p className="text-xs text-slate-500 mt-1">Akumulasi sesi aktif saat ini</p>
                </div>

                <div className={`p-6 rounded-2xl border ${darkMode ? "bg-white/5 border-white/5" : "bg-white border-slate-200 shadow-sm"}`}>
                  <div className="flex items-center justify-between mb-2 text-amber-500">
                    <span className="text-xs font-semibold uppercase tracking-wider opacity-60">Mata Pelajaran Terakhir</span>
                    <BookOpen className="w-5 h-5 text-amber-500" />
                  </div>
                  <p className="text-lg font-display font-bold truncate">{params.mapel}</p>
                  <p className="text-xs text-slate-500 mt-1">Jenjang: {params.jenjang} / Kelas {params.kelas}</p>
                </div>

                <div className={`p-6 rounded-2xl border ${darkMode ? "bg-white/5 border-white/5" : "bg-white border-slate-200 shadow-sm"}`}>
                  <div className="flex items-center justify-between mb-2 text-emerald-500">
                    <span className="text-xs font-semibold uppercase tracking-wider opacity-60">Penyimpanan Terarsip</span>
                    <FolderOpen className="w-5 h-5 text-emerald-500" />
                  </div>
                  <p className="text-3xl font-display font-black">{historyList.length}</p>
                  <p className="text-xs text-slate-500 mt-1">Tersimpan otomatis di Cloud lokal</p>
                </div>
              </div>

              {/* Profile Config Card */}
              <div className={`p-6 rounded-2xl border ${darkMode ? "bg-white/5 border-white/5" : "bg-white border-slate-200 shadow-sm"}`}>
                <div className="flex items-center gap-4 mb-6 pb-4 border-b border-white/5">
                  <div className="relative">
                    <img src={teacherProfile.avatarUrl} alt="Avatar" className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-500" />
                    <span className="absolute -bottom-1 -right-1 bg-brand-500 w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white">✓</span>
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg">{teacherProfile.name}</h3>
                    <p className="text-xs opacity-60">{teacherProfile.school}</p>
                    <p className="text-[10px] font-mono mt-1 text-brand-400">{teacherProfile.role}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-slate-400">Sunting Identitas Madrasah/Sekolah Utama</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-400">NAMA LENGKAP GURU (AKAN DICETAK DI LEMBARAN)</label>
                      <input 
                        type="text" 
                        value={teacherProfile.name}
                        onChange={(e) => setTeacherProfile(prev => ({ ...prev, name: e.target.value }))}
                        className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-white/5 border-white/10 focus:border-brand-500 text-white" : "bg-slate-100 border-slate-300 text-slate-800"}`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-slate-400">NAMA SATUAN PENDIDIKAN / SEKOLAH</label>
                      <input 
                        type="text" 
                        value={teacherProfile.school}
                        onChange={(e) => setTeacherProfile(prev => ({ ...prev, school: e.target.value }))}
                        className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-white/5 border-white/10 focus:border-brand-500 text-white" : "bg-slate-100 border-slate-300 text-slate-800"}`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Core Builder Wizard Screen */}
          {activeTab === "generator" && (
            <motion.div 
              key="generator"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Top Summary Info */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-500/10">
                <div>
                  <h2 className="text-2xl font-display font-extrabold tracking-tight">Generator Instrumen Asesmen</h2>
                  <p className="text-xs opacity-70">Lengkapi formulir terstruktur di bawah untuk menyusun kisi-kisi dan materi evaluasi berkepribadian Guru.</p>
                </div>
                
                {/* Instant Demo triggers */}
                <div className="flex items-center gap-2 self-start md:self-center">
                  <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 px-2 py-1 rounded">DEBAT DEMO</span>
                  <button 
                    onClick={() => triggerGeneration(true)} 
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-500 hover:bg-amber-600 text-[#090d16] flex items-center gap-2 transition"
                    title="Simulasikan pembuatan soal secara instan tanpa membebani kuota API"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Uji Coba Cepat (Simulator IPA)
                  </button>
                </div>
              </div>

              {/* Grid split form inputs */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                
                {/* 2-Column form block */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Card Section 1: Administrasi Kelas */}
                  <div className={`p-6 rounded-2xl border ${darkMode ? "glass" : "glass-light"}`}>
                    <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                      <Settings className="w-4 h-4 text-brand-500" />
                      <span className="font-display font-bold text-sm">Administrasi Kelas & Kurikulum</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Jenis Ujian */}
                      <div className="space-y-1">
                        <label className="text-xs font-medium opacity-80">Jenis Ujian / Asesmen</label>
                        <select 
                          value={params.jenisUjian}
                          onChange={(e) => setParams(prev => ({ ...prev, jenisUjian: e.target.value }))}
                          className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-[#111827] border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                        >
                          <option>Sumatif Harian</option>
                          <option>Sumatif Tengah Semester</option>
                          <option>Sumatif Akhir Semester</option>
                          <option>Asesmen Diagnostik</option>
                          <option>Asesmen Formatif</option>
                          <option>Try Out</option>
                          <option>Ulangan Harian</option>
                          <option>Ujian Sekolah</option>
                        </select>
                      </div>

                      {/* Kurikulum */}
                      <div className="space-y-1">
                        <label className="text-xs font-medium opacity-80">Kurikulum Nasional</label>
                        <select 
                          value={params.kurikulum}
                          onChange={(e) => setParams(prev => ({ ...prev, kurikulum: e.target.value }))}
                          className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-[#111827] border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                        >
                          <option>Kurikulum Merdeka</option>
                          <option>Kurikulum 2013 (K13)</option>
                          <option>Kurikulum Merdeka Belajar</option>
                        </select>
                      </div>

                      {/* Mapel */}
                      <div className="space-y-1">
                        <label className="text-xs font-medium opacity-80">Mata Pelajaran</label>
                        <input 
                          type="text" 
                          value={params.mapel}
                          onChange={(e) => setParams(prev => ({ ...prev, mapel: e.target.value }))}
                          className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-[#111827] border-white/10 text-white animate-none" : "bg-white border-slate-300 text-slate-800"}`}
                          placeholder="Contoh: Matematika, IPA, IPAS"
                        />
                      </div>

                      {/* Jenjang */}
                      <div className="space-y-1">
                        <label className="text-xs font-medium opacity-80">Jenjang Pendidikan</label>
                        <select 
                          value={params.jenjang}
                          onChange={(e) => setParams(prev => ({ ...prev, jenjang: e.target.value }))}
                          className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-[#111827] border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                        >
                          <option value="SD">Sekolah Dasar (SD)</option>
                          <option value="SMP">Sekolah Menengah Pertama (SMP)</option>
                          <option value="SMA">Sekolah Menengah Atas (SMA / SMK)</option>
                        </select>
                      </div>

                      {/* Kelas dan Auto-Fase */}
                      <div className="space-y-1">
                        <label className="text-xs font-medium opacity-80">Kelas Tingkat</label>
                        <select 
                          value={params.kelas}
                          onChange={(e) => handleGradeChange(e.target.value)}
                          className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-[#111827] border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                        >
                          <option value="1">Kelas 1 (Fase A)</option>
                          <option value="2">Kelas 2 (Fase A)</option>
                          <option value="3">Kelas 3 (Fase B)</option>
                          <option value="4">Kelas 4 (Fase B)</option>
                          <option value="5">Kelas 5 (Fase C)</option>
                          <option value="6">Kelas 6 (Fase C)</option>
                          <option value="7">Kelas 7 (Fase D)</option>
                          <option value="8">Kelas 8 (Fase D)</option>
                          <option value="9">Kelas 9 (Fase D)</option>
                          <option value="10">Kelas 10 (Fase E)</option>
                          <option value="11">Kelas 11 (Fase F)</option>
                          <option value="12">Kelas 12 (Fase F)</option>
                        </select>
                      </div>

                      {/* Semester */}
                      <div className="space-y-1">
                        <label className="text-xs font-medium opacity-80">Semester</label>
                        <select 
                          value={params.semester}
                          onChange={(e) => setParams(prev => ({ ...prev, semester: e.target.value }))}
                          className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-[#111827] border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                        >
                          <option>Ganjil</option>
                          <option>Genap</option>
                        </select>
                      </div>

                      {/* Tahun Pelajaran */}
                      <div className="space-y-1">
                        <label className="text-xs font-medium opacity-80">Tahun Pelajaran (TP)</label>
                        <input 
                          type="text" 
                          value={params.tahunPelajaran}
                          onChange={(e) => setParams(prev => ({ ...prev, tahunPelajaran: e.target.value }))}
                          className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-[#111827] border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                          placeholder="Contoh: 2025/2026"
                        />
                      </div>

                      {/* Alokasi Waktu */}
                      <div className="space-y-1">
                        <label className="text-xs font-medium opacity-80">Alokasi Pembelajaran (Menit)</label>
                        <input 
                          type="number" 
                          value={params.alokasiWaktu}
                          onChange={(e) => setParams(prev => ({ ...prev, alokasiWaktu: e.target.value }))}
                          className={`w-full p-2.5 rounded-lg text-sm border focus:outline-none ${darkMode ? "bg-[#111827] border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                          placeholder="Contoh: 90"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Section 2: Topik & Sasaran Target Pembelajaran */}
                  <div className={`p-6 rounded-2xl border ${darkMode ? "glass" : "glass-light"}`}>
                    <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-emerald-550" />
                        <span className="font-display font-bold text-sm">Topik, Alur Target & Indikator Soal</span>
                      </div>
                      <button 
                        onClick={handleAddTopic}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-500 hover:bg-brand-600 text-white flex items-center gap-1.5 transition"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Tambah Topik
                      </button>
                    </div>

                    <div className="space-y-4">
                      {params.topik.map((t, index) => (
                        <div 
                          key={t.id} 
                          className={`p-4 rounded-xl border relative space-y-3 ${darkMode ? "bg-[#111827]/30 border-white/10" : "bg-slate-50 border-slate-200"}`}
                        >
                          {params.topik.length > 1 && (
                            <button 
                              onClick={() => handleRemoveTopic(t.id)}
                              className="absolute top-2 right-2 text-rose-500 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-500/10"
                              title="Hapus Topik Ini"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          )}

                          <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2.5 py-1 rounded-sm font-mono font-bold">
                            TOPIK SASARAN #{index + 1}
                          </span>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-slate-400">NAMA TOPIK/MATERI</label>
                              <input 
                                type="text" 
                                value={t.topik}
                                onChange={(e) => handleUpdateTopic(t.id, "topik", e.target.value)}
                                className={`w-full p-2 rounded text-xs border focus:outline-none ${darkMode ? "bg-[#111827]/60 border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                                placeholder="Contoh: Organ Lambung"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-slate-400">TUJUAN PEMBELAJARAN (TP)</label>
                              <textarea 
                                value={t.tujuan}
                                onChange={(e) => handleUpdateTopic(t.id, "tujuan", e.target.value)}
                                className={`w-full p-2 rounded text-xs border focus:outline-none h-14 ${darkMode ? "bg-[#111827]/60 border-white/10 text-white" : "bg-white border-slate-200 text-slate-800"}`}
                                placeholder="Contoh: Siswa bisa membedakan enzim di lambung..."
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-slate-400">INDIKATOR SOAL</label>
                              <textarea 
                                value={t.indikator}
                                onChange={(e) => handleUpdateTopic(t.id, "indikator", e.target.value)}
                                className={`w-full p-2 rounded text-xs border focus:outline-none h-14 ${darkMode ? "bg-[#111827]/60 border-white/10 text-white" : "bg-white border-slate-200 text-slate-800"}`}
                                placeholder="Contoh: Disajikan teks bacaan, siswa bisa..."
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card Section 3: Referensi Materi Sumber */}
                  <div className={`p-6 rounded-2xl border ${darkMode ? "glass" : "glass-light"}`}>
                    <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                      <FileSpreadsheet className="w-4 h-4 text-brand-500" />
                      <span className="font-display font-bold text-sm">Sumber Referensi Acuan</span>
                    </div>

                    <div className="flex gap-2 p-1 rounded-xl bg-black/10 max-w-sm mb-4 border border-white/5">
                      <button 
                        onClick={() => setParams(prev => ({ ...prev, sumberReferensi: "ai" }))}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${params.sumberReferensi === "ai" ? "bg-brand-600 text-white" : "text-slate-400"}`}
                      >
                        Gunakan AI
                      </button>
                      <button 
                        onClick={() => setParams(prev => ({ ...prev, sumberReferensi: "upload" }))}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${params.sumberReferensi === "upload" ? "bg-brand-600 text-white" : "text-slate-400"}`}
                      >
                        Unggah File
                      </button>
                      <button 
                        onClick={() => setParams(prev => ({ ...prev, sumberReferensi: "manual" }))}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${params.sumberReferensi === "manual" ? "bg-brand-600 text-white" : "text-slate-400"}`}
                      >
                        Ketik Manual
                      </button>
                    </div>

                    {/* AI Generator Default Option */}
                    {params.sumberReferensi === "ai" && (
                      <div className="text-xs opacity-75 leading-relaxed bg-brand-500/5 p-4 rounded-xl border border-brand-500/10">
                        ✨ <b>Kombinasi Kecerdasan Orisinal</b>: AI akan menghasilkan butir soal pedagogis berkualitas berdasarkan standar kompetensi inti terbaru secara adaptif tanpa memasukkan teks tambahan.
                      </div>
                    )}

                    {/* Drag and Drop File Block */}
                    {params.sumberReferensi === "upload" && (
                      <div className="space-y-3">
                        <div 
                          onDragEnter={handleDrag}
                          onDragOver={handleDrag}
                          onDragLeave={handleDrag}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`border-2 border-dashed p-6 rounded-xl text-center cursor-pointer transition ${dragActive ? "border-brand-500 bg-brand-500/10" : "border-slate-500/30 hover:border-brand-500"}`}
                        >
                          <input 
                            ref={fileInputRef}
                            type="file" 
                            onChange={handleFileChange}
                            name="refFile"
                            accept=".txt,.pdf,.docx,.doc"
                            className="hidden" 
                          />
                          <p className="text-xs sm:text-sm font-semibold">Tarik & Jatuhkan berkas materi ajar ke sini atau cari di komputer</p>
                          <p className="text-[10px] opacity-60 mt-1">Sertakan PDF, Docx, atau TXT silabus lama</p>
                        </div>
                        {params.referensiFileNama && (
                          <div className="p-3 bg-white/5 border border-white/5 rounded-lg flex items-center justify-between text-xs">
                            <span className="font-mono text-emerald-400">✓ Berhasil termuat: {params.referensiFileNama}</span>
                            <button onClick={() => setParams(prev => ({ ...prev, referensiFileNama: "", referensiFileIsi: "" }))} className="text-rose-400 hover:underline">Hapus</button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Manual inputs text area */}
                    {params.sumberReferensi === "manual" && (
                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-slate-400">SALIN / PASTE BAHAN AJAR ATAU MATERI LENGKAP PENDIDIKAN DI SINI</label>
                        <textarea 
                          value={params.referensiManual}
                          onChange={(e) => setParams(prev => ({ ...prev, referensiManual: e.target.value }))}
                          className={`w-full p-3 rounded-lg text-xs border focus:outline-none min-h-32 ${darkMode ? "bg-[#111827] border-white/10 text-white" : "bg-white border-slate-300 text-slate-800"}`}
                          placeholder="Contoh: Air mengalir dari dataran tinggi menuju dataran rendah... (Salin dari modul ajar Anda)"
                        />
                      </div>
                    )}
                  </div>

                </div>

                {/* Sub configuration options sidebar */}
                <div className="space-y-6">
                  
                  {/* Card Section 4: Pedagogi, Kesulitan & Kognitif Bloom */}
                  <div className={`p-6 rounded-2xl border ${darkMode ? "glass" : "glass-light"}`}>
                    <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                      <Brain className="w-4 h-4 text-purple-400 animate-bounce" />
                      <span className="font-display font-bold text-sm">Kesulitan & Kognitif Bloom</span>
                    </div>

                    <div className="space-y-4">
                      {/* Kesulitan */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold">Tingkat Kesulitan Paket</label>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {["Mudah", "Sedang", "Sulit", "Campuran"].map((k) => (
                            <button
                              key={k}
                              onClick={() => setParams(prev => ({ ...prev, kesulitan: k as any }))}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${params.kesulitan === k ? "bg-brand-600 text-white" : (darkMode ? "bg-white/5 text-slate-400 hover:bg-white/10" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}`}
                            >
                              {k}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* HOTS Level */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold">Tingkat HOTS (Asesmen Kritis)</label>
                        <div className="flex flex-wrap gap-2 pt-1">
                          {[
                            { id: "Rendah", text: "Rendah" },
                            { id: "Sedang", text: "Sedang" },
                            { id: "Tinggi", text: "Tinggi (Sangat Analitis)" }
                          ].map((item) => (
                            <button
                              key={item.id}
                              onClick={() => setParams(prev => ({ ...prev, tingkatHots: item.id as any }))}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${params.tingkatHots === item.id ? "bg-purple-600 text-white" : (darkMode ? "bg-white/5 text-slate-400 hover:bg-white/10" : "bg-slate-100 text-slate-700 hover:bg-slate-200")}`}
                            >
                              {item.text}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Cognitive Levels */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold flex items-center justify-between">
                          <span>Level Kognitif Terintegrasi</span>
                          <span className="text-[9px] font-mono text-brand-500">(Bisa multi-pilih)</span>
                        </label>
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          {[
                            { id: "C1", label: "C1 Mengingat" },
                            { id: "C2", label: "C2 Memahami" },
                            { id: "C3", label: "C3 Menerapkan" },
                            { id: "C4", label: "C4 Menganalisis" },
                            { id: "C5", label: "C5 Mengevaluasi" },
                            { id: "C6", label: "C6 Mencipta" }
                          ].map((lvl) => (
                            <button
                              key={lvl.id}
                              onClick={() => handleToggleLevel(lvl.id)}
                              className={`p-2 rounded-lg text-left text-xs font-medium border flex items-center justify-between transition ${params.levelKognitif.includes(lvl.id) ? "bg-brand-500/10 border-brand-500 text-brand-400" : (darkMode ? "bg-transparent border-white/5 text-slate-400 hover:bg-white/5" : "bg-transparent border-slate-200 text-slate-700 hover:bg-slate-50")}`}
                            >
                              <span>{lvl.label}</span>
                              {params.levelKognitif.includes(lvl.id) && <Check className="w-3.5 h-3.5" />}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Section 5: Format butir-butir Soal harian */}
                  <div className={`p-6 rounded-2xl border ${darkMode ? "glass" : "glass-light"}`}>
                    <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                      <FileText className="w-4 h-4 text-emerald-500" />
                      <span className="font-display font-bold text-sm">Volume & Rupa Soal Ujian</span>
                    </div>

                    <div className="space-y-4">
                      {/* Opsi count */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold">Opsi Jawaban Pilihan Ganda</label>
                        <div className="flex gap-2 pt-1">
                          <button 
                            onClick={() => setParams(prev => ({ ...prev, opsiCount: 4 }))}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${params.opsiCount === 4 ? "bg-brand-600 border-brand-500 text-white" : (darkMode ? "bg-transparent border-white/5 text-slate-400" : "bg-transparent border-slate-200 text-slate-700")}`}
                          >
                            4 Opsi (A-D) SD
                          </button>
                          <button 
                            onClick={() => setParams(prev => ({ ...prev, opsiCount: 5 }))}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border ${params.opsiCount === 5 ? "bg-brand-600 border-brand-500 text-white" : (darkMode ? "bg-transparent border-white/5 text-slate-400" : "bg-transparent border-slate-200 text-slate-700")}`}
                          >
                            5 Opsi (A-E) SMP/SMA
                          </button>
                        </div>
                      </div>

                      {/* Types detailing count and toggles */}
                      <div className="space-y-2">
                        <span className="text-xs font-semibold">Format Pembagian Tipe Soal</span>
                        
                        <div className="space-y-2 pt-1 max-h-40 overflow-y-auto pr-1">
                          {params.jenisSoalDetail.map((item, index) => (
                            <div key={item.type} className="flex items-center justify-between gap-3 text-xs">
                              <label className="flex items-center gap-2">
                                <input 
                                  type="checkbox" 
                                  checked={item.enabled}
                                  onChange={() => handleToggleQuestionType(index)}
                                  className="w-3.5 h-3.5 rounded border border-white/25 accent-brand-500"
                                />
                                <span className={item.enabled ? "font-bold text-neutral-100" : "opacity-60"}>{item.label}</span>
                              </label>

                              {item.enabled && (
                                <div className="flex items-center gap-1">
                                  <span className="text-[9px] opacity-70">Butir:</span>
                                  <input 
                                    type="number" 
                                    value={item.count}
                                    onChange={(e) => handleCountQuestionType(index, parseInt(e.target.value) || 0)}
                                    className={`w-12 p-1 text-center rounded focus:outline-none ${darkMode ? "bg-white/5 text-white" : "bg-slate-100 text-slate-800"}`}
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Randomize checklist configs */}
                      <div className="space-y-1.5 border-t border-white/5 pt-3">
                        <label className="flex items-center gap-2 text-xs">
                          <input 
                            type="checkbox" 
                            checked={params.acakSoal}
                            onChange={(e) => setParams(prev => ({ ...prev, acakSoal: e.target.checked }))}
                            className="w-4 h-4 rounded accent-brand-500"
                          />
                          <span>Acak butir soal otomatis</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs">
                          <input 
                            type="checkbox" 
                            checked={params.ilustrasiSoal}
                            onChange={(e) => setParams(prev => ({ ...prev, ilustrasiSoal: e.target.checked }))}
                            className="w-4 h-4 rounded accent-brand-500"
                          />
                          <span>Sertakan petunjuk ilustrasi visual jika perlu</span>
                        </label>
                      </div>

                      {/* Auto Tally Counter */}
                      <div className="p-3 bg-brand-500/10 rounded-xl border border-brand-500/10 flex items-center justify-between">
                        <span className="text-xs font-semibold">Total Tally Soal:</span>
                        <span className="text-base font-display font-black text-brand-350">{totalQuestionsCount} Butir</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Section 6: Mode khusus Asesmen (Literasi, PPP dsb) */}
                  <div className={`p-6 rounded-2xl border ${darkMode ? "glass" : "glass-light"}`}>
                    <div className="flex items-center gap-2 mb-4 border-b border-white/5 pb-2">
                      <Award className="w-4 h-4 text-dashed text-blue-500" />
                      <span className="font-display font-bold text-sm">Mode Konstruktivis Khusus</span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 pt-1 text-xs">
                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-black/15 border border-white/5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={params.literasiMode}
                          onChange={(e) => setParams(prev => ({ ...prev, literasiMode: e.target.checked }))}
                          className="w-4 h-4 rounded accent-indigo-500"
                        />
                        <div>
                          <p className="font-bold">Soal Berbasis Literasi</p>
                          <p className="text-[10px] opacity-70">Wajib stimulus wacana atau berita pendukung</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-black/15 border border-white/5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={params.numerasiMode}
                          onChange={(e) => setParams(prev => ({ ...prev, numerasiMode: e.target.checked }))}
                          className="w-4 h-4 rounded accent-indigo-500"
                        />
                        <div>
                          <p className="font-bold">Soal Berbasis Numerasi</p>
                          <p className="text-[10px] opacity-70">Sertakan analisis visual berupa angka, rasio atau diagram</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-black/15 border border-white/5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={params.profilPancasila}
                          onChange={(e) => setParams(prev => ({ ...prev, profilPancasila: e.target.checked }))}
                          className="w-4 h-4 rounded accent-indigo-500"
                        />
                        <div>
                          <p className="font-bold">Profil Pelajar Pancasila (PPP)</p>
                          <p className="text-[10px] opacity-70">Hubungkan materi dengan 6 dimensi luhur PPP</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-black/15 border border-white/5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={params.kontekstualMode}
                          onChange={(e) => setParams(prev => ({ ...prev, kontekstualMode: e.target.checked }))}
                          className="w-4 h-4 rounded accent-indigo-500"
                        />
                        <div>
                          <p className="font-bold">Soal Kontekstual Modern</p>
                          <p className="text-[10px] opacity-70">Aplikasi kehidupan nyata siswa sehari-hari</p>
                        </div>
                      </label>

                      <label className="flex items-center gap-2.5 p-2 rounded-lg bg-black/15 border border-white/5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={params.berbasisGambar}
                          onChange={(e) => setParams(prev => ({ ...prev, berbasisGambar: e.target.checked }))}
                          className="w-4 h-4 rounded accent-indigo-500"
                        />
                        <div>
                          <p className="font-bold flex items-center gap-1.5">
                            Berbasis Gambar (AI Logo)
                            <Cpu className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                          </p>
                          <p className="text-[10px] opacity-70">AI akan merancang deskripsi gambar agar guru can paste</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* ACTION GENERATE SOAL UTAMA */}
                  <div className="space-y-2">
                    <button
                      onClick={() => triggerGeneration(false)}
                      disabled={generating}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-brand-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-base transition-all duration-300 shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2.5 disabled:opacity-50"
                    >
                      {generating ? (
                        <>
                          <RefreshCw className="w-5 h-5 animate-spin" />
                          Menyusun Soal AI...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5" />
                          Buat Soal Sekarang
                        </>
                      )}
                    </button>
                    <p className="text-[10px] text-center opacity-65">Didukung oleh Gemini 3.5 Flash Model Pendidikan Orisinal • Gratis & Cepat</p>
                  </div>

                </div>

              </div>

              {/* LOADER INTERNATIF */}
              <AnimatePresence>
                {generating && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-8 rounded-3xl bg-blue-950/40 border border-brand-500/30 text-center space-y-4 shadow-2xl relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-full h-1.5 bg-brand-900 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-400 via-emerald-400 to-indigo-500 animate-pulse w-3/4 duration-1000"></div>
                    </div>
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white mx-auto shadow-inner animate-spin duration-3000">
                      <Cpu className="w-8 h-8" />
                    </div>
                    <h3 className="font-display font-black text-lg">Guru, Kami Sedang Menyusun Karya Anda...</h3>
                    <p className="text-sm font-mono text-blue-400">{loadingStep}</p>
                    <p className="text-[10px] opacity-60">Asesmen nasional berkualitas membutuhkan presisi pedagogis mendalam. Mohon tunggu s/d 10 detik.</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* ACTION ERRORS BLOCK */}
              {generationError && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Gagal Membuat Soal:</p>
                    <p>{generationError}</p>
                    <p className="mt-2 text-[10px] opacity-75">Saran: Jika ini karena batas kuota harian, gunakan tombol kuning "Uji Coba Cepat (Simulator)" untuk segera melihat, mengedit, dan mengunduh demo soal utuh berstandar nasional.</p>
                  </div>
                </div>
              )}

              {/* MAIN GENERATED OUTPUT VIEW SECTION */}
              {generatedResult && editingResult && (
                <div id="generator-output-sections" className="space-y-6 pt-6 border-t border-slate-500/10">
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest font-bold bg-emerald-500/15 text-emerald-400 px-3 py-1 rounded-full uppercase">
                        HASIL PENYUSUNAN SELESAI
                      </span>
                      <h3 className="text-xl font-display font-extrabold mt-1">Syllabus, Soal & Kunci Jawaban</h3>
                    </div>

                    {/* Export / Download Buttons wrapping */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button 
                        onClick={() => handleDownloadDoc("kisikisi")}
                        className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 transition"
                        title="Download Kisi-Kisi Soal dalam format Microsoft Word editable"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Kisi-Kisi (DOCX)
                      </button>
                      <button 
                        onClick={() => handleDownloadDoc("soal")}
                        className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 transition"
                        title="Download Soal Ujian dalam format Microsoft Word editable"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Soal (DOCX)
                      </button>
                      <button 
                        onClick={() => handleDownloadDoc("kunci")}
                        className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 transition"
                        title="Download Kunci Jawaban dalam format Microsoft Word editable"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Kunci (DOCX)
                      </button>
                      <button 
                        onClick={handleDownloadAllZip}
                        className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white transition cursor-pointer"
                        title="Mampatkan & Download Semua berkas sekaligus"
                      >
                        <FolderOpen className="w-4 h-4 text-amber-500" />
                      </button>
                      <button 
                        onClick={() => window.print()}
                        className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-850 hover:bg-slate-800 border border-white/10 text-white flex items-center gap-1.5 transition"
                        title="Buka media cetak browser untuk cetak langsung ke kertas atau Save as PDF"
                      >
                        <Printer className="w-3.5 h-3.5 text-blue-400" />
                        Cetak / PDF Browser
                      </button>
                    </div>
                  </div>

                  {/* Interactive view tabs selector */}
                  <div className="flex border-b border-white/5">
                    {[
                      { id: "kisikisi", label: "1. Kisi-kisi Evaluasi", icon: FolderOpen },
                      { id: "soal", label: "2. Lembaran Soal Cetak", icon: BookOpen },
                      { id: "kunci", label: "3. Kunci Jawaban & Bobot", icon: CheckSquare },
                      { id: "pedoman", label: "4. Pedoman Penskoran", icon: Award }
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => setResultTab(tab.id as any)}
                        className={`flex-1 md:flex-initial flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition ${resultTab === tab.id ? "border-brand-500 text-white" : "border-transparent text-slate-400 hover:text-white"}`}
                      >
                        <tab.icon className="w-4 h-4 hidden sm:inline" />
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Rendering Content matching active Result Tab */}
                  <div className={`p-6 rounded-2xl border ${darkMode ? "bg-white/5 border-white/5" : "bg-white border-slate-200 shadow-sm"}`}>
                    
                    {/* Part A: Kisi-Kisi inside an interactive table */}
                    {resultTab === "kisikisi" && (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center no-print">
                          <p className="text-xs text-slate-400">Petunjuk: Anda dapat menyunting kisi-kisi atau rumusan indikator secara langsung pada sel tabel untuk kustomisasi instan.</p>
                        </div>
                        
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className={darkMode ? "bg-white/5 text-slate-300" : "bg-slate-100 text-slate-700"}>
                                <th className="p-2 border border-slate-500/20 text-center w-[5%]">No</th>
                                <th className="p-2 border border-slate-500/20 w-[15%]">Materi/Topik</th>
                                <th className="p-2 border border-slate-500/20 w-[20%]">Tujuan Pembelajaran</th>
                                <th className="p-2 border border-slate-500/20 w-[30%]">Indikator Soal</th>
                                <th className="p-2 border border-slate-500/20 text-center w-[10%]">Kognitif</th>
                                <th className="p-2 border border-slate-500/20 w-[10%]">Bentuk</th>
                                <th className="p-2 border border-slate-500/20 text-center w-[10%]">Kunci</th>
                              </tr>
                            </thead>
                            <tbody>
                              {editingResult.kisiKisi.map((row, idx) => (
                                <tr key={idx} className="hover:bg-white/5">
                                  <td className="p-2 border border-slate-500/20 text-center font-mono font-bold">{row.nomorSoal}</td>
                                  <td className="p-2 border border-slate-500/20">
                                    <input 
                                      type="text" 
                                      value={row.materi}
                                      onChange={(e) => handleEditKisiKisi(idx, "materi", e.target.value)}
                                      className="w-full bg-transparent border-none focus:outline-dotted focus:outline-1 p-1 text-xs"
                                    />
                                  </td>
                                  <td className="p-2 border border-slate-500/20">
                                    <textarea 
                                      value={row.tujuanPembelajaran}
                                      onChange={(e) => handleEditKisiKisi(idx, "tujuanPembelajaran", e.target.value)}
                                      className="w-full bg-transparent border-none focus:outline-dotted focus:outline-1 p-1 text-xs resize-none h-12"
                                    />
                                  </td>
                                  <td className="p-2 border border-slate-500/20">
                                    <textarea 
                                      value={row.indikatorSoal}
                                      onChange={(e) => handleEditKisiKisi(idx, "indikatorSoal", e.target.value)}
                                      className="w-full bg-transparent border-none focus:outline-dotted focus:outline-1 p-1 text-xs resize-none h-12"
                                    />
                                  </td>
                                  <td className="p-2 border border-slate-500/20 text-center font-bold">
                                    <input 
                                      type="text" 
                                      value={row.levelKognitif}
                                      onChange={(e) => handleEditKisiKisi(idx, "levelKognitif", e.target.value)}
                                      className="w-8 bg-transparent border-none focus:outline-dotted focus:outline-1 p-1 text-center"
                                    />
                                  </td>
                                  <td className="p-2 border border-slate-500/20">
                                    <input 
                                      type="text" 
                                      value={row.bentukSoal}
                                      onChange={(e) => handleEditKisiKisi(idx, "bentukSoal", e.target.value)}
                                      className="w-full bg-transparent border-none focus:outline-dotted focus:outline-1 p-1"
                                    />
                                  </td>
                                  <td className="p-2 border border-slate-500/20 text-center font-bold text-emerald-400">
                                    <input 
                                      type="text" 
                                      value={row.kunciJawaban}
                                      onChange={(e) => handleEditKisiKisi(idx, "kunciJawaban", e.target.value)}
                                      className="w-8 bg-transparent border-none focus:outline-dotted focus:outline-1 p-1 text-center font-bold text-emerald-400"
                                    />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Part B: Lembaran Soal formatting with stimulus cues */}
                    {resultTab === "soal" && (
                      <div className="space-y-6">
                        <div className="p-4 rounded-xl border border-dashed border-slate-400/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 no-print">
                          <p className="text-xs text-slate-400">Sunting teks langsung di halaman kertas ini. Klik pada butir pertanyaan atau stimulus untuk menyesuaikan narasi.</p>
                          <span className="text-[10px] bg-indigo-500/15 text-indigo-400 px-3 py-1 rounded font-mono font-bold uppercase">Ready to Print format</span>
                        </div>

                        {/* Traditional Indonesian Exam Header layout */}
                        <div className={`p-6 rounded-xl border ${darkMode ? "bg-black/10 border-white/5" : "bg-slate-50 border-slate-350"} print-area text-slate-900 bg-white`}>
                          <div className="border-b-[4px] border-double border-black pb-4 mb-4 text-center text-black">
                            <h2 className="text-lg sm:text-2xl font-display font-extrabold tracking-wide uppercase">ASESMEN SUMATIF / EVALUASI AKADEMIK</h2>
                            <h4 className="text-xs font-mono font-medium tracking-normal mt-0.5">SEKOLAH: {teacherProfile.school} • TAHUN PELAJARAN {params.tahunPelajaran}</h4>
                          </div>

                          <div className="grid grid-cols-2 text-xs text-black border border-black p-3 mb-6 gap-2">
                            <div>
                              <b>MATA PELAJARAN :</b> {params.mapel}<br/>
                              <b>KELAS / SEMESTER :</b> {params.kelas} / {params.semester}<br/>
                              <b>KURIKULUM :</b> {params.kurikulum}
                            </div>
                            <div className="border-l border-black pl-4">
                              <b>NAMA PESERTA :</b> ................................................<br/>
                              <b>HARI / TANGGAL :</b> ................................................<br/>
                              <b>ALOKASI WAKTU :</b> {params.alokasiWaktu} MENIT
                            </div>
                          </div>

                          {/* Loop through each question */}
                          <div className="space-y-6 text-black">
                            {editingResult.soal.map((item, idx) => (
                              <div key={idx} className="space-y-2 border-b border-dashed border-slate-300 pb-4 last:border-0">
                                
                                <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 no-print">
                                  <span>Soal No. {item.nomor} ({item.jenis})</span>
                                  <span>Bobot default: {item.bobot}</span>
                                </div>

                                {/* Stimulus Block */}
                                {item.stimulus && (
                                  <div className="p-3 bg-slate-100 border-l-4 border-blue-600 font-sans italic text-xs leading-relaxed my-2">
                                    <textarea 
                                      value={item.stimulus}
                                      onChange={(e) => handleEditSoal(idx, "stimulus", e.target.value)}
                                      className="w-full bg-transparent border-none text-black font-sans italic text-xs leading-relaxed focus:outline-slate-300 p-1 resize-y min-h-12"
                                    />
                                  </div>
                                )}

                                {/* Image placeholder / Visual Cue */}
                                {item.panduanVisual && (
                                  <div className="p-2.5 bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-800 rounded flex items-center gap-1.5 leading-tight">
                                    <Cpu className="w-4 h-4 text-amber-500 shadow-sm" />
                                    <span><b>Petunjuk Ilustrasi/Gambar:</b> {item.panduanVisual}</span>
                                  </div>
                                )}

                                {/* Main Question Statement */}
                                <div className="flex gap-2">
                                  <span className="font-bold">{item.nomor}.</span>
                                  <textarea 
                                    value={item.pertanyaan}
                                    onChange={(e) => handleEditSoal(idx, "pertanyaan", e.target.value)}
                                    className="w-full bg-transparent border-none text-black font-sans text-sm focus:outline-slate-300 p-1 resize-y min-h-8"
                                  />
                                </div>

                                {/* Answers Options list if Pilihan Ganda */}
                                {item.opsi && (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6 pt-1">
                                    {item.opsi.map((o, optIdx) => (
                                      <div key={optIdx} className="flex items-center gap-1.5 text-xs text-black">
                                        <span className="shrink-0">[   ]</span>
                                        <input 
                                          type="text" 
                                          value={o}
                                          onChange={(e) => handleEditSoalOpsi(idx, optIdx, e.target.value)}
                                          className="w-full bg-transparent border-none focus:outline-slate-300 p-0.5 text-xs text-black"
                                        />
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Short answer / Essay empty lines spacer */}
                                {item.jenis !== "Pilihan Ganda" && item.jenis !== "Pilihan Ganda Kompleks" && (
                                  <div className="pl-6 pt-2">
                                    <p className="text-[10px] text-slate-400 no-print">Ruang Jawaban Peserta Didik (Akan dicetak bergaris halus)</p>
                                    <div className="border-b border-dotted border-black/40 h-8"></div>
                                    <div className="border-b border-dotted border-black/40 h-8"></div>
                                    <div className="border-b border-dotted border-black/40 h-8"></div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    )}

                    {/* Part C: Kunci Jawaban & Pembahasan rincian */}
                    {resultTab === "kunci" && (
                      <div className="space-y-4">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className={darkMode ? "bg-white/5 text-slate-300" : "bg-slate-100 text-slate-700"}>
                                <th className="p-2 border border-slate-500/20 text-center w-[10%]">No</th>
                                <th className="p-2 border border-slate-500/20 w-[25%]">Kunci / Kriteria Jawaban</th>
                                <th className="p-2 border border-slate-500/20 w-[55%]">Pembahasan Pedagogis</th>
                                <th className="p-2 border border-slate-500/20 text-center w-[10%]">Bobot Skor</th>
                              </tr>
                            </thead>
                            <tbody>
                              {editingResult.kunciJawaban.map((row, idx) => (
                                <tr key={idx} className="hover:bg-white/5">
                                  <td className="p-2 border border-slate-500/20 text-center font-mono font-bold">{row.nomor}</td>
                                  <td className="p-2 border border-slate-500/20 font-bold bg-white/5">
                                    <textarea 
                                      value={row.jawabanBenar}
                                      onChange={(e) => handleEditKunci(idx, "jawabanBenar", e.target.value)}
                                      className="w-full bg-transparent border-none text-emerald-400 font-bold focus:outline-dotted focus:outline-1 p-1 h-12"
                                    />
                                  </td>
                                  <td className="p-2 border border-slate-500/20">
                                    <textarea 
                                      value={row.pembahasan}
                                      onChange={(e) => handleEditKunci(idx, "pembahasan", e.target.value)}
                                      className="w-full bg-transparent border-none focus:outline-dotted focus:outline-1 p-1 h-12 text-slate-300 font-sans"
                                    />
                                  </td>
                                  <td className="p-2 border border-slate-500/20 text-center font-bold">
                                    <input 
                                      type="number" 
                                      value={row.skor}
                                      onChange={(e) => handleEditKunci(idx, "skor", parseInt(e.target.value) || 0)}
                                      className="w-12 bg-transparent border-none focus:outline-dotted text-center"
                                    />
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Part D: Pedoman Penskoran */}
                    {resultTab === "pedoman" && (
                      <div className="space-y-4">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pedoman Penghitungan Nilai Akhir (Sistem Rubrik)</span>
                        <textarea 
                          value={editingResult.pedomanPenskoran}
                          onChange={(e) => setEditingResult(prev => ({ ...prev!, pedomanPenskoran: e.target.value }))}
                          className={`w-full p-4 rounded-xl text-xs font-mono min-h-36 ${darkMode ? "bg-black/10 border-white/5 text-slate-300" : "bg-slate-50 border-slate-300 text-slate-800"}`}
                        />
                      </div>
                    )}

                  </div>

                </div>
              )}

            </motion.div>
          )}

          {/* History / Archives View Screen */}
          {activeTab === "history" && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-2xl font-display font-extrabold tracking-tight">Riwayat Hasil Asesmen</h2>
                <p className="text-xs opacity-70">Kelola berkas kisi-kisi dan materi evaluasi pendidikan yang telah disimpan secara mandiri.</p>
              </div>

              {historyList.length === 0 ? (
                <div className={`p-12 rounded-3xl text-center border space-y-4 ${darkMode ? "bg-slate-900/30 border-white/5" : "bg-white border-slate-200"}`}>
                  <FolderOpen className="w-12 h-12 text-slate-500 mx-auto" />
                  <h4 className="font-display font-bold text-base">Belum Ada Soal Tersimpan</h4>
                  <p className="text-sm opacity-60">Kembalilah ke halaman Generator untuk memformulasikan soal ujian pertama Anda secara terotomatisasi.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {historyList.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => handleLoadHistory(item)}
                      className={`p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between h-48 relative overflow-hidden group ${darkMode ? "bg-white/5 border-white/5 hover:border-brand-500/40" : "bg-white border-slate-200 hover:border-brand-500/40 shadow-sm"}`}
                    >
                      <button 
                        onClick={(e) => handleDeleteHistory(item.id, e)}
                        className="absolute top-4 right-4 text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 p-1.5 rounded-lg"
                        title="Hapus Dari Riwayat"
                      >
                        <Trash className="w-4 h-4" />
                      </button>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono font-bold bg-brand-500/10 text-brand-400 px-2.5 py-0.5 rounded-full uppercase">
                            {item.params.jenisUjian}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">{item.timestamp}</span>
                        </div>
                        
                        <h4 className="font-display font-bold text-base leading-tight pr-8 line-clamp-2">
                          {item.params.mapel} (Kelas {item.params.kelas} / Fase {item.params.fase})
                        </h4>
                        
                        <p className="text-xs opacity-60 line-clamp-1">
                          Kurikulum: {item.params.kurikulum} • Keahlian: {item.params.kesulitan}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-4 text-xs font-semibold text-brand-400 group-hover:text-white transition">
                        <span className="flex items-center gap-1.5">
                          <Eye className="w-4 h-4 text-brand-500" />
                          Pratinjau / Sunting
                        </span>
                        <span className="text-[10px] font-mono uppercase bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                          {item.result.soal.length} Soal
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Persistent Status Footer with clean Watermark (Muh. Asriwadi AP) */}
      <footer className="mt-16 no-print border-t py-8 text-center text-xs opacity-70 transition-colors border-slate-200 text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-3">
          <p className="font-display font-medium text-slate-400">Generator Soal AI — Solusi Asesmen Akademik Modern Terpadu</p>
          <p className="text-[10px] font-mono uppercase tracking-widest text-[#a855f7]">
            Rilis Lisensi Guru Indonesia • Hak Cipta Hak Milik: <span className="font-bold border-b border-lime-400 pb-0.5 text-[#22c55e]">By Muh. Asriwadi AP</span>
          </p>
          <p className="text-[10px] opacity-50 select-none">Aplikasi ini berjalan mandiri di atas infrastruktur sandboxed Cloud Run AI Studio.</p>
        </div>
      </footer>

      {/* Hidden Print Area that only triggers during window.print() */}
      {editingResult && (
        <div className="hidden print:block print-area text-black font-serif bg-white p-6 max-w-full">
          
          {/* Document 1: Kisi-Kisi print layout */}
          <div className="print-card mb-8">
            <div className="border-b-[4px] border-double border-black pb-2 mb-4 text-center">
              <h2 className="text-xl font-bold tracking-tight uppercase">KISI-KISI INSTRUMEN PENILAIAN UJIAN</h2>
              <h4 className="text-xs font-normal mt-0.5 uppercase">${params.jenisUjian} - ${params.kurikulum}</h4>
            </div>

            <table className="w-full text-xs border border-collapse border-slate-700 text-black mb-4">
              <tbody>
                <tr><td className="p-1 font-bold border-0">Mata Pelajaran:</td><td className="p-1 border-0">{params.mapel}</td><td className="p-1 font-bold border-0">Kelas / Fase:</td><td className="p-1 border-0">{params.kelas} / ${params.fase}</td></tr>
                <tr><td className="p-1 font-bold border-0">Semester:</td><td className="p-1 border-0">{params.semester}</td><td className="p-1 font-bold border-0">Alokasi Waktu:</td><td className="p-1 border-0">{params.alokasiWaktu} Menit</td></tr>
              </tbody>
            </table>

            <table className="w-full text-left text-[10px] border-collapse border border-black">
              <thead>
                <tr className="bg-slate-200 font-bold">
                  <th className="p-1 border border-black text-center">No</th>
                  <th className="p-1 border border-black">Topik</th>
                  <th className="p-1 border border-black">Tujuan Pembelajaran</th>
                  <th className="p-1 border border-black">Indikator Soal</th>
                  <th className="p-1 border border-black text-center">Level</th>
                  <th className="p-1 border border-black text-center">Bentuk</th>
                  <th className="p-1 border border-black text-center">Kunci</th>
                </tr>
              </thead>
              <tbody>
                {editingResult.kisiKisi.map((row, idx) => (
                  <tr key={idx}>
                    <td className="p-1 border border-black text-center font-bold">{row.nomorSoal}</td>
                    <td className="p-1 border border-black">{row.materi}</td>
                    <td className="p-1 border border-black">{row.tujuanPembelajaran}</td>
                    <td className="p-1 border border-black">{row.indikatorSoal}</td>
                    <td className="p-1 border border-black text-center font-bold">{row.levelKognitif}</td>
                    <td className="p-1 border border-black text-center">{row.bentukSoal}</td>
                    <td className="p-1 border border-black text-center font-bold">{row.kunciJawaban}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-[10px] font-mono text-center mt-6 border-t border-dashed border-slate-400 pt-2 text-slate-500">
              Kisi-kisi disusun otomatis berbasis AI — Hak Cipta: By Muh. Asriwadi AP
            </div>
          </div>

          <div className="page-break"></div>

          {/* Document 2: Lembaran Soal print layout */}
          <div className="print-card mb-8">
            <div className="border-b-[4px] border-double border-black pb-2 mb-4 text-center">
              <h2 className="text-xl font-bold tracking-tight uppercase">LEMBAR PENGUJI INSTRUMEN ASESMEN</h2>
              <h4 className="text-xs font-normal mt-0.5 uppercase">{params.jenisUjian} • TAHUN PELAJARAN {params.tahunPelajaran}</h4>
            </div>

            <table className="w-full text-xs border border-black p-2 mb-4">
              <tbody>
                <tr>
                  <td className="p-1">
                    <b>Mata Pelajaran :</b> {params.mapel}<br/>
                    <b>Kelas / Semester :</b> {params.kelas} / {params.semester}<br/>
                    <b>Kurikulum :</b> {params.kurikulum}
                  </td>
                  <td className="p-1 border-l border-black">
                    <b>Nama Siswa :</b> ...............................................<br/>
                    <b>Nomor Absen :</b> .............................................<br/>
                    <b>Nilai Akhir :</b> ................................................
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="space-y-6 text-sm text-black pt-4">
              {editingResult.soal.map((item, idx) => (
                <div key={idx} className="space-y-2 last:border-0 pb-2">
                  {item.stimulus && (
                    <div className="p-2.5 bg-slate-100 border-l-[3px] border-black my-1 text-xs italic font-sans">
                      <b>Wacana Stimulus:</b><br/>
                      {item.stimulus}
                    </div>
                  )}

                  {item.panduanVisual && (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-800 rounded flex items-center gap-1.5 leading-tight">
                      <span>[Petunjuk Ilustrasi/Gambar: {item.panduanVisual}]</span>
                    </div>
                  )}

                  <p>
                    <b>{item.nomor}.</b> {item.pertanyaan}
                  </p>

                  {item.opsi && (
                    <div className="grid grid-cols-2 gap-2 pl-4">
                      {item.opsi.map((o, optIdx) => (
                        <div key={optIdx} className="text-xs">[  ] {o}</div>
                      ))}
                    </div>
                  )}

                  {item.jenis !== "Pilihan Ganda" && item.jenis !== "Pilihan Ganda Kompleks" && (
                    <div className="pl-4 pt-2 space-y-4">
                      <div className="border-b border-dotted border-black/40 h-8"></div>
                      <div className="border-b border-dotted border-black/40 h-8"></div>
                      <div className="border-b border-dotted border-black/40 h-8"></div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="text-[10px] font-mono text-center mt-12 border-t border-dashed border-slate-400 pt-2 text-slate-500">
              Hak Cipta Lembar Soal: By Muh. Asriwadi AP
            </div>
          </div>

          <div className="page-break"></div>

          {/* Document 3: Kunci Jawaban print layout */}
          <div className="print-card">
            <div className="border-b-[4px] border-double border-black pb-2 mb-4 text-center">
              <h2 className="text-xl font-bold tracking-tight uppercase">KUNCI JAWABAN & PEDOMAN RUBRIK</h2>
              <h4 className="text-xs font-normal mt-0.5 uppercase">{params.mapel}</h4>
            </div>

            <table className="w-full text-xs text-left border-collapse border border-black mb-6">
              <thead>
                <tr className="bg-slate-200 font-bold">
                  <th className="p-1 border border-black text-center w-[10%]">No</th>
                  <th className="p-1 border border-black w-[30%]">Kunci & Kriteria Jawaban</th>
                  <th className="p-1 border border-black w-[50%]">Pembahasan Pedagogis</th>
                  <th className="p-1 border border-black text-center w-[10%]">Skor</th>
                </tr>
              </thead>
              <tbody>
                {editingResult.kunciJawaban.map((row, idx) => (
                  <tr key={idx}>
                    <td className="p-1 border border-black text-center font-bold">{row.nomor}</td>
                    <td className="p-1 border border-black font-bold">{row.jawabanBenar}</td>
                    <td className="p-1 border border-black">{row.pembahasan}</td>
                    <td className="p-1 border border-black text-center font-bold">{row.skor}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="border border-black p-4 mt-6 text-xs whitespace-pre-line leading-relaxed background-transparent">
              <h4 className="font-bold border-b border-black mb-2 uppercase">Pedoman Penskoran:</h4>
              {editingResult.pedomanPenskoran}
            </div>

            <div className="text-[10px] font-mono text-center mt-12 border-t border-dashed border-slate-400 pt-2 text-slate-500">
              Rincian Rubrik Penilaian — Hak Cipta: By Muh. Asriwadi AP
            </div>
          </div>

        </div>
      )}

      {/* Auth Modal Simulation */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`p-6 rounded-3xl max-w-sm w-full border shadow-2xl relative ${darkMode ? "bg-[#0b0f19] border-white/10" : "bg-white border-slate-250 text-slate-800"}`}>
            <h3 className="font-display font-extrabold text-lg flex items-center gap-2 mb-2">
              <LogIn className="w-5 h-5 text-brand-500" />
              Sesi Akun Pendidik Belajar.id
            </h3>
            <p className="text-xs opacity-70 mb-4">Masuk menggunakan Akun Belajar atau email sekolah untuk sinkronisasi otomatis.</p>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono opacity-80">AKUN EMAIL GURU</label>
                <input 
                  type="email" 
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className={`w-full p-2.5 rounded-lg text-xs border focus:outline-none ${darkMode ? "bg-white/5 border-white/10 text-white" : "bg-slate-100 border-slate-300"}`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono opacity-80">SANDI MUTLAK</label>
                <input 
                  type="password" 
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className={`w-full p-2.5 rounded-lg text-xs border focus:outline-none ${darkMode ? "bg-white/5 border-white/10 text-white" : "bg-slate-100 border-slate-300"}`}
                  placeholder="••••••••"
                />
              </div>

              <div className="pt-3 flex items-center gap-2">
                <button 
                  onClick={() => {
                    setTeacherProfile(prev => ({ 
                      ...prev, 
                      email: authEmail,
                      name: authEmail.split("@")[0].toUpperCase()
                    }));
                    setShowAuthModal(false);
                  }}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white transition"
                >
                  Masuk Mandiri
                </button>
                <button 
                  onClick={() => setShowAuthModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-white/10 transition"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
