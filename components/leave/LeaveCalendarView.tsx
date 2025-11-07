import React, { useState, useMemo } from 'react';
import { Employee, LeaveRequest, LeavePolicy, LeaveStatus } from '../../types';
import Button from '../ui/Button';
import { ICONS } from '../../constants';

interface LeaveCalendarViewProps {
  leaveRequests: LeaveRequest[];
  employees: Employee[];
  leavePolicies: LeavePolicy[];
  onDayClick: (date: string) => void;
}

const LeaveCalendarView: React.FC<LeaveCalendarViewProps> = ({ leaveRequests, employees, leavePolicies, onDayClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [departmentFilter, setDepartmentFilter] = useState('all');

    const departments = useMemo(() => [...new Set(employees.map(e => e.department))], [employees]);

    const filteredApprovedLeaves = useMemo(() => {
        return leaveRequests.filter(req => {
            if (req.status !== LeaveStatus.Approved) return false;
            if (departmentFilter === 'all') return true;
            const employee = employees.find(e => e.id === req.employeeId);
            return employee?.department === departmentFilter;
        });
    }, [leaveRequests, departmentFilter, employees]);
    
    const leaveColors = useMemo(() => {
        const colors = ['bg-blue-200', 'bg-green-200', 'bg-purple-200', 'bg-yellow-200', 'bg-pink-200', 'bg-indigo-200'];
        const colorMap: Record<string, string> = {};
        leavePolicies.forEach((policy, index) => {
            colorMap[policy.name] = colors[index % colors.length];
        });
        return colorMap;
    }, [leavePolicies]);

    const generateCalendarGrid = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        const daysInMonth = lastDay.getDate();
        const startDayOfWeek = firstDay.getDay(); 
        
        const grid = [];
        
        for (let i = 0; i < startDayOfWeek; i++) {
            grid.push(<div key={`blank-prev-${i}`} className="border-r border-b border-gray-200 min-h-[120px]"></div>);
        }
        
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];
            const dayOfWeek = date.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            
            const leavesOnThisDay = filteredApprovedLeaves.filter(lr => dateStr >= lr.startDate && dateStr <= lr.endDate);
            
            grid.push(
                <div 
                    key={dateStr}
                    onClick={() => !isWeekend && onDayClick(dateStr)}
                    className={`group relative p-2 border-r border-b border-gray-200 min-h-[120px] flex flex-col ${isWeekend ? 'bg-gray-50' : 'cursor-pointer transition-colors hover:bg-indigo-50'}`}
                >
                    {!isWeekend && (
                        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400 w-5 h-5">
                            {ICONS.plus}
                        </div>
                    )}
                    <span className={`font-medium ${date.toDateString() === new Date().toDateString() ? 'text-indigo-600 font-bold' : 'text-gray-700'}`}>{day}</span>
                    <div className="mt-1 space-y-1 overflow-y-auto">
                        {leavesOnThisDay.map(leave => {
                            const employee = employees.find(e => e.id === leave.employeeId);
                            return (
                                <div 
                                    key={leave.id} 
                                    className={`p-1 rounded text-xs ${leaveColors[leave.leaveType] || 'bg-gray-200'} text-gray-800 truncate cursor-pointer`}
                                    title={`${employee?.name} - ${leave.leaveType}`}
                                >
                                    {employee?.name}
                                </div>
                            )
                        })}
                    </div>
                </div>
            );
        }
        
        const totalCells = startDayOfWeek + daysInMonth;
        const remainingCells = 7 - (totalCells % 7);
        if (remainingCells < 7) {
            for (let i = 0; i < remainingCells; i++) {
                grid.push(<div key={`blank-next-${i}`} className="border-r border-b border-gray-200 min-h-[120px]"></div>);
            }
        }
        
        return grid;
    };
    
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="space-y-4">
             <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
                 <div className="flex items-center space-x-2">
                    <Button variant="secondary" onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}>
                        &lt; Prev Month
                    </Button>
                    <h3 className="font-semibold text-lg text-gray-700 w-48 text-center">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h3>
                    <Button variant="secondary" onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}>
                        Next Month &gt;
                    </Button>
                </div>
                <div className="flex items-center space-x-2">
                    <label htmlFor="dept-filter" className="text-sm font-medium text-gray-700">Department:</label>
                    <select
                        id="dept-filter"
                        className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        value={departmentFilter}
                        onChange={(e) => setDepartmentFilter(e.target.value)}
                    >
                        <option value="all">All Departments</option>
                        {departments.map(dep => <option key={dep} value={dep}>{dep}</option>)}
                    </select>
                </div>
            </div>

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
             <div className="flex flex-wrap gap-2 p-2">
                {leavePolicies.map(policy => (
                    <div key={policy.id} className="flex items-center text-xs">
                        <span className={`w-3 h-3 rounded-full mr-1.5 ${leaveColors[policy.name]}`}></span>
                        <span>{policy.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LeaveCalendarView;
