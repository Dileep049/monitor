export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getOffsetDateISO(daysOffset) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimeFromTimestamp(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDurationSeconds(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function formatHoursDecimal(ms) {
  if (!ms || ms <= 0) return '0.0 hrs';
  const hrs = ms / (1000 * 60 * 60);
  return `${hrs.toFixed(1)} hrs`;
}

export function isValidUrl(value) {
  if (!value) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function downloadCSV(filename, headers, rows) {
  const escapeCell = (cell) => {
    const str = cell == null ? '' : String(cell);
    if (str.includes('"') || str.includes(',') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob([csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildWhatsAppReportUrl({
  internName,
  date,
  attendanceTiming,
  projectName,
  tasksCompleted,
  keyLearnings,
  blockers,
  proofLink,
}) {
  const lines = [
    `*Daily Internship Report*`,
    `*Intern:* ${internName}`,
    `*Date:* ${formatDisplayDate(date)}`,
    `*Attendance:* ${attendanceTiming || 'Checked In'}`,
    `*Project:* ${projectName}`,
    ``,
    `*Tasks Completed:*`,
    tasksCompleted,
    ``,
    `*Key Learnings:*`,
    keyLearnings,
  ];

  if (blockers && blockers.trim()) {
    lines.push('', `*Blockers / Doubts:*`, blockers.trim());
  }

  if (proofLink && proofLink.trim()) {
    lines.push('', `*Proof Link:* ${proofLink.trim()}`);
  }

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/?text=${text}`;
}
