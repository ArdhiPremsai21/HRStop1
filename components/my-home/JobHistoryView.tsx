import React, { useState, ReactNode } from 'react';
import { JobHistory } from '../../types';
import SectionHeader from './common/SectionHeader';
import LabeledInput from '../ui/LabeledInput';
import Button from '../ui/Button';
import DataTable from './common/DataTable';
import { ICONS } from '../../constants';

interface JobHistoryViewProps {
  initialJobHistory: JobHistory[];
}

const JobHistoryView: React.FC<JobHistoryViewProps> = ({ initialJobHistory }) => {
  const [history, setHistory] = useState(initialJobHistory);
  const [editingItem, setEditingItem] = useState<Partial<JobHistory>>({});

  const isEditing = !!editingItem.id;

  const resetForm = () => {
    setEditingItem({});
  };
  
  const handleAddOrUpdate = () => {
    if (!editingItem.employer) {
      alert('Employer name is required.');
      return;
    }
    if (isEditing) {
      setHistory(prev => prev.map(item => item.id === editingItem.id ? (editingItem as JobHistory) : item));
    } else {
      const newItem: JobHistory = {
        id: `jh-${new Date().getTime()}`,
        employer: editingItem.employer || '',
        jobTitle: editingItem.jobTitle || '',
        employeeCode: editingItem.employeeCode || '',
        joiningDate: editingItem.joiningDate || '',
        relievingDate: editingItem.relievingDate || '',
        lastCTC: editingItem.lastCTC || 0,
        reasonForLeaving: editingItem.reasonForLeaving || '',
      };
      setHistory(prev => [...prev, newItem]);
    }
    resetForm();
  };

  const handleEdit = (item: JobHistory) => {
    setEditingItem(item);
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
        setHistory(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'number' ? parseFloat(value) || 0 : value;
    setEditingItem(prev => ({ ...prev, [name]: val }));
  };

  // FIX: Add explicit type annotation for columns and replace invalid key 'tenure' with a valid key like 'joiningDate'.
  const columns: { key: keyof JobHistory | 'actions'; header: string; render?: (item: JobHistory) => ReactNode }[] = [
    { key: 'employer', header: 'Employer' },
    { key: 'jobTitle', header: 'Job Title' },
    {
      key: 'joiningDate', header: 'Tenure', render: (item: JobHistory) => `${item.joiningDate} to ${item.relievingDate}`
    },
    {
      key: 'lastCTC', header: 'Last CTC', render: (item: JobHistory) => `$${item.lastCTC.toLocaleString()}`
    },
    { key: 'actions', header: 'Actions' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="Job History Details" />
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <LabeledInput label="Employer" name="employer" value={editingItem.employer || ''} onChange={handleChange} required />
            <LabeledInput label="Job Title" name="jobTitle" value={editingItem.jobTitle || ''} onChange={handleChange} />
            <LabeledInput label="Employee Code" name="employeeCode" value={editingItem.employeeCode || ''} onChange={handleChange} />
            <LabeledInput label="Last CTC" name="lastCTC" type="number" value={editingItem.lastCTC || ''} onChange={handleChange} />
            <LabeledInput label="Date of Joining" name="joiningDate" type="date" value={editingItem.joiningDate || ''} onChange={handleChange} />
            <LabeledInput label="Relieving Date" name="relievingDate" type="date" value={editingItem.relievingDate || ''} onChange={handleChange} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Reason for Leaving</label>
            <textarea name="reasonForLeaving" value={editingItem.reasonForLeaving || ''} onChange={handleChange} rows={2} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
          </div>
           {/* File upload placeholder */}
          <div className="flex justify-end space-x-2">
            <Button onClick={handleAddOrUpdate} variant="primary">
                {isEditing ? ICONS.edit : ICONS.plus}
                <span className="ml-2">{isEditing ? 'Update Details' : 'Add Details'}</span>
            </Button>
            <Button onClick={resetForm} variant="secondary">
                {ICONS.refresh}
                <span className="ml-2">Reset</span>
            </Button>
          </div>
        </div>
      </div>
       <div className="bg-white rounded-lg shadow-md p-6">
        <DataTable<JobHistory>
            columns={columns}
            data={history}
            actions={(item) => (
                <div className="flex space-x-2">
                    <button onClick={() => handleEdit(item)} className="text-indigo-600 hover:text-indigo-800">{ICONS.edit}</button>
                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800">{ICONS.delete}</button>
                </div>
            )}
        />
       </div>
    </div>
  );
};

export default JobHistoryView;