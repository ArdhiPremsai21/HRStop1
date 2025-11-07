import React, { useState, useEffect, useCallback } from 'react';
import { PerformanceReview, Employee, ReviewStatus, Rating, FeedbackSummary } from '../types';
import { generatePerformanceFeedback, generateSmartGoal, summarize360Feedback } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import { ICONS } from '../constants';

interface PerformanceReviewModalProps {
  review: PerformanceReview | null;
  employees: Employee[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (review: PerformanceReview) => void;
}

const PerformanceReviewModal: React.FC<PerformanceReviewModalProps> = ({ review, employees, isOpen, onClose, onSave }) => {
  const [editedReview, setEditedReview] = useState<PerformanceReview | null>(review);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [aiBulletPoints, setAiBulletPoints] = useState('');
  
  // New state for Goal Assistant
  const [isGeneratingGoal, setIsGeneratingGoal] = useState(false);
  const [goalIdea, setGoalIdea] = useState('');
  const [generatedGoal, setGeneratedGoal] = useState('');
  
  // New state for 360 Feedback
  const [rawFeedback, setRawFeedback] = useState('');
  const [aiFeedbackSummary, setAiFeedbackSummary] = useState<FeedbackSummary | null>(null);
  const [isSummarizingFeedback, setIsSummarizingFeedback] = useState(false);
  
  const { currentUser } = useAuth();

  useEffect(() => {
    setEditedReview(review);
    setAiBulletPoints(''); // Reset on new review
    setGoalIdea('');
    setGeneratedGoal('');
    setRawFeedback('');
    setAiFeedbackSummary(null);
    setIsSummarizingFeedback(false);
  }, [review]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!editedReview) return;
    setEditedReview({ ...editedReview, [e.target.name]: e.target.value });
  };
  
  const handleGenerateFeedback = useCallback(async () => {
    if (!aiBulletPoints || !editedReview?.rating) return;
    setIsGeneratingFeedback(true);
    const feedback = await generatePerformanceFeedback(aiBulletPoints, editedReview.rating);
    setEditedReview({ ...editedReview, managerComments: feedback });
    setIsGeneratingFeedback(false);
  }, [aiBulletPoints, editedReview]);
  
  const handleGenerateGoal = useCallback(async () => {
      const employee = employees.find(e => e.id === editedReview?.employeeId);
      if (!goalIdea || !employee) return;
      setIsGeneratingGoal(true);
      const smartGoal = await generateSmartGoal(goalIdea, employee.role);
      setGeneratedGoal(smartGoal);
      setIsGeneratingGoal(false);
  }, [goalIdea, editedReview, employees]);

  const handleApplyGoal = () => {
      if (!generatedGoal || !editedReview) return;
      const currentGoals = editedReview.goals || '';
      const newGoals = currentGoals ? `${currentGoals}\n\n---\n\n${generatedGoal}` : generatedGoal;
      setEditedReview({ ...editedReview, goals: newGoals });
      setGoalIdea('');
      setGeneratedGoal('');
  };

  const handleSummarizeFeedback = useCallback(async () => {
    if (!rawFeedback) return;
    setIsSummarizingFeedback(true);
    setAiFeedbackSummary(null);
    const summary = await summarize360Feedback(rawFeedback);
    setAiFeedbackSummary(summary);
    setIsSummarizingFeedback(false);
  }, [rawFeedback]);


  const handleSave = () => {
    if (editedReview) {
      onSave(editedReview);
    }
  };
  
  const handleManagerSubmit = () => {
    if (editedReview) {
        onSave({ ...editedReview, status: ReviewStatus.EmployeeAcknowledgment });
    }
  }

  const handleEmployeeAcknowledge = () => {
    if (editedReview) {
        onSave({ ...editedReview, status: ReviewStatus.Completed });
    }
  }


  if (!isOpen || !editedReview) return null;

  const employee = employees.find(e => e.id === editedReview.employeeId);
  const manager = employees.find(e => e.id === editedReview.managerId);
  const isManager = currentUser.id === editedReview.managerId;
  const isEmployee = currentUser.id === editedReview.employeeId;
  const isAdmin = currentUser.userRole === 'Admin';
  const isCompleted = editedReview.status === ReviewStatus.Completed;

  // Determine if fields should be disabled
  const managerFieldsDisabled = isCompleted || (!isManager && !isAdmin) || editedReview.status !== ReviewStatus.ManagerReview;
  const employeeFieldsDisabled = isCompleted || !isEmployee || editedReview.status !== ReviewStatus.EmployeeAcknowledgment;


  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Performance Review: ${employee?.name} - ${editedReview.reviewCycle}`}>
      <div className="space-y-6">
        {/* Header Info */}
        <div className="p-4 bg-gray-50 rounded-lg grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <p className="text-sm font-medium text-gray-500">Employee</p>
                <p className="font-semibold text-gray-800">{employee?.name}</p>
            </div>
            <div>
                <p className="text-sm font-medium text-gray-500">Manager</p>
                <p className="font-semibold text-gray-800">{manager?.name}</p>
            </div>
        </div>

        {/* Manager Section */}
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Manager's Assessment</h3>
            <Select label="Overall Rating" id="rating" name="rating" value={editedReview.rating || ''} onChange={handleChange} disabled={managerFieldsDisabled}>
                <option value="" disabled>-- Select a Rating --</option>
                {Object.values(Rating).map(r => <option key={r} value={r}>{r}</option>)}
            </Select>

            {/* AI Feedback Assistant */}
            {!isCompleted && isManager && editedReview.status === ReviewStatus.ManagerReview && (
                <div className="p-4 bg-indigo-50 rounded-lg space-y-2">
                    <label htmlFor="aiBulletPoints" className="text-sm font-semibold text-gray-800">AI Feedback Assistant</label>
                    <p className="text-xs text-gray-600">Enter bullet points and let AI write the feedback for you.</p>
                    <textarea id="aiBulletPoints" value={aiBulletPoints} onChange={e => setAiBulletPoints(e.target.value)} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder={"- Great leadership on Project X\n- Needs to improve response times on Slack"}></textarea>
                    <Button onClick={handleGenerateFeedback} disabled={isGeneratingFeedback || !aiBulletPoints || !editedReview.rating}>
                        {ICONS.magic} {isGeneratingFeedback ? 'Generating...' : 'Generate with AI'}
                    </Button>
                </div>
            )}
            
            <div>
                <label htmlFor="managerComments" className="block text-sm font-medium text-gray-700">Manager's Comments</label>
                <textarea id="managerComments" name="managerComments" value={editedReview.managerComments || ''} onChange={handleChange} rows={5} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-50" disabled={managerFieldsDisabled}></textarea>
            </div>
        </div>

        {/* 360 Feedback Section */}
        {isManager && editedReview.status === ReviewStatus.ManagerReview && (
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Peer & 360° Feedback Summary</h3>
                <div className="p-4 bg-gray-50 rounded-lg space-y-3 border">
                    <label htmlFor="rawFeedback" className="text-sm font-semibold text-gray-800">1. Paste Raw Peer Feedback</label>
                    <p className="text-xs text-gray-600">Paste anonymous feedback from peers below. The AI will summarize key themes for you.</p>
                    <textarea
                        id="rawFeedback"
                        value={rawFeedback}
                        onChange={e => setRawFeedback(e.target.value)}
                        rows={5}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        placeholder={"- Alice is a fantastic collaborator and always willing to help.\n- Sometimes deadlines are missed on her projects.\n- She brings great ideas to brainstorming sessions."}
                    ></textarea>
                    <Button onClick={handleSummarizeFeedback} disabled={isSummarizingFeedback || !rawFeedback.trim()}>
                        {ICONS.magic} {isSummarizingFeedback ? 'Summarizing...' : 'Summarize with AI'}
                    </Button>
                    {aiFeedbackSummary && (
                        <div className="mt-4 pt-3 border-t space-y-3">
                            <h4 className="text-sm font-semibold text-gray-800">2. AI-Generated Summary</h4>
                            <div className="bg-white p-3 rounded-md border">
                                <p className="text-sm italic text-gray-700">"{aiFeedbackSummary.overallSummary}"</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                                    <div>
                                        <h5 className="text-xs font-bold text-green-700 uppercase">Strengths</h5>
                                        <ul className="list-disc list-inside text-sm mt-1 space-y-1 text-gray-800">
                                            {aiFeedbackSummary.strengths.map((s, i) => <li key={`s-${i}`}>{s}</li>)}
                                        </ul>
                                    </div>
                                    <div>
                                        <h5 className="text-xs font-bold text-yellow-700 uppercase">Areas for Improvement</h5>
                                        <ul className="list-disc list-inside text-sm mt-1 space-y-1 text-gray-800">
                                            {aiFeedbackSummary.areasForImprovement.map((a, i) => <li key={`a-${i}`}>{a}</li>)}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* Employee Section */}
         <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Employee's Self-Assessment</h3>
             <div>
                <label htmlFor="employeeComments" className="block text-sm font-medium text-gray-700">Employee's Comments</label>
                <textarea id="employeeComments" name="employeeComments" value={editedReview.employeeComments || ''} onChange={handleChange} rows={5} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-50" disabled={employeeFieldsDisabled}></textarea>
            </div>
        </div>
        
        {/* Goals Section */}
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 border-b pb-2">Goals for Next Cycle</h3>

            {/* AI Goal Assistant */}
            {!isCompleted && isManager && editedReview.status === ReviewStatus.ManagerReview && (
                <div className="p-4 bg-green-50 rounded-lg space-y-2 border border-green-200">
                    <label htmlFor="goalIdea" className="text-sm font-semibold text-gray-800">AI Goal Assistant</label>
                    <p className="text-xs text-gray-600">Enter a simple idea and let AI create a detailed SMART goal.</p>
                    <textarea id="goalIdea" value={goalIdea} onChange={e => setGoalIdea(e.target.value)} rows={2} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder="e.g., Improve React testing skills"></textarea>
                    <Button onClick={handleGenerateGoal} disabled={isGeneratingGoal || !goalIdea}>
                        {ICONS.magic} {isGeneratingGoal ? 'Generating...' : 'Generate SMART Goal'}
                    </Button>
                    {generatedGoal && (
                        <div className="mt-2 space-y-2">
                             <div className="prose prose-sm max-w-none text-gray-700 bg-white p-4 rounded-md border max-h-48 overflow-y-auto">
                                <div dangerouslySetInnerHTML={{ __html: generatedGoal.replace(/###/g, '<strong>').replace(/\n/g, '<br />') }} />
                            </div>
                            <Button variant="secondary" onClick={handleApplyGoal}>Apply to Goals</Button>
                        </div>
                    )}
                </div>
            )}
            
            <div>
                <label htmlFor="goals" className="block text-sm font-medium text-gray-700">Key Goals & Objectives</label>
                <textarea id="goals" name="goals" value={editedReview.goals || ''} onChange={handleChange} rows={6} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-50" disabled={managerFieldsDisabled}></textarea>
            </div>
        </div>

      </div>

      {/* Actions */}
      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Close</Button>
        {isManager && editedReview.status === ReviewStatus.ManagerReview && (
            <Button variant="primary" onClick={handleManagerSubmit} disabled={!editedReview.rating || !editedReview.managerComments}>
                Submit to Employee
            </Button>
        )}
        {isEmployee && editedReview.status === ReviewStatus.EmployeeAcknowledgment && (
            <Button variant="primary" onClick={handleEmployeeAcknowledge}>
                Acknowledge & Complete
            </Button>
        )}
        {isAdmin && !isCompleted && <Button onClick={handleSave}>Save Draft (Admin)</Button>}
      </div>
    </Modal>
  );
};

export default PerformanceReviewModal;