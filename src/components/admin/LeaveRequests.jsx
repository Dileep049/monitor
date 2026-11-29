import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  CalendarOff,
  Calendar,
  Clock,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { formatDisplayDate } from '../../utils/formatters';

export default function LeaveRequests() {
  const { state, updateLeaveStatus } = usePortal();
  const [filter, setFilter] = useState('All');

  const filteredLeaves = useMemo(() => {
    return state.leaves.filter(
      (lv) => filter === 'All' || lv.status === filter
    );
  }, [state.leaves, filter]);

  const badgeClass = (status) => {
    if (status === 'Approved')
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20';
    if (status === 'Rejected')
      return 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/20';
    return 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/20';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Leave Requests
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review and act on intern leave applications.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Approved', 'Rejected'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === tab
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                  : 'glass-card text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filteredLeaves.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-2">
          <CalendarOff className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="font-semibold text-slate-700 dark:text-slate-200">
            No leave requests found
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            There are no {filter.toLowerCase()} leave applications at the moment.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredLeaves.map((leave) => (
            <div
              key={leave.id}
              className="glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {leave.internName}
                  </h3>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
                    {leave.leaveType}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${badgeClass(
                      leave.status
                    )}`}
                  >
                    {leave.status}
                  </span>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {leave.reason}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    {formatDisplayDate(leave.fromDate)} →{' '}
                    {formatDisplayDate(leave.toDate)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Applied on {formatDisplayDate(leave.appliedAt)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => updateLeaveStatus(leave.id, 'Approved')}
                  disabled={leave.status === 'Approved'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white shadow-sm transition-all active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve
                </button>
                <button
                  onClick={() => updateLeaveStatus(leave.id, 'Rejected')}
                  disabled={leave.status === 'Rejected'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 disabled:opacity-45 disabled:cursor-not-allowed text-rose-600 dark:text-rose-300 border border-rose-500/25 transition-all active:scale-95"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
