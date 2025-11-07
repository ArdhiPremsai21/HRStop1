import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Employee, WorkflowInstance, WorkflowType, TaskStatus, ExitInterviewAnalysis } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ICONS } from '../constants';
import Button from './ui/Button';
import WorkflowCard from './WorkflowCard';
import StartWorkflowModal from './StartWorkflowModal';
import { analyzeExitInterview } from '../services/geminiService';

const API_URL = 'http://localhost:3001/api';

const WorkflowsDashboard: React.FC = () => {
    const [workflows, setWorkflows] = useState<WorkflowInstance[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [activeTab, setActiveTab] = useState<WorkflowType>(WorkflowType.Onboarding);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { currentUser } = useAuth();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [wfRes, empRes] = await Promise.all([
                    fetch(`${API_URL}/workflows`),
                    fetch(`${API_URL}/employees`),
                ]);
                setWorkflows(await wfRes.json());
                setEmployees(await empRes.json());
            } catch (error) {
                console.error("Failed to fetch workflow data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const userVisibleWorkflows = useMemo(() => {
        if (!currentUser) return [];
        switch(currentUser.userRole) {
            case 'Super Admin':
            case 'Admin':
                return workflows;
            case 'Manager':
                const teamIds = employees.filter(e => e.managerId === currentUser.id).map(e => e.id);
                return workflows.filter(wf => teamIds.includes(wf.employeeId));
            default:
                return [];
        }
    }, [workflows, currentUser, employees]);

    const filteredWorkflows = useMemo(() => {
        return userVisibleWorkflows.filter(wf => wf.type === activeTab);
    }, [userVisibleWorkflows, activeTab]);

    const handleUpdateTask = useCallback((workflowId: string, taskId: string, newStatus: TaskStatus) => {
        setWorkflows(prevWorkflows => 
            prevWorkflows.map(wf => 
                wf.id === workflowId 
                ? {
                    ...wf,
                    tasks: wf.tasks.map(task => 
                        task.id === taskId ? { ...task, status: newStatus } : task
                    ),
                }
                : wf
            )
        );
    }, [setWorkflows]);

    const handleStartWorkflow = (newWorkflow: Omit<WorkflowInstance, 'id'>) => {
        const fullWorkflow: WorkflowInstance = {
            ...newWorkflow,
            id: `wf-${new Date().getTime()}`,
        };
        setWorkflows(prev => [fullWorkflow, ...prev]);
        setIsModalOpen(false);
    }
    
    const handleAnalyzeInterview = useCallback(async (workflowId: string, notes: string) => {
        const analysis = await analyzeExitInterview(notes);
        if (analysis) {
            setWorkflows(prev => 
                prev.map(wf => 
                    wf.id === workflowId 
                    ? { ...wf, exitInterviewAnalysis: analysis, exitInterviewNotes: notes } 
                    : wf
                )
            );
        } else {
            // Still save notes even if analysis fails
            setWorkflows(prev => 
                prev.map(wf => 
                    wf.id === workflowId 
                    ? { ...wf, exitInterviewNotes: notes } 
                    : wf
                )
            );
            alert("Could not generate AI analysis. Notes have been saved.");
        }
    }, [setWorkflows]);

    if (isLoading) {
        return <div>Loading workflows...</div>
    }

    return (
        <div className="container mx-auto space-y-6">
             <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-800">Manage Workflows</h2>
                    <p className="text-sm text-gray-500">Oversee onboarding and offboarding processes for your team.</p>
                </div>
                {['Admin', 'Super Admin'].includes(currentUser.userRole) && (
                    <Button variant="primary" onClick={() => setIsModalOpen(true)}>
                        {ICONS.plus}
                        <span className="ml-2">Start New Workflow</span>
                    </Button>
                )}
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab(WorkflowType.Onboarding)} className={`${activeTab === WorkflowType.Onboarding ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Onboarding ({userVisibleWorkflows.filter(w => w.type === WorkflowType.Onboarding).length})
                    </button>
                    <button onClick={() => setActiveTab(WorkflowType.Offboarding)} className={`${activeTab === WorkflowType.Offboarding ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Offboarding ({userVisibleWorkflows.filter(w => w.type === WorkflowType.Offboarding).length})
                    </button>
                </nav>
            </div>
            
            {/* Workflow Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredWorkflows.length > 0 ? (
                    filteredWorkflows.map(wf => (
                        <WorkflowCard 
                            key={wf.id}
                            workflow={wf}
                            employee={employees.find(e => e.id === wf.employeeId)}
                            onUpdateTask={handleUpdateTask}
                            onAnalyzeInterview={handleAnalyzeInterview}
                        />
                    ))
                ) : (
                    <div className="col-span-full text-center py-12 bg-white rounded-lg shadow-md">
                        <p className="text-gray-500">No active {activeTab.toLowerCase()} workflows to display.</p>
                    </div>
                )}
            </div>

            <StartWorkflowModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                employees={employees}
                onStart={handleStartWorkflow}
            />
        </div>
    );
};

export default WorkflowsDashboard;