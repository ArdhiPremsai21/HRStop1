import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Employee, LeaveRequest, LeaveStatus, LeavePolicy, NotificationType, CompanyEvent, LeaveBalance, CompOffRequest } from '../types';
import LeaveModal from './LeaveModal';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import ApplyLeaveView from './leave/ApplyLeaveView';
import ApproveLeaveView from './leave/ApproveLeaveView';
import LeaveCalendarView from './leave/LeaveCalendarView';

const API_URL = 'http://localhost:3001/api';

interface LeaveManagementProps {
  activeLeaveSubView: string;
  setActiveLeaveSubView: (subView: string) => void;
}

const LeaveManagement: React.FC<LeaveManagementProps> = ({ activeLeaveSubView, setActiveLeaveSubView }) => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicy[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [companyEvents, setCompanyEvents] = useState<CompanyEvent[]>([]);
  const [compOffRequests, setCompOffRequests] = useState<CompOffRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const { currentUser } = useAuth();
  const { addNotification } = useNotification();

  useEffect(() => {
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [lrRes, empRes, lpRes, lbRes, ceRes, coRes] = await Promise.all([
                fetch(`${API_URL}/leave-requests`),
                fetch(`${API_URL}/employees`),
                fetch(`${API_URL}/leave-policies`),
                fetch(`${API_URL}/leave-balances`),
                fetch(`${API_URL}/company-events`),
                fetch(`${API_URL}/compoff-requests`),
            ]);
            setLeaveRequests(await lrRes.json());
            setEmployees(await empRes.json());
            setLeavePolicies(await lpRes.json());
            setLeaveBalances(await lbRes.json());
            setCompanyEvents(await ceRes.json());
            setCompOffRequests(await coRes.json());
        } catch (error) {
            console.error("Failed to fetch leave data:", error);
        } finally {
            setIsLoading(false);
        }
    };
    fetchData();
  }, []);

  const userVisibleRequests = useMemo(() => {
    if (!currentUser) return [];
    switch (currentUser.userRole) {
      case 'Super Admin':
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

  const handleCalendarDayClick = useCallback((date: string) => {
    setSelectedRequest({
      id: '', // Empty ID signifies a new request
      employeeId: currentUser.userRole === 'Employee' ? currentUser.id : '',
      leaveType: leavePolicies[0]?.name || '',
      startDate: date,
      endDate: date,
      reason: '',
      status: LeaveStatus.Pending,
      appliedOn: new Date().toISOString().split('T')[0],
      appliedById: currentUser.id,
    });
    setIsModalOpen(true);
  }, [leavePolicies, currentUser]);

  const handleViewDetails = useCallback((request: LeaveRequest) => {
    setSelectedRequest(request);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedRequest(null);
  }, []);
  
  const handleSaveRequest = useCallback((updatedRequest: LeaveRequest) => {
    // Simplified save, would use fetch PUT/POST in full implementation
    if (updatedRequest.id) { // Update existing request from modal
      setLeaveRequests(prev => 
        prev.map(req => 
          req.id === updatedRequest.id ? updatedRequest : req
        )
      );
      handleCloseModal(); // Close modal after saving
    } else { // Add new request from apply form
        const newRequest: LeaveRequest = {
            ...updatedRequest,
            id: `leave-${new Date().getTime()}`,
            appliedOn: new Date().toISOString().split('T')[0],
        };
        // Add to the top of the list for immediate visibility
        setLeaveRequests(prev => [newRequest, ...prev]);

        // --- Send Notification to Manager ---
        const employee = employees.find(e => e.id === newRequest.employeeId);
        if (employee && employee.managerId) {
            const manager = employees.find(e => e.id === employee.managerId);
            if (manager) {
                addNotification({
                    userId: manager.id,
                    type: NotificationType.Leave,
                    message: `${employee.name} requested ${newRequest.leaveType} from ${newRequest.startDate}.`,
                    linkTo: 'leave',
                });
            }
        } else if (employee) { // If no manager, notify an Admin
            const admin = employees.find(e => e.userRole === 'Admin' && e.id !== employee.id);
            if (admin) {
                  addNotification({
                    userId: admin.id,
                    type: NotificationType.Leave,
                    message: `${employee.name} requested ${newRequest.leaveType} from ${newRequest.startDate}.`,
                    linkTo: 'leave',
                });
            }
        }
    }
  }, [handleCloseModal, employees, addNotification]);
  
  const handleSaveCompOffRequest = useCallback((request: CompOffRequest | Omit<CompOffRequest, 'id' | 'employeeId' | 'status' | 'requestedOn' | 'lastUpdated' | 'approvedBy'>) => {
    if ('id' in request && request.id) { // Editing existing
        setCompOffRequests(prev => prev.map(r => r.id === (request as CompOffRequest).id ? (request as CompOffRequest) : r));
    } else { // Creating new
        const managerId = employees.find(e => e.id === currentUser.id)?.managerId;

        const fullRequest: CompOffRequest = {
            ...(request as Omit<CompOffRequest, 'id' | 'employeeId' | 'status' | 'requestedOn' | 'lastUpdated' | 'approvedBy'>),
            id: `co-${new Date().getTime()}`,
            employeeId: currentUser.id,
            status: LeaveStatus.Pending,
            requestedOn: new Date().toISOString().split('T')[0],
            lastUpdated: new Date().toISOString().split('T')[0],
        }
        setCompOffRequests(prev => [fullRequest, ...prev]);
        
        if (managerId) {
            addNotification({
                userId: managerId,
                type: NotificationType.Leave,
                message: `${currentUser.name} has submitted a new credit request.`,
                linkTo: 'leave'
            });
        }
        alert('Credit request submitted!');
    }
  }, [addNotification, currentUser, employees]);

  const handleApproveCompOffRequest = useCallback((requestId: string) => {
    let approvedRequest: CompOffRequest | undefined;
    setCompOffRequests(prev => prev.map(req => {
        if (req.id === requestId) {
            approvedRequest = { 
                ...req, 
                status: LeaveStatus.Approved, 
                approvedBy: currentUser.id, 
                lastUpdated: new Date().toISOString().split('T')[0] 
            };
            return approvedRequest;
        }
        return req;
    }));
    
    if (approvedRequest) {
        const policy = leavePolicies.find(p => p.name === 'Comp Off');
        if (policy) {
            setLeaveBalances(prev => {
                const balanceIndex = prev.findIndex(b => b.employeeId === approvedRequest!.employeeId && b.policyId === policy.id);
                if (balanceIndex > -1) {
                    const newBalances = [...prev];
                    newBalances[balanceIndex] = {
                        ...newBalances[balanceIndex],
                        credited: newBalances[balanceIndex].credited + approvedRequest!.totalDays,
                        remaining: newBalances[balanceIndex].remaining + approvedRequest!.totalDays,
                    };
                    return newBalances;
                } else {
                    const newBalance: LeaveBalance = {
                        employeeId: approvedRequest!.employeeId,
                        policyId: policy.id,
                        entitled: 0,
                        credited: approvedRequest!.totalDays,
                        availed: 0,
                        remaining: approvedRequest!.totalDays
                    };
                    return [...prev, newBalance];
                }
            });
        }
    }
}, [currentUser.id, leavePolicies]);

const handleRejectCompOffRequest = useCallback((requestId: string) => {
    setCompOffRequests(prev => prev.map(req => 
        req.id === requestId 
        ? { 
            ...req, 
            status: LeaveStatus.Rejected, 
            approvedBy: currentUser.id, 
            lastUpdated: new Date().toISOString().split('T')[0] 
          } 
        : req
    ));
}, [currentUser.id]);

  const handleDeleteCompOffRequest = useCallback((requestId: string) => {
    if (window.confirm('Are you sure you want to delete this pending request?')) {
      setCompOffRequests(prev => prev.filter(r => r.id !== requestId));
    }
  }, []);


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
            updated[requestIndex] = {...requestToUpdate, status: LeaveStatus.Approved, updatedById: currentUser.id};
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
            updated[requestIndex] = {...requestToUpdate, status: LeaveStatus.Rejected, updatedById: currentUser.id};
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

  const balanceForModal = useMemo(() => {
    if (!selectedRequest) return null;

    const policy = leavePolicies.find(p => p.name === selectedRequest.leaveType);
    if (!policy) return null;

    const balance = leaveBalances.find(b => b.employeeId === selectedRequest.employeeId && b.policyId === policy.id);
    if (!balance) return null;

    return { remaining: balance.remaining, total: balance.entitled };
  }, [selectedRequest, leavePolicies, leaveBalances]);

  if (isLoading) {
    return <div>Loading leave data...</div>
  }

  return (
    <div className="container mx-auto">
      {activeLeaveSubView === 'apply' && (
        <ApplyLeaveView
          leaveRequests={userVisibleRequests}
          employees={employees}
          leavePolicies={leavePolicies}
          leaveBalances={leaveBalances}
          compOffRequests={compOffRequests}
          onSaveRequest={handleSaveRequest}
          onSaveCompOffRequest={handleSaveCompOffRequest}
          onDeleteCompOffRequest={handleDeleteCompOffRequest}
        />
      )}
      {activeLeaveSubView === 'approve' && (
        <ApproveLeaveView
          leaveRequests={leaveRequests}
          compOffRequests={compOffRequests}
          employees={employees}
          onApprove={handleApprove}
          onReject={handleReject}
          onViewDetails={handleViewDetails}
          onSaveRequest={handleSaveRequest}
          onApproveCompOffRequest={handleApproveCompOffRequest}
          onRejectCompOffRequest={handleRejectCompOffRequest}
          onDeleteCompOffRequest={handleDeleteCompOffRequest}
        />
      )}
      {activeLeaveSubView === 'calendar' && (
        <LeaveCalendarView
          leaveRequests={leaveRequests}
          employees={employees}
          leavePolicies={leavePolicies}
          onDayClick={handleCalendarDayClick}
        />
      )}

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

export default LeaveManagement;