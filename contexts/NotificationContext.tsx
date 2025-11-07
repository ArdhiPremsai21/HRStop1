import React, { createContext, useState, useContext, ReactNode, useMemo, useCallback } from 'react';
import { Notification } from '../types';
import { MOCK_NOTIFICATIONS } from '../data/mockData';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAllAsRead: () => void;
  markOneAsRead: (notificationId: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [allNotifications, setAllNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

  const userNotifications = useMemo(() => {
    return allNotifications
        .filter(n => n.userId === currentUser.id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [allNotifications, currentUser.id]);

  const unreadCount = useMemo(() => {
    return userNotifications.filter(n => !n.read).length;
  }, [userNotifications]);
  
  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
      const newNotification: Notification = {
          ...notification,
          id: `notif-${new Date().getTime()}`,
          timestamp: new Date().toISOString(),
          read: false,
      };
      setAllNotifications(prev => [newNotification, ...prev]);
  }, []);
  
  const markAllAsRead = useCallback(() => {
      setAllNotifications(prev => 
        prev.map(n => n.userId === currentUser.id ? { ...n, read: true } : n)
      );
  }, [currentUser.id]);
  
  const markOneAsRead = useCallback((notificationId: string) => {
    setAllNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications: userNotifications, unreadCount, addNotification, markAllAsRead, markOneAsRead }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};