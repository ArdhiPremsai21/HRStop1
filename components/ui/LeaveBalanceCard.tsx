import React from 'react';

interface LeaveBalanceCardProps {
  policyName: string;
  totalDays: number;
  remainingDays: number;
}

const LeaveBalanceCard: React.FC<LeaveBalanceCardProps> = ({ policyName, totalDays, remainingDays }) => {
  const percentage = totalDays > 0 ? (remainingDays / totalDays) * 100 : 0;
  
  const getProgressBarColor = () => {
    if (percentage > 50) return 'bg-green-500';
    if (percentage > 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
      <p className="text-sm font-semibold text-gray-700 truncate">{policyName}</p>
      <div className="flex items-baseline justify-between mt-2">
        <span className="text-2xl font-bold text-gray-800">{remainingDays}</span>
        <span className="text-sm text-gray-500">/ {totalDays} days</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
        <div 
          className={`h-1.5 rounded-full ${getProgressBarColor()}`}
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default LeaveBalanceCard;
