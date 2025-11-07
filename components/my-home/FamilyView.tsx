import React, { useState, ReactNode } from 'react';
import { FamilyMember } from '../../types';
import SectionHeader from './common/SectionHeader';
import LabeledInput from '../ui/LabeledInput';
import Button from '../ui/Button';
import Select from '../ui/Select';
import DataTable from './common/DataTable';
import { ICONS } from '../../constants';

interface FamilyViewProps {
  initialFamilyMembers: FamilyMember[];
}

const FamilyView: React.FC<FamilyViewProps> = ({ initialFamilyMembers }) => {
  const [family, setFamily] = useState(initialFamilyMembers);
  const [editingItem, setEditingItem] = useState<Partial<FamilyMember>>({
    gender: 'Male',
    isDependent: false,
    includeInMedical: false,
    isBeneficiary: false,
  });

  const isEditing = !!editingItem.id;

  const resetForm = () => {
    setEditingItem({
      gender: 'Male',
      isDependent: false,
      includeInMedical: false,
      isBeneficiary: false,
    });
  };

  const handleAddOrUpdate = () => {
    if (!editingItem.name || !editingItem.relationship) {
      alert('Name and Relationship are required.');
      return;
    }
    if (isEditing) {
      setFamily(prev => prev.map(item => item.id === editingItem.id ? (editingItem as FamilyMember) : item));
    } else {
      const newItem: FamilyMember = {
        id: `fam-${new Date().getTime()}`,
        name: editingItem.name || '',
        relationship: editingItem.relationship || '',
        dob: editingItem.dob || '',
        gender: editingItem.gender || 'Male',
        occupation: editingItem.occupation || '',
        phone: editingItem.phone || '',
        address: editingItem.address || '',
        isDependent: editingItem.isDependent || false,
        includeInMedical: editingItem.includeInMedical || false,
        isBeneficiary: editingItem.isBeneficiary || false,
      };
      setFamily(prev => [...prev, newItem]);
    }
    resetForm();
  };
  
  const handleEdit = (item: FamilyMember) => {
    setEditingItem(item);
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this family member?')) {
      setFamily(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    // @ts-ignore
    const finalValue = isCheckbox ? e.target.checked : value;
    setEditingItem(prev => ({ ...prev, [name]: finalValue }));
  };

  // FIX: Add explicit type annotation for columns to satisfy DataTable's generic prop type.
  const columns: { key: keyof FamilyMember | 'actions'; header: string; render?: (item: FamilyMember) => ReactNode }[] = [
    { key: 'name', header: 'Name' },
    { key: 'relationship', header: 'Relationship' },
    { key: 'dob', header: 'DOB' },
    { key: 'phone', header: 'Phone' },
    { key: 'actions', header: 'Actions' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="Family Details" />
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <LabeledInput label="Name" name="name" value={editingItem.name || ''} onChange={handleChange} required />
            <LabeledInput label="Relationship" name="relationship" value={editingItem.relationship || ''} onChange={handleChange} required />
            <LabeledInput label="Date of Birth" name="dob" type="date" value={editingItem.dob || ''} onChange={handleChange} />
            <Select label="Gender" name="gender" value={editingItem.gender} onChange={handleChange}>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </Select>
            <LabeledInput label="Occupation" name="occupation" value={editingItem.occupation || ''} onChange={handleChange} />
            <LabeledInput label="Phone" name="phone" value={editingItem.phone || ''} onChange={handleChange} />
          </div>
          <div>
             <label className="block text-sm font-medium text-gray-700">Address</label>
             <textarea name="address" value={editingItem.address || ''} onChange={handleChange} rows={2} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
          </div>
           <div className="flex items-center space-x-6 pt-2">
              <label className="flex items-center"><input type="checkbox" name="isDependent" checked={editingItem.isDependent} onChange={handleChange} className="h-4 w-4 rounded" /> <span className="ml-2 text-sm">Is Dependent</span></label>
              <label className="flex items-center"><input type="checkbox" name="includeInMedical" checked={editingItem.includeInMedical} onChange={handleChange} className="h-4 w-4 rounded" /> <span className="ml-2 text-sm">Include in medical policy</span></label>
              <label className="flex items-center"><input type="checkbox" name="isBeneficiary" checked={editingItem.isBeneficiary} onChange={handleChange} className="h-4 w-4 rounded" /> <span className="ml-2 text-sm">Is Authorized Beneficiary</span></label>
           </div>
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
        <DataTable<FamilyMember>
            columns={columns}
            data={family}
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

export default FamilyView;