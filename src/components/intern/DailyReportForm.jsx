import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  MessageCircle,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  FileText,
  Sparkles,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  buildWhatsAppReportUrl,
  formatDisplayDate,
  isValidUrl,
} from '../../utils/formatters';

export default function DailyReportForm() {
  const { state, currentDate, activeIntern, submitDailyReport } = usePortal();

  const [form, setForm] = useState({
    date: currentDate,
    projectName: '',
    tasksCompleted: '',
    keyLearnings: '',
    blockers: '',
    proofLink: '',
  });
  const [errors, setErrors] = useState({});
  const [lastSubmitted, setLastSubmitted] = useState(null);
  const prevDateRef = useRef(currentDate);

  useEffect(() => {
    if (currentDate !== prevDateRef.current) {
      setForm((prev) =>
        prev.date === prevDateRef.current ? { ...prev, date: currentDate } : prev
      );
      prevDateRef.current = currentDate;
    }
  }, [currentDate]);

  const myReports = state.reports.filter((r) => r.internId === activeIntern.id);

  const validate = () => {
    const next = {};
    if (!form.date) next.date = 'Date is required.';
    if (!form.projectName.trim())
      next.projectName = 'Project name is required.';
    if (!form.tasksCompleted.trim())
      next.tasksCompleted = 'Please summarize the tasks you completed.';
    if (!form.keyLearnings.trim())
      next.keyLearnings = 'Please mention your key learnings.';
    if (!form.proofLink.trim()) {
      next.proofLink = 'A GitHub or Google Drive proof link is required.';
    } else if (!isValidUrl(form.proofLink)) {
      next.proofLink = 'Please enter a valid URL starting with http:// or https://';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const created = submitDailyReport(form);
    setLastSubmitted(created);
    setForm({
      date: currentDate,
      projectName: '',
      tasksCompleted: '',
      keyLearnings: '',
      blockers: '',
      proofLink: '',
    });
    setErrors({});
  };

  const statusBadge = (status) => {
    if (status === 'Approved')
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300';
    if (status === 'Needs Revision')
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300';
    return 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Daily Report Submission
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Log your daily progress, share proof links, and send a formatted summary
          to your mentor on WhatsApp.
        </p>
      </div>

      {/* Success Banner with One-Click WhatsApp Share */}
      {lastSubmitted && (
        <div className="glass-card p-5 border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-up">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Report submitted for {formatDisplayDate(lastSubmitted.date)}!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Attendance timing ({lastSubmitted.attendanceTiming}) and tasks
                are ready to share.
              </p>
            </div>
          </div>

          <a
            href={buildWhatsAppReportUrl(lastSubmitted)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2.5 text-sm shadow-lg shadow-emerald-600/25 transition-all active:scale-[0.98] shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            Send Report to Sir on WhatsApp
          </a>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 glass-card p-6 space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="glass-input"
              />
              {errors.date && (
                <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.date}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Project Name
              </label>
              <input
                type="text"
                placeholder="e.g., InternPulse Portal"
                value={form.projectName}
                onChange={(e) =>
                  setForm({ ...form, projectName: e.target.value })
                }
                className="glass-input"
              />
              {errors.projectName && (
                <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.projectName}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Tasks Completed
            </label>
            <textarea
              rows={3}
              placeholder="Summarize what you built, fixed, or tested today..."
              value={form.tasksCompleted}
              onChange={(e) =>
                setForm({ ...form, tasksCompleted: e.target.value })
              }
              className="glass-input resize-none"
            />
            {errors.tasksCompleted && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.tasksCompleted}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Key Learnings
            </label>
            <textarea
              rows={2}
              placeholder="Concepts, tools, or debugging insights..."
              value={form.keyLearnings}
              onChange={(e) =>
                setForm({ ...form, keyLearnings: e.target.value })
              }
              className="glass-input resize-none"
            />
            {errors.keyLearnings && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.keyLearnings}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Blockers / Doubts (Optional)
            </label>
            <input
              type="text"
              placeholder="Any dependencies or questions for Mentor/Sir..."
              value={form.blockers}
              onChange={(e) => setForm({ ...form, blockers: e.target.value })}
              className="glass-input"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Proof Link (GitHub PR / Google Drive URL)
            </label>
            <input
              type="url"
              placeholder="https://github.com/org/repo/pull/42"
              value={form.proofLink}
              onChange={(e) => setForm({ ...form, proofLink: e.target.value })}
              className="glass-input"
            />
            {errors.proofLink && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.proofLink}
              </p>
            )}
          </div>

          <button type="submit" className="btn-primary w-full py-3">
            <Send className="w-4 h-4" />
            Submit Daily Report
          </button>
        </form>

        {/* Submission History */}
        <div className="lg:col-span-6 glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">
              My Submitted Reports ({myReports.length})
            </h2>
          </div>

          {myReports.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <FileText className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="font-semibold text-sm text-slate-700 dark:text-slate-200">
                No reports submitted yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Fill out the form to log today&apos;s progress.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5 max-h-[580px] overflow-y-auto pr-1">
              {myReports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm">{rep.projectName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatDisplayDate(rep.date)} • {rep.attendanceTiming}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${statusBadge(
                        rep.status
                      )}`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {rep.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rep.tasksCompleted}
                  </p>

                  {rep.feedback && (
                    <div className="p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-700 dark:text-indigo-200">
                      <strong>Mentor Feedback:</strong> {rep.feedback}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {rep.proofLink && (
                      <a
                        href={rep.proofLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View Proof
                      </a>
                    )}

                    <a
                      href={buildWhatsAppReportUrl(rep)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Share on WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
