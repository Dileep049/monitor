import React, { useState } from 'react';
import {
  LayoutDashboard,
  ListTodo,
  Clock,
  FileText,
  CalendarOff,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Sparkles,
  RotateCcw,
  Shield,
  User,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export const ADMIN_NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'tasks', label: 'Task Allocation', icon: ListTodo },
  { id: 'attendance', label: 'Attendance', icon: Clock },
  { id: 'reports', label: 'Daily Reports', icon: FileText },
  { id: 'leaves', label: 'Leave Requests', icon: CalendarOff },
];

export const INTERN_NAV = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'My Tasks', icon: ListTodo },
  { id: 'report', label: 'Daily Report', icon: FileText },
  { id: 'attendance', label: 'Attendance & Leave', icon: CalendarOff },
];

export default function Layout({ activeTab, setActiveTab, children }) {
  const {
    state,
    theme,
    toggleTheme,
    activeIntern,
    logout,
    resetDemoData,
  } = usePortal();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const isAdmin = state.auth.role === 'admin';
  const navItems = isAdmin ? ADMIN_NAV : INTERN_NAV;

  const pendingReportsCount = state.reports.filter(
    (r) => r.status === 'Pending'
  ).length;
  const pendingLeavesCount = state.leaves.filter(
    (l) => l.status === 'Pending'
  ).length;

  const getBadge = (id) => {
    if (!isAdmin) return null;
    if (id === 'reports' && pendingReportsCount > 0) return pendingReportsCount;
    if (id === 'leaves' && pendingLeavesCount > 0) return pendingLeavesCount;
    return null;
  };

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen relative flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Ambient Background Blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-40 -left-24 w-96 h-96 rounded-full bg-indigo-500/15 dark:bg-indigo-600/15 blur-3xl" />
        <div className="absolute top-1/2 right-0 w-[26rem] h-[26rem] rounded-full bg-violet-500/15 dark:bg-violet-600/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-80 h-80 rounded-full bg-cyan-400/10 blur-3xl" />
      </div>

      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden md:flex flex-col z-20 sticky top-0 h-screen p-3 transition-all duration-300 ${
          collapsed ? 'w-[84px]' : 'w-64'
        }`}
      >
        <div className="glass-card h-full flex flex-col justify-between p-3 overflow-hidden">
          <div className="space-y-6">
            {/* Brand */}
            <div className="flex items-center justify-between px-1.5 pt-1">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-indigo-500/25">
                  <Sparkles className="w-5 h-5" />
                </div>
                {!collapsed && (
                  <div className="truncate">
                    <p className="font-bold text-sm tracking-tight leading-none">
                      InternPulse
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {isAdmin ? 'Mentor Portal' : 'Intern Workspace'}
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={() => setCollapsed((c) => !c)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800/70 transition-colors"
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {collapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Navigation */}
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                const badge = getBadge(item.id);

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      active
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="w-5 h-5 shrink-0" />
                      {!collapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </div>
                    {!collapsed && badge !== null && (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Bottom Sidebar Actions */}
          <div className="space-y-2 pt-3 border-t border-slate-200/60 dark:border-white/10">
            <button
              onClick={resetDemoData}
              title="Reset portal data"
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 transition-colors"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Reset Data</span>}
            </button>
            <button
              onClick={logout}
              title="Sign Out"
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-72 h-full p-3 animate-fade-in">
            <div className="glass-card h-full flex flex-col justify-between p-4">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">InternPulse</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {isAdmin ? 'Mentor Portal' : 'Intern Workspace'}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileDrawerOpen(false)}
                    className="p-2 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    const badge = getBadge(item.id);
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                          active
                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="w-5 h-5" />
                          <span>{item.label}</span>
                        </div>
                        {badge !== null && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
                            {badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-200/60 dark:border-white/10">
                <button
                  onClick={() => {
                    resetDemoData();
                    setMobileDrawerOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/60"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Data</span>
                </button>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10 pb-20 md:pb-6">
        {/* Top Navbar */}
        <header className="sticky top-0 z-20 px-4 sm:px-6 pt-3">
          <div className="glass-card px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileDrawerOpen(true)}
                className="md:hidden p-2 rounded-xl hover:bg-slate-200/60 dark:hover:bg-slate-800/60"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  isAdmin
                    ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20'
                    : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20'
                }`}
              >
                {isAdmin ? (
                  <Shield className="w-3.5 h-3.5" />
                ) : (
                  <User className="w-3.5 h-3.5" />
                )}
                {isAdmin ? 'Admin (Mentor/Sir)' : 'Intern Portal'}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Dark/Light Mode Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" />
                )}
              </button>

              {/* Profile Badge */}
              <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200/70 dark:border-slate-700/70">
                <div
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${
                    isAdmin
                      ? 'from-indigo-600 to-violet-600'
                      : activeIntern.gradient
                  } flex items-center justify-center text-white text-xs font-bold shadow`}
                >
                  {isAdmin ? 'SR' : activeIntern.initials}
                </div>
                <div className="hidden sm:block leading-tight">
                  <p className="text-xs font-semibold">
                    {isAdmin ? 'Mentor / Sir' : activeIntern.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isAdmin ? 'Lead Supervisor' : activeIntern.email}
                  </p>
                </div>
              </div>

              {/* Sign Out shortcut */}
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 px-4 sm:px-6 pt-5 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 px-3 pb-2.5 pt-1 pointer-events-none">
        <div className="pointer-events-auto glass-card px-2 py-1.5 flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badge = getBadge(item.id);
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`relative flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium transition-all ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-300 bg-indigo-500/10'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="truncate max-w-[68px]">{item.label}</span>
                {badge !== null && (
                  <span className="absolute top-0.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
