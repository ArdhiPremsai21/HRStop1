import React, { useState, ReactNode } from 'react';
import { Certification } from '../../types';
import SectionHeader from './common/SectionHeader';
import LabeledInput from '../ui/LabeledInput';
import Button from '../ui/Button';
import Select from '../ui/Select';
import DataTable from './common/DataTable';
import { ICONS } from '../../constants';

interface CertificationViewProps {
  initialCertifications: Certification[];
  employeeName: string;
}

const CertificationView: React.FC<CertificationViewProps> = ({ initialCertifications, employeeName }) => {
  const [certifications, setCertifications] = useState(initialCertifications);
  const [newItem, setNewItem] = useState<Partial<Certification>>({
    category: 'Certification',
    title: '',
    description: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setNewItem(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAdd = () => {
    if (!newItem.title) {
      alert("Document Title is required.");
      return;
    }
    const newCert: Certification = {
      id: `cert-${new Date().getTime()}`,
      category: newItem.category || 'Certification',
      title: newItem.title || '',
      description: newItem.description || '',
      uploadedBy: employeeName,
      uploadedOn: new Date().toISOString().split('T')[0],
      status: 'Pending',
    };
    setCertifications(prev => [...prev, newCert]);
    setNewItem({ category: 'Certification', title: '', description: '' });
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      setCertifications(prev => prev.filter(item => item.id !== id));
    }
  };
  
  const statusColorMap: Record<string, string> = {
    Approved: 'bg-green-100 text-green-800',
    Pending: 'bg-gray-100 text-gray-800',
  };

  // FIX: Add explicit type annotation for columns to satisfy DataTable's generic prop type.
  const columns: { key: keyof Certification | 'actions'; header: string; render?: (item: Certification) => ReactNode }[] = [
    { key: 'title', header: 'Name' },
    { key: 'category', header: 'Type' },
    { key: 'uploadedBy', header: 'Uploaded By' },
    { key: 'uploadedOn', header: 'Uploaded On' },
    { 
      key: 'status', 
      header: 'Status',
      render: (item: Certification) => (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColorMap[item.status]}`}>
            {item.status}
        </span>
      )
    },
    { key: 'actions', header: 'Actions' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="My Certification / Achievements" />
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Document Category" name="category" value={newItem.category} onChange={handleChange}>
              <option>Certification</option>
              <option>Achievement</option>
              <option>Award</option>
              <option>Other</option>
            </Select>
            <LabeledInput label="Document Title" name="title" value={newItem.title} onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea name="description" value={newItem.description} onChange={handleChange} rows={2} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
          </div>
          {/* File Upload Placeholder */}
          <div className="flex justify-end">
            <Button onClick={handleAdd} className="bg-blue-600 text-white hover:bg-blue-700">Add</Button>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-md p-6">
        <DataTable<Certification>
            columns={columns}
            data={certifications}
            actions={(item) => (
                <div className="flex space-x-2">
                    <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800">{ICONS.delete}</button>
                </div>
            )}
        />
      </div>
    </div>
  );
};

export default CertificationView;
