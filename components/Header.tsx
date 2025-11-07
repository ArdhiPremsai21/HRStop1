import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { ICONS } from '../constants';
import NotificationPopover from './NotificationPopover';

interface HeaderProps {
    title: string;
    setActiveView: (view: string) => void;
}

const Header: React.FC<HeaderProps> = ({ title, setActiveView }) => {
  const { currentUser, setCurrentUser, users } = useAuth();
  const { unreadCount } = useNotification();
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedUser = users.find(u => u.id === e.target.value);
    if (selectedUser) {
        setCurrentUser(selectedUser);
    }
  }

  return (
    <header className="flex justify-between items-center p-4 bg-white border-b shadow-sm">
      <h1 className="text-2xl font-semibold text-gray-800">{title}</h1>
      <div className="flex items-center space-x-4">
        {/* Notification Bell */}
        <div className="relative">
             <button
                onClick={() => setIsPopoverOpen(!isPopoverOpen)}
                className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
                <span className="sr-only">View notifications</span>
                {ICONS.bell}
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 transform -translate-y-1/2 translate-x-1/2 rounded-full bg-red-500 ring-2 ring-white"></span>
                )}
            </button>
            <NotificationPopover 
                isOpen={isPopoverOpen}
                onClose={() => setIsPopoverOpen(false)}
                setActiveView={setActiveView}
            />
        </div>
        
        <div className="flex items-center space-x-2">
          <div className="relative">
            <button className="flex text-sm border-2 border-transparent rounded-full focus:outline-none focus:border-gray-300 transition">
              <img className="h-8 w-8 rounded-full object-cover" src={currentUser.avatarUrl} alt="User" />
            </button>
          </div>
          <div>
              <div className="flex items-center">
                  <p className="font-medium text-gray-700">{currentUser.name}</p>
                  {currentUser.userRole === 'Super Admin' ? (
                    <span className="ml-2 px-2 py-0.5 text-xs font-semibold text-white bg-red-600 rounded-full">Super Admin</span>
                  ) : (
                    <span className="ml-2 px-2 py-0.5 text-xs font-semibold text-indigo-800 bg-indigo-100 rounded-full">{currentUser.userRole}</span>
                  )}
              </div>
              <p className="text-sm text-gray-500">{currentUser.email}</p>
          </div>
        </div>

        {/* --- Role Switcher for Demo --- */}
        <div className="ml-4">
            <label htmlFor="user-switcher" className="sr-only">Switch User</label>
            <select 
                id="user-switcher"
                value={currentUser.id}
                onChange={handleUserChange}
                className="text-sm border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
                <option value="" disabled>Switch User...</option>
                {users.map(user => (
                    <option key={user.id} value={user.id}>{user.name} ({user.userRole})</option>
                ))}
            </select>
        </div>
      </div>
    </header>
  );
};

export default Header;