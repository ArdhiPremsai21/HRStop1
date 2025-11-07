import React, { useMemo, useState, useCallback } from 'react';
import { MOCK_EMPLOYEES, MOCK_LEAVE_REQUESTS, MOCK_EXPENSES } from '../data/mockData';
import { EmployeeStatus, ChatMessage } from '../types';
import ReportWidget from './ReportWidget';
import AnalyticsChatWidget from './AnalyticsChatWidget';
import { queryAnalytics, AnalyticsData } from '../services/geminiService';

// --- Chart Components (defined locally for simplicity) ---

interface BarChartProps {
  data: { label: string; value: number }[];
}

const HeadcountBarChart: React.FC<BarChartProps> = ({ data }) => {
    const maxValue = Math.max(...data.map(d => d.value), 0);
    const colors = ['bg-indigo-500', 'bg-blue-500', 'bg-cyan-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500'];
    return (
        <div className="flex items-end justify-around h-full w-full pt-4">
            {data.map((item, index) => (
                <div key={item.label} className="flex flex-col items-center w-1/5">
                    <div className="text-sm font-bold text-gray-700">{item.value}</div>
                    <div
                        className={`w-10 md:w-12 rounded-t-md ${colors[index % colors.length]}`}
                        style={{ height: `${(item.value / maxValue) * 80}%` }}
                        title={`${item.label}: ${item.value}`}
                    ></div>
                    <div className="text-xs text-gray-500 mt-1 text-center truncate w-full">{item.label}</div>
                </div>
            ))}
        </div>
    );
};

interface DonutChartProps {
    data: { label: string; value: number }[];
}

const LeaveDonutChart: React.FC<DonutChartProps> = ({ data }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const colors = ['#6366f1', '#3b82f6', '#14b8a6', '#f59e0b', '#a855f7'];
    let cumulative = 0;
    
    const segments = data.map((item, index) => {
        const percentage = (item.value / total) * 100;
        const offset = cumulative;
        cumulative += percentage;
        return { ...item, percentage, offset, color: colors[index % colors.length] };
    });

    return (
        <div className="flex items-center justify-center h-full w-full">
            <div className="relative h-48 w-48">
                 <svg viewBox="0 0 36 36" className="transform -rotate-90">
                    {segments.map((segment) => (
                       <circle
                           key={segment.label}
                           cx="18"
                           cy="18"
                           r="15.9155"
                           fill="transparent"
                           stroke={segment.color}
                           strokeWidth="3.8"
                           strokeDasharray={`${segment.percentage} ${100 - segment.percentage}`}
                           strokeDashoffset={-segment.offset}
                        />
                    ))}
                 </svg>
                 <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-gray-800">{total}</span>
                    <span className="text-sm text-gray-500">Requests</span>
                 </div>
            </div>
            <div className="ml-8 space-y-2">
                {segments.map(segment => (
                    <div key={segment.label} className="flex items-center">
                        <span className="h-3 w-3 rounded-full mr-2" style={{ backgroundColor: segment.color }}></span>
                        <span className="text-sm text-gray-600">{segment.label} ({segment.value})</span>
                    </div>
                ))}
            </div>
        </div>
    );
};


interface HorizontalBarChartProps {
  data: { label: string; value: number }[];
}

const ExpenseHorizontalBarChart: React.FC<HorizontalBarChartProps> = ({ data }) => {
    const maxValue = Math.max(...data.map(d => d.value), 0);
    const colors = ['bg-indigo-500', 'bg-blue-500', 'bg-cyan-500', 'bg-emerald-500', 'bg-amber-500'];

    return (
        <div className="space-y-3 p-2 h-full">
            {data.map((item, index) => (
                <div key={item.label} className="grid grid-cols-4 gap-2 items-center">
                    <div className="col-span-1 text-sm text-gray-600 truncate">{item.label}</div>
                    <div className="col-span-3">
                         <div className={`h-6 rounded-r-md ${colors[index % colors.length]}`} style={{ width: `${(item.value / maxValue) * 100}%` }}>
                             <span className="text-xs font-semibold text-white pl-2">${item.value.toLocaleString()}</span>
                         </div>
                    </div>
                </div>
            ))}
        </div>
    );
};


// --- Main Dashboard Component ---

const ReportsDashboard: React.FC = () => {

    const reportData: AnalyticsData = useMemo(() => {
        // Headcount Data
        const headcountByDept = MOCK_EMPLOYEES.reduce((acc, emp) => {
            if (emp.status === EmployeeStatus.Active || emp.status === EmployeeStatus.OnLeave) {
                acc[emp.department] = (acc[emp.department] || 0) + 1;
            }
            return acc;
        }, {} as Record<string, number>);
        
        const headcountChartData = Object.entries(headcountByDept).map(([label, value]) => ({ label, value }));

        // Leave Data
        const leaveByType = MOCK_LEAVE_REQUESTS.reduce((acc, req) => {
             acc[req.leaveType] = (acc[req.leaveType] || 0) + 1;
             return acc;
        }, {} as Record<string, number>);

        const leaveChartData = Object.entries(leaveByType).map(([label, value]) => ({ label: label.replace(' Leave', ''), value }));
        
        // Expense Data
        const expensesByCategory = MOCK_EXPENSES.reduce((acc, exp) => {
            acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
            return acc;
        }, {} as Record<string, number>);

        const expenseChartData = Object.entries(expensesByCategory)
          .map(([label, value]) => ({ label, value: Math.round(value) }))
          .sort((a,b) => b.value - a.value);

        // Attrition Data (Simplified for demo)
        const hires = MOCK_EMPLOYEES.length - MOCK_EMPLOYEES.filter(e => e.status === EmployeeStatus.Resigned || e.status === EmployeeStatus.Terminated).length;
        const departures = MOCK_EMPLOYEES.filter(e => e.status === EmployeeStatus.Resigned || e.status === EmployeeStatus.Terminated).length;

        return { headcountChartData, leaveChartData, expenseChartData, hires, departures };

    }, []);

    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [isQuerying, setIsQuerying] = useState(false);

    const handleSendAnalyticsQuery = useCallback(async (message: string) => {
        if (!message.trim()) return;

        setChatHistory(prev => [...prev, { sender: 'user', text: message }]);
        setIsQuerying(true);

        const aiResponse = await queryAnalytics(reportData, message);

        setChatHistory(prev => [...prev, { sender: 'ai', text: aiResponse }]);
        setIsQuerying(false);
    }, [reportData]);

  return (
    <div className="container mx-auto space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ReportWidget title="Headcount by Department">
                <HeadcountBarChart data={reportData.headcountChartData} />
            </ReportWidget>
            <ReportWidget title="Leave Utilization">
                <LeaveDonutChart data={reportData.leaveChartData} />
            </ReportWidget>
            <ReportWidget title="Expense Breakdown by Category">
                <ExpenseHorizontalBarChart data={reportData.expenseChartData} />
            </ReportWidget>
            <div className="bg-white p-6 rounded-lg shadow-md h-96">
                <AnalyticsChatWidget
                    chatHistory={chatHistory}
                    isQuerying={isQuerying}
                    onSendMessage={handleSendAnalyticsQuery}
                />
            </div>
        </div>
    </div>
  );
};

export default ReportsDashboard;