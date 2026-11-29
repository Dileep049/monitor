import React, { useEffect, useState } from 'react';
import { PortalProvider, usePortal } from './context/PortalContext';
import ToastContainer from './components/ToastContainer';
import LoginPage from './components/LoginPage';
import Layout from './components/Layout';
import AdminOverview from './components/admin/AdminOverview';
import TaskAllocation from './components/admin/TaskAllocation';
import AttendanceMonitor from './components/admin/AttendanceMonitor';
import ReportsReview from './components/admin/ReportsReview';
import LeaveRequests from './components/admin/LeaveRequests';
import InternOverview from './components/intern/InternOverview';
import MyTasks from './components/intern/MyTasks';
import DailyReportForm from './components/intern/DailyReportForm';
import AttendanceAndLeave from './components/intern/AttendanceAndLeave';

function PortalShell() {
  const { state } = usePortal();
  const [activeTab, setActiveTab] = useState('overview');

  const isAdmin = state.auth.role === 'admin';

  // Reset tab cleanly when switching between Admin and Intern roles
  useEffect(() => {
    setActiveTab('overview');
  }, [state.auth.role]);

  if (!state.auth.isAuthenticated) {
    return (
      <>
        <LoginPage />
        <ToastContainer />
      </>
    );
  }

  const renderAdminView = () => {
    switch (activeTab) {
      case 'tasks':
        return <TaskAllocation />;
      case 'attendance':
        return <AttendanceMonitor />;
      case 'reports':
        return <ReportsReview />;
      case 'leaves':
        return <LeaveRequests />;
      case 'overview':
      default:
        return <AdminOverview onNavigate={setActiveTab} />;
    }
  };

  const renderInternView = () => {
    switch (activeTab) {
      case 'tasks':
        return <MyTasks />;
      case 'report':
        return <DailyReportForm />;
      case 'attendance':
        return <AttendanceAndLeave />;
      case 'overview':
      default:
        return <InternOverview onNavigate={setActiveTab} />;
    }
  };

  return (
    <>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {isAdmin ? renderAdminView() : renderInternView()}
      </Layout>
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <PortalProvider>
      <PortalShell />
    </PortalProvider>
  );
}
