import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarOff,
  Clock,
  Send,
  AlertCircle,
  Calendar,
  FileDown,
  MessageCircle,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { formatDisplayDate } from '../../utils/formatters';
import {
  buildInternAttendancePDF,
  sharePDFOrWhatsAppFallback,
} from '../../utils/pdfExport';

export default function AttendanceAndLeave() {
  const { state, currentDate, activeIntern, submitLeaveRequest, addToast } =
    usePortal();

  const [monthFilter, setMonthFilter] = useState(currentDate.slice(0, 7));
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'Medical Leave',
    fromDate: currentDate,
    toDate: currentDate,
    reason: '',
  });
  const [errors, setErrors] = useState({});
  const prevDateRef = useRef(currentDate);

  useEffect(() => {
    if (currentDate !== prevDateRef.current) {
      const prevMonth = prevDateRef.current.slice(0, 7);
      const nextMonth = currentDate.slice(0, 7);
      if (monthFilter === prevMonth) {
        setMonthFilter(nextMonth);
      }
      setLeaveForm((prev) => ({
        ...prev,
        fromDate:
          prev.fromDate === prevDateRef.current ? currentDate : prev.fromDate,
        toDate:
          prev.toDate === prevDateRef.current ? currentDate : prev.toDate,
      }));
      prevDateRef.current = currentDate;
    }
  }, [currentDate, monthFilter]);

  const myAttendance = useMemo(() => {
    return state.attendance
      .filter(
        (a) =>
          (a.internId === activeIntern.id ||
            a.internEmail === activeIntern.email) &&
          (!monthFilter || a.date.startsWith(monthFilter))
      )
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [state.attendance, activeIntern.id, activeIntern.email, monthFilter]);

  const myLeaves = useMemo(() => {
    return state.leaves.filter((l) => l.internId === activeIntern.id);
  }, [state.leaves, activeIntern.id]);

  const getDateRangeLabel = () => {
    if (!monthFilter) return 'All Months';
    const [year, month] = monthFilter.split('-').map(Number);
    if (!year || !month) return monthFilter;
    return new Date(year, month - 1, 1).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
  };

  const handleDownloadMyPDF = () => {
    if (myAttendance.length === 0) {
      addToast('No attendance records available to generate PDF', 'warning');
      return;
    }
    const { doc, filename } = buildInternAttendancePDF({
      intern: activeIntern,
      records: myAttendance,
      dateRangeLabel: getDateRangeLabel(),
    });
    doc.save(filename);
    addToast('Personal attendance PDF downloaded!', 'success');
  };

  const handleShareMyPDFOnWhatsApp = async () => {
    if (myAttendance.length === 0) {
      addToast('No attendance records available to share', 'warning');
      return;
    }
    const rangeLabel = getDateRangeLabel();
    const { doc, filename, stats } = buildInternAttendancePDF({
      intern: activeIntern,
      records: myAttendance,
      dateRangeLabel: rangeLabel,
    });

    const summaryText = [
      `*InternPulse — Attendance Summary*`,
      `*Intern:* ${activeIntern.name}`,
      `*Period:* ${rangeLabel}`,
      `*Present Days:* ${stats.presentDays}`,
      `*Absent Days:* ${stats.absentDays}`,
      `*Attendance %:* ${stats.attendancePct}%`,
    ].join('\n');

    await sharePDFOrWhatsAppFallback({
      doc,
      filename,
      title: `${activeIntern.name} Attendance Report`,
      whatsappText: summaryText,
      fallbackToastMessage: 'PDF downloaded! Attach it in the WhatsApp chat.',
      addToast,
    });
  };

  const validateLeave = () => {
    const next = {};
    if (!leaveForm.fromDate) next.fromDate = 'Start date is required.';
    if (!leaveForm.toDate) next.toDate = 'End date is required.';
    if (
      leaveForm.fromDate &&
      leaveForm.toDate &&
      leaveForm.toDate < leaveForm.fromDate
    ) {
      next.toDate = 'End date cannot be earlier than start date.';
    }
    if (!leaveForm.reason.trim())
      next.reason = 'Please provide a brief reason for your leave.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    if (!validateLeave()) return;
    submitLeaveRequest(leaveForm);
    setLeaveForm({
      leaveType: 'Medical Leave',
      fromDate: currentDate,
      toDate: currentDate,
      reason: '',
    });
    setErrors({});
  };

  const attendanceBadge = (status) => {
    if (status === 'Present')
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300';
    if (status === 'Late')
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300';
    return 'bg-rose-500/15 text-rose-600 dark:text-rose-300';
  };

  const leaveBadge = (status) => {
    if (status === 'Approved')
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300';
    if (status === 'Rejected')
      return 'bg-rose-500/15 text-rose-600 dark:text-rose-300';
    return 'bg-amber-500/15 text-amber-600 dark:text-amber-300';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Attendance History & Leave Request
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review your monthly attendance logs, export or share your PDF report,
          and submit leave requests to your mentor.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Personal Monthly Attendance Log Table */}
        <div className="lg:col-span-7 glass-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-500" />
              Attendance History
            </h2>

            <div className="flex items-center gap-2">
              <input
                type="month"
                value={monthFilter}
                onChange={(e) => setMonthFilter(e.target.value)}
                className="glass-input py-1.5 text-xs w-auto"
              />
              {monthFilter && (
                <button
                  onClick={() => setMonthFilter('')}
                  className="btn-secondary py-1.5 px-2.5 text-xs"
                >
                  All
                </button>
              )}
            </div>
          </div>

          {/* PDF Download & WhatsApp Share Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadMyPDF}
              className="btn-primary py-2 px-3.5 text-xs"
            >
              <FileDown className="w-4 h-4" />
              Download My Attendance PDF
            </button>

            <button
              type="button"
              onClick={handleShareMyPDFOnWhatsApp}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-3.5 py-2 text-xs shadow-md shadow-emerald-600/20 active:scale-[0.98] transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Share PDF on WhatsApp
            </button>
          </div>

          {myAttendance.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Calendar className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="font-semibold text-sm text-slate-700 dark:text-slate-200">
                No attendance logs for this month
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Check in from your dashboard or clear the month filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-left border-collapse min-w-[480px]">
                <thead>
                  <tr className="border-b border-slate-200/70 dark:border-white/10 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3 pr-3">Date</th>
                    <th className="py-3 px-3">Check-In</th>
                    <th className="py-3 px-3">Check-Out</th>
                    <th className="py-3 px-3">Hours</th>
                    <th className="py-3 pl-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 dark:divide-white/5 text-sm">
                  {myAttendance.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-3 font-medium">
                        {formatDisplayDate(row.date)}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs">
                        {row.checkIn}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs">
                        {row.checkOut}
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold">
                        {row.totalHours}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${attendanceBadge(
                            row.status
                          )}`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Leave Request Form & History */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleLeaveSubmit}
            className="glass-card p-6 space-y-4"
          >
            <div className="flex items-center gap-2 pb-2 border-b border-slate-200/70 dark:border-white/10">
              <CalendarOff className="w-5 h-5 text-indigo-500" />
              <h2 className="text-lg font-bold">Request Leave</h2>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Leave Type
              </label>
              <select
                value={leaveForm.leaveType}
                onChange={(e) =>
                  setLeaveForm({ ...leaveForm, leaveType: e.target.value })
                }
                className="glass-input"
              >
                <option
                  value="Medical Leave"
                  className="bg-white dark:bg-slate-900"
                >
                  Medical Leave
                </option>
                <option
                  value="Personal Leave"
                  className="bg-white dark:bg-slate-900"
                >
                  Personal Leave
                </option>
                <option
                  value="Academic Exam"
                  className="bg-white dark:bg-slate-900"
                >
                  Academic Exam
                </option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  From Date
                </label>
                <input
                  type="date"
                  value={leaveForm.fromDate}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, fromDate: e.target.value })
                  }
                  className="glass-input"
                />
                {errors.fromDate && (
                  <p className="text-xs text-rose-500 mt-1">{errors.fromDate}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  To Date
                </label>
                <input
                  type="date"
                  value={leaveForm.toDate}
                  onChange={(e) =>
                    setLeaveForm({ ...leaveForm, toDate: e.target.value })
                  }
                  className="glass-input"
                />
                {errors.toDate && (
                  <p className="text-xs text-rose-500 mt-1">{errors.toDate}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Reason
              </label>
              <textarea
                rows={3}
                placeholder="Briefly describe the reason for leave..."
                value={leaveForm.reason}
                onChange={(e) =>
                  setLeaveForm({ ...leaveForm, reason: e.target.value })
                }
                className="glass-input resize-none"
              />
              {errors.reason && (
                <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.reason}
                </p>
              )}
            </div>

            <button type="submit" className="btn-primary w-full">
              <Send className="w-4 h-4" />
              Submit Leave Request
            </button>
          </form>

          {/* My Leave History */}
          <div className="glass-card p-5 space-y-3">
            <h3 className="font-bold text-sm">My Leave Applications</h3>
            {myLeaves.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No leave requests submitted yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {myLeaves.map((lv) => (
                  <div
                    key={lv.id}
                    className="p-3 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">
                        {lv.leaveType}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${leaveBadge(
                          lv.status
                        )}`}
                      >
                        {lv.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {formatDisplayDate(lv.fromDate)} →{' '}
                      {formatDisplayDate(lv.toDate)}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      {lv.reason}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
