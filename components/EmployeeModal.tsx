

import React, { useState, useEffect, useCallback } from 'react';
import { Employee, EmployeeStatus, Role } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import LabeledInput from './ui/LabeledInput';
import { suggestCareerPaths, CareerPathSuggestion } from '../services/geminiService';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';


interface EmployeeModalProps {
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedEmployee: Employee) => void;
  roles: Role[];
}

const EmployeeModal: React.FC<EmployeeModalProps> = ({ employee, isOpen, onClose, onSave, roles }) => {
  const [editedEmployee, setEditedEmployee] = useState<Employee | null>(employee);
  const [careerSuggestions, setCareerSuggestions] = useState<CareerPathSuggestion[] | null>(null);
  const [isSuggestingPaths, setIsSuggestingPaths] = useState(false);
  const { currentUser } = useAuth();


  useEffect(() => {
    setEditedEmployee(employee);
    setCareerSuggestions(null); // Reset AI suggestions when modal opens/changes
    setIsSuggestingPaths(false);
  }, [employee]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!editedEmployee) return;
    setEditedEmployee({
      ...editedEmployee,
      [e.target.name]: e.target.value,
    });
  };

  const handleSuggestPaths = useCallback(async () => {
    if (!editedEmployee) return;
    setIsSuggestingPaths(true);
    setCareerSuggestions(null);
    const suggestions = await suggestCareerPaths(editedEmployee);
    setCareerSuggestions(suggestions);
    setIsSuggestingPaths(false);
  }, [editedEmployee]);

  const handleSave = () => {
    if (editedEmployee) {
      onSave(editedEmployee);
    }
  };

  if (!isOpen || !editedEmployee) return null;

  const isNewEmployee = !employee?.id;
  const canUseAiFeature = ['Admin', 'Manager'].includes(currentUser.userRole);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isNewEmployee ? 'Add New Employee' : `Edit Employee: ${employee?.name}`}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1 flex flex-col items-center">
                <img src={editedEmployee.avatarUrl} alt={editedEmployee.name} className="w-32 h-32 object-cover rounded-full shadow-lg bg-gray-200" />
                <h3 className="mt-4 text-lg font-medium">{editedEmployee.name || 'New Employee'}</h3>
                <p className="text-sm text-gray-500">{editedEmployee.id || '(new)'}</p>
            </div>
            <div className="md:col-span-2 space-y-4">
                <LabeledInput label="Full Name" id="name" name="name" value={editedEmployee.name} onChange={handleChange} />
                <LabeledInput label="Email Address" id="email" name="email" type="email" value={editedEmployee.email} onChange={handleChange} />
                <LabeledInput label="Department" id="department" name="department" value={editedEmployee.department} onChange={handleChange} />
                <LabeledInput label="Role" id="role" name="role" value={editedEmployee.role} onChange={handleChange} />
                <Select
                    label="Status"
                    id="status"
                    name="status"
                    value={editedEmployee.status}
                    onChange={handleChange}
                >
                    {Object.values(EmployeeStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                    ))}
                </Select>
                 <Select
                    label="User Role"
                    id="userRole"
                    name="userRole"
                    value={editedEmployee.userRole}
                    onChange={handleChange}
                    disabled={currentUser.userRole !== 'Admin'}
                >
                    {roles.map(role => (
                        <option key={role.id} value={role.name}>{role.name}</option>
                    ))}
                </Select>
            </div>
        </div>

        {!isNewEmployee && canUseAiFeature && (
            <div className="p-4 bg-indigo-50 rounded-lg space-y-3 border border-indigo-200">
                <h4 className="font-semibold text-gray-800">AI Career Assistant</h4>
                 <p className="text-xs text-gray-600">Generate potential career paths for <strong>{editedEmployee.name}</strong> based on their current role.</p>
                <Button onClick={handleSuggestPaths} disabled={isSuggestingPaths}>
                    {ICONS.magic} {isSuggestingPaths ? 'Generating...' : 'Suggest Career Paths'}
                </Button>
                {isSuggestingPaths && <p className="text-sm text-gray-500">Thinking...</p>}
                {careerSuggestions && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 pt-3 border-t border-indigo-200">
                        {careerSuggestions.map((path, index) => (
                            <div key={index} className="bg-white p-3 rounded-md shadow-sm border">
                                <h5 className="font-bold text-indigo-700">{path.nextRole}</h5>
                                <p className="text-xs text-gray-600 italic mt-1">"{path.justification}"</p>
                                <h6 className="text-xs font-semibold text-gray-700 mt-3 mb-1">Skills to Develop:</h6>
                                <ul className="list-disc list-inside text-xs space-y-1 text-gray-800">
                                    {path.skillsToDevelop.map((skill, i) => <li key={i}>{skill}</li>)}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}

      </div>
      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>Save Changes</Button>
      </div>
    </Modal>
  );
};

export default EmployeeModal;