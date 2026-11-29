import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Download,
  Clock,
  Calendar,
  Users,
  CheckCircle2,
  XCircle,
  FileDown,
  MessageCircle,
  CalendarDays,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { downloadCSV, formatDisplayDate } from '../../utils/formatters';
import {
  buildMasterAttendancePDF,
  sharePDFOrWhatsAppFallback,
} from '../../utils/pdfExport';

export default function AttendanceMonitor() {
  const { state, currentDate, markAttendanceManual, addToast } = usePortal();
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState(currentDate);
  const [statusFilter, setStatusFilter] = useState('All');
  const prevDateRef = useRef(currentDate);

  // When 12:00 AM midnight passes, automatically advance dateFilter if Admin was viewing Today
  useEffect(() => {
    if (dateFilter === prevDateRef.current && currentDate !== prevDateRef.current) {
      setDateFilter(currentDate);
    }
    prevDateRef.current = currentDate;
  }, [currentDate, dateFilter]);

  const displayedRows = useMemo(() => {
    let rows = [];

    if (dateFilter) {
      rows = state.interns.map((intern) => {
        const record = state.attendance.find(
          (a) =>
            a.date === dateFilter &&
            (a.internId === intern.id || a.internEmail === intern.email)
        );
        if (record) return record;
        return {
          id: `unmarked-${intern.id}-${dateFilter}`,
          internId: intern.id,
          internEmail: intern.email,
          internName: intern.name,
          date: dateFilter,
          checkIn: '—',
          checkOut: '—',
          totalHours: '0.0 hrs',
          status: 'Not Marked',
        };
      });
    } else {
      rows = [...state.attendance].sort((a, b) => (a.date < b.date ? 1 : -1));
    }

    return rows.filter((entry) => {
      const matchesSearch =
        !search.trim() ||
        entry.internName.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === 'All' || entry.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [state.interns, state.attendance, search, dateFilter, statusFilter]);

  const getMasterRecordsForExport = () => {
    if (dateFilter) {
      return state.interns.map((intern) => {
        const record = state.attendance.find(
          (a) =>
            a.date === dateFilter &&
            (a.internId === intern.id || a.internEmail === intern.email)
        );
        if (record) return record;
        return {
          id: `unmarked-${intern.id}-${dateFilter}`,
          internId: intern.id,
          internEmail: intern.email,
          internName: intern.name,
          date: dateFilter,
          checkIn: '—',
          checkOut: '—',
          totalHours: '0.0 hrs',
          status: 'Not Marked',
        };
      });
    }
    return [...state.attendance].sort((a, b) => (a.date < b.date ? 1 : -1));
  };

  const handleExportCSV = () => {
    if (displayedRows.length === 0) {
      addToast('No attendance records to export', 'warning');
      return;
    }
    const headers = [
      'Intern Name',
      'Date',
      'Check-In Time',
      'Check-Out Time',
      'Total Hours',
      'Status',
    ];
    const rows = displayedRows.map((a) => [
      a.internName,
      a.date,
      a.checkIn,
      a.checkOut,
      a.totalHours,
      a.status,
    ]);
    downloadCSV(`attendance_${dateFilter || 'all'}.csv`, headers, rows);
    addToast('Attendance CSV exported!', 'success');
  };

  const handleDownloadAllPDF = () => {
    const records = getMasterRecordsForExport();
    if (records.length === 0) {
      addToast('No attendance records to export', 'warning');
      return;
    }
    const { doc, filename } = buildMasterAttendancePDF({
      records,
      dateFilter,
    });
    doc.save(filename);
    addToast('Master attendance PDF downloaded!', 'success');
  };

  const handleShareMasterPDFOnWhatsApp = async () => {
    const records = getMasterRecordsForExport();
    if (records.length === 0) {
      addToast('No attendance records to share', 'warning');
      return;
    }
    const { doc, filename, stats } = buildMasterAttendancePDF({
      records,
      dateFilter,
    });

    const summaryLines = [
      `*InternPulse — Daily Attendance Summary*`,
      `*Date:* ${stats.dateLabel}`,
      `*Present (${stats.totalPresent}):* ${
        stats.presentNames.length > 0 ? stats.presentNames.join(', ') : 'None'
      }`,
      `*Absent (${stats.totalAbsent}):* ${
        stats.absentNames.length > 0 ? stats.absentNames.join(', ') : 'None'
      }`,
    ];

    await sharePDFOrWhatsAppFallback({
      doc,
      filename,
      title: `InternPulse Master Attendance (${stats.dateLabel})`,
      whatsappText: summaryLines.join('\n'),
      fallbackToastMessage: 'Master PDF downloaded! Attach it in WhatsApp.',
      addToast,
    });
  };

  const statusBadge = (status) => {
    if (status === 'Present')
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25';
    if (status === 'Late')
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/25';
    if (status === 'Absent')
      return 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/25';
    return 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border border-slate-500/20';
  };

  const isViewingToday = dateFilter === currentDate;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Attendance Monitor
            </h1>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
              <CalendarDays className="w-3.5 h-3.5" />
              Today: {formatDisplayDate(currentDate)}
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isViewingToday
              ? "Viewing today's live attendance sheet (auto-resets daily at 12:00 AM)."
              : dateFilter
              ? `Viewing saved attendance records for ${formatDisplayDate(dateFilter)}.`
              : 'Viewing all preserved attendance history across dates.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={handleExportCSV} className="btn-secondary">
            <Download className="w-4 h-4" />
            Export Attendance CSV
          </button>

          <button onClick={handleDownloadAllPDF} className="btn-primary">
            <FileDown className="w-4 h-4" />
            Download All Attendance PDF
          </button>

          <button
            onClick={handleShareMasterPDFOnWhatsApp}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-4 py-2.5 text-sm shadow-md shadow-emerald-600/20 active:scale-[0.98] transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            Share PDF on WhatsApp
          </button>
        </div>
      </div>

      <div className="glass-card p-6 space-y-5">
        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search intern name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="glass-input pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="glass-input pl-9"
              />
            </div>
            {dateFilter ? (
              <button
                onClick={() => setDateFilter('')}
                className="btn-secondary px-3 py-2.5 text-xs shrink-0"
              >
                All Dates
              </button>
            ) : (
              <button
                onClick={() => setDateFilter(currentDate)}
                className="btn-secondary px-3 py-2.5 text-xs shrink-0"
              >
                Today
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-input"
          >
            <option value="All" className="bg-white dark:bg-slate-900">
              All Statuses
            </option>
            <option value="Present" className="bg-white dark:bg-slate-900">
              Present
            </option>
            <option value="Late" className="bg-white dark:bg-slate-900">
              Late
            </option>
            <option value="Absent" className="bg-white dark:bg-slate-900">
              Absent
            </option>
            {dateFilter && (
              <option value="Not Marked" className="bg-white dark:bg-slate-900">
                Not Marked
              </option>
            )}
          </select>
        </div>

        {/* Table */}
        {displayedRows.length === 0 ? (
          <div className="text-center py-14 space-y-2">
            <Users className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="font-semibold text-slate-700 dark:text-slate-200">
              No attendance records match your filters
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select Today or clear the search/status filters to see all interns.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="border-b border-slate-200/70 dark:border-white/10 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 pr-3">Intern</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Check-In</th>
                  <th className="py-3 px-3">Check-Out</th>
                  <th className="py-3 px-3">Total Hours</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 text-right">Mark Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50 dark:divide-white/5 text-sm">
                {displayedRows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-white/50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 pr-3 font-semibold whitespace-nowrap">
                      {row.internName}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {formatDisplayDate(row.date)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-500" />
                        {row.checkIn}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs whitespace-nowrap">
                      {row.checkOut}
                    </td>
                    <td className="py-3.5 px-3 font-medium whitespace-nowrap">
                      {row.totalHours}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusBadge(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            markAttendanceManual(
                              row.internId,
                              row.date,
                              'Present'
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 ${
                            row.status === 'Present'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            markAttendanceManual(
                              row.internId,
                              row.date,
                              'Absent'
                            )
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 ${
                            row.status === 'Absent'
                              ? 'bg-rose-600 text-white shadow-sm'
                              : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/25'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
