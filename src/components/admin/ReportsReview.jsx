import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Download,
  MessageSquare,
  FileText,
  FolderKanban,
  Calendar,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { downloadCSV, formatDisplayDate } from '../../utils/formatters';

export default function ReportsReview() {
  const { state, reviewReport, addToast } = usePortal();
  const [statusFilter, setStatusFilter] = useState('All');
  const [feedbackDrafts, setFeedbackDrafts] = useState({});

  const filteredReports = useMemo(() => {
    return state.reports.filter(
      (r) => statusFilter === 'All' || r.status === statusFilter
    );
  }, [state.reports, statusFilter]);

  const handleExportCSV = () => {
    if (filteredReports.length === 0) {
      addToast('No daily reports to export', 'warning');
      return;
    }
    const headers = [
      'Intern Name',
      'Date',
      'Project',
      'Tasks Completed',
      'Key Learnings',
      'Blockers',
      'Proof Link',
      'Status',
      'Mentor Feedback',
    ];
    const rows = filteredReports.map((r) => [
      r.internName,
      r.date,
      r.projectName,
      r.tasksCompleted,
      r.keyLearnings,
      r.blockers,
      r.proofLink,
      r.status,
      r.feedback || '',
    ]);
    downloadCSV('daily_reports_review.csv', headers, rows);
    addToast('Daily reports CSV exported!', 'success');
  };

  const getFeedbackValue = (report) =>
    feedbackDrafts[report.id] !== undefined
      ? feedbackDrafts[report.id]
      : report.feedback || '';

  const statusBadge = (status) => {
    if (status === 'Approved')
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20';
    if (status === 'Needs Revision')
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/20';
    return 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Daily Reports Review
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Inspect daily deliverables, open GitHub/Drive proof links, and send
            inline mentor feedback.
          </p>
        </div>

        <button onClick={handleExportCSV} className="btn-primary self-start">
          <Download className="w-4 h-4" />
          Export Reports CSV
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', 'Pending', 'Approved', 'Needs Revision'].map((tab) => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === tab
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                : 'glass-card text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filteredReports.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-2">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            No reports in &ldquo;{statusFilter}&rdquo;
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Submitted reports from interns will appear here for review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredReports.map((report) => {
            const draft = getFeedbackValue(report);
            return (
              <div
                key={report.id}
                className="glass-card p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                        {report.internName}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                          <FolderKanban className="w-3.5 h-3.5" />
                          {report.projectName}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDisplayDate(report.date)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${statusBadge(
                        report.status
                      )}`}
                    >
                      {report.status}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-3 text-sm">
                    <div className="p-3 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                        Tasks Completed
                      </p>
                      <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                        {report.tasksCompleted}
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                          Key Learnings
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {report.keyLearnings}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                          Blockers / Doubts
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {report.blockers || 'None'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Proof Link */}
                  {report.proofLink && (
                    <a
                      href={report.proofLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline bg-indigo-500/10 px-3 py-2 rounded-xl border border-indigo-500/20 max-w-full"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{report.proofLink}</span>
                    </a>
                  )}
                </div>

                {/* Inline Feedback + Approve / Needs Revision */}
                <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 space-y-3">
                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      <MessageSquare className="w-3.5 h-3.5" />
                      Inline Mentor Feedback
                    </label>
                    <input
                      type="text"
                      placeholder="Add constructive feedback or revision notes..."
                      value={draft}
                      onChange={(e) =>
                        setFeedbackDrafts((prev) => ({
                          ...prev,
                          [report.id]: e.target.value,
                        }))
                      }
                      className="glass-input py-2 text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() =>
                        reviewReport(report.id, 'Approved', draft)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all active:scale-[0.98]"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve
                    </button>

                    <button
                      onClick={() =>
                        reviewReport(report.id, 'Needs Revision', draft)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 transition-all active:scale-[0.98]"
                    >
                      <AlertTriangle className="w-4 h-4" />
                      Needs Revision
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
