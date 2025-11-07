import React, { useState, useEffect } from 'react';
import { JobOpening, TalentStatus } from '../types';
import { generateJobDescription } from '../services/geminiService';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import LabeledInput from './ui/LabeledInput';
import { ICONS } from '../constants';

interface JobOpeningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (job: JobOpening) => void;
  job: JobOpening | null;
}

const JobOpeningModal: React.FC<JobOpeningModalProps> = ({ isOpen, onClose, onSave, job }) => {
  const [editedJob, setEditedJob] = useState<Partial<JobOpening>>({});
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (job) {
      setEditedJob({
        ...job,
        responsibilities: job.responsibilities || [],
      });
    } else {
      setEditedJob({
        id: undefined,
        title: '',
        department: 'Engineering',
        status: TalentStatus.Open,
        description: '',
        responsibilities: [],
      });
    }
  }, [job, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'responsibilities') {
      setEditedJob(prev => ({ ...prev, responsibilities: value.split('\n') }));
    } else {
      setEditedJob(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleGenerateDescription = async () => {
    if (!editedJob.title || !editedJob.responsibilities?.length) {
      alert('Please provide a title and at least one responsibility.');
      return;
    }
    setIsGenerating(true);
    const description = await generateJobDescription(editedJob.title, editedJob.responsibilities.join('\n'));
    setEditedJob(prev => ({ ...prev, description }));
    setIsGenerating(false);
  };
  
  const handleSave = () => {
    onSave(editedJob as JobOpening);
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={job ? 'Edit Job Opening' : 'Create Job Opening'}>
      <div className="space-y-4">
        <LabeledInput label="Job Title" id="title" name="title" value={editedJob.title || ''} onChange={handleChange} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select label="Department" id="department" name="department" value={editedJob.department || ''} onChange={handleChange}>
            <option>Engineering</option>
            <option>Product</option>
            <option>Marketing</option>
            <option>Sales</option>
            <option>HR</option>
            <option>Finance</option>
          </Select>
          <Select label="Status" id="status" name="status" value={editedJob.status || ''} onChange={handleChange}>
            {Object.values(TalentStatus).map(s => <option key={s}>{s}</option>)}
          </Select>
        </div>
        <div>
          <label htmlFor="responsibilities" className="block text-sm font-medium text-gray-700">Key Responsibilities (for AI)</label>
          <textarea
            id="responsibilities"
            name="responsibilities"
            value={editedJob.responsibilities?.join('\n') || ''}
            onChange={handleChange}
            rows={3}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
            placeholder="Enter one responsibility per line..."
          />
        </div>
        <div className="p-4 bg-indigo-50 rounded-lg">
          <Button onClick={handleGenerateDescription} disabled={isGenerating}>
            {ICONS.magic}
            {isGenerating ? 'Generating...' : 'AI Generate Description'}
          </Button>
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">Full Job Description</label>
          <textarea
            id="description"
            name="description"
            value={editedJob.description || ''}
            onChange={handleChange}
            rows={8}
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-50"
          />
        </div>
      </div>
      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>Save Job Opening</Button>
      </div>
    </Modal>
  );
};

export default JobOpeningModal;