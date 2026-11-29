import React from 'react';
import {
  Users,
  UserCheck,
  FolderKanban,
  FileClock,
  Activity,
  CheckCircle2,
  Clock,
  CalendarOff,
  FileText,
  ArrowUpRight,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';

export default function AdminOverview({ onNavigate }) {
  const { state, currentDate } = usePortal();
  const today = currentDate;

  const totalInterns = state.interns.length;
  const presentToday = state.attendance.filter(
    (a) => a.date === today && (a.status === 'Present' || a.status === 'Late')
  ).length;

  const activeProjects = new Set(
    state.tasks
      .filter((t) => t.status !== 'Completed')
      .map((t) => t.projectTitle)
  ).size;

  const pendingReports = state.reports.filter(
    (r) => r.status === 'Pending'
  ).length;

  const stats = [
    {
      label: 'Total Interns',
      value: totalInterns,
      sub: 'Across 6 engineering tracks',
      icon: Users,
      gradient: 'from-indigo-500 to-violet-500',
      tab: 'attendance',
    },
    {
      label: 'Present Today',
      value: presentToday,
      sub: `${Math.round((presentToday / Math.max(1, totalInterns)) * 100)}% attendance rate`,
      icon: UserCheck,
      gradient: 'from-emerald-500 to-teal-500',
      tab: 'attendance',
    },
    {
      label: 'Active Projects',
      value: activeProjects,
      sub: `${state.tasks.filter((t) => t.status !== 'Completed').length} open tasks`,
      icon: FolderKanban,
      gradient: 'from-amber-500 to-orange-500',
      tab: 'tasks',
    },
    {
      label: 'Pending Reports',
      value: pendingReports,
      sub: `${state.leaves.filter((l) => l.status === 'Pending').length} pending leaves`,
      icon: FileClock,
      gradient: 'from-rose-500 to-pink-500',
      tab: 'reports',
    },
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'report':
        return <FileText className="w-4 h-4 text-indigo-500" />;
      case 'leave':
        return <CalendarOff className="w-4 h-4 text-amber-500" />;
      case 'attendance':
        return <Clock className="w-4 h-4 text-emerald-500" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-violet-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Mentor Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time snapshot of intern attendance, active deliverables, and
            pending reviews.
          </p>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              onClick={() => onNavigate(stat.tab)}
              className="glass-card-hover p-5 text-left group"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center text-white shadow-lg`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div className="mt-4">
                <p className="text-3xl font-extrabold tracking-tight">
                  {stat.value}
                </p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-0.5">
                  {stat.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {stat.sub}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Activity Feed + Quick Intern Roster */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <Activity className="w-5 h-5 text-indigo-500" />
              <h2 className="text-lg font-bold">Recent Activity Feed</h2>
            </div>
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
              Live Updates
            </span>
          </div>

          {state.activities.length === 0 ? (
            <div className="text-center py-10 text-sm text-slate-500">
              No recent activity logged yet.
            </div>
          ) : (
            <div className="space-y-3">
              {state.activities.slice(0, 8).map((act) => (
                <div
                  key={act.id}
                  className="flex items-start gap-3.5 p-3 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5"
                >
                  <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 flex items-center justify-center shrink-0 shadow-sm">
                    {getActivityIcon(act.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 dark:text-slate-100 leading-snug">
                      {act.message}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Intern Roster Snapshot */}
        <div className="lg:col-span-5 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold">Intern Cohort</h2>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Assign Task →
            </button>
          </div>
          <div className="space-y-3">
            {state.interns.map((intern) => {
              const todayLog = state.attendance.find(
                (a) => a.internId === intern.id && a.date === today
              );
              const status = todayLog?.status || 'Not Checked In';
              const badgeColor =
                status === 'Present'
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : status === 'Late'
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                  : status === 'Absent'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                  : 'bg-slate-500/15 text-slate-600 dark:text-slate-300';

              return (
                <div
                  key={intern.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-white/5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full bg-gradient-to-br ${intern.gradient} flex items-center justify-center text-white text-xs font-bold shrink-0`}
                    >
                      {intern.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {intern.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {intern.role}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${badgeColor}`}
                  >
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
