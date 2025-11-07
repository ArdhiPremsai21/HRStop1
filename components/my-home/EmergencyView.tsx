import React, { useState, ReactNode } from 'react';
import { EmergencyContact } from '../../types';
import SectionHeader from './common/SectionHeader';
import LabeledInput from '../ui/LabeledInput';
import Button from '../ui/Button';
import DataTable from './common/DataTable';
import { ICONS } from '../../constants';

interface EmergencyViewProps {
  initialContacts: EmergencyContact[];
}

const EmergencyView: React.FC<EmergencyViewProps> = ({ initialContacts }) => {
  const [contacts, setContacts] = useState(initialContacts);
  const [editingItem, setEditingItem] = useState<Partial<EmergencyContact>>({});

  const isEditing = !!editingItem.id;

  const resetForm = () => {
    setEditingItem({});
  };

  const handleAddOrUpdate = () => {
    if (!editingItem.name || !editingItem.relationship || !editingItem.phone) {
      alert('Name, Relationship, and Phone are required.');
      return;
    }
    if (isEditing) {
      setContacts(prev => prev.map(item => item.id === editingItem.id ? (editingItem as EmergencyContact) : item));
    } else {
      const newItem: EmergencyContact = {
        id: `emg-${new Date().getTime()}`,
        name: editingItem.name || '',
        relationship: editingItem.relationship || '',
        dob: editingItem.dob || '',
        occupation: editingItem.occupation || '',
        phone: editingItem.phone || '',
        address: editingItem.address || '',
      };
      setContacts(prev => [...prev, newItem]);
    }
    resetForm();
  };

  const handleEdit = (item: EmergencyContact) => {
    setEditingItem(item);
  };
  
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this contact?')) {
      setContacts(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEditingItem(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // FIX: Add explicit type annotation for columns to satisfy DataTable's generic prop type.
  const columns: { key: keyof EmergencyContact | 'actions'; header: string; render?: (item: EmergencyContact) => ReactNode }[] = [
    { key: 'name', header: 'Name' },
    { key: 'relationship', header: 'Relationship' },
    { key: 'phone', header: 'Phone' },
    { key: 'address', header: 'Address' },
    { key: 'actions', header: 'Actions' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md">
        <SectionHeader title="Emergency Contact Details" />
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <LabeledInput label="Name" name="name" value={editingItem.name || ''} onChange={handleChange} required />
            <LabeledInput label="Relationship" name="relationship" value={editingItem.relationship || ''} onChange={handleChange} required />
            <LabeledInput label="Date of Birth" name="dob" type="date" value={editingItem.dob || ''} onChange={handleChange} />
            <LabeledInput label="Occupation" name="occupation" value={editingItem.occupation || ''} onChange={handleChange} />
            <LabeledInput label="Phone" name="phone" value={editingItem.phone || ''} onChange={handleChange} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Address</label>
            <textarea name="address" value={editingItem.address || ''} onChange={handleChange} rows={2} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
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
        <DataTable<EmergencyContact>
            columns={columns}
            data={contacts}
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

export default EmergencyView;