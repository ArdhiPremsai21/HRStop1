import React from 'react';
import { JobOpening, Candidate, CandidateStage } from '../types';
import KanbanColumn from './KanbanColumn';
import Button from './ui/Button';

interface CandidateKanbanBoardProps {
  job: JobOpening;
  candidates: Candidate[];
  onBack: () => void;
  onUpdateStage: (candidateId: string, newStage: CandidateStage) => void;
  onViewCandidate: (candidate: Candidate) => void;
}

const CandidateKanbanBoard: React.FC<CandidateKanbanBoardProps> = ({ job, candidates, onBack, onUpdateStage, onViewCandidate }) => {
  const stages = Object.values(CandidateStage);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, candidateId: string) => {
    e.dataTransfer.setData("candidateId", candidateId);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, stage: CandidateStage) => {
    e.preventDefault();
    const candidateId = e.dataTransfer.getData("candidateId");
    onUpdateStage(candidateId, stage);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-lg shadow-md flex justify-between items-center">
        <div>
          <button onClick={onBack} className="text-indigo-600 hover:underline text-sm mb-2">&larr; Back to All Jobs</button>
          <h2 className="text-xl font-bold text-gray-800">{job.title} Pipeline</h2>
          <p className="text-sm text-gray-500">{job.department}</p>
        </div>
        <Button onClick={() => alert('Add candidate feature coming soon!')}>
          Add Candidate
        </Button>
      </div>
      <div className="flex space-x-4 overflow-x-auto pb-4">
        {stages.map(stage => (
          <KanbanColumn
            key={stage}
            stage={stage}
            candidates={candidates.filter(c => c.stage === stage)}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragStart={handleDragStart}
            onViewCandidate={onViewCandidate}
          />
        ))}
      </div>
    </div>
  );
};

export default CandidateKanbanBoard;