import { GeneratedResult, GeneratorParams } from "./types";

// Generates a fully formatted Microsoft Word (DOC) file from an HTML blob
export function triggerDocDownload(htmlContent: string, fileName: string) {
  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <title>${fileName}</title>
      <style>
        body { font-family: 'Arial', sans-serif; line-height: 1.5; font-size: 11pt; }
        h1, h2, h3 { font-family: 'Arial Black', sans-serif; margin-bottom: 5px; }
        table { border-collapse: collapse; width: 100%; margin: 15px 0; }
        th, td { border: 1px solid #777777; padding: 6px 10px; font-size: 10pt; text-align: left; vertical-align: top; }
        th { background-color: #f2f2f2; font-weight: bold; }
        .school-header { text-align: center; border-bottom: 3px double #000; padding-bottom: 8px; margin-bottom: 15px; }
        .stimulus-box { background-color: #f9f9f9; border-left: 4px solid #3b82f6; padding: 8px; margin: 8px 0; font-style: italic; }
        .question-item { margin-bottom: 20px; }
        .options-list { margin-left: 15px; list-style-type: none; padding-left: 0; }
        .options-list li { margin-bottom: 4px; }
        .watermark { text-align: center; font-size: 8pt; color: #aaaaaa; margin-top: 30px; border-top: 1px dashed #dddddd; padding-top: 8px; }
      </style>
    </head>
    <body>
  `;
  const footer = `
      <div class="watermark">Dibuat otomatis oleh Generator Soal AI (By Muh. Asriwadi AP)</div>
    </body>
    </html>
  `;
  
  const blob = new Blob([header + htmlContent + footer], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Generates HTML Markup for Kisi-Kisi Word export
export function generateKisiKisiHtml(params: GeneratorParams, result: GeneratedResult): string {
  const tableRows = result.kisiKisi.map((row) => `
    <tr>
      <td style="text-align: center;">${row.nomorSoal}</td>
      <td><b>${row.materi}</b></td>
      <td>${row.tujuanPembelajaran}</td>
      <td>${row.indikatorSoal}</td>
      <td style="text-align: center;">${row.levelKognitif}</td>
      <td>${row.bentukSoal}</td>
      <td style="text-align: center; font-weight: bold;">${row.kunciJawaban}</td>
    </tr>
  `).join("");

  return `
    <div class="school-header">
      <h2 style="margin:0; text-transform: uppercase;">KISI-KISI INSTRUMEN PENILAIAN UJIAN</h2>
      <h3 style="margin:0; font-weight: normal; font-size: 11pt;">${params.jenisUjian} - Kurikulum Merdeka</h3>
    </div>
    
    <table style="border: none; margin-bottom: 15px; max-width: 500px;">
      <tr><td style="border: none; padding: 2px;">Mata Pelajaran</td><td style="border: none; padding: 2px;">: <b>${params.mapel}</b></td></tr>
      <tr><td style="border: none; padding: 2px;">Kelas / Fase</td><td style="border: none; padding: 2px;">: ${params.kelas} / ${params.fase}</td></tr>
      <tr><td style="border: none; padding: 2px;">Semester / TP</td><td style="border: none; padding: 2px;">: ${params.semester} / ${params.tahunPelajaran}</td></tr>
      <tr><td style="border: none; padding: 2px;">Alokasi Waktu</td><td style="border: none; padding: 2px;">: ${params.alokasiWaktu} Menit</td></tr>
    </table>

    <table>
      <thead>
        <tr>
          <th style="width: 5%; text-align: center;">No</th>
          <th style="width: 15%;">Materi/Topik</th>
          <th style="width: 25%;">Tujuan Pembelajaran (TP)</th>
          <th style="width: 30%;">Indikator Soal</th>
          <th style="width: 8%; text-align: center;">Level</th>
          <th style="width: 10%;">Bentuk</th>
          <th style="width: 7%; text-align: center;">Kunci</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>
  `;
}

// Generates HTML Markup for Soal Word export
export function generateSoalHtml(params: GeneratorParams, result: GeneratedResult): string {
  const itemsHtml = result.soal.map((item) => {
    const stimulusSection = item.stimulus 
      ? `<div class="stimulus-box"><b>Stimulus:</b><br/>${item.stimulus}</div>` 
      : "";
    
    const imageGuideline = item.panduanVisual 
      ? `<div style="background-color: #fffbeb; border: 1px dashed #d97706; padding: 6px; font-size: 9pt; color: #b45309; margin: 4px 0;">[Petunjuk Ilustrasi: ${item.panduanVisual}]</div>`
      : "";

    let inputArea = "";
    if (item.jenis !== "Pilihan Ganda" && item.jenis !== "Pilihan Ganda Kompleks") {
      inputArea = `<div style="border-bottom: 1px dotted #888888; height: 60px; margin-top: 10px; width: 100%;"></div>`;
    }

    const optionsHtml = item.opsi 
      ? `<ul class="options-list">${item.opsi.map(o => `<li>[  ] ${o}</li>`).join("")}</ul>` 
      : "";

    return `
      <div class="question-item">
        <p style="margin: 0;"><b>Soal No. ${item.nomor}</b> (${item.jenis} - Bobot: ${item.bobot})</p>
        ${stimulusSection}
        ${imageGuideline}
        <p style="margin-top: 4px; margin-bottom: 8px;">${item.pertanyaan}</p>
        ${optionsHtml}
        ${inputArea}
      </div>
    `;
  }).join("");

  return `
    <div class="school-header">
      <h2 style="margin:0; text-transform: uppercase;">LEMBAR SOAL UJIAN PESERTA DIDIK</h2>
      <h3 style="margin:0; font-weight: normal; font-size:11pt; text-transform: uppercase;">${params.jenisUjian} - ${params.kurikulum}</h3>
    </div>
    
    <table style="border: 1px solid #000; margin-bottom: 25px; width: 100%;">
      <tr>
        <td style="border: none; width: 50%;">
          Mata Pelajaran : <b>${params.mapel}</b><br/>
          Kelas / Semester : ${params.kelas} / ${params.semester}<br/>
          Waktu : ${params.alokasiWaktu} Menit
        </td>
        <td style="border: none; border-left: 1px solid #000; width: 50%;">
          Nama Siswa : ...............................................<br/>
          Nomor Absen : .............................................<br/>
          Tgl Ujian : ................................................
        </td>
      </tr>
    </table>

    <div style="font-size: 10pt; font-style: italic; margin-bottom: 15px; border-bottom: 1px solid #ccc; padding-bottom: 5px;">
      Petunjuk Umum: Bacalah stimulus bacaan atau pertanyaan dengan teliti sebelum memberikan jawaban pada space yang disediakan.
    </div>

    <div>
      ${itemsHtml}
    </div>
  `;
}

// Generates HTML Markup for Kunci Jawaban Word export
export function generateKunciHtml(params: GeneratorParams, result: GeneratedResult): string {
  const tableRows = result.kunciJawaban.map((row) => `
    <tr>
      <td style="text-align: center; font-weight: bold;">${row.nomor}</td>
      <td style="background-color: #fafafa;"><b>${row.jawabanBenar}</b></td>
      <td>${row.pembahasan}</td>
      <td style="text-align: center; font-weight: bold;">${row.skor}</td>
    </tr>
  `).join("");

  return `
    <div class="school-header">
      <h2 style="margin:0; text-transform: uppercase;">KUNCI JAWABAN & PEDOMAN PENSKORAN</h2>
      <h3 style="margin:0; font-weight: normal; font-size:11pt; text-transform: uppercase;">Mata Pelajaran: ${params.mapel}</h3>
    </div>

    <table style="border: none; margin-bottom: 15px; max-width: 500px;">
      <tr><td style="border: none; padding: 2px;">Kelas / Semester</td><td style="border: none; padding: 2px;">: ${params.kelas} / ${params.semester}</td></tr>
      <tr><td style="border: none; padding: 2px;">Tahun Pelajaran</td><td style="border: none; padding: 2px;">: ${params.tahunPelajaran}</td></tr>
      <tr><td style="border: none; padding: 2px;">Kurikulum</td><td style="border: none; padding: 2px;">: ${params.kurikulum}</td></tr>
    </table>

    <table>
      <thead>
        <tr>
          <th style="width: 8%; text-align: center;">No Soal</th>
          <th style="width: 25%;">Kunci & Kriteria Jawaban Terpilih</th>
          <th style="width: 57%;">Pembahasan / Indikator Penilaian Rinci</th>
          <th style="width: 10%; text-align: center;">Bobot Skor</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
      </tbody>
    </table>

    <div style="margin-top: 25px; border: 1px solid #dddddd; padding: 15px; background-color: #fafafa;">
      <h4 style="margin: 0 0 8px 0; border-bottom: 1px solid #ccc; padding-bottom: 4px;">REKAP PEDOMAN PENSKORAN NASIONAL:</h4>
      <p style="white-space: pre-line; margin: 0; font-size: 10pt;">${result.pedomanPenskoran}</p>
    </div>
  `;
}
