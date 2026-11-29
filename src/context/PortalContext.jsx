import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACTIVITIES,
  INITIAL_ATTENDANCE,
  INITIAL_INTERNS,
  INITIAL_LEAVES,
  INITIAL_REPORTS,
  INITIAL_TASKS,
} from '../data/mockData';
import {
  formatDisplayDate,
  formatHoursDecimal,
  formatTimeFromTimestamp,
  getTodayISO,
} from '../utils/formatters';

const STORAGE_KEY = 'internpulse_portal_state_v3';
const LEGACY_KEYS = ['internpulse_portal_state_v1', 'internpulse_portal_state_v2'];
const THEME_KEY = 'internpulse_theme_v1';

const PortalContext = createContext(null);

function loadPersistedState() {
  try {
    LEGACY_KEYS.forEach((key) => {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key);
      }
    });
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function getDefaultState() {
  return {
    auth: {
      isAuthenticated: false,
      role: 'intern', // 'admin' | 'intern'
      activeInternId: 'int-1',
    },
    interns: INITIAL_INTERNS,
    tasks: INITIAL_TASKS,
    attendance: INITIAL_ATTENDANCE,
    reports: INITIAL_REPORTS,
    leaves: INITIAL_LEAVES,
    activities: INITIAL_ACTIVITIES,
    liveCheckIn: {
      internId: 'int-1',
      date: null,
      checkInTimestamp: null,
      checkOutTimestamp: null,
    },
  };
}

export function PortalProvider({ children }) {
  const [currentDate, setCurrentDate] = useState(() => getTodayISO());

  const [state, setState] = useState(() => {
    const saved = loadPersistedState();
    const defaults = getDefaultState();
    if (!saved) return defaults;
    const today = getTodayISO();
    const savedLive = saved.liveCheckIn || {};
    const validLive =
      savedLive.date === today
        ? { ...defaults.liveCheckIn, ...savedLive }
        : defaults.liveCheckIn;

    return {
      ...defaults,
      ...saved,
      interns: INITIAL_INTERNS,
      auth: { ...defaults.auth, ...(saved.auth || {}) },
      liveCheckIn: validLive,
    };
  });

  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    } catch {
      // ignore
    }
    return 'dark';
  });

  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Midnight (12:00 AM) auto-reset watcher + 30s interval + tab-focus check
  useEffect(() => {
    let midnightTimeoutId = null;

    const syncDate = () => {
      const latest = getTodayISO();
      setCurrentDate((prevDate) => {
        if (prevDate !== latest) {
          // Clear previous day's active liveCheckIn timer while preserving all attendance logs
          setState((prev) => ({
            ...prev,
            liveCheckIn:
              prev.liveCheckIn?.date === latest
                ? prev.liveCheckIn
                : {
                    internId: prev.auth.activeInternId,
                    date: null,
                    checkInTimestamp: null,
                    checkOutTimestamp: null,
                  },
          }));
          addToast(
            `New day started (${formatDisplayDate(latest)}) — daily attendance refreshed!`,
            'info'
          );
          return latest;
        }
        return prevDate;
      });
    };

    const scheduleExactMidnight = () => {
      const now = new Date();
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        0,
        50
      );
      const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
      midnightTimeoutId = setTimeout(() => {
        syncDate();
        scheduleExactMidnight();
      }, msUntilMidnight);
    };

    scheduleExactMidnight();
    const intervalId = setInterval(syncDate, 30000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        syncDate();
      }
    };
    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      if (midnightTimeoutId) clearTimeout(midnightTimeoutId);
      clearInterval(intervalId);
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const activeIntern =
    state.interns.find((i) => i.id === state.auth.activeInternId) ||
    state.interns[0];

  const loginAsAdmin = () => {
    setState((prev) => ({
      ...prev,
      auth: {
        ...prev.auth,
        isAuthenticated: true,
        role: 'admin',
      },
    }));
    addToast('Signed in as Admin (Mentor/Sir)', 'info');
  };

  const loginAsIntern = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = state.interns.find(
      (i) =>
        i.email.toLowerCase() === normalizedEmail && i.password === password
    );

    if (!matched) {
      addToast(
        'Invalid email or password. Access restricted to registered interns only.',
        'error'
      );
      return { ok: false };
    }

    setState((prev) => ({
      ...prev,
      auth: {
        isAuthenticated: true,
        role: 'intern',
        activeInternId: matched.id,
      },
    }));
    addToast(`Welcome back, ${matched.name}!`, 'success');
    return { ok: true, intern: matched };
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      auth: {
        ...prev.auth,
        isAuthenticated: false,
      },
    }));
    addToast('Signed out successfully', 'info');
  };

  const resetDemoData = () => {
    const fresh = getDefaultState();
    fresh.auth = { ...state.auth };
    setState(fresh);
    addToast('Portal data reset to defaults', 'info');
  };

  const pushActivity = (activities, type, message) => [
    {
      id: `act-${Date.now()}`,
      type,
      message,
      time: 'Just now',
    },
    ...activities.slice(0, 14),
  ];

  // Admin: Assign Task
  const assignTask = ({
    internId,
    projectTitle,
    title,
    description,
    deadline,
    priority,
  }) => {
    const intern = state.interns.find((i) => i.id === internId);
    if (!intern) return;
    const newTask = {
      id: `task-${Date.now()}`,
      internId: intern.id,
      internName: intern.name,
      projectTitle: projectTitle.trim(),
      title: title.trim(),
      description: description.trim(),
      deadline,
      priority,
      status: 'To-Do',
      createdAt: getTodayISO(),
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      activities: pushActivity(
        prev.activities,
        'task',
        `Assigned "${newTask.title}" (${newTask.priority}) to ${intern.name}`
      ),
    }));
    addToast('Task assigned!', 'success');
  };

  const deleteTask = (taskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
    addToast('Task removed', 'info');
  };

  // Intern: Update Task Status
  const updateTaskStatus = (taskId, newStatus) => {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status: newStatus } : t
      ),
      activities: pushActivity(
        prev.activities,
        'task',
        `${task.internName} moved "${task.title}" to ${newStatus}`
      ),
    }));
    addToast(`Task marked as ${newStatus}`, 'success');
  };

  // Admin: Manual Attendance Marking keyed by date (YYYY-MM-DD) & internId/email
  const markAttendanceManual = (internId, date, targetStatus) => {
    const intern = state.interns.find((i) => i.id === internId);
    if (!intern || !date) return;

    const now = Date.now();
    const nowLabel = formatTimeFromTimestamp(now);

    setState((prev) => {
      const existingIndex = prev.attendance.findIndex(
        (a) =>
          a.date === date &&
          (a.internId === internId || a.internEmail === intern.email)
      );
      const existing = existingIndex >= 0 ? prev.attendance[existingIndex] : null;

      let updatedRecord;
      if (targetStatus === 'Present') {
        const hasCheckIn =
          existing && existing.checkIn && existing.checkIn !== '—';
        updatedRecord = {
          id: existing?.id || `att-${intern.id}-${date}`,
          internId: intern.id,
          internEmail: intern.email,
          internName: intern.name,
          date,
          checkIn: hasCheckIn ? existing.checkIn : nowLabel,
          checkOut: existing?.checkOut || '—',
          checkInTimestamp: hasCheckIn ? existing.checkInTimestamp : now,
          checkOutTimestamp: existing?.checkOutTimestamp || null,
          totalHours:
            existing?.totalHours && existing.totalHours !== '0.0 hrs'
              ? existing.totalHours
              : 'Active',
          status: 'Present',
        };
      } else {
        updatedRecord = {
          id: existing?.id || `att-${intern.id}-${date}`,
          internId: intern.id,
          internEmail: intern.email,
          internName: intern.name,
          date,
          checkIn: '—',
          checkOut: '—',
          checkInTimestamp: null,
          checkOutTimestamp: null,
          totalHours: '0.0 hrs',
          status: 'Absent',
        };
      }

      const nextAttendance =
        existingIndex >= 0
          ? prev.attendance.map((item, idx) =>
              idx === existingIndex ? updatedRecord : item
            )
          : [updatedRecord, ...prev.attendance];

      return {
        ...prev,
        attendance: nextAttendance,
        activities: pushActivity(
          prev.activities,
          'attendance',
          `Mentor marked ${intern.name} as ${targetStatus} (${date})`
        ),
      };
    });

    addToast(
      `${intern.name} marked ${targetStatus}`,
      targetStatus === 'Present' ? 'success' : 'warning'
    );
  };

  // Intern: Check-In for current dynamic date
  const checkInToday = () => {
    const today = getTodayISO();
    const now = Date.now();
    const hour = new Date(now).getHours();
    const minute = new Date(now).getMinutes();
    const isLate = hour > 9 || (hour === 9 && minute > 30);
    const checkInLabel = formatTimeFromTimestamp(now);

    setState((prev) => {
      const existingIndex = prev.attendance.findIndex(
        (a) =>
          a.date === today &&
          (a.internId === activeIntern.id || a.internEmail === activeIntern.email)
      );
      const record = {
        id:
          existingIndex >= 0
            ? prev.attendance[existingIndex].id
            : `att-${activeIntern.id}-${today}`,
        internId: activeIntern.id,
        internEmail: activeIntern.email,
        internName: activeIntern.name,
        date: today,
        checkIn: checkInLabel,
        checkOut: '—',
        checkInTimestamp: now,
        checkOutTimestamp: null,
        totalHours: 'Active',
        status: isLate ? 'Late' : 'Present',
      };

      const nextAttendance =
        existingIndex >= 0
          ? prev.attendance.map((item, idx) =>
              idx === existingIndex ? record : item
            )
          : [record, ...prev.attendance];

      return {
        ...prev,
        attendance: nextAttendance,
        liveCheckIn: {
          internId: activeIntern.id,
          date: today,
          checkInTimestamp: now,
          checkOutTimestamp: null,
        },
        activities: pushActivity(
          prev.activities,
          'attendance',
          `${activeIntern.name} checked in at ${checkInLabel}`
        ),
      };
    });
    addToast('Checked in successfully!', 'success');
  };

  // Intern: Check-Out for current dynamic date
  const checkOutToday = () => {
    const today = getTodayISO();
    const now = Date.now();
    const checkOutLabel = formatTimeFromTimestamp(now);

    setState((prev) => {
      const existing = prev.attendance.find(
        (a) =>
          a.date === today &&
          (a.internId === activeIntern.id || a.internEmail === activeIntern.email)
      );
      const startTs =
        existing?.checkInTimestamp ||
        (prev.liveCheckIn?.internId === activeIntern.id &&
        prev.liveCheckIn?.date === today
          ? prev.liveCheckIn.checkInTimestamp
          : now);

      const elapsedMs = Math.max(60000, now - startTs);
      const hoursText = formatHoursDecimal(elapsedMs);

      const nextAttendance = prev.attendance.map((a) =>
        a.date === today &&
        (a.internId === activeIntern.id || a.internEmail === activeIntern.email)
          ? {
              ...a,
              checkOut: checkOutLabel,
              checkOutTimestamp: now,
              totalHours: hoursText,
            }
          : a
      );

      return {
        ...prev,
        attendance: nextAttendance,
        liveCheckIn: {
          ...prev.liveCheckIn,
          internId: activeIntern.id,
          date: today,
          checkOutTimestamp: now,
        },
        activities: pushActivity(
          prev.activities,
          'attendance',
          `${activeIntern.name} checked out at ${checkOutLabel} (${hoursText})`
        ),
      };
    });
    addToast('Checked out successfully!', 'success');
  };

  // Intern: Submit Daily Report
  const submitDailyReport = ({
    date,
    projectName,
    tasksCompleted,
    keyLearnings,
    blockers,
    proofLink,
  }) => {
    const todayAttendance = state.attendance.find(
      (a) =>
        a.date === date &&
        (a.internId === activeIntern.id || a.internEmail === activeIntern.email)
    );
    const attendanceTiming = todayAttendance
      ? `${todayAttendance.checkIn} - ${
          todayAttendance.checkOut !== '—' ? todayAttendance.checkOut : 'Active'
        }`
      : 'Not checked in';

    const newReport = {
      id: `rep-${Date.now()}`,
      internId: activeIntern.id,
      internName: activeIntern.name,
      date,
      projectName: projectName.trim(),
      tasksCompleted: tasksCompleted.trim(),
      keyLearnings: keyLearnings.trim(),
      blockers: blockers.trim() || 'None',
      proofLink: proofLink.trim(),
      status: 'Pending',
      feedback: '',
      attendanceTiming,
      submittedAt: formatTimeFromTimestamp(Date.now()),
    };

    setState((prev) => ({
      ...prev,
      reports: [newReport, ...prev.reports],
      activities: pushActivity(
        prev.activities,
        'report',
        `${activeIntern.name} submitted daily report for ${newReport.projectName}`
      ),
    }));
    addToast('Report submitted!', 'success');
    return newReport;
  };

  // Admin: Review Report
  const reviewReport = (reportId, status, feedback) => {
    const target = state.reports.find((r) => r.id === reportId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      reports: prev.reports.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status,
              feedback: feedback !== undefined ? feedback : r.feedback,
            }
          : r
      ),
      activities: pushActivity(
        prev.activities,
        'report',
        `Mentor marked ${target.internName}'s report as ${status}`
      ),
    }));
    addToast(
      status === 'Approved'
        ? 'Report approved!'
        : 'Report marked as Needs Revision',
      status === 'Approved' ? 'success' : 'warning'
    );
  };

  // Intern: Submit Leave Request
  const submitLeaveRequest = ({ leaveType, fromDate, toDate, reason }) => {
    const newLeave = {
      id: `lv-${Date.now()}`,
      internId: activeIntern.id,
      internName: activeIntern.name,
      leaveType,
      fromDate,
      toDate,
      reason: reason.trim(),
      status: 'Pending',
      appliedAt: getTodayISO(),
    };
    setState((prev) => ({
      ...prev,
      leaves: [newLeave, ...prev.leaves],
      activities: pushActivity(
        prev.activities,
        'leave',
        `${activeIntern.name} submitted a ${leaveType} request`
      ),
    }));
    addToast('Leave request submitted!', 'success');
  };

  // Admin: Update Leave Status
  const updateLeaveStatus = (leaveId, status) => {
    const target = state.leaves.find((l) => l.id === leaveId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      leaves: prev.leaves.map((l) =>
        l.id === leaveId ? { ...l, status } : l
      ),
      activities: pushActivity(
        prev.activities,
        'leave',
        `Mentor ${status.toLowerCase()} ${target.internName}'s ${target.leaveType}`
      ),
    }));
    addToast(
      `Leave request ${status.toLowerCase()}!`,
      status === 'Approved' ? 'success' : 'warning'
    );
  };

  return (
    <PortalContext.Provider
      value={{
        state,
        currentDate,
        theme,
        toasts,
        activeIntern,
        toggleTheme,
        addToast,
        dismissToast,
        loginAsAdmin,
        loginAsIntern,
        logout,
        resetDemoData,
        assignTask,
        deleteTask,
        updateTaskStatus,
        markAttendanceManual,
        checkInToday,
        checkOutToday,
        submitDailyReport,
        reviewReport,
        submitLeaveRequest,
        updateLeaveStatus,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
