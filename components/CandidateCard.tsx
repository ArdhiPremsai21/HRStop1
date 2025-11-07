import React from 'react';
import { Candidate } from '../types';

interface CandidateCardProps {
  candidate: Candidate;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, candidateId: string) => void;
  onClick: () => void;
}

const getScoreColor = (score: number) => {
    if (score >= 85) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, onDragStart, onClick }) => {
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, candidate.id)}
      onClick={onClick}
      className="bg-white p-3 rounded-md shadow-sm cursor-grab active:cursor-grabbing hover:shadow-lg transition-shadow border-l-4 border-indigo-400"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center">
            <img src={candidate.avatarUrl} alt={candidate.name} className="h-10 w-10 rounded-full object-cover" />
            <div className="ml-3">
                <p className="text-sm font-semibold text-gray-900">{candidate.name}</p>
                <p className="text-xs text-gray-500 truncate">{candidate.email}</p>
            </div>
        </div>
        {candidate.aiScreening && (
             <div className={`text-xs font-bold rounded-full px-2 py-1 ${getScoreColor(candidate.aiScreening.matchScore)}`}>
                {candidate.aiScreening.matchScore}
            </div>
        )}
      </div>
    </div>
  );
};

export default CandidateCard;