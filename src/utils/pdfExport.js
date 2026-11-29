import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDisplayDate, getTodayISO } from './formatters';

function sanitizeFileSegment(text) {
  return String(text || 'Intern')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '');
}

function applyStatusCellColor(data) {
  if (data.section === 'body' && data.column.index === data.table.columns.length - 1) {
    const val = String(data.cell.raw || '');
    if (val === 'Present') {
      data.cell.styles.textColor = [5, 150, 105];
      data.cell.styles.fontStyle = 'bold';
    } else if (val === 'Late') {
      data.cell.styles.textColor = [217, 119, 6];
      data.cell.styles.fontStyle = 'bold';
    } else if (val === 'Absent') {
      data.cell.styles.textColor = [225, 29, 72];
      data.cell.styles.fontStyle = 'bold';
    } else {
      data.cell.styles.textColor = [100, 116, 139];
    }
  }
}

export function buildInternAttendancePDF({ intern, records, dateRangeLabel }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const today = getTodayISO();

  const totalDays = records.length;
  const presentDays = records.filter((r) => r.status === 'Present').length;
  const lateDays = records.filter((r) => r.status === 'Late').length;
  const absentDays = records.filter((r) => r.status === 'Absent').length;
  const attendedDays = presentDays + lateDays;
  const attendancePct =
    totalDays > 0 ? ((attendedDays / totalDays) * 100).toFixed(1) : '0.0';

  // Header Banner
  doc.setFillColor(67, 56, 202); // Indigo 700
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 86, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('InternPulse — Personal Attendance Report', 40, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Generated on ${formatDisplayDate(today)}`, 40, 60);

  // Intern Metadata Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(40, 104, doc.internal.pageSize.getWidth() - 80, 74, 6, 6, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Intern Name: ${intern.name}`, 56, 126);
  doc.text(`Attendance: ${attendancePct}%`, 360, 126);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(`Email: ${intern.email}`, 56, 146);
  doc.text(`Period: ${dateRangeLabel}`, 56, 164);
  doc.text(
    `Present: ${attendedDays} day(s)  |  Absent: ${absentDays} day(s)`,
    360,
    146
  );
  doc.text(`Total Logged Days: ${totalDays}`, 360, 164);

  // Table
  const tableRows = records.map((r) => [
    formatDisplayDate(r.date),
    r.checkIn || '—',
    r.checkOut || '—',
    r.totalHours || '0.0 hrs',
    r.status,
  ]);

  autoTable(doc, {
    startY: 196,
    margin: { left: 40, right: 40 },
    head: [['Date', 'Check-In', 'Check-Out', 'Total Hours', 'Status']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [67, 56, 202],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10,
      cellPadding: 8,
    },
    bodyStyles: {
      fontSize: 9.5,
      textColor: [30, 41, 59],
      cellPadding: 7,
    },
    alternateRowStyles: {
      fillColor: [245, 243, 255],
    },
    styles: {
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
    },
    didParseCell: applyStatusCellColor,
  });

  const filename = `Attendance_${sanitizeFileSegment(intern.name)}_${today}.pdf`;

  return {
    doc,
    filename,
    stats: {
      totalDays,
      presentDays: attendedDays,
      absentDays,
      attendancePct,
    },
  };
}

export function buildMasterAttendancePDF({ records, dateFilter }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const today = getTodayISO();

  const presentRecords = records.filter(
    (r) => r.status === 'Present' || r.status === 'Late'
  );
  const absentRecords = records.filter((r) => r.status === 'Absent');
  const dateLabel = dateFilter ? formatDisplayDate(dateFilter) : 'All Dates';

  // Header Banner
  doc.setFillColor(67, 56, 202); // Indigo 700
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 86, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('InternPulse — Master Attendance Report', 40, 38);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `Selected Date: ${dateLabel}   •   Generated on ${formatDisplayDate(today)}`,
    40,
    60
  );

  // Summary Stats Bar
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(40, 104, doc.internal.pageSize.getWidth() - 80, 44, 6, 6, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`Total Records: ${records.length}`, 56, 130);

  doc.setTextColor(5, 150, 105);
  doc.text(`Total Present: ${presentRecords.length}`, 220, 130);

  doc.setTextColor(225, 29, 72);
  doc.text(`Total Absent: ${absentRecords.length}`, 390, 130);

  // Table
  const tableRows = records.map((r) => [
    r.internName,
    formatDisplayDate(r.date),
    r.checkIn || '—',
    r.checkOut || '—',
    r.totalHours || '0.0 hrs',
    r.status,
  ]);

  autoTable(doc, {
    startY: 164,
    margin: { left: 40, right: 40 },
    head: [['Intern Name', 'Date', 'Check-In', 'Check-Out', 'Total Hours', 'Status']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [67, 56, 202],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9.5,
      cellPadding: 8,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 41, 59],
      cellPadding: 7,
    },
    alternateRowStyles: {
      fillColor: [245, 243, 255],
    },
    styles: {
      lineColor: [226, 232, 240],
      lineWidth: 0.5,
    },
    didParseCell: applyStatusCellColor,
  });

  const dateSegment = dateFilter ? dateFilter : 'All_Dates';
  const filename = `All_Interns_Attendance_${dateSegment}.pdf`;

  return {
    doc,
    filename,
    stats: {
      dateLabel,
      totalPresent: presentRecords.length,
      totalAbsent: absentRecords.length,
      presentNames: presentRecords.map((r) =>
        r.status === 'Late' ? `${r.internName} (Late)` : r.internName
      ),
      absentNames: absentRecords.map((r) => r.internName),
    },
  };
}

export async function sharePDFOrWhatsAppFallback({
  doc,
  filename,
  title,
  whatsappText,
  fallbackToastMessage,
  addToast,
}) {
  const pdfBlob = doc.output('blob');
  const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });

  const canShareFiles =
    typeof navigator !== 'undefined' &&
    typeof navigator.canShare === 'function' &&
    typeof navigator.share === 'function' &&
    navigator.canShare({ files: [pdfFile] });

  if (canShareFiles) {
    try {
      await navigator.share({
        title,
        text: whatsappText,
        files: [pdfFile],
      });
      addToast('Attendance PDF shared!', 'success');
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return;
      }
      // Fall back to download + wa.me if native share fails
    }
  }

  // Desktop fallback: download PDF + notify + open pre-filled WhatsApp chat
  doc.save(filename);
  addToast(fallbackToastMessage, 'info');
  const waUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
}
