import React, { useMemo, useState } from 'react';
import {
  PlusCircle,
  Search,
  Trash2,
  Calendar,
  FolderKanban,
  AlertCircle,
  ClipboardList,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { formatDisplayDate, getOffsetDateISO } from '../../utils/formatters';

export default function TaskAllocation() {
  const { state, assignTask, deleteTask } = usePortal();

  const [form, setForm] = useState({
    internId: state.interns[0]?.id || 'int-1',
    projectTitle: '',
    title: '',
    description: '',
    deadline: getOffsetDateISO(3),
    priority: 'Medium',
  });
  const [errors, setErrors] = useState({});

  const [search, setSearch] = useState('');
  const [filterIntern, setFilterIntern] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const validate = () => {
    const nextErrors = {};
    if (!form.internId) nextErrors.internId = 'Please select an intern.';
    if (!form.projectTitle.trim())
      nextErrors.projectTitle = 'Project title is required.';
    if (!form.title.trim()) nextErrors.title = 'Task title is required.';
    if (!form.description.trim())
      nextErrors.description = 'Task description is required.';
    if (!form.deadline) nextErrors.deadline = 'Deadline date is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    assignTask(form);
    setForm((prev) => ({
      ...prev,
      projectTitle: '',
      title: '',
      description: '',
    }));
    setErrors({});
  };

  const filteredTasks = useMemo(() => {
    return state.tasks.filter((task) => {
      const matchesSearch =
        !search.trim() ||
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.projectTitle.toLowerCase().includes(search.toLowerCase()) ||
        task.internName.toLowerCase().includes(search.toLowerCase());
      const matchesIntern =
        filterIntern === 'All' || task.internId === filterIntern;
      const matchesPriority =
        filterPriority === 'All' || task.priority === filterPriority;
      const matchesStatus =
        filterStatus === 'All' || task.status === filterStatus;
      return matchesSearch && matchesIntern && matchesPriority && matchesStatus;
    });
  }, [state.tasks, search, filterIntern, filterPriority, filterStatus]);

  const priorityBadge = (priority) => {
    if (priority === 'High')
      return 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/20';
    if (priority === 'Medium')
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/20';
    return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20';
  };

  const statusBadge = (status) => {
    if (status === 'Completed')
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300';
    if (status === 'In Progress')
      return 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300';
    return 'bg-slate-500/15 text-slate-600 dark:text-slate-300';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Project & Task Allocation
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Assign new deliverables to interns and track progress across active
          projects.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Create Task Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 glass-card p-6 space-y-4"
        >
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200/70 dark:border-white/10">
            <PlusCircle className="w-5 h-5 text-indigo-500" />
            <h2 className="text-lg font-bold">Assign New Task</h2>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Intern Name
            </label>
            <select
              value={form.internId}
              onChange={(e) => setForm({ ...form, internId: e.target.value })}
              className="glass-input"
            >
              {state.interns.map((i) => (
                <option
                  key={i.id}
                  value={i.id}
                  className="bg-white dark:bg-slate-900"
                >
                  {i.name} ({i.role})
                </option>
              ))}
            </select>
            {errors.internId && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.internId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Project Title
            </label>
            <input
              type="text"
              placeholder="e.g., InternPulse Portal"
              value={form.projectTitle}
              onChange={(e) =>
                setForm({ ...form, projectTitle: e.target.value })
              }
              className="glass-input"
            />
            {errors.projectTitle && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.projectTitle}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Task Summary
            </label>
            <input
              type="text"
              placeholder="e.g., Implement dark mode toggle"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="glass-input"
            />
            {errors.title && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.title}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="Scope, acceptance criteria, or links..."
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="glass-input resize-none"
            />
            {errors.description && (
              <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Deadline
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="glass-input"
              />
              {errors.deadline && (
                <p className="text-xs text-rose-500 mt-1">{errors.deadline}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="glass-input"
              >
                <option value="High" className="bg-white dark:bg-slate-900">
                  High
                </option>
                <option value="Medium" className="bg-white dark:bg-slate-900">
                  Medium
                </option>
                <option value="Low" className="bg-white dark:bg-slate-900">
                  Low
                </option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary w-full">
            <PlusCircle className="w-4 h-4" />
            Assign Task
          </button>
        </form>

        {/* Filterable Table */}
        <div className="lg:col-span-8 glass-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold">
              Assigned Tasks ({filteredTasks.length})
            </h2>

            <div className="relative flex-1 max-w-xs">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search project, task, intern..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="glass-input pl-9 py-2"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <select
              value={filterIntern}
              onChange={(e) => setFilterIntern(e.target.value)}
              className="glass-input py-2 text-xs"
            >
              <option value="All" className="bg-white dark:bg-slate-900">
                All Interns
              </option>
              {state.interns.map((i) => (
                <option
                  key={i.id}
                  value={i.id}
                  className="bg-white dark:bg-slate-900"
                >
                  {i.name}
                </option>
              ))}
            </select>

            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="glass-input py-2 text-xs"
            >
              <option value="All" className="bg-white dark:bg-slate-900">
                All Priorities
              </option>
              <option value="High" className="bg-white dark:bg-slate-900">
                High Priority
              </option>
              <option value="Medium" className="bg-white dark:bg-slate-900">
                Medium Priority
              </option>
              <option value="Low" className="bg-white dark:bg-slate-900">
                Low Priority
              </option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="glass-input py-2 text-xs"
            >
              <option value="All" className="bg-white dark:bg-slate-900">
                All Statuses
              </option>
              <option value="To-Do" className="bg-white dark:bg-slate-900">
                To-Do
              </option>
              <option
                value="In Progress"
                className="bg-white dark:bg-slate-900"
              >
                In Progress
              </option>
              <option value="Completed" className="bg-white dark:bg-slate-900">
                Completed
              </option>
            </select>
          </div>

          {/* Table */}
          {filteredTasks.length === 0 ? (
            <div className="text-center py-14 space-y-2">
              <ClipboardList className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="font-semibold text-slate-700 dark:text-slate-200">
                No matching tasks found
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try clearing filters or assign a new task using the form.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-2 px-2">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-slate-200/70 dark:border-white/10 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3 pr-3">Task & Project</th>
                    <th className="py-3 px-3">Intern</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 px-3">Deadline</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 pl-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/50 dark:divide-white/5 text-sm">
                  {filteredTasks.map((task) => (
                    <tr
                      key={task.id}
                      className="hover:bg-white/50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 pr-3 max-w-xs">
                        <p className="font-semibold text-slate-900 dark:text-white leading-snug">
                          {task.title}
                        </p>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center gap-1 mt-0.5">
                          <FolderKanban className="w-3.5 h-3.5" />
                          {task.projectTitle}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {task.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap font-medium">
                        {task.internName}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${priorityBadge(
                            task.priority
                          )}`}
                        >
                          {task.priority}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDisplayDate(task.deadline)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusBadge(
                            task.status
                          )}`}
                        >
                          {task.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-3 text-right">
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                          title="Delete task"
                          aria-label={`Delete ${task.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
