import React from 'react';
import { AssetStatus, EmployeeStatus, LeaveStatus, ExpenseStatus, PayrollStatus, CompensationStatus, ReviewStatus, TalentStatus } from '../../types';

interface BadgeProps {
  status: AssetStatus | EmployeeStatus | LeaveStatus | ExpenseStatus | PayrollStatus | CompensationStatus | ReviewStatus | TalentStatus;
}

// FIX: Removed duplicate property 'Pending'. Changed type to Record<string, string> to allow enums to share string values without causing type errors.
const statusColorMap: Record<string, string> = {
  // Asset Statuses
  [AssetStatus.Available]: 'bg-green-100 text-green-800',
  [AssetStatus.Assigned]: 'bg-blue-100 text-blue-800',
  [AssetStatus.InRepair]: 'bg-yellow-100 text-yellow-800',
  [AssetStatus.Disposed]: 'bg-gray-100 text-gray-800',

  // Employee Statuses
  [EmployeeStatus.Active]: 'bg-cyan-100 text-cyan-800',
  [EmployeeStatus.OnLeave]: 'bg-purple-100 text-purple-800',
  [EmployeeStatus.Resigned]: 'bg-orange-100 text-orange-800',
  [EmployeeStatus.Terminated]: 'bg-red-100 text-red-800',

  // Expense, Leave, Compensation Statuses
  [ExpenseStatus.Pending]: 'bg-yellow-100 text-yellow-800',
  [ExpenseStatus.Approved]: 'bg-green-100 text-green-800',
  [ExpenseStatus.Rejected]: 'bg-red-100 text-red-800',
  [ExpenseStatus.Reimbursed]: 'bg-blue-100 text-blue-800',
  
  // Payroll Statuses
  [PayrollStatus.Processed]: 'bg-blue-100 text-blue-800',
  [PayrollStatus.Paid]: 'bg-green-100 text-green-800',

  // Review Statuses
  [ReviewStatus.NotStarted]: 'bg-gray-100 text-gray-800',
  [ReviewStatus.ManagerReview]: 'bg-yellow-100 text-yellow-800',
  [ReviewStatus.EmployeeAcknowledgment]: 'bg-blue-100 text-blue-800',
  [ReviewStatus.Completed]: 'bg-green-100 text-green-800',

  // Talent Statuses
  [TalentStatus.Open]: 'bg-green-100 text-green-800',
  [TalentStatus.OnHold]: 'bg-yellow-100 text-yellow-800',
  [TalentStatus.Closed]: 'bg-gray-100 text-gray-800',
};

const Badge: React.FC<BadgeProps> = ({ status }) => {
  const colorClasses = statusColorMap[status] || 'bg-gray-100 text-gray-800';

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses}`}>
      {status}
    </span>
  );
};

export default Badge;