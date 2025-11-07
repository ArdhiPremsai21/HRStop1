import React from 'react';
import { Payroll, Employee } from '../types';
import Badge from './ui/Badge';
import Button from './ui/Button';
import { ICONS } from '../constants';

interface PayrollTableProps {
  payrolls: Payroll[];
  employees: Employee[];
  onViewPayslip: (payroll: Payroll) => void;
}

const PayrollTable: React.FC<PayrollTableProps> = ({ payrolls, employees, onViewPayslip }) => {
  const getEmployee = (employeeId: string) => {
    return employees.find(e => e.id === employeeId) || { name: 'Unknown', avatarUrl: '' };
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  return (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pay Period</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gross Salary</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deductions</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Net Salary</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AI Audit</th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {payrolls.map((payroll) => {
            const employee = getEmployee(payroll.employeeId);
            return (
              <tr key={payroll.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <img className="h-10 w-10 rounded-full object-cover" src={employee.avatarUrl} alt={employee.name} />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                      <div className="text-sm text-gray-500">{payroll.employeeId}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{payroll.payPeriodStart} - {payroll.payPeriodEnd}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{formatCurrency(payroll.grossSalary)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-red-500">({formatCurrency(payroll.deductions)})</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">{formatCurrency(payroll.netSalary)}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge status={payroll.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                    {payroll.aiAudit?.flagged && (
                        <div className="text-red-500" title={payroll.aiAudit.reason}>
                            {ICONS.flag}
                        </div>
                    )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <Button variant="secondary" onClick={() => onViewPayslip(payroll)} className="!px-2 !py-1 text-xs">
                    View Payslip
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

export default PayrollTable;
