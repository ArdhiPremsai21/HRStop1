import React, { useState, useMemo, useCallback } from 'react';
import { MOCK_EMPLOYEES, MOCK_PERFORMANCE_REVIEWS } from '../data/mockData';
import { Employee, PerformanceReview, ReviewStatus, Rating, NotificationType } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import StatCard from './StatCard';
import Button from './ui/Button';
import PerformanceReviewTable from './PerformanceReviewTable';
import PerformanceReviewModal from './PerformanceReviewModal';
import { ICONS } from '../constants';
import BragDocAssistantWidget from './BragDocAssistantWidget';

const PerformanceDashboard: React.FC = () => {
  const [reviews, setReviews] = useState<PerformanceReview[]>(MOCK_PERFORMANCE_REVIEWS);
  const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [selectedReview, setSelectedReview] = useState<PerformanceReview | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { currentUser } = useAuth();
  const { addNotification } = useNotification();

  const userVisibleReviews = useMemo(() => {
    if (!currentUser) return [];
    switch (currentUser.userRole) {
      case 'Super Admin':
      case 'Admin':
        return reviews;
      case 'Manager':
        return reviews.filter(r => r.managerId === currentUser.id || r.employeeId === currentUser.id);
      case 'Employee':
        return reviews.filter(r => r.employeeId === currentUser.id);
      default:
        return [];
    }
  }, [reviews, currentUser]);

  const stats = useMemo(() => {
    const total = userVisibleReviews.length;
    const completed = userVisibleReviews.filter(r => r.status === ReviewStatus.Completed).length;
    const pendingManager = userVisibleReviews.filter(r => r.status === ReviewStatus.ManagerReview).length;
    const pendingEmployee = userVisibleReviews.filter(r => r.status === ReviewStatus.EmployeeAcknowledgment).length;
    return { total, completed, pendingManager, pendingEmployee };
  }, [userVisibleReviews]);

  const handleViewDetails = useCallback((review: PerformanceReview) => {
    setSelectedReview(review);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedReview(null);
  }, []);

  const handleSaveReview = useCallback((updatedReview: PerformanceReview) => {
    const oldReview = reviews.find(r => r.id === updatedReview.id);
    setReviews(prev =>
      prev.map(r => r.id === updatedReview.id ? updatedReview : r)
    );
    
    // Send notification if status changed to Employee Acknowledgment
    if (oldReview?.status === ReviewStatus.ManagerReview && updatedReview.status === ReviewStatus.EmployeeAcknowledgment) {
        const manager = employees.find(e => e.id === updatedReview.managerId);
        addNotification({
            userId: updatedReview.employeeId,
            type: NotificationType.Performance,
            message: `Your performance review for ${updatedReview.reviewCycle} from ${manager?.name} is ready for acknowledgment.`,
            linkTo: 'performance',
        });
    }

    handleCloseModal();
  }, [handleCloseModal, addNotification, reviews, employees]);

  const handleStartNewCycle = () => {
      // In a real app, this would be a more complex process
      alert("Simulating starting a new Q3 2024 review cycle for all active employees...");
  }

  return (
    <div className="container mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Reviews" value={stats.total} icon={ICONS.performance} color="bg-blue-100 text-blue-600" />
        <StatCard title="Completed" value={stats.completed} icon={ICONS.reports} color="bg-green-100 text-green-600" />
        <StatCard title="Pending Manager Review" value={stats.pendingManager} icon={ICONS.settings} color="bg-yellow-100 text-yellow-600" />
        <StatCard title="Pending Employee Ack." value={stats.pendingEmployee} icon={ICONS.employees} color="bg-purple-100 text-purple-600" />
      </div>

      {currentUser.userRole === 'Employee' && (
        <BragDocAssistantWidget employee={currentUser} />
      )}

      <div className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center">
        <div>
            <h2 className="text-xl font-bold text-gray-800">Performance Reviews</h2>
            <p className="text-sm text-gray-500">Track and manage employee performance cycles.</p>
        </div>
        {['Admin', 'Super Admin'].includes(currentUser.userRole) && (
            <Button variant="primary" onClick={handleStartNewCycle}>
                {ICONS.plus}
                <span className="ml-2">Start New Review Cycle</span>
            </Button>
        )}
      </div>

      <PerformanceReviewTable
        reviews={userVisibleReviews}
        employees={employees}
        onViewDetails={handleViewDetails}
      />
      
      <PerformanceReviewModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        review={selectedReview}
        employees={employees}
        onSave={handleSaveReview}
      />
    </div>
  );
};

export default PerformanceDashboard;