import React, { useState, useCallback } from 'react';
import { Employee, WorkflowType, WorkflowInstance, TaskStatus, EmployeeStatus } from '../types';
import { OFFBOARDING_TASK_TEMPLATES, ONBOARDING_TASK_TEMPLATES } from '../data/mockData';
import { generateOnboardingTasks } from '../services/geminiService';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import { ICONS } from '../constants';
import LabeledInput from './ui/LabeledInput';

interface StartWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  onStart: (newWorkflow: Omit<WorkflowInstance, 'id'>) => void;
}

const StartWorkflowModal: React.FC<StartWorkflowModalProps> = ({ isOpen, onClose, employees, onStart }) => {
    const [workflowType, setWorkflowType] = useState<WorkflowType>(WorkflowType.Onboarding);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
    const [customTasks, setCustomTasks] = useState<string[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);

    const employee = employees.find(e => e.id === selectedEmployeeId);
    
    const handleGenerateTasks = useCallback(async () => {
        if (!employee) return;
        setIsGenerating(true);
        const generated = await generateOnboardingTasks(employee.role);
        setCustomTasks(prev => [...prev, ...generated]);
        setIsGenerating(false);
    }, [employee]);

    const handleStart = () => {
        if (!employee) return;
        
        const baseTasks = workflowType === WorkflowType.Onboarding
            ? ONBOARDING_TASK_TEMPLATES
            : OFFBOARDING_TASK_TEMPLATES;
        
        const allTaskNames = [...baseTasks, ...customTasks];
        
        const newWorkflow: Omit<WorkflowInstance, 'id'> = {
            // FIX: Use `selectedEmployeeId` from state as the value for `employeeId`.
            employeeId: selectedEmployeeId,
            type: workflowType,
            startDate: new Date().toISOString().split('T')[0],
            tasks: allTaskNames.map((name, index) => ({
                id: `task-${new Date().getTime()}-${index}`,
                name,
                status: TaskStatus.Todo
            }))
        };
        onStart(newWorkflow);
        // Reset state for next time
        setSelectedEmployeeId('');
        setCustomTasks([]);
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Start a New Workflow">
            <div className="space-y-4">
                <Select label="Workflow Type" id="workflowType" value={workflowType} onChange={e => setWorkflowType(e.target.value as WorkflowType)}>
                    <option value={WorkflowType.Onboarding}>Onboarding</option>
                    <option value={WorkflowType.Offboarding}>Offboarding</option>
                </Select>
                
                <Select label="Select Employee" id="employeeId" value={selectedEmployeeId} onChange={e => setSelectedEmployeeId(e.target.value)}>
                    <option value="">-- Select an Employee --</option>
                    {employees.filter(e => e.status === EmployeeStatus.Active || e.status === EmployeeStatus.Resigned).map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                    ))}
                </Select>
                
                {workflowType === WorkflowType.Onboarding && employee && (
                    <div className="p-4 bg-indigo-50 rounded-lg">
                        <h4 className="font-semibold text-gray-800 mb-2">AI Task Suggestions</h4>
                        <p className="text-sm text-gray-600 mb-3">Generate role-specific tasks for <strong>{employee.role}</strong>.</p>
                        <Button onClick={handleGenerateTasks} disabled={isGenerating}>
                            {ICONS.magic}
                            {isGenerating ? 'Generating...' : 'Generate with AI'}
                        </Button>
                    </div>
                )}
                
                <div>
                    <h4 className="font-semibold text-gray-800 mt-4">Task Checklist Preview</h4>
                    <p className="text-sm text-gray-500 mb-2">This checklist will be created for the employee.</p>
                    <div className="max-h-48 overflow-y-auto space-y-1 p-3 bg-gray-50 rounded-md border">
                        {(workflowType === WorkflowType.Onboarding ? ONBOARDING_TASK_TEMPLATES : OFFBOARDING_TASK_TEMPLATES).map((task, i) => (
                             <p key={`base-${i}`} className="text-sm text-gray-600">- {task}</p>
                        ))}
                        {customTasks.map((task, i) => (
                             <p key={`custom-${i}`} className="text-sm text-indigo-700 font-medium">- {task} (AI)</p>
                        ))}
                    </div>
                </div>

            </div>
            <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
                <Button variant="secondary" onClick={onClose}>Cancel</Button>
                <Button variant="primary" onClick={handleStart} disabled={!selectedEmployeeId}>Start Workflow</Button>
            </div>
        </Modal>
    );
};

export default StartWorkflowModal;