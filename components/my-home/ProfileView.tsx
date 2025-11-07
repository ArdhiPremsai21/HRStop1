import React, { useState } from 'react';
import { Employee, LeaveBalance, LeaveRequest, Asset, Expense } from '../../types';
import { ICONS } from '../../constants';
import Button from '../ui/Button';
import MyHomeAIAgent from './MyHomeAIAgent';

interface ProfileViewProps {
    employee: Employee;
    allEmployees: Employee[];
    leaveBalances: LeaveBalance[];
    leaveRequests: LeaveRequest[];
    assets: Asset[];
    expenses: Expense[];
}

const InfoCard: React.FC<{ icon: React.ReactNode; label: string; value: string | React.ReactNode }> = ({ icon, label, value }) => {
    return (
        <div className="flex items-start p-3 bg-gray-50 rounded-lg transition-colors hover:bg-gray-100">
            <div className="text-gray-500 mr-4 mt-1 flex-shrink-0">{icon}</div>
            <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-sm font-semibold text-gray-800">{value}</p>
            </div>
        </div>
    );
};

const CircularProgressBar: React.FC<{ percentage: number }> = ({ percentage }) => {
  const sqSize = 100;
  const strokeWidth = 8;
  const radius = (sqSize - strokeWidth) / 2;
  const viewBox = `0 0 ${sqSize} ${sqSize}`;
  const dashArray = radius * Math.PI * 2;
  const dashOffset = dashArray - (dashArray * percentage) / 100;

  return (
    <div className="relative">
      <svg width={sqSize} height={sqSize} viewBox={viewBox}>
        <circle className="stroke-current text-gray-200" cx={sqSize / 2} cy={sqSize / 2} r={radius} strokeWidth={`${strokeWidth}px`} fill="none" />
        <circle
          className="stroke-current text-indigo-500"
          cx={sqSize / 2}
          cy={sqSize / 2}
          r={radius}
          strokeWidth={`${strokeWidth}px`}
          fill="none"
          transform={`rotate(-90 ${sqSize / 2} ${sqSize / 2})`}
          style={{
            strokeDasharray: dashArray,
            strokeDashoffset: dashOffset,
            transition: 'stroke-dashoffset 0.35s ease-in-out',
          }}
        />
      </svg>
       <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold text-gray-700">{`${percentage}%`}</span>
        <span className="text-xs text-gray-500">Completed</span>
      </div>
    </div>
  );
};

const ProfileView: React.FC<ProfileViewProps> = ({ employee, allEmployees, ...rest }) => {
    const managerName = allEmployees.find(e => e.id === employee.managerId)?.name || 'N/A';
    const [isAgentOpen, setIsAgentOpen] = useState(false);
    
    // Dummy calculation for profile completion
    const profileCompletion = 100;

    return (
        <div className="bg-white p-6 rounded-lg shadow-md space-y-6">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row justify-between items-center pb-4 border-b">
                <div className="flex items-center">
                    <img className="h-24 w-24 rounded-full object-cover ring-4 ring-indigo-100" src={employee.avatarUrl} alt={employee.name} />
                    <div className="ml-4">
                        <h2 className="text-2xl font-bold text-gray-800">{employee.name}</h2>
                        <p className="text-md text-gray-500">{employee.designation}</p>
                        <p className="text-sm text-gray-400">Employee Code: {employee.employeeCode}</p>
                    </div>
                </div>
                <div className="mt-4 sm:mt-0">
                    <Button className="bg-pink-500 hover:bg-pink-600 text-white">
                        My Journey
                    </Button>
                </div>
            </div>

            {/* Profile Completion and Actions */}
            <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
                <div className="flex items-center space-x-4">
                    <CircularProgressBar percentage={profileCompletion} />
                    <h3 className="text-lg font-semibold text-gray-700">Profile Details</h3>
                </div>
                 <Button variant="secondary">
                    {ICONS.edit}
                    <span className="ml-2">Edit Profile</span>
                </Button>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <InfoCard icon={ICONS.profile_code} label="Code" value={employee.employeeCode} />
                <InfoCard icon={ICONS.profile_email} label="Email" value={<a href={`mailto:${employee.email}`} className="text-indigo-600 hover:underline">{employee.email}</a>} />
                <InfoCard icon={ICONS.profile_phone} label="Phone" value={employee.phone} />
                <InfoCard icon={ICONS.profile_band} label="Band/Grade" value={employee.band} />
                <InfoCard icon={ICONS.profile_manager} label="Reporting Manager" value={managerName} />
                <InfoCard icon={ICONS.profile_joining} label="Date of Joining" value={employee.hireDate} />
                <InfoCard icon={ICONS.profile_employment} label="Employment Type" value={employee.employmentType} />
                <InfoCard icon={ICONS.profile_status} label="Service Status" value={employee.serviceStatus} />
                <InfoCard icon={ICONS.profile_location} label="Location" value={employee.location} />
                <InfoCard icon={ICONS.profile_shift} label="Shift" value={employee.shift} />
            </div>

             {/* AI Agent Floating Action Button */}
            <div className="fixed bottom-8 right-8 z-40">
                <button
                    onClick={() => setIsAgentOpen(true)}
                    className="bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    aria-label="Open HR Assistant"
                    title="Open HR Assistant"
                >
                    <div className="w-6 h-6">{ICONS.magic}</div>
                </button>
            </div>
            
            <MyHomeAIAgent
                isOpen={isAgentOpen}
                onClose={() => setIsAgentOpen(false)}
                employee={employee}
                {...rest}
            />
        </div>
    );
};

export default ProfileView;
