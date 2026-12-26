/**
 * OCR & baca PDF dalam PELAYAR (percuma, tiada data dihantar ke mana-mana).
 * Fail enjin dihos sendiri di /ocr (Tesseract.js + data bahasa Inggeris, pdf.js).
 */
import type { Worker as TWorker } from 'tesseract.js';

export type Progress = (stage: string, pct: number) => void;
let workerP: Promise<TWorker> | null = null;
let onLog: Progress | null = null;

async function getWorker(): Promise<TWorker> {
  if (!workerP) {
    workerP = (async () => {
      const T = await import('tesseract.js');
      return T.createWorker('eng', 1, {
        workerPath: '/ocr/tesseract-worker.min.js',
        corePath: '/ocr',
        langPath: '/ocr',
        gzip: true,
        workerBlobURL: false,
        logger: (m: { status: string; progress: number }) => onLog?.(m.status === 'recognizing text' ? 'Membaca teks' : 'Menyediakan OCR', Math.round((m.progress || 0) * 100)),
      });
    })();
    workerP.catch(() => { workerP = null; });
  }
  return workerP;
}

/** OCR satu imej / kanvas. */
export async function ocrImage(img: Blob | HTMLCanvasElement, progress?: Progress): Promise<string> {
  onLog = progress || null;
  const w = await getWorker();
  const { data } = await w.recognize(img);
  return data.text || '';
}

/** Hentikan pekerja OCR (bebaskan memori). */
export async function stopOcr() {
  if (!workerP) return;
  try { (await workerP).terminate(); } catch { /* abaikan */ }
  workerP = null;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function loadPdfjs(): Promise<any> {
  const url = '/ocr/pdf.min.mjs';
  const pdfjs = await import(/* webpackIgnore: true */ url);
  pdfjs.GlobalWorkerOptions.workerSrc = '/ocr/pdf.worker.min.mjs';
  return pdfjs;
}

/** Teks PDF: guna lapisan teks jika ada; jika PDF imbasan, render halaman & OCR. Maks 6 halaman. */
export async function readPdf(file: Blob, progress?: Progress): Promise<{ text: string; scanned: boolean; pages: number }> {
  const pdfjs = await loadPdfjs();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  const pages = Math.min(doc.numPages, 6);
  let text = '';
  for (let i = 1; i <= pages; i++) {
    progress?.('Membaca PDF', Math.round((i / pages) * 100));
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    text += tc.items.map((it: any) => (it.str ?? '') + (it.hasEOL ? '\n' : ' ')).join('') + '\n';
  }
  if (text.replace(/\s/g, '').length > 40) return { text, scanned: false, pages };
  text = '';
  for (let i = 1; i <= pages; i++) {
    const page = await doc.getPage(i);
    const viewport = page.getViewport({ scale: 2.2 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, canvas, viewport }).promise;
    text += (await ocrImage(canvas, (s, p) => progress?.(`${s} (halaman ${i}/${pages})`, p))) + '\n';
  }
  return { text, scanned: true, pages };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Kecilkan gambar untuk simpanan (≤ 1800 px, JPEG). PDF dipulangkan seperti asal. */
export async function compressForUpload(file: File): Promise<{ blob: Blob; mime: string; ext: string }> {
  if (file.type === 'application/pdf') return { blob: file, mime: 'application/pdf', ext: 'pdf' };
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * s);
  canvas.height = Math.round(bmp.height * s);
  canvas.getContext('2d')?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), 'image/jpeg', 0.82));
  return { blob, mime: 'image/jpeg', ext: 'jpg' };
}
