import { PayslipData } from '../types';
import jsPDF from 'jspdf';

declare const jspdf: any;

// Extend the jsPDF type to include the autoTable and svg plugins
interface jsPDFWithAutoTable extends jsPDF {
  autoTable: (options: any) => jsPDF;
  lastAutoTable: {
    finalY: number;
  };
  svg: (
    svgText: string,
    options: {
      x: number;
      y: number;
      width: number;
      height: number;
    }
  ) => jsPDF;
}

// Updated SVG logo for the PDF. 
// Replaced the linear gradient with a solid fill color (#4F46E5) for better compatibility, 
// as jsPDF's SVG rendering has limitations with gradients.
const ZanvexisLogoSvg = `<svg width="100" height="28" viewBox="0 0 100 28" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.4414 27.5L0.441406 0.5H9.19141L16.4414 16.55L23.6914 0.5H32.4414L20.4414 27.5H12.4414Z" fill="#4F46E5"/>
    <text x="38" y="22" font-family="sans-serif" font-size="22" font-weight="bold" fill="#333333">Zanvexis</text>
</svg>`;


export const generatePdf = (data: PayslipData, mode: 'download' | 'preview' = 'download') => {
  if (typeof jspdf === 'undefined' || typeof jspdf.jsPDF === 'undefined') {
    console.error("jsPDF library not loaded. Please check script tags in index.html.");
    alert("Error: PDF library not found.");
    return;
  }

  const doc = new jspdf.jsPDF() as jsPDFWithAutoTable;

  if (typeof doc.autoTable !== 'function') {
    console.error("jsPDF-AutoTable plugin not loaded. Please check script tags in index.html.");
    alert("Error: PDF AutoTable plugin not found.");
    return;
  }

  // --- STYLING CONSTANTS ---
  const PRIMARY_COLOR = '#4F46E5';
  const TEXT_COLOR = '#333333';
  const BORDER_COLOR = '#DDDDDD';
  const HEADER_BG_COLOR = '#F3F4F6';
  const PAGE_MARGIN = 15;

  // --- HELPER FUNCTIONS ---
  const currencyFormatter = (value: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

  const monthYearFormatter = (dateStr: string) => {
    if (!dateStr || !dateStr.includes('-')) return '';
    const [year, month] = dateStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleString('pt-BR', { month: 'long', year: 'numeric' });
  };

  const paymentDateFormatter = (dateStr: string) => {
    if (!dateStr || dateStr.length !== 10) return '';
    // Input is 'YYYY-MM-DD'. Split and reassemble to 'DD/MM/YYYY' to avoid timezone issues.
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
  
  // --- HEADER ---
  doc.svg(ZanvexisLogoSvg, { x: PAGE_MARGIN, y: 10, width: 40, height: 12 });
  
  doc.setFontSize(10);
  doc.setTextColor(TEXT_COLOR);
  doc.text(data.companyName, doc.internal.pageSize.getWidth() - PAGE_MARGIN, 12, { align: 'right' });
  doc.text(data.companyCnpj, doc.internal.pageSize.getWidth() - PAGE_MARGIN, 17, { align: 'right' });

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Recibo de Pagamento de Salário', doc.internal.pageSize.getWidth() / 2, 30, { align: 'center' });
  
  doc.setLineWidth(0.5);
  doc.setDrawColor(BORDER_COLOR);
  doc.line(PAGE_MARGIN, 35, doc.internal.pageSize.getWidth() - PAGE_MARGIN, 35);
  
  // --- EMPLOYEE INFO ---
  const employeeInfoY = 42;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Funcionário(a):', PAGE_MARGIN, employeeInfoY);
  doc.text('Cargo:', PAGE_MARGIN, employeeInfoY + 5);
  doc.text('CPF:', doc.internal.pageSize.getWidth() / 2, employeeInfoY);
  doc.text('Período:', doc.internal.pageSize.getWidth() / 2, employeeInfoY + 5);
  
  doc.setFont('helvetica', 'normal');
  doc.text(data.employeeName, PAGE_MARGIN + 25, employeeInfoY);
  doc.text(data.employeePosition, PAGE_MARGIN + 25, employeeInfoY + 5);
  doc.text(data.employeeCpf, doc.internal.pageSize.getWidth() / 2 + 15, employeeInfoY);
  doc.text(monthYearFormatter(data.payPeriod).toUpperCase(), doc.internal.pageSize.getWidth() / 2 + 15, employeeInfoY + 5);
  
  // --- MAIN TABLE ---
  const tableBody = [];
  const maxLength = Math.max(data.earnings.length, data.deductions.length);
  
  for (let i = 0; i < maxLength; i++) {
    const earning = data.earnings[i];
    const deduction = data.deductions[i];
    tableBody.push([
      earning ? earning.description : '',
      earning ? currencyFormatter(earning.value) : '',
      deduction ? deduction.description : '',
      deduction ? currencyFormatter(deduction.value) : '',
    ]);
  }
  
  doc.autoTable({
    startY: employeeInfoY + 15,
    head: [['Proventos', 'Valor', 'Descontos', 'Valor']],
    body: tableBody,
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: HEADER_BG_COLOR,
      textColor: TEXT_COLOR,
      fontStyle: 'bold',
    },
    columnStyles: {
      1: { halign: 'right' },
      3: { halign: 'right' },
    }
  });
  
  // --- SUMMARY ---
  const finalY = doc.lastAutoTable.finalY;
  const summaryX = doc.internal.pageSize.getWidth() - PAGE_MARGIN - 60;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Total Proventos:', summaryX, finalY + 8);
  doc.text('Total Descontos:', summaryX, finalY + 13);
  doc.setFillColor(HEADER_BG_COLOR);
  doc.rect(summaryX - 2, finalY + 16, 62, 7, 'F');
  doc.text('Salário Líquido:', summaryX, finalY + 21);
  
  doc.setFont('helvetica', 'normal');
  doc.text(currencyFormatter(data.totalEarnings), summaryX + 58, finalY + 8, { align: 'right' });
  doc.text(currencyFormatter(data.totalDeductions), summaryX + 58, finalY + 13, { align: 'right' });
  doc.setFont('helvetica', 'bold');
  doc.text(currencyFormatter(data.netSalary), summaryX + 58, finalY + 21, { align: 'right' });

  // --- FOOTER ---
  const footerY = doc.internal.pageSize.getHeight() - 40;
  doc.line(PAGE_MARGIN, footerY, doc.internal.pageSize.getWidth() - PAGE_MARGIN, footerY);
  
  doc.setFontSize(8);
  doc.text(`Data do Pagamento: ${paymentDateFormatter(data.paymentDate)}`, PAGE_MARGIN, footerY + 8);

  const signatureLineX = doc.internal.pageSize.getWidth() / 2 - 40;
  doc.line(signatureLineX, footerY + 20, signatureLineX + 80, footerY + 20);
  doc.text('Assinatura do Funcionário(a)', signatureLineX + 40, footerY + 24, { align: 'center' });

  // --- OUTPUT ---
  if (mode === 'preview') {
    doc.output('dataurlnewwindow');
  } else {
    doc.save(`holerite-${data.employeeName.replace(/\s/g, '_')}-${data.payPeriod}.pdf`);
  }
};