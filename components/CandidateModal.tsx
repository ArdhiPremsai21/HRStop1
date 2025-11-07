import React, { useState, useEffect, useCallback } from 'react';
import { Candidate, JobOpening, CandidateStage } from '../types';
import { screenCandidateResume, generateInterviewQuestions } from '../services/geminiService';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import { ICONS } from '../constants';

interface CandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (candidate: Candidate) => void;
  candidate: Candidate | null;
  job: JobOpening;
}

const CandidateModal: React.FC<CandidateModalProps> = ({ isOpen, onClose, onSave, candidate, job }) => {
  const [editedCandidate, setEditedCandidate] = useState<Candidate | null>(candidate);
  const [isScreening, setIsScreening] = useState(false);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [interviewQuestions, setInterviewQuestions] = useState<Record<string, string[]> | null>(null);

  useEffect(() => {
    setEditedCandidate(candidate);
    setInterviewQuestions(null); // Reset questions when modal opens/changes
  }, [candidate]);

  const handleScreenResume = useCallback(async () => {
    if (!editedCandidate) return;
    setIsScreening(true);
    const screeningResult = await screenCandidateResume(job, editedCandidate);
    setEditedCandidate(prev => prev ? { ...prev, aiScreening: screeningResult } : null);
    setIsScreening(false);
  }, [editedCandidate, job]);

  const handleGenerateQuestions = useCallback(async () => {
    if (!editedCandidate) return;
    setIsGeneratingQuestions(true);
    setInterviewQuestions(null);
    const questions = await generateInterviewQuestions(job, editedCandidate);
    setInterviewQuestions(questions);
    setIsGeneratingQuestions(false);
  }, [editedCandidate, job]);

  const handleSave = () => {
    if (editedCandidate) {
      onSave(editedCandidate);
    }
  };

  if (!isOpen || !editedCandidate) return null;
  
  const { aiScreening } = editedCandidate;

  const getScoreColor = (score: number | undefined) => {
    if (score === undefined) return 'bg-gray-100 text-gray-800';
    if (score >= 85) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Candidate: ${candidate?.name}`}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Candidate Info & Resume */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center space-x-4">
            <img src={editedCandidate.avatarUrl} alt={editedCandidate.name} className="h-20 w-20 rounded-full object-cover" />
            <div>
              <h3 className="text-xl font-bold text-gray-800">{editedCandidate.name}</h3>
              <p className="text-sm text-gray-500">{editedCandidate.email}</p>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Resume</label>
            <div className="mt-1 p-3 bg-gray-50 border rounded-md h-96 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans">{editedCandidate.resume}</pre>
            </div>
          </div>
        </div>

        {/* Right Column: Status & AI Screening */}
        <div className="space-y-4">
          <Select
            label="Hiring Stage"
            id="stage"
            name="stage"
            value={editedCandidate.stage}
            onChange={(e) => setEditedCandidate(prev => prev ? { ...prev, stage: e.target.value as CandidateStage } : null)}
          >
            {Object.values(CandidateStage).map(s => <option key={s}>{s}</option>)}
          </Select>

          <div className="p-4 bg-indigo-50 rounded-lg space-y-3">
            <h4 className="font-semibold text-gray-800">AI Hiring Tools</h4>
            <div className="flex space-x-2">
              <Button onClick={handleScreenResume} disabled={isScreening || isGeneratingQuestions} className="w-full">
                {ICONS.magic}
                {isScreening ? 'Screening...' : 'Screen with AI'}
              </Button>
              <Button onClick={handleGenerateQuestions} disabled={isScreening || isGeneratingQuestions} className="w-full">
                {ICONS.magic}
                {isGeneratingQuestions ? 'Generating...' : 'Get Questions'}
              </Button>
            </div>
            
            {aiScreening && (
              <div className="space-y-3 pt-3 border-t">
                <div className="text-center">
                    <p className="text-sm text-gray-600">Match Score</p>
                    <p className={`text-4xl font-bold py-2 rounded-lg ${getScoreColor(aiScreening.matchScore)}`}>
                        {aiScreening.matchScore} / 100
                    </p>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 uppercase">Summary</label>
                  <p className="text-sm text-gray-800 bg-white p-2 rounded border">{aiScreening.summary}</p>
                </div>
                 <div>
                  <label className="text-xs font-bold text-gray-600 uppercase">Justification</label>
                  <p className="text-sm text-gray-800 bg-white p-2 rounded border">{aiScreening.justification}</p>
                </div>
              </div>
            )}
            
            {isGeneratingQuestions && <p className="text-sm text-gray-600 text-center mt-4">Thinking of some insightful questions...</p>}
            
            {interviewQuestions && (
              <div className="mt-4 space-y-4 pt-3 border-t">
                  <h4 className="font-semibold text-gray-800">AI-Generated Interview Questions</h4>
                  {Object.entries(interviewQuestions).map(([category, questions]) => (
                      (questions as string[]).length > 0 && (
                          <div key={category}>
                              <label className="text-xs font-bold text-gray-600 uppercase">
                                  {category.replace(/([A-Z])/g, ' $1').trim()}
                              </label>
                              <ul className="list-disc list-inside mt-1 space-y-1 text-sm text-gray-800 bg-white p-2 rounded border">
                                  {(questions as string[]).map((q, index) => <li key={index}>{q}</li>)}
                              </ul>
                          </div>
                      )
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>Save Changes</Button>
      </div>
    </Modal>
  );
};

export default CandidateModal;