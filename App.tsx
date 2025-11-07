import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AssetDashboard from './components/AssetDashboard';
import EmployeeDashboard from './components/EmployeeDashboard';
import LeaveManagement from './components/LeaveManagement';
import AttendanceDashboard from './components/AttendanceDashboard';
import ExpenseDashboard from './components/ExpenseDashboard';
import PayrollDashboard from './components/PayrollDashboard';
import DocumentDashboard from './components/DocumentDashboard';
import MainDashboard from './components/MainDashboard';
import CompensationDashboard from './components/CompensationDashboard';
import ReportsDashboard from './components/ReportsDashboard';
import SettingsDashboard from './components/SettingsDashboard';
import WorkflowsDashboard from './components/WorkflowsDashboard';
import PerformanceDashboard from './components/PerformanceDashboard';
import TalentDashboard from './components/TalentDashboard';
import MyHomeDashboard from './components/MyHomeDashboard';
import BackendDashboard from './components/BackendDashboard';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { Role } from './types';

const INITIAL_ROLES: Role[] = [
  { id: 'role-super-admin', name: 'Super Admin' },
  { id: 'role-admin', name: 'Admin' },
  { id: 'role-manager', name: 'Manager' },
  { id: 'role-employee', name: 'Employee' },
];

const App: React.FC = () => {
  const [activeView, setActiveView] = useState('dashboard');
  const [activeLeaveSubView, setActiveLeaveSubView] = useState('apply');
  const [activeMyHomeSubView, setActiveMyHomeSubView] = useState('profile');
  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES);

  const viewTitles: { [key: string]: string } = {
    dashboard: 'Dashboard',
    myHome: 'My Home >> View and add details',
    assets: 'Asset Management',
    employees: 'Employee Management',
    leave: 'Leaves >> View and apply leaves',
    attendance: 'Attendance Management',
    expenses: 'Expense Management',
    payroll: 'Payroll Management',
    compensation: 'Compensation Management',
    documents: 'HR Documents',
    workflows: 'Onboarding & Offboarding',
    performance: 'Performance Management',
    reports: 'Analytics & Reports',
    settings: 'Settings',
    talent: 'Talent Acquisition',
    backend: 'Backend Administration',
  };

  return (
    <AuthProvider>
      <NotificationProvider>
        <div className="flex h-screen bg-gray-100 text-gray-800">
          <Sidebar
            activeView={activeView}
            setActiveView={setActiveView}
            activeLeaveSubView={activeLeaveSubView}
            setActiveLeaveSubView={setActiveLeaveSubView}
            activeMyHomeSubView={activeMyHomeSubView}
            setActiveMyHomeSubView={setActiveMyHomeSubView}
          />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header title={viewTitles[activeView] || 'HRStop'} setActiveView={setActiveView}/>
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-4 md:p-8">
              {activeView === 'dashboard' && <MainDashboard setActiveView={setActiveView} setActiveLeaveSubView={setActiveLeaveSubView} />}
              {activeView === 'myHome' && <MyHomeDashboard activeMyHomeSubView={activeMyHomeSubView} />}
              {activeView === 'assets' && <AssetDashboard />}
              {activeView === 'employees' && <EmployeeDashboard roles={roles} />}
              {activeView === 'leave' && <LeaveManagement activeLeaveSubView={activeLeaveSubView} setActiveLeaveSubView={setActiveLeaveSubView} />}
              {activeView === 'attendance' && <AttendanceDashboard />}
              {activeView === 'expenses' && <ExpenseDashboard />}
              {activeView === 'payroll' && <PayrollDashboard />}
              {activeView === 'documents' && <DocumentDashboard />}
              {activeView === 'compensation' && <CompensationDashboard />}
              {activeView === 'workflows' && <WorkflowsDashboard />}
              {activeView === 'performance' && <PerformanceDashboard />}
              {activeView === 'reports' && <ReportsDashboard />}
              {activeView === 'settings' && <SettingsDashboard roles={roles} setRoles={setRoles} />}
              {activeView === 'talent' && <TalentDashboard />}
              {activeView === 'backend' && <BackendDashboard />}
            </main>
          </div>
        </div>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default App;