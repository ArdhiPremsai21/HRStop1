import React, { useEffect } from 'react';
import { useNotification } from '../contexts/NotificationContext';
import { ICONS } from '../constants';
import { NotificationType } from '../types';

interface NotificationPopoverProps {
    isOpen: boolean;
    onClose: () => void;
    setActiveView: (view: string) => void;
}

const TimeAgo = ({ dateString }: { dateString: string }) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.round((now.getTime() - date.getTime()) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

const NotificationIcon = ({ type }: {type: NotificationType}) => {
    const iconMap = {
        [NotificationType.Leave]: ICONS.notificationLeave,
        [NotificationType.Expense]: ICONS.notificationExpense,
        [NotificationType.System]: ICONS.settings,
        [NotificationType.Asset]: ICONS.assets,
        [NotificationType.Payroll]: ICONS.payroll,
        [NotificationType.Performance]: ICONS.notificationPerformance,
        [NotificationType.Document]: ICONS.notificationDocument,
        [NotificationType.Talent]: ICONS.talent,
    };
    const colorMap = {
        [NotificationType.Leave]: 'bg-blue-100 text-blue-600',
        [NotificationType.Expense]: 'bg-green-100 text-green-600',
        [NotificationType.System]: 'bg-gray-100 text-gray-600',
        [NotificationType.Asset]: 'bg-yellow-100 text-yellow-600',
        [NotificationType.Payroll]: 'bg-purple-100 text-purple-600',
        [NotificationType.Performance]: 'bg-indigo-100 text-indigo-600',
        [NotificationType.Document]: 'bg-gray-100 text-gray-600',
        [NotificationType.Talent]: 'bg-cyan-100 text-cyan-600',
    };
    return <div className={`flex-shrink-0 p-2 rounded-full ${colorMap[type]}`}>{iconMap[type]}</div>
}

const NotificationPopover: React.FC<NotificationPopoverProps> = ({ isOpen, onClose, setActiveView }) => {
    const { notifications, unreadCount, markAllAsRead, markOneAsRead } = useNotification();

    useEffect(() => {
        // Mark as read after a delay when opening
        if (isOpen && unreadCount > 0) {
            const timer = setTimeout(() => {
                markAllAsRead();
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, [isOpen, unreadCount, markAllAsRead]);

    const handleNotificationClick = (notification: import('../types').Notification) => {
        markOneAsRead(notification.id);
        if (notification.linkTo) {
            setActiveView(notification.linkTo);
        }
        onClose();
    }
    
    if (!isOpen) return null;

    return (
        <div 
            className="origin-top-right absolute right-0 mt-2 w-80 md:w-96 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-50"
            role="menu" aria-orientation="vertical" aria-labelledby="user-menu-button" tabIndex={-1}
        >
            <div className="flex justify-between items-center px-4 py-3 border-b">
                <h3 className="text-md font-semibold text-gray-800">Notifications</h3>
                {unreadCount > 0 && (
                     <button onClick={markAllAsRead} className="text-xs text-indigo-600 hover:underline">
                        Mark all as read
                    </button>
                )}
            </div>
            <div className="py-1 max-h-96 overflow-y-auto" role="none">
                {notifications.length > 0 ? (
                    notifications.map(notif => (
                        <a
                            href="#"
                            key={notif.id}
                            onClick={(e) => { e.preventDefault(); handleNotificationClick(notif); }}
                            className="flex items-start px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                            role="menuitem"
                            tabIndex={-1}
                        >
                           {!notif.read && <span className="flex-shrink-0 h-2 w-2 mt-2 mr-2 rounded-full bg-indigo-500"></span>}
                           <NotificationIcon type={notif.type} />
                           <div className={`ml-3 w-0 flex-1 ${notif.read ? '' : 'pl-1'}`}>
                                <p className="text-sm text-gray-800">{notif.message}</p>
                                <p className="mt-1 text-xs text-gray-500"><TimeAgo dateString={notif.timestamp} /></p>
                           </div>
                        </a>
                    ))
                ) : (
                    <div className="text-center py-8 px-4">
                        <p className="text-sm text-gray-500">You have no notifications.</p>
                    </div>
                )}
            </div>
            <div className="px-4 py-2 border-t text-center">
                 <a href="#" className="text-sm font-medium text-indigo-600 hover:text-indigo-800">
                    View all notifications
                </a>
            </div>
        </div>
    );
};

export default NotificationPopover;