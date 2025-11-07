import React, { useState, useMemo, useCallback } from 'react';
import { MOCK_EMPLOYEES, MOCK_LEAVE_REQUESTS, MOCK_LEAVE_POLICIES, MOCK_COMPANY_EVENTS, MOCK_LEAVE_BALANCES } from '../data/mockData';
import { Employee, LeaveRequest, LeaveStatus, LeavePolicy, NotificationType, CompanyEvent, LeaveBalance } from '../types';
import LeaveTable from './LeaveTable';
import StatCard from './StatCard';
import Input from './ui/Input';
import Button from './ui/Button';
import LeaveModal from './LeaveModal';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import LeaveBalanceCard from './ui/LeaveBalanceCard';

const LeaveDashboard: React.FC = () => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(MOCK_LEAVE_REQUESTS);
  const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [leavePolicies] = useState<LeavePolicy[]>(MOCK_LEAVE_POLICIES);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>(MOCK_LEAVE_BALANCES);
  const [companyEvents] = useState<CompanyEvent[]>(MOCK_COMPANY_EVENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | 'all'>('all');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { currentUser } = useAuth();
  const { addNotification } = useNotification();

  const userVisibleRequests = useMemo(() => {
    if (!currentUser) return [];
    switch (currentUser.userRole) {
      case 'Admin':
        return leaveRequests;
      case 'Manager':
        const teamIds = employees.filter(e => e.managerId === currentUser.id).map(e => e.id);
        return leaveRequests.filter(req => req.employeeId === currentUser.id || teamIds.includes(req.employeeId));
      case 'Employee':
        return leaveRequests.filter(req => req.employeeId === currentUser.id);
      default:
        return [];
    }
  }, [leaveRequests, currentUser, employees]);

  const stats = useMemo(() => {
    const total = userVisibleRequests.length;
    const pending = userVisibleRequests.filter(r => r.status === LeaveStatus.Pending).length;
    const approved = userVisibleRequests.filter(r => r.status === LeaveStatus.Approved).length;
    const rejected = userVisibleRequests.filter(r => r.status === LeaveStatus.Rejected).length;
    return { total, pending, approved, rejected };
  }, [userVisibleRequests]);

  const filteredRequests = useMemo(() => {
    return userVisibleRequests.filter(request => {
      const employee = employees.find(e => e.id === request.employeeId);
      const matchesSearch =
        employee?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.leaveType.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = statusFilter === 'all' || request.status === statusFilter;

      return matchesSearch && matchesFilter;
    });
  }, [userVisibleRequests, searchTerm, statusFilter, employees]);

  const handleViewDetails = useCallback((request: LeaveRequest) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  }, []);
  
  const handleAddNewRequest = useCallback(() => {
    setSelectedRequest({
      id: '', // Empty ID signifies a new request
      employeeId: currentUser.userRole === 'Employee' ? currentUser.id : '',
      leaveType: leavePolicies[0]?.name || '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      reason: '',
      status: LeaveStatus.Pending,
      // FIX: Argument of type '{ id: string; employeeId: string; leaveType: string; startDate: string; endDate: string; reason: string; status: LeaveStatus.Pending; }' is not assignable to parameter of type 'SetStateAction<LeaveRequest>'. Type '{ id: string; ... }' is missing the following properties from type 'LeaveRequest': appliedOn, appliedById
      appliedOn: new Date().toISOString().split('T')[0],
      appliedById: currentUser.id,
    });
    setIsModalOpen(true);
  }, [leavePolicies, currentUser]);

  const handleSaveRequest = useCallback((updatedRequest: LeaveRequest) => {
    if (updatedRequest.id) { // Update existing request
      setLeaveRequests(prev => 
        prev.map(req => 
          req.id === updatedRequest.id ? updatedRequest : req
        )
      );
    } else { // Add new request
        const newRequest: LeaveRequest = {
            ...updatedRequest,
            id: `leave-${new Date().getTime()}`,
        };
        setLeaveRequests(prev => [...prev, newRequest]);
    }
    handleCloseModal();
  }, [handleCloseModal]);

  const calculateDuration = (startDate: string, endDate: string): number => {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
  }

  const handleApprove = (requestId: string) => {
    let requestToUpdate: LeaveRequest | undefined;
    setLeaveRequests(prev => {
        const updated = [...prev];
        const requestIndex = updated.findIndex(r => r.id === requestId);
        if (requestIndex > -1) {
            requestToUpdate = updated[requestIndex];
            updated[requestIndex] = {...requestToUpdate, status: LeaveStatus.Approved};
            addNotification({
                userId: requestToUpdate.employeeId,
                type: NotificationType.Leave,
                message: `Your leave request (${requestToUpdate.leaveType}) from ${requestToUpdate.startDate} has been approved.`,
                linkTo: 'leave',
            });
        }
        return updated;
    });

    if (requestToUpdate) {
        const policy = leavePolicies.find(p => p.name === requestToUpdate!.leaveType);
        if (policy) {
            const duration = calculateDuration(requestToUpdate!.startDate, requestToUpdate!.endDate);
            setLeaveBalances(prevBalances => 
                prevBalances.map(bal => 
                    bal.employeeId === requestToUpdate!.employeeId && bal.policyId === policy.id
                    // FIX: Property 'remainingDays' does not exist on type 'LeaveBalance'. Use 'remaining' instead and update 'availed' days.
                    ? { ...bal, availed: bal.availed + duration, remaining: bal.remaining - duration }
                    : bal
                )
            );
        }
    }
  };

  const handleReject = (requestId: string) => {
    setLeaveRequests(prev => {
        const updated = [...prev];
        const requestIndex = updated.findIndex(r => r.id === requestId);
        if (requestIndex > -1) {
            const requestToUpdate = updated[requestIndex];
            updated[requestIndex] = {...requestToUpdate, status: LeaveStatus.Rejected};
            addNotification({
                userId: requestToUpdate.employeeId,
                type: NotificationType.Leave,
                message: `Your leave request (${requestToUpdate.leaveType}) from ${requestToUpdate.startDate} has been rejected.`,
                linkTo: 'leave',
            });
        }
        return updated;
    });
  };

  const currentUserBalances = useMemo(() => {
    return leaveBalances.filter(b => b.employeeId === currentUser.id);
  }, [leaveBalances, currentUser.id]);

  const balanceForModal = useMemo(() => {
    if (!selectedRequest) return null;

    const policy = leavePolicies.find(p => p.name === selectedRequest.leaveType);
    if (!policy) return null;

    const balance = leaveBalances.find(b => b.employeeId === selectedRequest.employeeId && b.policyId === policy.id);
    if (!balance) return null;

    // FIX: Property 'remainingDays' does not exist on type 'LeaveBalance'. Use 'remaining' instead.
    return { remaining: balance.remaining, total: policy.days };
  }, [selectedRequest, leavePolicies, leaveBalances]);


  return (
    <div className="container mx-auto space-y-6">
       {/* Leave Balance Section */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">My Leave Balances</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {currentUserBalances.map(balance => {
                const policy = leavePolicies.find(p => p.id === balance.policyId);
                if (!policy) return null;
                return (
                    <LeaveBalanceCard
                        key={balance.policyId}
                        policyName={policy.name}
                        totalDays={policy.days}
                        // FIX: Property 'remainingDays' does not exist on type 'LeaveBalance'. Use 'remaining' instead.
                        remainingDays={balance.remaining}
                    />
                )
            })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Requests" value={stats.total} icon={ICONS.leave} color="bg-blue-100 text-blue-600" />
        <StatCard title="Pending" value={stats.pending} icon={ICONS.settings} color="bg-yellow-100 text-yellow-600" />
        <StatCard title="Approved" value={stats.approved} icon={ICONS.employees} color="bg-green-100 text-green-600" />
        <StatCard title="Rejected" value={stats.rejected} icon={ICONS.close} color="bg-red-100 text-red-600" />
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-1/3">
            <Input 
                icon={ICONS.search}
                type="text"
                placeholder="Search by employee or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="flex items-center space-x-2">
            <select
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as LeaveStatus | 'all')}
            >
                <option value="all">All Statuses</option>
                {Object.values(LeaveStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                ))}
            </select>
        </div>
        <Button variant="primary" onClick={handleAddNewRequest}>
            {ICONS.plus}
            <span className="ml-2">Request Leave</span>
        </Button>
      </div>

      <LeaveTable 
        leaveRequests={filteredRequests} 
        employees={employees} 
        onViewDetails={handleViewDetails}
        onApprove={handleApprove}
        onReject={handleReject}
      />
      
      <LeaveModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        request={selectedRequest}
        employees={employees}
        leavePolicies={leavePolicies}
        onSave={handleSaveRequest}
        allLeaveRequests={leaveRequests}
        companyEvents={companyEvents}
        currentBalance={balanceForModal}
      />
    </div>
  );
};

export default LeaveDashboard;