import React, { useEffect, useState } from 'react';
import { LogIn, LogOut, Clock, CheckCircle2, CalendarDays } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import {
  formatDisplayDate,
  formatDurationSeconds,
} from '../../utils/formatters';

export default function AttendanceWidget() {
  const { state, currentDate, activeIntern, checkInToday, checkOutToday } =
    usePortal();
  const today = currentDate;

  const todayRecord = state.attendance.find(
    (a) =>
      a.date === today &&
      (a.internId === activeIntern.id || a.internEmail === activeIntern.email)
  );

  const isCheckedIn = Boolean(
    todayRecord && todayRecord.checkIn && todayRecord.checkIn !== '—'
  );
  const isCheckedOut = Boolean(
    todayRecord && todayRecord.checkOut && todayRecord.checkOut !== '—'
  );

  const startTimestamp =
    todayRecord?.checkInTimestamp ||
    (state.liveCheckIn?.internId === activeIntern.id &&
    state.liveCheckIn?.date === today
      ? state.liveCheckIn.checkInTimestamp
      : null);

  const endTimestamp =
    todayRecord?.checkOutTimestamp ||
    (state.liveCheckIn?.internId === activeIntern.id &&
    state.liveCheckIn?.date === today
      ? state.liveCheckIn.checkOutTimestamp
      : null);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isCheckedIn || !startTimestamp) {
      setElapsedSeconds(0);
      return;
    }

    if (isCheckedOut && endTimestamp) {
      setElapsedSeconds(
        Math.max(0, Math.floor((endTimestamp - startTimestamp) / 1000))
      );
      return;
    }

    const update = () => {
      setElapsedSeconds(
        Math.max(0, Math.floor((Date.now() - startTimestamp) / 1000))
      );
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [isCheckedIn, isCheckedOut, startTimestamp, endTimestamp, today]);

  return (
    <div className="glass-card p-6 relative overflow-hidden">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isCheckedIn && !isCheckedOut
                  ? 'bg-emerald-500 animate-pulse'
                  : isCheckedOut
                  ? 'bg-indigo-500'
                  : 'bg-slate-400'
              }`}
            />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
              <CalendarDays className="w-3.5 h-3.5" />
              Today: {formatDisplayDate(today)}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Resets daily at 12:00 AM
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold">
            {todayRecord?.status === 'Absent'
              ? 'Marked Absent Today'
              : isCheckedOut
              ? 'Shift Completed'
              : isCheckedIn
              ? 'Currently Working'
              : 'Ready to Start Your Day?'}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
            <span>
              Check-In:{' '}
              <strong className="font-mono">
                {todayRecord?.checkIn || 'Not yet'}
              </strong>
            </span>
            <span>•</span>
            <span>
              Check-Out:{' '}
              <strong className="font-mono">
                {todayRecord?.checkOut || '—'}
              </strong>
            </span>
            {todayRecord?.status && (
              <>
                <span>•</span>
                <span
                  className={`font-semibold ${
                    todayRecord.status === 'Absent'
                      ? 'text-rose-600 dark:text-rose-400'
                      : todayRecord.status === 'Late'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {todayRecord.status}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Live Timer + Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="px-5 py-3 rounded-2xl bg-slate-900/5 dark:bg-slate-950/60 border border-slate-200/70 dark:border-white/10 text-center">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold flex items-center justify-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              Live Working Timer
            </p>
            <p className="text-2xl sm:text-3xl font-mono font-extrabold tracking-wider text-indigo-600 dark:text-indigo-300 mt-0.5">
              {startTimestamp
                ? formatDurationSeconds(elapsedSeconds)
                : todayRecord?.totalHours || '00:00:00'}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {!isCheckedIn ? (
              <button
                onClick={checkInToday}
                className="btn-primary py-3 px-5 text-sm w-full sm:w-auto"
              >
                <LogIn className="w-4 h-4" />
                Check-In
              </button>
            ) : !isCheckedOut ? (
              <button
                onClick={checkOutToday}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white font-semibold px-5 py-3 text-sm shadow-md shadow-rose-500/25 active:scale-[0.98] transition-all w-full sm:w-auto"
              >
                <LogOut className="w-4 h-4" />
                Check-Out
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20 text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Logged ({todayRecord?.totalHours})
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
