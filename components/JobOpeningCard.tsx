import React from 'react';
import { JobOpening } from '../types';
import Badge from './ui/Badge';
import Button from './ui/Button';
import { ICONS } from '../constants';

interface JobOpeningCardProps {
  job: JobOpening;
  candidateCount: number;
  onViewPipeline: (job: JobOpening) => void;
}

const JobOpeningCard: React.FC<JobOpeningCardProps> = ({ job, candidateCount, onViewPipeline }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-bold text-gray-800">{job.title}</h3>
          <Badge status={job.status} />
        </div>
        <p className="text-sm text-gray-500">{job.department}</p>
        <p className="mt-4 text-sm text-gray-600 line-clamp-3">
          {job.description}
        </p>
      </div>
      <div className="mt-6 pt-4 border-t flex justify-between items-center">
        <div className="flex items-center text-sm text-gray-700">
            {ICONS.employees}
            <span className="ml-2 font-medium">{candidateCount} Candidates</span>
        </div>
        <Button onClick={() => onViewPipeline(job)}>
          View Pipeline
        </Button>
      </div>
    </div>
  );
};

export default JobOpeningCard;