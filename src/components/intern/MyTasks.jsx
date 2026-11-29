import React from 'react';
import {
  FolderKanban,
  Calendar,
  CheckCircle2,
  CircleDot,
  Circle,
  ClipboardList,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { formatDisplayDate } from '../../utils/formatters';

const STATUS_COLUMNS = [
  {
    key: 'To-Do',
    icon: Circle,
    accent: 'text-slate-500',
    pill: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
  },
  {
    key: 'In Progress',
    icon: CircleDot,
    accent: 'text-indigo-500',
    pill: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300',
  },
  {
    key: 'Completed',
    icon: CheckCircle2,
    accent: 'text-emerald-500',
    pill: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  },
];

export default function MyTasks() {
  const { state, activeIntern, updateTaskStatus } = usePortal();
  const myTasks = state.tasks.filter((t) => t.internId === activeIntern.id);

  const priorityBadge = (priority) => {
    if (priority === 'High')
      return 'bg-rose-500/15 text-rose-600 dark:text-rose-300';
    if (priority === 'Medium')
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300';
    return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          My Projects & Tasks
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Update your task progress between To-Do, In Progress, and Completed —
          your mentor sees updates immediately.
        </p>
      </div>

      {myTasks.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-2">
          <ClipboardList className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            No tasks assigned to {activeIntern.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Switch to the Admin view to assign a task or check back later.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {STATUS_COLUMNS.map((col) => {
            const Icon = col.icon;
            const colTasks = myTasks.filter((t) => t.status === col.key);

            return (
              <div key={col.key} className="glass-card p-4 space-y-3.5">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${col.accent}`} />
                    <h2 className="font-bold text-sm">{col.key}</h2>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${col.pill}`}
                  >
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300/70 dark:border-slate-700/70 p-6 text-center text-xs text-slate-400">
                    No tasks in {col.key}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="p-4 rounded-xl bg-white/75 dark:bg-slate-800/60 border border-slate-200/70 dark:border-white/10 shadow-sm hover:shadow-md transition-all space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                            <FolderKanban className="w-3.5 h-3.5" />
                            {task.projectTitle}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${priorityBadge(
                              task.priority
                            )}`}
                          >
                            {task.priority}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-semibold text-sm leading-snug text-slate-900 dark:text-white">
                            {task.title}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {task.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/5 gap-2">
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDisplayDate(task.deadline)}
                          </span>

                          <select
                            value={task.status}
                            onChange={(e) =>
                              updateTaskStatus(task.id, e.target.value)
                            }
                            aria-label={`Change status for ${task.title}`}
                            className="text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                          >
                            <option value="To-Do">To-Do</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
