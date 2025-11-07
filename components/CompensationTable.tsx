import React from 'react';
import { Compensation, Employee, CompensationStatus } from '../types';
import Badge from './ui/Badge';
import Button from './ui/Button';

interface CompensationTableProps {
  compensations: Compensation[];
  employees: Employee[];
  onViewDetails: (compensation: Compensation) => void;
  onApprove: (compensationId: string) => void;
  onReject: (compensationId: string) => void;
}

const CompensationTable: React.FC<CompensationTableProps> = ({ compensations, employees, onViewDetails, onApprove, onReject }) => {
  const getEmployee = (employeeId: string) => {
    return employees.find(e => e.id === employeeId) || { name: 'Unknown', avatarUrl: '' };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Effective Date</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Base Salary</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bonus</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {compensations.map((comp) => {
            const employee = getEmployee(comp.employeeId);
            return (
              <tr key={comp.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                        <img src={employee.avatarUrl} alt={employee.name} className="h-10 w-10 rounded-full object-cover"/>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900">{employee.name}</p>
                            <p className="text-sm text-gray-500">{comp.employeeId}</p>
                        </div>
                    </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{comp.effectiveDate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-semibold">{formatCurrency(comp.baseSalary)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatCurrency(comp.bonus)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{comp.reason}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge status={comp.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  {comp.status === CompensationStatus.Pending && (
                      <>
                      <Button onClick={() => onApprove(comp.id)} className="bg-green-600 hover:bg-green-700 focus:ring-green-500 text-white !px-2 !py-1 text-xs">Approve</Button>
                      <Button onClick={() => onReject(comp.id)} variant="danger" className="!px-2 !py-1 text-xs">Reject</Button>
                      </>
                  )}
                  <Button variant="secondary" onClick={() => onViewDetails(comp)} className="!px-2 !py-1 text-xs">
                    Details
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CompensationTable;