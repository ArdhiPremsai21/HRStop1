import React, { useState, ReactNode } from 'react';
import { Reference } from '../../types';
import SectionHeader from './common/SectionHeader';
import LabeledInput from '../ui/LabeledInput';
import Button from '../ui/Button';
import DataTable from './common/DataTable';
import { ICONS } from '../../constants';

interface ReferencesViewProps {
  initialReferences: Reference[];
}

const ReferencesView: React.FC<ReferencesViewProps> = ({ initialReferences }) => {
  const [references, setReferences] = useState(initialReferences);
  const [editingItem, setEditingItem] = useState<Partial<Reference>>({});

  const isEditing = !!editingItem.id;

  const resetForm = () => {
    setEditingItem({});
  };

  const handleSave = () => {
    if (!editingItem.name || !editingItem.email || !editingItem.mobile) {
      alert('Name, Email, and Mobile are required.');
      return;
    }

    if (isEditing) {
      setReferences(prev => prev.map(ref => ref.id === editingItem.id ? (editingItem as Reference) : ref));
    } else {
      const newItem: Reference = {
        id: `ref-${new Date().getTime()}`,
        name: editingItem.name || '',
        jobTitle: editingItem.jobTitle || '',
        company: editingItem.company || '',
        email: editingItem.email || '',
        mobile: editingItem.mobile || '',
      };
      setReferences(prev => [...prev, newItem]);
    }
    resetForm();
  };
  
  const handleEdit = (item: Reference) => {
    setEditingItem(item);
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this reference?')) {
        setReferences(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditingItem(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // FIX: Add explicit type annotation for columns to satisfy DataTable's generic prop type.
  const columns: { key: keyof Reference | 'actions'; header: string; render?: (item: Reference) => ReactNode }[] = [
    { key: 'name', header: 'Name' },
    { key: 'company', header: 'Company' },
    { key: 'email', header: 'Email' },
    { key: 'mobile', header: 'Mobile' },
    { key: 'actions', header: 'Actions' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="References" />
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <LabeledInput label="Name" name="name" value={editingItem.name || ''} onChange={handleChange} required />
            <LabeledInput label="Job Title" name="jobTitle" value={editingItem.jobTitle || ''} onChange={handleChange} />
            <LabeledInput label="Company" name="company" value={editingItem.company || ''} onChange={handleChange} />
            <LabeledInput label="Email ID" name="email" type="email" value={editingItem.email || ''} onChange={handleChange} required />
            <LabeledInput label="Mobile" name="mobile" value={editingItem.mobile || ''} onChange={handleChange} required />
          </div>
          <div className="flex justify-end space-x-2">
            <Button onClick={handleSave} className="bg-blue-600 text-white hover:bg-blue-700">{isEditing ? 'Update' : 'Save'}</Button>
            {isEditing && <Button onClick={resetForm} variant="secondary">Cancel</Button>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <DataTable<Reference>
            columns={columns}
            data={references}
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

export default ReferencesView;
