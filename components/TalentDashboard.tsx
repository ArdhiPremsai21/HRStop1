import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { JobOpening, Candidate, CandidateStage, TalentStatus, Employee, EmployeeStatus, WorkflowInstance, WorkflowType, TaskStatus } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ICONS } from '../constants';
import Button from './ui/Button';
import StatCard from './StatCard';
import JobOpeningCard from './JobOpeningCard';
import CandidateKanbanBoard from './CandidateKanbanBoard';
import JobOpeningModal from './JobOpeningModal';
import CandidateModal from './CandidateModal';
import { generateOnboardingPlan } from '../services/geminiService';

const API_URL = 'http://localhost:3001/api';

const TalentDashboard: React.FC = () => {
    const [jobOpenings, setJobOpenings] = useState<JobOpening[]>([]);
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [view, setView] = useState<'list' | 'kanban'>('list');
    const [selectedJob, setSelectedJob] = useState<JobOpening | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    
    const [isJobModalOpen, setIsJobModalOpen] = useState(false);
    const [editingJob, setEditingJob] = useState<JobOpening | null>(null);

    const [isCandidateModalOpen, setIsCandidateModalOpen] = useState(false);
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

    const [onboardingSuggestion, setOnboardingSuggestion] = useState<{ newEmployee: Employee; tasks: string[] } | null>(null);
    const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
    
    const { currentUser } = useAuth();
    
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [jobsRes, candidatesRes] = await Promise.all([
                    fetch(`${API_URL}/job-openings`),
                    fetch(`${API_URL}/candidates`),
                ]);
                setJobOpenings(await jobsRes.json());
                setCandidates(await candidatesRes.json());
            } catch (error) {
                console.error("Failed to fetch talent data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);


    const stats = useMemo(() => {
        const open = jobOpenings.filter(j => j.status === TalentStatus.Open).length;
        const totalCandidates = candidates.length;
        const hired = candidates.filter(c => c.stage === CandidateStage.Hired).length;
        return { open, totalCandidates, hired };
    }, [jobOpenings, candidates]);

    const handleViewPipeline = useCallback((job: JobOpening) => {
        setSelectedJob(job);
        setView('kanban');
    }, []);
    
    const handleUpdateCandidateStage = useCallback(async (candidateId: string, newStage: CandidateStage) => {
        const originalStage = candidates.find(c => c.id === candidateId)?.stage;
        
        setCandidates(prev => 
            prev.map(c => c.id === candidateId ? { ...c, stage: newStage } : c)
        );

        if (newStage === CandidateStage.Hired && originalStage !== CandidateStage.Hired) {
            const candidate = candidates.find(c => c.id === candidateId);
            const job = jobOpenings.find(j => j.id === candidate?.jobOpeningId);
            if (!candidate || !job) return;

            setIsGeneratingPlan(true);

            // 1. Create new employee object (in a real app, this would be a POST to /api/employees)
            const newEmployee: Employee = {
                id: `emp-${new Date().getTime()}`,
                name: candidate.name,
                email: candidate.email,
                avatarUrl: candidate.avatarUrl,
                department: job.department,
                role: job.title,
                status: EmployeeStatus.Active,
                baseSalary: 80000, // Placeholder salary
                userRole: 'Employee',
                hireDate: new Date().toISOString().split('T')[0],
                employeeCode: `EMP-${String(Date.now()).slice(-4)}`,
                designation: job.title,
                phone: '',
                band: 'E01',
                employmentType: 'Full Time Permanent',
                serviceStatus: 'Probation',
                location: '',
                shift: 'General Shift',
            };

            // 2. Generate onboarding plan
            const tasks = await generateOnboardingPlan(newEmployee.role, newEmployee.department);
            setOnboardingSuggestion({ newEmployee, tasks });
            setIsGeneratingPlan(false);
        }
    }, [candidates, jobOpenings]);
    
    const handleSaveJob = useCallback((job: JobOpening) => {
        // Simplified save, would use fetch PUT/POST in full implementation
        if (job.id) {
            setJobOpenings(prev => prev.map(j => j.id === job.id ? job : j));
        } else {
            const newJob = { ...job, id: `job-${new Date().getTime()}` };
            setJobOpenings(prev => [newJob, ...prev]);
        }
        setIsJobModalOpen(false);
        setEditingJob(null);
    }, []);

    const handleSaveCandidate = useCallback((candidate: Candidate) => {
        setCandidates(prev => prev.map(c => c.id === candidate.id ? candidate : c));
        setIsCandidateModalOpen(false);
        setSelectedCandidate(null);
    }, []);

    const handleStartOnboarding = () => {
        if (!onboardingSuggestion) return;
        
        // This is a simulation. In a real app, you would POST the newEmployee and newWorkflow to the backend.
        const { newEmployee } = onboardingSuggestion;
        alert(`Onboarding for ${newEmployee.name} has started! (Simulated)`);
        setOnboardingSuggestion(null); // Clear suggestion
    };
    
    const candidatesForSelectedJob = useMemo(() => {
        if (!selectedJob) return [];
        return candidates.filter(c => c.jobOpeningId === selectedJob.id);
    }, [candidates, selectedJob]);
    
    if(isLoading) {
        return <div>Loading talent acquisition data...</div>
    }

    return (
        <div className="container mx-auto space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Open Positions" value={stats.open} icon={ICONS.talent} color="bg-green-100 text-green-600" />
                <StatCard title="Total Candidates" value={stats.totalCandidates} icon={ICONS.employees} color="bg-blue-100 text-blue-600" />
                <StatCard title="Hired (YTD)" value={stats.hired} icon={ICONS.performance} color="bg-indigo-100 text-indigo-600" />
            </div>
            
            {(onboardingSuggestion || isGeneratingPlan) && (
                <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded-r-lg shadow-md flex justify-between items-center transition-all duration-300">
                    {isGeneratingPlan ? (
                        <div className="flex items-center">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-700 mr-3"></div>
                            <p className="font-semibold text-indigo-800">Hired! Generating AI-powered onboarding plan...</p>
                        </div>
                    ) : (
                        <>
                            <div>
                                <h3 className="font-bold text-indigo-900">AI Onboarding Suggestion</h3>
                                <p className="text-sm text-indigo-800 mt-1">
                                    A role-specific onboarding plan has been generated for the new hire, <strong>{onboardingSuggestion?.newEmployee.name}</strong>.
                                </p>
                                {onboardingSuggestion && onboardingSuggestion.tasks.length > 2 && (
                                <ul className="list-disc list-inside text-xs text-indigo-700 mt-2">
                                    {onboardingSuggestion?.tasks.slice(0, 2).map((task, i) => <li key={i}>{task}</li>)}
                                    <li>... and {onboardingSuggestion.tasks.length - 2} more tasks.</li>
                                </ul>
                                )}
                            </div>
                            <div className="flex-shrink-0 ml-4">
                                <Button variant="secondary" className="mr-2" onClick={() => setOnboardingSuggestion(null)}>Dismiss</Button>
                                <Button variant="primary" onClick={handleStartOnboarding}>Start Onboarding</Button>
                            </div>
                        </>
                    )}
                </div>
            )}

            {view === 'list' && (
                <>
                    <div className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center">
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">Job Openings</h2>
                            <p className="text-sm text-gray-500">Manage your organization's hiring pipeline.</p>
                        </div>
                        {['Admin', 'Super Admin'].includes(currentUser.userRole) && (
                            <Button variant="primary" onClick={() => { setEditingJob(null); setIsJobModalOpen(true); }}>
                                {ICONS.plus}
                                <span className="ml-2">Create Job Opening</span>
                            </Button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {jobOpenings.map(job => (
                            <JobOpeningCard 
                                key={job.id} 
                                job={job} 
                                candidateCount={candidates.filter(c => c.jobOpeningId === job.id).length}
                                onViewPipeline={handleViewPipeline} 
                            />
                        ))}
                    </div>
                </>
            )}

            {view === 'kanban' && selectedJob && (
                <CandidateKanbanBoard 
                    job={selectedJob}
                    candidates={candidatesForSelectedJob}
                    onBack={() => { setView('list'); setSelectedJob(null); }}
                    onUpdateStage={handleUpdateCandidateStage}
                    onViewCandidate={(candidate) => { setSelectedCandidate(candidate); setIsCandidateModalOpen(true); }}
                />
            )}

            <JobOpeningModal 
                isOpen={isJobModalOpen}
                onClose={() => setIsJobModalOpen(false)}
                onSave={handleSaveJob}
                job={editingJob}
            />

            {selectedJob && (
                 <CandidateModal 
                    isOpen={isCandidateModalOpen}
                    onClose={() => setIsCandidateModalOpen(false)}
                    candidate={selectedCandidate}
                    job={selectedJob}
                    onSave={handleSaveCandidate}
                />
            )}
        </div>
    );
};

export default TalentDashboard;