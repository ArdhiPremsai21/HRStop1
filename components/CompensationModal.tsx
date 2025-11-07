import React, { useState, useEffect } from 'react';
import { Compensation, Employee, EmployeeStatus, CompensationStatus } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import LabeledInput from './ui/LabeledInput';
import { useAuth } from '../contexts/AuthContext';
import { getSalaryBenchmark } from '../services/geminiService';
import { ICONS } from '../constants';

interface CompensationModalProps {
  compensation: Compensation | null;
  employees: Employee[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (compensation: Compensation) => void;
}

interface AiBenchmark {
    percentile25: number;
    percentile50: number;
    percentile75: number;
}

const CompensationModal: React.FC<CompensationModalProps> = ({ compensation, employees, isOpen, onClose, onSave }) => {
  const [editedComp, setEditedComp] = useState<Compensation | null>(compensation);
  const [aiBenchmark, setAiBenchmark] = useState<AiBenchmark | null>(null);
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const { currentUser } = useAuth();


  useEffect(() => {
    setEditedComp(compensation);
    setAiBenchmark(null);
    setIsBenchmarking(false);
  }, [compensation]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!editedComp) return;
    const { name, value, type } = e.target;
    
    setEditedComp({
      ...editedComp,
      [name]: type === 'number' ? parseFloat(value) || 0 : value,
    });
  };

  const handleGetBenchmark = async () => {
    const employee = employees.find(e => e.id === editedComp?.employeeId);
    if (!employee) return;
    
    setIsBenchmarking(true);
    setAiBenchmark(null);
    const result = await getSalaryBenchmark(employee.role, employee.department);
    if(result) {
        setAiBenchmark(result);
    }
    setIsBenchmarking(false);
  };

  const handleSave = () => {
    if (editedComp) {
      onSave(editedComp);
    }
  };
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
  };

  if (!isOpen || !editedComp) return null;

  const isNew = !compensation?.id;
  const employee = employees.find(e => e.id === editedComp.employeeId);
  const canUseAiFeature = ['Admin', 'Manager'].includes(currentUser.userRole);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isNew ? 'Add Compensation Revision' : `Compensation for ${employee?.name}`}>
      <div className="space-y-4">
        <Select
            label="Employee"
            id="employeeId"
            name="employeeId"
            value={editedComp.employeeId}
            onChange={handleChange}
            disabled={!isNew}
        >
            <option value="">-- Select an Employee --</option>
            {employees.filter(e => e.status === EmployeeStatus.Active).map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
            ))}
        </Select>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <LabeledInput label="Effective Date" id="effectiveDate" name="effectiveDate" type="date" value={editedComp.effectiveDate} onChange={handleChange} />
            <Select label="Status" id="status" name="status" value={editedComp.status} onChange={handleChange}>
                {Object.values(CompensationStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <LabeledInput label="Base Salary ($)" id="baseSalary" name="baseSalary" type="number" value={editedComp.baseSalary} onChange={handleChange} placeholder="e.g., 95000" />
             <LabeledInput label="Bonus ($)" id="bonus" name="bonus" type="number" value={editedComp.bonus} onChange={handleChange} placeholder="e.g., 5000" />
        </div>
        
        {canUseAiFeature && employee && (
            <div className="p-4 bg-indigo-50 rounded-lg space-y-2 border border-indigo-200">
                <label className="text-sm font-semibold text-gray-800">AI Salary Benchmark</label>
                <p className="text-xs text-gray-600">Get a competitive market rate for a <strong>{employee.role}</strong>.</p>
                <Button onClick={handleGetBenchmark} disabled={isBenchmarking}>
                    {ICONS.magic} {isBenchmarking ? 'Generating...' : 'Get AI Benchmark'}
                </Button>
                {aiBenchmark && (
                    <div className="mt-2 pt-2 border-t border-indigo-200 grid grid-cols-3 gap-2 text-center">
                        <div>
                            <p className="text-xs text-gray-500">25th Percentile</p>
                            <p className="font-semibold text-indigo-800">{formatCurrency(aiBenchmark.percentile25)}</p>
                        </div>
                        <div className="bg-indigo-100 rounded p-1">
                            <p className="text-xs text-indigo-700 font-bold">50th (Median)</p>
                            <p className="font-bold text-indigo-900">{formatCurrency(aiBenchmark.percentile50)}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">75th Percentile</p>
                            <p className="font-semibold text-indigo-800">{formatCurrency(aiBenchmark.percentile75)}</p>
                        </div>
                    </div>
                )}
            </div>
        )}

        <LabeledInput label="Stock Options" id="stockOptions" name="stockOptions" value={editedComp.stockOptions} onChange={handleChange} placeholder="e.g., 100 RSUs" />

        <div>
            <label htmlFor="reason" className="block text-sm font-medium text-gray-700">Reason for Change</label>
            <textarea id="reason" name="reason" value={editedComp.reason} onChange={handleChange} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2" placeholder="e.g., Annual Review, Promotion..."></textarea>
        </div>
      </div>
      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>Save Changes</Button>
      </div>
    </Modal>
  );
};

export default CompensationModal;
