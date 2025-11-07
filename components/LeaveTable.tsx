import React from 'react';
import { LeaveRequest, Employee } from '../types';
import Badge from './ui/Badge';
import Button from './ui/Button';

interface LeaveTableProps {
  leaveRequests: LeaveRequest[];
  employees: Employee[];
  onViewDetails: (request: LeaveRequest) => void;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string) => void;
}

const LeaveTable: React.FC<LeaveTableProps> = ({ leaveRequests, employees, onViewDetails, onApprove, onReject }) => {
  const getEmployeeName = (employeeId: string) => {
    const employee = employees.find(e => e.id === employeeId);
    return employee ? employee.name : 'Unknown';
  };
  
  const calculateDuration = (startDate: string, endDate: string): number => {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
  }

  return (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Duration</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {leaveRequests.map((request) => (
            <tr key={request.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{getEmployeeName(request.employeeId)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{request.leaveType}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{request.startDate} to {request.endDate}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{calculateDuration(request.startDate, request.endDate)} days</td>
              <td className="px-6 py-4 whitespace-nowrap">
                <Badge status={request.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                {request.status === 'Pending' && (
                    <>
                    <Button onClick={() => onApprove(request.id)} className="bg-green-600 hover:bg-green-700 focus:ring-green-500 text-white !px-2 !py-1 text-xs">Approve</Button>
                    <Button onClick={() => onReject(request.id)} className="bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white !px-2 !py-1 text-xs">Reject</Button>
                    </>
                )}
                <Button variant="secondary" onClick={() => onViewDetails(request)} className="!px-2 !py-1 text-xs">
                  Details
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveTable;
