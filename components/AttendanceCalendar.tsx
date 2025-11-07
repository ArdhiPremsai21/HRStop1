import React from 'react';
import { AttendanceRecord, LeaveRequest, AttendanceStatus, LeaveStatus } from '../types';

interface AttendanceCalendarProps {
  records: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  employeeId: string;
  monthDate: Date;
  onDayClick: (date: string, employeeId: string) => void;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ records, leaveRequests, employeeId, monthDate, onDayClick }) => {
    
    const statusColorMap: Record<AttendanceStatus, { bg: string, text: string, border: string }> = {
        [AttendanceStatus.Present]: { bg: 'bg-green-50', text: 'text-green-800', border: 'border-green-200' },
        [AttendanceStatus.Absent]: { bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-200' },
        [AttendanceStatus.HalfDay]: { bg: 'bg-yellow-50', text: 'text-yellow-800', border: 'border-yellow-200' },
        [AttendanceStatus.OnLeave]: { bg: 'bg-purple-50', text: 'text-purple-800', border: 'border-purple-200' },
    };
    
    const generateCalendarGrid = () => {
        const year = monthDate.getFullYear();
        const month = monthDate.getMonth();
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        const daysInMonth = lastDay.getDate();
        const startDayOfWeek = firstDay.getDay(); // 0=Sun, 1=Mon...
        
        const grid = [];
        
        // Add blank days for the previous month
        for (let i = 0; i < startDayOfWeek; i++) {
            grid.push(<div key={`blank-prev-${i}`} className="border-r border-b border-gray-200"></div>);
        }
        
        // Add days of the current month
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];
            const dayOfWeek = date.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

            const record = records.find(r => r.employeeId === employeeId && r.date === dateStr);
            const isOnLeave = leaveRequests.some(lr => 
                lr.employeeId === employeeId && 
                lr.status === LeaveStatus.Approved &&
                dateStr >= lr.startDate && dateStr <= lr.endDate
            );

            let status: AttendanceStatus | undefined = record?.status;
            if (isOnLeave) {
                status = AttendanceStatus.OnLeave;
            }
            
            const colorClasses = status ? statusColorMap[status] : { bg: 'bg-white', text: 'text-gray-700', border: '' };

            grid.push(
                <div 
                    key={dateStr}
                    onClick={() => !isWeekend && onDayClick(dateStr, employeeId)}
                    className={`relative p-2 border-r border-b border-gray-200 h-24 flex flex-col cursor-pointer transition-colors ${isWeekend ? 'bg-gray-50' : `${colorClasses.bg} hover:bg-indigo-50`}`}
                >
                    <span className={`font-medium ${date.toDateString() === new Date().toDateString() ? 'text-indigo-600 font-bold' : colorClasses.text}`}>{day}</span>
                    {status && (
                         <div className={`mt-auto text-xs font-semibold ${colorClasses.text} text-center p-1 rounded-md ${colorClasses.bg} border ${colorClasses.border}`}>
                             {status}
                         </div>
                    )}
                </div>
            );
        }
        
        const totalCells = startDayOfWeek + daysInMonth;
        const remainingCells = 7 - (totalCells % 7);
        if (remainingCells < 7) {
            for (let i = 0; i < remainingCells; i++) {
                grid.push(<div key={`blank-next-${i}`} className="border-r border-b border-gray-200"></div>);
            }
        }
        
        return grid;
    };
    
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
            <div className="grid grid-cols-7">
                {weekDays.map(day => (
                    <div key={day} className="py-2 px-3 bg-gray-100 text-center text-xs font-semibold text-gray-600 uppercase border-b border-r border-gray-200">{day}</div>
                ))}
            </div>
            <div className="grid grid-cols-7">
                {generateCalendarGrid()}
            </div>
        </div>
    );
};

export default AttendanceCalendar;