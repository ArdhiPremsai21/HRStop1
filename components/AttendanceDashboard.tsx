import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { MOCK_EMPLOYEES, MOCK_ATTENDANCE_RECORDS, MOCK_LEAVE_REQUESTS } from '../data/mockData';
import { Employee, AttendanceRecord, LeaveRequest, AttendanceStatus, EmployeeStatus, LeaveStatus, AttendanceAnalysis } from '../types';
import { useAuth } from '../contexts/AuthContext';
import StatCard from './StatCard';
import { ICONS } from '../constants';
import AttendanceCalendar from './AttendanceCalendar';
import AttendanceModal from './AttendanceModal';
import Button from './ui/Button';
import { analyzeAttendancePatterns } from '../services/geminiService';

const AttendanceDashboard: React.FC = () => {
    const { currentUser } = useAuth();
    const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE_RECORDS);
    const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
    const [leaveRequests] = useState<LeaveRequest[]>(MOCK_LEAVE_REQUESTS);
    
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(currentUser.userRole === 'Employee' ? currentUser.id : MOCK_EMPLOYEES.find(e => e.status === EmployeeStatus.Active)?.id || '');
    const [departmentFilter, setDepartmentFilter] = useState('all');
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalData, setModalData] = useState<{ date: string; employeeId: string } | null>(null);
    
    const [aiAnalysis, setAiAnalysis] = useState<AttendanceAnalysis | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    
    // Clear AI analysis when filters change
    useEffect(() => {
        setAiAnalysis(null);
    }, [currentDate, selectedEmployeeId, departmentFilter]);


    const departments = useMemo(() => [...new Set(employees.map(e => e.department))], [employees]);
    
    const filteredEmployees = useMemo(() => {
        if (currentUser.userRole === 'Admin') {
            return departmentFilter === 'all'
                ? employees.filter(e => e.status === EmployeeStatus.Active)
                : employees.filter(e => e.department === departmentFilter && e.status === EmployeeStatus.Active);
        }
        if (currentUser.userRole === 'Manager') {
            return employees.filter(e => e.managerId === currentUser.id && e.status === EmployeeStatus.Active);
        }
        return [currentUser];
    }, [employees, departmentFilter, currentUser]);

    const displayEmployeeId = useMemo(() => {
        // If 'all' is selected but there's only one option, just use that one.
        if (selectedEmployeeId === 'all' && filteredEmployees.length > 0) {
            return filteredEmployees[0].id;
        }
        return selectedEmployeeId;
    }, [selectedEmployeeId, filteredEmployees]);

    const handleDayClick = useCallback((date: string, employeeId: string) => {
        if (currentUser.userRole === 'Employee') return; // Employees can't edit
        setModalData({ date, employeeId });
        setIsModalOpen(true);
    }, [currentUser.userRole]);

    const handleSaveAttendance = (updatedRecord: AttendanceRecord) => {
        setAttendanceRecords(prev => {
            const existingIndex = prev.findIndex(r => r.id === updatedRecord.id);
            if (existingIndex > -1) {
                const newRecords = [...prev];
                newRecords[existingIndex] = updatedRecord;
                return newRecords;
            }
            return [...prev, updatedRecord];
        });
        setIsModalOpen(false);
        setModalData(null);
    };

    const handleAnalyzeAttendance = useCallback(async () => {
        const employeeToAnalyze = employees.find(e => e.id === displayEmployeeId);
        if (!employeeToAnalyze) {
            alert("Please select a valid employee to analyze.");
            return;
        }
        setIsAnalyzing(true);
        setAiAnalysis(null);
        
        const recordsForMonth = attendanceRecords.filter(r => 
            r.employeeId === displayEmployeeId && 
            r.date.startsWith(currentDate.toISOString().slice(0, 7))
        );

        const result = await analyzeAttendancePatterns(recordsForMonth, employeeToAnalyze);
        setAiAnalysis(result);
        setIsAnalyzing(false);

    }, [displayEmployeeId, employees, attendanceRecords, currentDate]);


    const modalRecord = useMemo(() => {
        if (!modalData) return null;
        return attendanceRecords.find(r => r.employeeId === modalData.employeeId && r.date === modalData.date) || null;
    }, [modalData, attendanceRecords]);
    
    const modalIsOnLeave = useMemo(() => {
        if (!modalData) return false;
        return leaveRequests.some(lr =>
            lr.employeeId === modalData.employeeId &&
            lr.status === LeaveStatus.Approved &&
            modalData.date >= lr.startDate &&
            modalData.date <= lr.endDate
        );
    }, [modalData, leaveRequests]);

    const stats = useMemo(() => {
        const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        
        let workingDays = 0;
        for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
            const dayOfWeek = d.getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                workingDays++;
            }
        }
        
        const recordsForMonth = attendanceRecords.filter(r => r.employeeId === displayEmployeeId && r.date.startsWith(currentDate.toISOString().slice(0, 7)));
        const present = recordsForMonth.filter(r => r.status === AttendanceStatus.Present).length;
        const absent = recordsForMonth.filter(r => r.status === AttendanceStatus.Absent).length;

        return { workingDays, present, absent };
    }, [currentDate, displayEmployeeId, attendanceRecords]);


    return (
        <div className="container mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Working Days" value={stats.workingDays} icon={ICONS.leave} color="bg-blue-100 text-blue-600" />
                <StatCard title="Present Days" value={stats.present} icon={ICONS.employees} color="bg-green-100 text-green-600" />
                <StatCard title="Absent Days" value={stats.absent} icon={ICONS.close} color="bg-red-100 text-red-600" />
                 {(currentUser.userRole === 'Admin' || currentUser.userRole === 'Manager') && (
                    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col justify-center items-center">
                         <h4 className="font-semibold text-gray-700 mb-2 text-center">AI Pattern Analysis</h4>
                         <Button variant="primary" onClick={handleAnalyzeAttendance} disabled={isAnalyzing}>
                            {ICONS.magic}
                            <span className="ml-2">{isAnalyzing ? 'Analyzing...' : 'Analyze Patterns'}</span>
                        </Button>
                    </div>
                 )}
            </div>

            {aiAnalysis && (
                <div className={`p-4 rounded-lg shadow-md flex items-start space-x-4 ${aiAnalysis.patternFound ? 'bg-yellow-50 border-yellow-300' : 'bg-green-50 border-green-300'} border`}>
                    <div className={`p-2 rounded-full ${aiAnalysis.patternFound ? 'bg-yellow-100 text-yellow-600' : 'bg-green-100 text-green-600'}`}>
                        {aiAnalysis.patternFound ? ICONS.flag : ICONS.performance}
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-800">AI Insight</h4>
                        <p className="text-sm text-gray-700">{aiAnalysis.observation}</p>
                        <p className="text-xs text-gray-500 mt-1 italic">{aiAnalysis.suggestion}</p>
                    </div>
                     <button onClick={() => setAiAnalysis(null)} className="ml-auto text-gray-500 hover:text-gray-700">
                        {ICONS.close}
                    </button>
                </div>
            )}

            <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
                {currentUser.userRole === 'Admin' && (
                     <select
                        className="block w-full md:w-auto pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        value={departmentFilter}
                        onChange={(e) => {
                            setDepartmentFilter(e.target.value);
                            const firstEmployeeInDept = employees.find(emp => emp.department === e.target.value)?.id || 'all';
                            setSelectedEmployeeId(e.target.value === 'all' ? (employees[0]?.id || '') : firstEmployeeInDept);
                        }}
                    >
                        <option value="all">All Departments</option>
                        {departments.map(dep => <option key={dep} value={dep}>{dep}</option>)}
                    </select>
                )}

                {(currentUser.userRole === 'Admin' || currentUser.userRole === 'Manager') && (
                     <select
                        className="block w-full md:w-auto pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        value={selectedEmployeeId}
                        onChange={(e) => setSelectedEmployeeId(e.target.value)}
                    >
                        {filteredEmployees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                    </select>
                )}
                
                <div className="flex items-center space-x-2">
                    <Button variant="secondary" onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}>
                        &lt; Prev
                    </Button>
                    <span className="font-semibold text-lg text-gray-700 w-48 text-center">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </span>
                    <Button variant="secondary" onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}>
                        Next &gt;
                    </Button>
                </div>
            </div>

            <AttendanceCalendar 
                records={attendanceRecords}
                leaveRequests={leaveRequests}
                employeeId={displayEmployeeId}
                monthDate={currentDate}
                onDayClick={handleDayClick}
            />

            <AttendanceModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveAttendance}
                date={modalData?.date || ''}
                employee={employees.find(e => e.id === modalData?.employeeId)}
                existingRecord={modalRecord}
                isOnLeave={modalIsOnLeave}
            />
        </div>
    );
};

export default AttendanceDashboard;