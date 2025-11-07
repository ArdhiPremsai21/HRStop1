import React, { useState, useMemo } from 'react';
import { Employee, LeaveRequest, LeaveStatus, CompOffRequest, CreditType, EmployeeStatus } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { ICONS } from '../../constants';
import Badge from '../ui/Badge';
import LabeledInput from '../ui/LabeledInput';
import Select from '../ui/Select';
import { MOCK_CREDIT_TYPES, MOCK_LEAVE_POLICIES } from '../../data/mockData';

interface ApproveLeaveViewProps {
  leaveRequests: LeaveRequest[];
  compOffRequests: CompOffRequest[];
  employees: Employee[];
  onApprove: (requestId: string) => void;
  onReject: (requestId: string) => void;
  onViewDetails: (request: LeaveRequest) => void;
  onSaveRequest: (request: LeaveRequest) => void;
  onApproveCompOffRequest: (requestId: string) => void;
  onRejectCompOffRequest: (requestId: string) => void;
  onDeleteCompOffRequest: (requestId: string) => void;
}

const ApproveLeaveView: React.FC<ApproveLeaveViewProps> = (props) => {
  const [activeSubTab, setActiveSubTab] = useState('leaves');

  const tabs = [
    { key: 'leaves', name: 'Leaves' },
    { key: 'applyForEmployee', name: 'Apply Employee Leave' },
    { key: 'approveCredit', name: 'Approve Credit Request / Compensatory Off' },
  ];

  return (
    <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-800">Approve Leaves</h2>
        <p className="text-sm text-gray-500 -mt-4">View and approve pending leaves of employees</p>

        <div className="bg-white p-1.5 rounded-lg shadow-sm">
            <nav className="flex space-x-1">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveSubTab(tab.key)}
                        className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                            activeSubTab === tab.key
                            ? 'bg-indigo-100 text-indigo-700'
                            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                        }`}
                    >
                        <span>{tab.name}</span>
                    </button>
                ))}
            </nav>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
            {activeSubTab === 'leaves' && <LeavesSubtab {...props} />}
            {activeSubTab === 'applyForEmployee' && <ApplyForEmployeeSubtab {...props} />}
            {activeSubTab === 'approveCredit' && <ApproveCreditSubtab {...props} />}
        </div>
    </div>
  );
};

// Sub-component for "Leaves" tab
const LeavesSubtab: React.FC<ApproveLeaveViewProps> = ({ leaveRequests, employees, onApprove, onReject }) => {
    const { currentUser } = useAuth();
    const [employeeFilter, setEmployeeFilter] = useState('all');
    const [approvalStatusFilter, setApprovalStatusFilter] = useState<LeaveStatus | 'all'>(LeaveStatus.Pending);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const reportees = useMemo(() => employees.filter(e => e.managerId === currentUser.id), [employees, currentUser.id]);

    const filteredRequests = useMemo(() => {
        return leaveRequests.filter(req => {
            const employee = employees.find(e => e.id === req.employeeId);
            if (!employee) return false;
            
            const isReportee = ['Admin', 'Super Admin'].includes(currentUser.userRole) || reportees.some(r => r.id === req.employeeId);
            if (!isReportee) return false;

            if (employeeFilter !== 'all' && req.employeeId !== employeeFilter) return false;
            if (approvalStatusFilter !== 'all' && req.status !== approvalStatusFilter) return false;
            if (fromDate && req.startDate < fromDate) return false;
            if (toDate && req.endDate > toDate) return false;

            return true;
        });
    }, [leaveRequests, employees, currentUser, reportees, employeeFilter, approvalStatusFilter, fromDate, toDate]);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border rounded-lg bg-gray-50 items-end">
                <Select label="Employees" id="employeeFilter" value={employeeFilter} onChange={e => setEmployeeFilter(e.target.value)}>
                    <option value="all">All Direct Reports</option>
                    {reportees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </Select>
                <Select label="Approval Status" id="approvalStatusFilter" value={approvalStatusFilter} onChange={e => setApprovalStatusFilter(e.target.value as any)}>
                    <option value="all">All</option>
                    <option value={LeaveStatus.Pending}>Unapproved</option>
                    <option value={LeaveStatus.Approved}>Approved</option>
                    <option value={LeaveStatus.Rejected}>Rejected</option>
                </Select>
                <LabeledInput label="From Date" id="fromDate" type="date" value={fromDate} onChange={e => setFromDate(e.target.value)} />
                <LabeledInput label="To Date" id="toDate" type="date" value={toDate} onChange={e => setToDate(e.target.value)} />
            </div>

            <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Applied By</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Applied On</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Leave Type</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Updated By</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredRequests.map(req => {
                            const employee = employees.find(e => e.id === req.employeeId);
                            const appliedBy = employees.find(e => e.id === req.appliedById);
                            const updatedBy = employees.find(e => e.id === req.updatedById);
                            return (
                                <tr key={req.id}>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{employee?.name}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{appliedBy?.name}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{req.appliedOn}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{req.leaveType}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm"><Badge status={req.status} /></td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{updatedBy?.name || 'N/A'}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm">
                                        {req.status === LeaveStatus.Pending && (
                                            <div className="flex space-x-3">
                                                <button onClick={() => window.confirm('Are you sure you want to approve this request?') && onApprove(req.id)} className="text-green-600 hover:text-green-800" title="Approve">{ICONS.approve}</button>
                                                <button onClick={() => window.confirm('Are you sure you want to reject this request?') && onReject(req.id)} className="text-red-600 hover:text-red-800" title="Reject">{ICONS.reject}</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Sub-component for "Apply Employee Leave" tab
const ApplyForEmployeeSubtab: React.FC<ApproveLeaveViewProps> = ({ employees, onSaveRequest }) => {
    const { currentUser } = useAuth();
    const [useReportingLine, setUseReportingLine] = useState(true);
    const [employeeId, setEmployeeId] = useState('');
    const [leaveType, setLeaveType] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [status, setStatus] = useState(LeaveStatus.Approved);

    const reportees = useMemo(() => employees.filter(e => e.managerId === currentUser.id), [employees, currentUser.id]);
    const employeeOptions = useReportingLine ? reportees : employees;
    
    const duration = useMemo(() => {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (start > end) return 0;
        const diffTime = Math.abs(end.getTime() - start.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }, [startDate, endDate]);

    const resetForm = () => {
        setEmployeeId('');
        setLeaveType('');
        setStartDate('');
        setEndDate('');
        setReason('');
        setStatus(LeaveStatus.Approved);
    };

    const handleSubmit = () => {
        if (!employeeId || !leaveType || !startDate || !endDate) {
            alert("Please fill all required fields.");
            return;
        }
        const newRequest: LeaveRequest = {
            id: '',
            employeeId,
            leaveType,
            startDate,
            endDate,
            reason,
            status,
            appliedById: currentUser.id, // Manager is applying
            appliedOn: new Date().toISOString().split('T')[0],
            updatedById: status !== LeaveStatus.Pending ? currentUser.id : undefined,
        };
        onSaveRequest(newRequest);
        alert('Leave submitted successfully!');
        resetForm();
    };

    return (
        <div className="space-y-4 max-w-2xl mx-auto">
             <div className="flex items-center">
                <input id="reporting-line" type="checkbox" checked={useReportingLine} onChange={e => setUseReportingLine(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                <label htmlFor="reporting-line" className="ml-2 block text-sm text-gray-900">Show only employees under your reporting line</label>
            </div>
            <Select label="Select Employee" id="employeeId" value={employeeId} onChange={e => setEmployeeId(e.target.value)} required>
                <option value="">-- Select --</option>
                {employeeOptions.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </Select>
            <Select label="Select Leave Type" id="leaveType" value={leaveType} onChange={e => setLeaveType(e.target.value)} required>
                <option value="">-- Select --</option>
                {MOCK_LEAVE_POLICIES.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
            </Select>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <LabeledInput label="From Date" id="startDate" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
                <LabeledInput label="To Date" id="endDate" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
                <div className="bg-gray-100 p-3 rounded-md text-center">
                    <p className="text-sm text-gray-500">Duration</p>
                    <p className="font-bold text-lg text-gray-800">{duration} {duration === 1 ? 'Day' : 'Days'}</p>
                </div>
            </div>
            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-gray-700">Reason</label>
              <textarea id="reason" value={reason} onChange={e => setReason(e.target.value)} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
            </div>
            <Select label="Leave Status" id="status" value={status} onChange={e => setStatus(e.target.value as LeaveStatus)}>
                {Object.values(LeaveStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
            <div className="flex justify-end space-x-2 pt-4 border-t">
              <Button variant="secondary" onClick={resetForm} className="bg-pink-600 hover:bg-pink-700 text-white">Reset</Button>
              <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 text-white">Submit</Button>
            </div>
        </div>
    );
};

// Sub-component for "Approve Credit Request" tab
const ApproveCreditSubtab: React.FC<ApproveLeaveViewProps> = ({ compOffRequests, employees, onApproveCompOffRequest, onRejectCompOffRequest, onDeleteCompOffRequest }) => {
    const { currentUser } = useAuth();
    const [employeeFilter, setEmployeeFilter] = useState('all');
    const [approvalStatusFilter, setApprovalStatusFilter] = useState<LeaveStatus | 'all'>(LeaveStatus.Pending);

    const reportees = useMemo(() => employees.filter(e => e.managerId === currentUser.id), [employees, currentUser.id]);

    const filteredRequests = useMemo(() => {
        return compOffRequests.filter(req => {
            const isReportee = ['Admin', 'Super Admin'].includes(currentUser.userRole) || reportees.some(r => r.id === req.employeeId);
            if (!isReportee) return false;

            if (employeeFilter !== 'all' && req.employeeId !== employeeFilter) return false;
            if (approvalStatusFilter !== 'all' && req.status !== approvalStatusFilter) return false;

            return true;
        });
    }, [compOffRequests, currentUser, reportees, employeeFilter, approvalStatusFilter]);

    return (
         <div className="space-y-4">
            <p className="text-sm text-gray-600 p-3 bg-gray-50 border rounded-md">"Approve Leave Credit Request is not same as approve leave. After approving this request add the additional leave balance in the requested user account, then user will be able to apply leave."</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg bg-gray-50 items-end">
                <Select label="Employees" id="employeeFilter" value={employeeFilter} onChange={e => setEmployeeFilter(e.target.value)}>
                    <option value="all">All Direct Reports</option>
                    {reportees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </Select>
                <Select label="Approval Status" id="approvalStatusFilter" value={approvalStatusFilter} onChange={e => setApprovalStatusFilter(e.target.value as any)}>
                    <option value="all">All</option>
                    <option value={LeaveStatus.Pending}>Pending</option>
                    <option value={LeaveStatus.Approved}>Approved</option>
                    <option value={LeaveStatus.Rejected}>Rejected</option>
                </Select>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                 <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Credit Type</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Credit For</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Requested On</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredRequests.map(req => {
                            const employee = employees.find(e => e.id === req.employeeId);
                            return (
                                <tr key={req.id}>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-gray-900">{employee?.name}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{req.creditType}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{req.startDate} ({req.totalDays})</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">{req.requestedOn}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm"><Badge status={req.status} /></td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm">
                                        {req.status === LeaveStatus.Pending && (
                                            <div className="flex space-x-3">
                                                <button onClick={() => window.confirm('Approve this credit request?') && onApproveCompOffRequest(req.id)} className="text-green-600 hover:text-green-800" title="Approve">{ICONS.approve}</button>
                                                <button onClick={() => window.confirm('Reject this credit request?') && onRejectCompOffRequest(req.id)} className="text-red-600 hover:text-red-800" title="Reject">{ICONS.reject}</button>
                                                <button onClick={() => window.confirm('Delete this credit request?') && onDeleteCompOffRequest(req.id)} className="text-gray-500 hover:text-gray-700" title="Delete">{ICONS.delete}</button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                 </table>
            </div>
         </div>
    );
};


export default ApproveLeaveView;