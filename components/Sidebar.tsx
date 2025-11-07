import React, { useState, useEffect } from 'react';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  activeLeaveSubView: string;
  setActiveLeaveSubView: (subView: string) => void;
  activeMyHomeSubView: string;
  setActiveMyHomeSubView: (subView: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, activeLeaveSubView, setActiveLeaveSubView, activeMyHomeSubView, setActiveMyHomeSubView }) => {
  const { currentUser } = useAuth();
  const [isLeaveMenuOpen, setIsLeaveMenuOpen] = useState(activeView === 'leave');
  const [isMyHomeMenuOpen, setIsMyHomeMenuOpen] = useState(activeView === 'myHome');

  useEffect(() => {
    setIsLeaveMenuOpen(activeView === 'leave');
    setIsMyHomeMenuOpen(activeView === 'myHome');
  }, [activeView]);

  const navItems = [
    { name: 'Dashboard', icon: ICONS.dashboard, key: 'dashboard' },
    { name: 'My Home', icon: ICONS.home, key: 'myHome' },
    { name: 'Assets', icon: ICONS.assets, key: 'assets' },
    { name: 'Employees', icon: ICONS.employees, key: 'employees' },
    { name: 'Leave', icon: ICONS.leave, key: 'leave' },
    { name: 'Attendance', icon: ICONS.attendance, key: 'attendance' },
    { name: 'Expenses', icon: ICONS.expenses, key: 'expenses' },
    { name: 'Payroll', icon: ICONS.payroll, key: 'payroll' },
    { name: 'Compensation', icon: ICONS.compensation, key: 'compensation' },
    { name: 'Documents', icon: ICONS.documents, key: 'documents' },
    { name: 'Talent Acquisition', icon: ICONS.talent, key: 'talent' },
    { name: 'Workflows', icon: ICONS.workflows, key: 'workflows' },
    { name: 'Performance', icon: ICONS.performance, key: 'performance' },
    { name: 'Reports', icon: ICONS.reports, key: 'reports' },
    { name: 'Settings', icon: ICONS.settings, key: 'settings' },
    { name: 'Backend Admin', icon: ICONS.backend, key: 'backend' },
  ];

  const rolePermissions: Record<string, string[]> = {
    'Super Admin': ['dashboard', 'myHome', 'assets', 'employees', 'leave', 'attendance', 'expenses', 'payroll', 'compensation', 'documents', 'talent', 'workflows', 'performance', 'reports', 'settings', 'backend'],
    Admin: ['dashboard', 'myHome', 'assets', 'employees', 'leave', 'attendance', 'expenses', 'payroll', 'compensation', 'documents', 'talent', 'workflows', 'performance', 'reports', 'settings', 'backend'],
    Manager: ['dashboard', 'myHome', 'assets', 'employees', 'leave', 'attendance', 'expenses', 'documents', 'compensation', 'talent', 'workflows', 'performance'],
    Employee: ['dashboard', 'myHome', 'assets', 'leave', 'attendance', 'expenses', 'documents', 'performance'],
  };

  const permissions = currentUser ? (rolePermissions[currentUser.userRole] || rolePermissions.Employee) : [];
  const enabledViews = permissions;
  
  const myHomeSubItems = [
    { name: 'Profile', key: 'profile' },
    { name: 'Details', key: 'details' },
    { name: 'Skills', key: 'skills' },
    { name: 'Documents', key: 'documents' },
    { name: 'Bank', key: 'bank' },
    { name: 'Job History', key: 'jobHistory' },
    { name: 'References', key: 'references' },
    { name: 'Education', key: 'education' },
    { name: 'Certification', key: 'certification' },
    { name: 'Family', key: 'family' },
    { name: 'Emergency', key: 'emergency' },
    { name: 'Memos / Disciplinary', key: 'memos' },
    { name: 'Change Password', key: 'changePassword' },
    { name: 'Separation Request', key: 'separation' },
  ];

  const leaveSubItems = [
    { name: 'View/Apply', key: 'apply' },
    { name: 'Approve', key: 'approve', roles: ['Admin', 'Manager', 'Super Admin'] },
    { name: 'Calendar', key: 'calendar', roles: ['Admin', 'Manager', 'Super Admin'] },
  ];
  const visibleLeaveSubItems = leaveSubItems.filter(item => !item.roles || item.roles.includes(currentUser.userRole));

  const handleLeaveSubViewClick = (subViewKey: string) => {
    setActiveView('leave');
    setActiveLeaveSubView(subViewKey);
  }

  const handleMyHomeSubViewClick = (subViewKey: string) => {
    setActiveView('myHome');
    setActiveMyHomeSubView(subViewKey);
  }

  return (
    <div className="w-64 bg-white shadow-md flex-shrink-0 hidden md:flex flex-col">
      <div className="flex items-center justify-center h-20 border-b flex-shrink-0">
        <h1 className="text-3xl font-bold text-indigo-600">HRStop</h1>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
        <ul>
          {navItems.map((item) => {
            if (!enabledViews.includes(item.key)) {
              return null;
            }

            if (item.key === 'myHome') {
              return (
                <li key={item.name} className="px-4 mb-1">
                  <button
                    onClick={() => setIsMyHomeMenuOpen(!isMyHomeMenuOpen)}
                    className={`flex items-center justify-between w-full p-3 text-base font-normal rounded-lg transition duration-75 group ${
                      activeView === 'myHome'
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className={activeView === 'myHome' ? 'text-indigo-600' : 'text-gray-500 group-hover:text-gray-900'}>
                        {item.icon}
                      </span>
                      <span className="ml-3">{item.name}</span>
                    </div>
                    <span className={`transform transition-transform duration-200 ${isMyHomeMenuOpen ? 'rotate-90' : ''}`}>
                      {ICONS.arrow_right}
                    </span>
                  </button>
                  {isMyHomeMenuOpen && (
                    <ul className="pl-6 mt-2 space-y-1">
                      {myHomeSubItems.map(subItem => (
                        <li key={subItem.key}>
                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              handleMyHomeSubViewClick(subItem.key);
                            }}
                            className={`block p-2 text-sm rounded-md ${
                              activeMyHomeSubView === subItem.key && activeView === 'myHome'
                                ? 'bg-indigo-100 text-indigo-700 font-semibold'
                                : 'text-gray-500 hover:bg-gray-100'
                            }`}
                          >
                            {subItem.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            }

            if (item.key === 'leave') {
              return (
                <li key={item.name} className="px-4 mb-1">
                  <button
                    onClick={() => setIsLeaveMenuOpen(!isLeaveMenuOpen)}
                    className={`flex items-center justify-between w-full p-3 text-base font-normal rounded-lg transition duration-75 group ${
                      activeView === 'leave'
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center">
                      <span className={activeView === 'leave' ? 'text-indigo-600' : 'text-gray-500 group-hover:text-gray-900'}>
                        {item.icon}
                      </span>
                      <span className="ml-3">{item.name}</span>
                    </div>
                    <span className={`transform transition-transform duration-200 ${isLeaveMenuOpen ? 'rotate-90' : ''}`}>
                      {ICONS.arrow_right}
                    </span>
                  </button>
                  {isLeaveMenuOpen && (
                    <ul className="pl-6 mt-2 space-y-1">
                      {visibleLeaveSubItems.map(subItem => (
                        <li key={subItem.key}>
                          <a
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              handleLeaveSubViewClick(subItem.key);
                            }}
                            className={`block p-2 text-sm rounded-md ${
                              activeLeaveSubView === subItem.key && activeView === 'leave'
                                ? 'bg-indigo-100 text-indigo-700 font-semibold'
                                : 'text-gray-500 hover:bg-gray-100'
                            }`}
                          >
                            {subItem.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            }

            return (
              <li key={item.name} className="px-4 mb-1">
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveView(item.key);
                  }}
                  className={`flex items-center p-3 text-base font-normal rounded-lg transition duration-75 group ${
                    item.key === activeView
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <span className={item.key === activeView ? 'text-indigo-600' : 'text-gray-500 group-hover:text-gray-900'}>
                    {item.icon}
                  </span>
                  <span className="ml-3">{item.name}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;