import React from 'react';
import { Expense, Employee } from '../types';
import Badge from './ui/Badge';
import Button from './ui/Button';
import { ICONS } from '../constants';

interface ExpenseTableProps {
  expenses: Expense[];
  employees: Employee[];
  onViewDetails: (expense: Expense) => void;
  onApprove: (expenseId: string) => void;
  onReject: (expenseId: string) => void;
}

const ExpenseTable: React.FC<ExpenseTableProps> = ({ expenses, employees, onViewDetails, onApprove, onReject }) => {
  const getEmployee = (employeeId: string) => {
    return employees.find(e => e.id === employeeId) || { name: 'Unknown', avatarUrl: '' };
  };

  return (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {expenses.map((expense) => {
            const employee = getEmployee(expense.employeeId);
            return (
              <tr key={expense.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <img className="h-10 w-10 rounded-full object-cover" src={employee.avatarUrl} alt={employee.name} />
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                      <div className="text-sm text-gray-500">{expense.description}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{expense.category}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{expense.expenseDate}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                   <div className="flex items-center">
                        {expense.aiAnalysis?.flagged && (
                            <div className="mr-2 text-red-500" title={expense.aiAnalysis.reason}>
                                {ICONS.flag}
                            </div>
                        )}
                        <span>${expense.amount.toFixed(2)}</span>
                    </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge status={expense.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  {expense.status === 'Pending' && (
                      <>
                      <Button onClick={() => onApprove(expense.id)} className="bg-green-600 hover:bg-green-700 focus:ring-green-500 text-white !px-2 !py-1 text-xs">Approve</Button>
                      <Button onClick={() => onReject(expense.id)} className="bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white !px-2 !py-1 text-xs">Reject</Button>
                      </>
                  )}
                  <Button variant="secondary" onClick={() => onViewDetails(expense)} className="!px-2 !py-1 text-xs">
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

export default ExpenseTable;