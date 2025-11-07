import React, { useState, useEffect, useCallback } from 'react';
import { LeaveRequest, Employee, LeaveStatus, LeavePolicy, LeaveImpactAnalysis, CompanyEvent } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import LabeledInput from './ui/LabeledInput';
import { useAuth } from '../contexts/AuthContext';
import { analyzeLeaveRequestImpact } from '../services/geminiService';
import { ICONS } from '../constants';

interface LeaveModalProps {
  request: LeaveRequest | null;
  employees: Employee[];
  leavePolicies: LeavePolicy[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (request: LeaveRequest) => void;
  allLeaveRequests: LeaveRequest[];
  companyEvents: CompanyEvent[];
  currentBalance: { remaining: number; total: number } | null;
}

const LeaveModal: React.FC<LeaveModalProps> = ({ request, employees, leavePolicies, isOpen, onClose, onSave, allLeaveRequests, companyEvents, currentBalance }) => {
  const [editedRequest, setEditedRequest] = useState<LeaveRequest | null>(request);
  const [aiAnalysis, setAiAnalysis] = useState<LeaveImpactAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    setEditedRequest(request);
    setAiAnalysis(null);
    setIsAnalyzing(false);
  }, [request, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!editedRequest) return;
    setEditedRequest({
      ...editedRequest,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = () => {
    if (editedRequest) {
      onSave(editedRequest);
    }
  };

  const employee = employees.find(e => e.id === editedRequest?.employeeId);

  const handleAnalyzeImpact = useCallback(async () => {
    if (!editedRequest || !employee) return;
    setIsAnalyzing(true);
    setAiAnalysis(null);
    const result = await analyzeLeaveRequestImpact(editedRequest, employee, allLeaveRequests, employees, companyEvents);
    setAiAnalysis(result);
    setIsAnalyzing(false);
  }, [editedRequest, employee, allLeaveRequests, employees, companyEvents]);

  if (!isOpen || !editedRequest) return null;

  const isNewRequest = !request?.id;
  
  const canUseAiFeature = ['Admin', 'Manager'].includes(currentUser.userRole);
  const showAiFeature = canUseAiFeature && !isNewRequest && editedRequest.status === LeaveStatus.Pending;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isNewRequest ? 'Request Leave' : `Leave Details: ${employee?.name}`}>
      <div className="space-y-4">
        <Select
            label="Employee"
            id="employeeId"
            name="employeeId"
            value={editedRequest.employeeId}
            onChange={handleChange}
            disabled={!isNewRequest && currentUser.userRole !== 'Admin'}
        >
            <option value="">-- Select Employee --</option>
            {employees.filter(e => e.status === 'Active').map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
            ))}
        </Select>
        <div>
            <Select
                label="Leave Type"
                id="leaveType"
                name="leaveType"
                value={editedRequest.leaveType}
                onChange={handleChange}
            >
                {leavePolicies.map(policy => (
                    <option key={policy.id} value={policy.name}>{policy.name}</option>
                ))}
            </Select>
            {currentBalance && (
                 <p className="text-xs text-gray-500 mt-1">
                    Remaining balance: <span className="font-medium">{currentBalance.remaining} / {currentBalance.total}</span> days
                </p>
            )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <LabeledInput label="Start Date" id="startDate" name="startDate" type="date" value={editedRequest.startDate} onChange={handleChange} />
            <LabeledInput label="End Date" id="endDate" name="endDate" type="date" value={editedRequest.endDate} onChange={handleChange} />
        </div>
        <div>
            <label htmlFor="reason" className="block text-sm font-medium text-gray-700">Reason</label>
            <textarea id="reason" name="reason" value={editedRequest.reason} onChange={handleChange} rows={4} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"></textarea>
        </div>

        {!isNewRequest && (
             <Select
                label="Status"
                id="status"
                name="status"
                value={editedRequest.status}
                onChange={handleChange}
                disabled={currentUser.userRole === 'Employee'}
            >
                {Object.values(LeaveStatus).map(status => (
                <option key={status} value={status}>{status}</option>
                ))}
            </Select>
        )}
      </div>

      {showAiFeature && (
        <div className="mt-6 p-4 bg-indigo-50 rounded-lg border border-indigo-200">
          <h4 className="font-semibold text-gray-800 mb-2">AI Team Impact Analysis</h4>
          <Button onClick={handleAnalyzeImpact} disabled={isAnalyzing}>
            {ICONS.magic} {isAnalyzing ? 'Analyzing...' : 'Analyze Impact'}
          </Button>
          {isAnalyzing && <p className="text-sm text-gray-500 mt-2">Thinking...</p>}
          {aiAnalysis && (
            <div className="mt-3 pt-3 border-t border-indigo-200 space-y-3">
              <div>
                <h5 className="text-xs font-bold text-gray-600 uppercase">Team Coverage</h5>
                <p className="text-sm text-gray-800 bg-white p-2 rounded border">{aiAnalysis.coverageSummary}</p>
              </div>
              <div>
                <h5 className="text-xs font-bold text-gray-600 uppercase">Project/Event Impact</h5>
                <p className="text-sm text-gray-800 bg-white p-2 rounded border">{aiAnalysis.projectImpact}</p>
              </div>
              <div className={`p-2 rounded border ${aiAnalysis.recommendation.toLowerCase().includes('low') ? 'bg-green-100 border-green-300' : 'bg-yellow-100 border-yellow-300'}`}>
                <h5 className="text-xs font-bold text-gray-600 uppercase">Recommendation</h5>
                <p className="text-sm font-semibold">{aiAnalysis.recommendation}</p>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>Save Changes</Button>
      </div>
    </Modal>
  );
};

export default LeaveModal;