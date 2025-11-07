import React from 'react';
import { PerformanceReview, Employee } from '../types';
import Badge from './ui/Badge';
import Button from './ui/Button';

interface PerformanceReviewTableProps {
  reviews: PerformanceReview[];
  employees: Employee[];
  onViewDetails: (review: PerformanceReview) => void;
}

const PerformanceReviewTable: React.FC<PerformanceReviewTableProps> = ({ reviews, employees, onViewDetails }) => {
  const getEmployee = (employeeId: string) => {
    return employees.find(e => e.id === employeeId);
  };

  return (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Review Cycle</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Manager</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {reviews.map((review) => {
            const employee = getEmployee(review.employeeId);
            const manager = getEmployee(review.managerId);
            return (
              <tr key={review.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <img className="h-10 w-10 rounded-full object-cover" src={employee?.avatarUrl} alt={employee?.name} />
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{employee?.name}</div>
                      <div className="text-sm text-gray-500">{employee?.role}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{review.reviewCycle}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{manager?.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Badge status={review.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{review.rating || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Button variant="secondary" onClick={() => onViewDetails(review)}>
                    {review.status === 'Completed' ? 'View' : 'Open'}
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

export default PerformanceReviewTable;