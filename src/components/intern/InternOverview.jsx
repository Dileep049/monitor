import React from 'react';
import {
  ListTodo,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  FolderKanban,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import AttendanceWidget from './AttendanceWidget';
import { formatDisplayDate } from '../../utils/formatters';

export default function InternOverview({ onNavigate }) {
  const { state, activeIntern } = usePortal();

  const myTasks = state.tasks.filter((t) => t.internId === activeIntern.id);
  const completedCount = myTasks.filter((t) => t.status === 'Completed').length;
  const inProgressCount = myTasks.filter(
    (t) => t.status === 'In Progress'
  ).length;
  const myReports = state.reports.filter((r) => r.internId === activeIntern.id);
  const myAttendanceCount = state.attendance.filter(
    (a) =>
      a.internId === activeIntern.id &&
      (a.status === 'Present' || a.status === 'Late')
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Welcome back, {activeIntern.name.split(' ')[0]}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {activeIntern.role} • {activeIntern.department}
        </p>
      </div>

      {/* Live Attendance Widget */}
      <AttendanceWidget />

      {/* Quick KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigate('tasks')}
          className="glass-card-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <ListTodo className="w-5 h-5 text-indigo-500" />
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-extrabold mt-3">
            {inProgressCount} / {myTasks.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Tasks In Progress ({completedCount} completed)
          </p>
        </button>

        <button
          onClick={() => onNavigate('report')}
          className="glass-card-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <FileText className="w-5 h-5 text-violet-500" />
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-extrabold mt-3">{myReports.length}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Daily Reports Submitted
          </p>
        </button>

        <button
          onClick={() => onNavigate('attendance')}
          className="glass-card-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <Clock className="w-5 h-5 text-emerald-500" />
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-extrabold mt-3">{myAttendanceCount}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Days Present This Month
          </p>
        </button>
      </div>

      {/* Active Tasks Preview + Latest Mentor Feedback */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg">Priority Tasks</h3>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Open Task Board →
            </button>
          </div>
          {myTasks.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No tasks assigned yet.
            </p>
          ) : (
            <div className="space-y-3">
              {myTasks.slice(0, 3).map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-sm">{t.title}</p>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center gap-1 mt-0.5">
                      <FolderKanban className="w-3.5 h-3.5" />
                      {t.projectTitle} • Due {formatDisplayDate(t.deadline)}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 shrink-0">
                    {t.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg">Recent Report Feedback</h3>
            <button
              onClick={() => onNavigate('report')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Submit Today&apos;s Report →
            </button>
          </div>
          {myReports.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              You haven&apos;t submitted a daily report yet.
            </p>
          ) : (
            <div className="space-y-3">
              {myReports.slice(0, 2).map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {rep.projectName} • {formatDisplayDate(rep.date)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                      <CheckCircle2 className="w-3 h-3" />
                      {rep.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2">
                    {rep.tasksCompleted}
                  </p>
                  {rep.feedback && (
                    <p className="text-xs italic text-slate-500 dark:text-slate-400 border-l-2 border-indigo-500 pl-2.5">
                      Mentor: &ldquo;{rep.feedback}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
