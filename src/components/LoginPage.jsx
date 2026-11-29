import React, { useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
  Clock,
  FileCheck2,
  ListTodo,
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  LogIn,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';

export default function LoginPage() {
  const { theme, toggleTheme, loginAsAdmin, loginAsIntern } = usePortal();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  const handleInternLogin = (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setAuthError(
        'Invalid email or password. Access restricted to registered interns only.'
      );
      return;
    }

    const res = loginAsIntern(email, password);
    if (!res.ok) {
      setAuthError(
        'Invalid email or password. Access restricted to registered interns only.'
      );
    } else {
      setAuthError('');
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col justify-between bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Ambient gradient blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-indigo-500/20 dark:bg-indigo-600/20 blur-3xl animate-pulse-slow" />
        <div className="absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-violet-500/20 dark:bg-violet-600/15 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-cyan-400/15 dark:bg-cyan-500/10 blur-3xl" />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight text-slate-900 dark:text-white leading-none">
              InternPulse
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Internship Monitoring & Daily Report Portal
            </p>
          </div>
        </div>

        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl glass-card hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-all"
          aria-label="Toggle color mode"
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-600" />
          )}
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-6 py-8 grid lg:grid-cols-12 gap-10 items-center">
        {/* Left Hero */}
        <div className="lg:col-span-6 space-y-6 animate-fade-in">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Registered Cohort Portal • Persisted in LocalStorage
          </span>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Built for mentors and interns to stay aligned effortlessly — live
            check-in timer, Kanban task updates, daily proof reviews, leave
            approvals, CSV exports, and one-click WhatsApp reporting.
          </p>

          <div className="grid sm:grid-cols-3 gap-3.5 pt-2">
            <div className="glass-card p-4">
              <Clock className="w-5 h-5 text-indigo-500 mb-2" />
              <p className="font-semibold text-sm text-slate-900 dark:text-white">
                Live Timer
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Real-time check-in/out tracking
              </p>
            </div>
            <div className="glass-card p-4">
              <ListTodo className="w-5 h-5 text-violet-500 mb-2" />
              <p className="font-semibold text-sm text-slate-900 dark:text-white">
                Task Board
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Assign & sync progress live
              </p>
            </div>
            <div className="glass-card p-4">
              <FileCheck2 className="w-5 h-5 text-emerald-500 mb-2" />
              <p className="font-semibold text-sm text-slate-900 dark:text-white">
                WhatsApp & CSV
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Instant reports & exports
              </p>
            </div>
          </div>
        </div>

        {/* Right Login Card */}
        <div className="lg:col-span-6">
          <div className="glass-card p-6 sm:p-8 max-w-lg mx-auto space-y-6 animate-slide-up">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                Portal Sign In
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Interns must sign in with their registered email and password.
              </p>
            </div>

            {/* Strict Intern Email & Password Form */}
            <form onSubmit={handleInternLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Intern Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    className="glass-input pl-10"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (authError) setAuthError('');
                    }}
                    className="glass-input pl-10 pr-10"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {authError && (
                <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <button type="submit" className="btn-primary w-full py-3">
                <LogIn className="w-4 h-4" />
                Sign In as Intern
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              <span className="flex-shrink mx-3 text-xs uppercase tracking-wider text-slate-400 font-medium">
                or mentor access
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
            </div>

            {/* Separate Admin Quick Access */}
            <button
              type="button"
              onClick={loginAsAdmin}
              className="w-full group text-left p-4 rounded-2xl bg-white/80 dark:bg-slate-800/70 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 hover:border-indigo-500/40 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">
                      Login as Admin (Mentor/Sir)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Manage attendance, tasks, reports & leave requests
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
              </div>
            </button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 text-center py-4 px-6 text-xs text-slate-500 dark:text-slate-400">
        InternPulse Portal • Authorized Intern & Mentor Workspace
      </footer>
    </div>
  );
}
