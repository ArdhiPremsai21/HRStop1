import React from 'react';
import { ICONS } from '../constants';
import SmallStatCard from './ui/SmallStatCard';
import QuickStat from './ui/QuickStat';

interface MainDashboardProps {
  setActiveView: (view: string) => void;
  setActiveLeaveSubView: (subView: string) => void;
}

const MainDashboard: React.FC<MainDashboardProps> = ({ setActiveView, setActiveLeaveSubView }) => {

  const yAxisLabels = [20, 15, 10, 5, 0];
  const xAxisLabels = Array.from({ length: 15 }, (_, i) => (i + 1) * 2);

  return (
    <div className="container mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Dashboard</h2>
          <p className="text-sm text-gray-500">Overview and Statistics</p>
        </div>
        <div className="flex items-center text-sm text-gray-500 space-x-2">
          <span>The data was refreshed on</span>
          <span className="font-medium text-gray-700">Nov 06, 2025 04:36 PM.</span>
          <button className="text-red-500 hover:text-red-700">
            {ICONS.refresh}
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
             <button 
                onClick={() => {
                  setActiveView('leave');
                  setActiveLeaveSubView('approve');
                }}
                className="bg-white p-4 rounded-lg shadow-sm border flex items-center space-x-3 text-left w-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
             >
              <div className="bg-yellow-400 p-3 rounded-full">
                {ICONS.leave_shield}
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-800">2</p>
                <p className="text-sm text-gray-500">Leaves</p>
              </div>
            </button>
             <button
                onClick={() => setActiveView('leave')}
                className="bg-white p-4 rounded-lg shadow-sm border flex items-center space-x-3 text-left w-full hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
             >
              <div className="bg-teal-500 p-3 rounded-full">
                {ICONS.leave_credit}
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-800">1</p>
                <p className="text-sm text-gray-500">Leave Credit</p>
              </div>
            </button>
          </div>
          
          {/* Chart Placeholder */}
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2 text-sm">
                    <div className="w-4 h-4 bg-blue-500 rounded-sm"></div>
                    <span>Total Hours</span>
                </div>
                 <div className="flex items-center space-x-2 text-gray-600 font-medium">
                    <button className="hover:text-gray-900">{ICONS.arrow_left}</button>
                    <span>November 01 - November 30</span>
                    <button className="hover:text-gray-900">{ICONS.arrow_right}</button>
                </div>
            </div>
            <div className="relative h-64 w-full">
              {/* Y-axis labels */}
              <div className="absolute top-0 -left-8 h-full flex flex-col justify-between text-xs text-gray-500">
                {yAxisLabels.map(label => <span key={`y-${label}`}>{label}</span>)}
              </div>
              {/* X-axis labels */}
              <div className="absolute -bottom-6 left-0 w-full flex justify-between text-xs text-gray-500 px-2">
                 {xAxisLabels.map(label => <span key={`x-${label}`}>{label}</span>)}
              </div>
              {/* Grid lines */}
              <div className="w-full h-full border-l border-b border-gray-300">
                {yAxisLabels.slice(0, -1).map((_, i) => (
                    <div key={`hline-${i}`} className="absolute w-full h-px bg-gray-200" style={{bottom: `${(i+1) * 25}%`}}></div>
                ))}
                {xAxisLabels.map((_, i) => (
                    <div key={`vline-${i}`} className="absolute h-full w-px bg-gray-200" style={{left: `${((i+1) / (xAxisLabels.length + 1)) * 100}%`}}></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
           <div className="bg-white p-4 rounded-lg shadow-sm border">
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 divide-y sm:divide-y-0 lg:divide-y sm:divide-x lg:divide-x-0">
                    <QuickStat icon={ICONS.holiday} value="49" label="For next holiday" color="bg-lime-500" />
                    <QuickStat icon={ICONS.birthday} value="9" label="Birthdays this week" color="bg-purple-500" />
                    <QuickStat icon={ICONS.payroll_hand} value="1 days" label="for next payroll" color="bg-red-500" onClick={() => setActiveView('payroll')} />
                    <QuickStat icon={ICONS.profile_complete} value="100%" label="Profile Completed" color="bg-orange-500" onClick={() => setActiveView('employees')} />
                    <QuickStat icon={ICONS.company_events} value="0" label="Company Events" color="bg-sky-500" />
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MainDashboard;