/**
 * Cetak, PDF dan kongsi – semuanya dalam pelayar. Tiada maklumat pesakit dihantar ke pelayan.
 */
import { DOC_CSS } from './doc-css';
import { waNumber } from './doc-utils';

function waitImages(root: ParentNode) {
  return Promise.all(
    Array.from(root.querySelectorAll('img')).map((img) =>
      img.complete && img.naturalWidth
        ? Promise.resolve()
        : new Promise<void>((res) => {
            img.addEventListener('load', () => res(), { once: true });
            img.addEventListener('error', () => res(), { once: true });
          }),
    ),
  );
}

/** Cetak satu muka surat A4. Halaman lain disembunyikan semasa cetakan (berfungsi juga di iPhone/iPad). */
export async function printDocument(page: HTMLElement, title: string) {
  document.getElementById('fd-print-root')?.remove();
  document.getElementById('fd-print-style')?.remove();
  const root = document.createElement('div');
  root.id = 'fd-print-root';
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = page.outerHTML;
  const style = document.createElement('style');
  style.id = 'fd-print-style';
  style.textContent = `${DOC_CSS}
@media screen{#fd-print-root{position:fixed;left:-12000px;top:0}}
@media print{
  @page{size:A4 portrait;margin:0}
  html,body{background:#fff!important;margin:0!important;padding:0!important;height:auto!important;min-height:0!important;overflow:visible!important}
  body>*:not(#fd-print-root){display:none!important}
  #fd-print-root{display:block!important;position:static!important}
  #fd-print-root .fd-page{height:296.4mm;break-after:avoid;page-break-after:avoid}
  #fd-print-root *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;
  document.head.appendChild(style);
  document.body.appendChild(root);
  const prevTitle = document.title;
  document.title = title; // nama lalai jika "Simpan sebagai PDF"
  await waitImages(root);
  let done = false;
  const cleanup = () => {
    if (done) return;
    done = true;
    root.remove();
    style.remove();
    document.title = prevTitle;
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  window.print();
  // Sesetengah pelayar tidak menghantar "afterprint": bersihkan apabila pengguna kembali ke halaman.
  setTimeout(() => window.addEventListener('focus', cleanup, { once: true }), 1500);
}

/** Jana PDF A4 (satu muka surat) daripada paparan dokumen. */
export async function makePdf(page: HTMLElement, title: string): Promise<Blob> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
  const holder = document.createElement('div');
  holder.setAttribute('aria-hidden', 'true');
  holder.style.cssText = 'position:absolute;left:-12000px;top:0;width:210mm;background:#fff;pointer-events:none';
  holder.innerHTML = page.outerHTML;
  document.body.appendChild(holder);
  try {
    await waitImages(holder);
    if (document.fonts?.ready) await document.fonts.ready;
    const el = holder.firstElementChild as HTMLElement;
    const canvas = await html2canvas(el, { scale: 2.5, backgroundColor: '#ffffff', logging: false, useCORS: true });
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    pdf.setProperties({ title, author: 'Poliklinik Flooreka Teras Jernang', creator: 'Flooreka Health Hub' });
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    return pdf.output('blob');
  } finally {
    holder.remove();
  }
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Boleh kongsi fail terus ke aplikasi lain (WhatsApp) – kebanyakan telefon & sesetengah komputer. */
export function canShareFile(file: File): boolean {
  try {
    return typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/** Pautan WhatsApp (dengan nombor jika diberi; tanpa nombor = pilih kenalan). */
export function waLink(phone: string, text: string): string {
  const n = waNumber(phone);
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
