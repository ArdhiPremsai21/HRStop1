import React, { useState, useMemo } from 'react';
import { WorkflowInstance, Employee, TaskStatus, WorkflowType } from '../types';
import Button from './ui/Button';
import { ICONS } from '../constants';

interface WorkflowCardProps {
  workflow: WorkflowInstance;
  employee?: Employee;
  onUpdateTask: (workflowId: string, taskId: string, newStatus: TaskStatus) => void;
  onAnalyzeInterview: (workflowId: string, notes: string) => Promise<void>;
}

const WorkflowCard: React.FC<WorkflowCardProps> = ({ workflow, employee, onUpdateTask, onAnalyzeInterview }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [notes, setNotes] = useState(workflow.exitInterviewNotes || '');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    
    const { completedTasks, totalTasks, progress } = useMemo(() => {
        const total = workflow.tasks.length;
        if (total === 0) return { completedTasks: 0, totalTasks: 0, progress: 100 };
        
        const completed = workflow.tasks.filter(t => t.status === TaskStatus.Done).length;
        const progress = Math.round((completed / total) * 100);
        return { completedTasks: completed, totalTasks: total, progress };
    }, [workflow.tasks]);
    
    const handleToggleTask = (taskId: string, currentStatus: TaskStatus) => {
        const newStatus = currentStatus === TaskStatus.Done ? TaskStatus.Todo : TaskStatus.Done;
        onUpdateTask(workflow.id, taskId, newStatus);
    }
    
    const handleAnalyzeClick = async () => {
        setIsAnalyzing(true);
        await onAnalyzeInterview(workflow.id, notes);
        setIsAnalyzing(false);
    };

    if (!employee) return null; // Don't render if employee not found
    
    return (
        <div className="bg-white rounded-lg shadow-md p-4 flex flex-col transition-all duration-300">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <img src={employee.avatarUrl} alt={employee.name} className="h-12 w-12 rounded-full object-cover"/>
                    <div className="ml-3">
                        <p className="text-sm font-bold text-gray-900">{employee.name}</p>
                        <p className="text-xs text-gray-500">{employee.role}</p>
                    </div>
                </div>
                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${workflow.type === 'Onboarding' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {workflow.type}
                </span>
            </div>
            
            {/* Progress */}
            <div className="mt-4">
                 <div className="flex justify-between items-center mb-1 text-xs">
                    <span className="font-medium text-gray-600">Progress</span>
                    <span className="text-gray-500">{completedTasks} / {totalTasks} Tasks</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-indigo-600 h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            {/* Expanded View */}
            {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                    <h4 className="text-sm font-semibold text-gray-700">Checklist</h4>
                    {workflow.tasks.map(task => (
                        <div key={task.id} className="flex items-center">
                            <input 
                                id={`task-${task.id}`}
                                type="checkbox" 
                                checked={task.status === TaskStatus.Done}
                                onChange={() => handleToggleTask(task.id, task.status)}
                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                            />
                            <label 
                                htmlFor={`task-${task.id}`}
                                className={`ml-3 block text-sm text-gray-700 cursor-pointer ${task.status === TaskStatus.Done ? 'line-through text-gray-500' : ''}`}
                            >
                                {task.name}
                            </label>
                        </div>
                    ))}

                    {workflow.type === WorkflowType.Offboarding && (
                        <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                            <h4 className="text-sm font-semibold text-gray-700">Exit Interview Analysis</h4>
                            
                            <div>
                                <label htmlFor={`notes-${workflow.id}`} className="block text-xs font-medium text-gray-600">
                                    Paste Interview Notes
                                </label>
                                <textarea
                                    id={`notes-${workflow.id}`}
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    rows={5}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm"
                                    placeholder="Paste raw notes from the exit interview here..."
                                />
                            </div>
                            
                            <Button onClick={handleAnalyzeClick} disabled={!notes.trim() || isAnalyzing}>
                                {ICONS.magic}
                                {isAnalyzing ? 'Analyzing...' : 'Analyze with AI'}
                            </Button>
                            
                            {workflow.exitInterviewAnalysis && (
                                <div className="mt-2 space-y-3 bg-gray-50 p-3 rounded-md border">
                                    <div>
                                        <h5 className="text-xs font-bold text-red-700 uppercase">Primary Reason for Leaving</h5>
                                        <p className="text-sm text-gray-800 mt-1">{workflow.exitInterviewAnalysis.primaryReasonForLeaving}</p>
                                    </div>
                                    
                                    <div>
                                        <h5 className="text-xs font-bold text-yellow-700 uppercase">Key Themes</h5>
                                        <ul className="list-disc list-inside text-sm mt-1 space-y-1 text-gray-800">
                                            {workflow.exitInterviewAnalysis.keyThemes.map((theme, i) => <li key={`theme-${i}`}>{theme}</li>)}
                                        </ul>
                                    </div>
                                    
                                    <div>
                                        <h5 className="text-xs font-bold text-green-700 uppercase">Actionable Suggestions</h5>
                                        <ul className="list-disc list-inside text-sm mt-1 space-y-1 text-gray-800">
                                            {workflow.exitInterviewAnalysis.actionableSuggestions.map((suggestion, i) => <li key={`sug-${i}`}>{suggestion}</li>)}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
            
            {/* Footer */}
            <div className="mt-4 pt-2 border-t border-gray-100 flex justify-between items-center">
                 <p className="text-xs text-gray-400">Start Date: {workflow.startDate}</p>
                 <Button variant="secondary" className="!px-2 !py-1 text-xs" onClick={() => setIsExpanded(!isExpanded)}>
                    {isExpanded ? 'Show Less' : 'View Details'}
                </Button>
            </div>
        </div>
    );
};

export default WorkflowCard;