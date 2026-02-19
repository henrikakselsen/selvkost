import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CalculationResults } from '../../types';
import { formatNumber, formatPercent } from '../../utils/formatters';

export async function exportToPDF(results: CalculationResults) {
  const pdf = new jsPDF('l', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();

  pdf.setFontSize(18);
  pdf.setTextColor(10, 35, 81);
  pdf.text('Selvkostkalkulator – Avløp', 14, 20);

  pdf.setFontSize(10);
  pdf.setTextColor(100, 100, 100);
  pdf.text(`Generert: ${new Date().toLocaleDateString('nb-NO')}`, 14, 28);

  // Summary
  pdf.setFontSize(12);
  pdf.setTextColor(10, 35, 81);
  pdf.text('Oppsummering', 14, 40);

  pdf.setFontSize(9);
  pdf.setTextColor(50, 50, 50);
  const summaryLines = [
    `Basisår selvkost: ${formatNumber(results.selvkost[0].totalSelvkost)} kr`,
    `Sluttår selvkost: ${formatNumber(results.selvkost[results.selvkost.length - 1].totalSelvkost)} kr`,
    `Gebyr basisår (uten utjevning): ${formatNumber(results.selvkost[0].feePerSubscriber)} kr`,
    `Vekstrate metode 1: ${formatPercent(results.growthRate1 * 100, 2)}`,
    `Vekstrate metode 2: ${formatPercent(results.growthRate2 * 100, 2)}`,
  ];
  summaryLines.forEach((line, i) => {
    pdf.text(line, 14, 48 + i * 6);
  });

  // Fee comparison table
  let y = 48 + summaryLines.length * 6 + 10;
  pdf.setFontSize(12);
  pdf.setTextColor(10, 35, 81);
  pdf.text('Gebyrsammenligning — faste kroner', 14, y);
  y += 8;

  pdf.setFontSize(8);
  const colWidth = (pageWidth - 60) / results.years.length;
  const startX = 52;

  // Headers
  pdf.setFillColor(10, 35, 81);
  pdf.rect(14, y - 4, pageWidth - 28, 7, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.text('Metode', 16, y);
  results.years.forEach((yr, i) => {
    pdf.text(yr.toString(), startX + i * colWidth, y, { align: 'center' });
  });
  y += 7;

  // Data rows
  const rows = [
    { label: 'Uten utjevning', data: results.selvkost.map((s) => s.feeFixedKroner) },
    { label: 'Metode 1', data: results.leveling1.map((l) => l.feeFixedKroner) },
    { label: 'Metode 2', data: results.leveling2.map((l) => l.feeFixedKroner) },
  ];

  rows.forEach((row, ri) => {
    if (ri % 2 === 0) {
      pdf.setFillColor(240, 243, 250);
      pdf.rect(14, y - 4, pageWidth - 28, 6, 'F');
    }
    pdf.setTextColor(50, 50, 50);
    pdf.text(row.label, 16, y);
    row.data.forEach((v, i) => {
      pdf.text(formatNumber(v), startX + i * colWidth, y, { align: 'center' });
    });
    y += 6;
  });

  // Capture charts
  const chartIds = ['chart-selvkost', 'chart-comparison', 'chart-fund'];
  for (const id of chartIds) {
    const el = document.getElementById(id);
    if (el) {
      try {
        const canvas = await html2canvas(el, {
          scale: 2,
          backgroundColor: '#ffffff',
          useCORS: true,
        });
        const imgData = canvas.toDataURL('image/png');
        pdf.addPage();
        const imgWidth = pageWidth - 28;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 14, 14, imgWidth, Math.min(imgHeight, 180));
      } catch {
        // skip chart if capture fails
      }
    }
  }

  pdf.save('selvkostkalkulator.pdf');
}
