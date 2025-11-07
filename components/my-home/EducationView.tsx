import React, { useState, ReactNode } from 'react';
import { Education } from '../../types';
import SectionHeader from './common/SectionHeader';
import LabeledInput from '../ui/LabeledInput';
import Button from '../ui/Button';
import DataTable from './common/DataTable';
import { ICONS } from '../../constants';

interface EducationViewProps {
  initialEducation: Education[];
}

const EducationView: React.FC<EducationViewProps> = ({ initialEducation }) => {
  const [educationList, setEducationList] = useState(initialEducation);
  const [editingItem, setEditingItem] = useState<Partial<Education>>({});

  const isEditing = !!editingItem.id;

  const resetForm = () => {
    setEditingItem({});
  };

  const handleAddOrUpdate = () => {
    if (!editingItem.degree || !editingItem.college) {
      alert('Degree and College/School are required.');
      return;
    }
    if (isEditing) {
      setEducationList(prev => prev.map(item => item.id === editingItem.id ? (editingItem as Education) : item));
    } else {
      const newItem: Education = {
        id: `edu-${new Date().getTime()}`,
        degree: editingItem.degree || '',
        specialization: editingItem.specialization || '',
        college: editingItem.college || '',
        university: editingItem.university || '',
        yearOfPassing: editingItem.yearOfPassing || new Date().getFullYear(),
        percentage: editingItem.percentage || 0,
      };
      setEducationList(prev => [...prev, newItem]);
    }
    resetForm();
  };
  
  const handleEdit = (item: Education) => {
    setEditingItem(item);
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setEducationList(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'number' ? parseFloat(value) || 0 : value;
    setEditingItem(prev => ({ ...prev, [name]: val }));
  };

  // FIX: Add explicit type annotation for columns to satisfy DataTable's generic prop type.
  const columns: { key: keyof Education | 'actions'; header: string; render?: (item: Education) => ReactNode }[] = [
    { key: 'degree', header: 'Degree' },
    { key: 'college', header: 'College/School' },
    { key: 'yearOfPassing', header: 'Year' },
    { key: 'percentage', header: 'Percentage/GPA' },
    { key: 'actions', header: 'Actions' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="Educational Details" />
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <LabeledInput label="Degree" name="degree" value={editingItem.degree || ''} onChange={handleChange} required />
            <LabeledInput label="Specialization" name="specialization" value={editingItem.specialization || ''} onChange={handleChange} />
            <LabeledInput label="College/School" name="college" value={editingItem.college || ''} onChange={handleChange} required />
            <LabeledInput label="University" name="university" value={editingItem.university || ''} onChange={handleChange} />
            <LabeledInput label="Year of Passing" name="yearOfPassing" type="number" value={editingItem.yearOfPassing || ''} onChange={handleChange} />
            <LabeledInput label="Percentage/GPA" name="percentage" type="number" value={editingItem.percentage || ''} onChange={handleChange} />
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
        <DataTable<Education>
            columns={columns}
            data={educationList}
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

export default EducationView;