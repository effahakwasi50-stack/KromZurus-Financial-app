import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';

/**
 * Exports a DOM element representing an A4 sheet onto exactly ONE A4 PDF page (210mm x 297mm).
 * Scales the captured canvas to fit strictly within a single page so tables never split.
 */
export async function exportSinglePageA4Pdf(
  element: HTMLElement,
  filename: string
): Promise<void> {
  // Clone the sheet into an offscreen container at exact 794px width with no CSS transform
  const wrapper = document.createElement('div');
  wrapper.style.position = 'fixed';
  wrapper.style.left = '-10000px';
  wrapper.style.top = '0';
  wrapper.style.width = '794px';
  wrapper.style.backgroundColor = '#FFFFFF';
  wrapper.style.zIndex = '-1';

  const clone = element.cloneNode(true) as HTMLElement;
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.style.margin = '0';
  clone.style.width = '794px';
  clone.style.minHeight = '1123px';
  clone.style.height = 'auto';

  wrapper.appendChild(clone);
  document.body.appendChild(wrapper);

  try {
    // Allow fonts & layout to settle for a frame
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#FFFFFF',
      logging: false,
      width: 794,
      windowWidth: 794,
    });

    const imgData = canvas.toDataURL('image/png', 1.0);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const pageW = 210;
    const pageH = 297;
    const imgW = canvas.width;
    const imgH = canvas.height;

    // Fit entirely inside 1 single A4 page while preserving exact aspect ratio
    const ratio = Math.min(pageW / imgW, pageH / imgH);
    const renderW = imgW * ratio;
    const renderH = imgH * ratio;
    const offsetX = (pageW - renderW) / 2;
    const offsetY = 0;

    pdf.addImage(imgData, 'PNG', offsetX, offsetY, renderW, renderH, undefined, 'FAST');
    const cleanName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    pdf.save(cleanName.endsWith('.pdf') ? cleanName : `${cleanName}.pdf`);
  } finally {
    document.body.removeChild(wrapper);
  }
}
