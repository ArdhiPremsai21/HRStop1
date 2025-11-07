import React from 'react';
import { Candidate, CandidateStage } from '../types';
import CandidateCard from './CandidateCard';

interface KanbanColumnProps {
  stage: CandidateStage;
  candidates: Candidate[];
  onDrop: (e: React.DragEvent<HTMLDivElement>, stage: CandidateStage) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, candidateId: string) => void;
  onViewCandidate: (candidate: Candidate) => void;
}

const stageColorMap: Record<CandidateStage, string> = {
    [CandidateStage.Applied]: 'border-t-gray-400',
    [CandidateStage.Screening]: 'border-t-blue-500',
    [CandidateStage.Interview]: 'border-t-yellow-500',
    [CandidateStage.Offer]: 'border-t-purple-500',
    [CandidateStage.Hired]: 'border-t-green-500',
    [CandidateStage.Rejected]: 'border-t-red-500',
};


const KanbanColumn: React.FC<KanbanColumnProps> = ({ stage, candidates, onDrop, onDragOver, onDragStart, onViewCandidate }) => {
  return (
    <div
      onDrop={(e) => onDrop(e, stage)}
      onDragOver={onDragOver}
      className={`w-72 bg-gray-100 rounded-lg shadow-inner flex-shrink-0 border-t-4 ${stageColorMap[stage]}`}
    >
      <div className="p-3">
        <h3 className="font-semibold text-gray-700 flex justify-between items-center">
            {stage}
            <span className="text-sm font-normal text-gray-500 bg-gray-200 rounded-full px-2 py-0.5">{candidates.length}</span>
        </h3>
      </div>
      <div className="p-2 space-y-2 overflow-y-auto h-[calc(100vh-18rem)]">
        {candidates.map(candidate => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            onDragStart={onDragStart}
            onClick={() => onViewCandidate(candidate)}
          />
        ))}
      </div>
    </div>
  );
};

export default KanbanColumn;