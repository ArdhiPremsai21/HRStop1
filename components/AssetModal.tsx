
import React, { useState, useEffect, useCallback } from 'react';
import { Asset, Employee, AssetStatus } from '../types';
import { generateMaintenanceSuggestion } from '../services/geminiService';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import LabeledInput from './ui/LabeledInput';
import { ICONS } from '../constants';

interface AssetModalProps {
  asset: Asset | null;
  employees: Employee[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedAsset: Asset) => void;
}

const AssetModal: React.FC<AssetModalProps> = ({ asset, employees, isOpen, onClose, onSave }) => {
  const [editedAsset, setEditedAsset] = useState<Asset | null>(asset);
  const [aiSuggestion, setAiSuggestion] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  useEffect(() => {
    setEditedAsset(asset);
    setAiSuggestion(''); // Reset suggestion when a new asset is selected
  }, [asset]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!editedAsset) return;
    setEditedAsset({
      ...editedAsset,
      [e.target.name]: e.target.value,
    });
  };

  const handleAssignmentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!editedAsset) return;
    const employeeId = e.target.value;
    setEditedAsset({
      ...editedAsset,
      assignedTo: employeeId === 'unassigned' ? undefined : employeeId,
      status: employeeId === 'unassigned' ? AssetStatus.Available : AssetStatus.Assigned,
    });
  };

  const handleSave = () => {
    if (editedAsset) {
      onSave(editedAsset);
    }
  };
  
  const handleGenerateSuggestion = useCallback(async () => {
    if (!asset?.id) return;
    setIsGenerating(true);
    setAiSuggestion('');
    const suggestion = await generateMaintenanceSuggestion(asset);
    setAiSuggestion(suggestion);
    setIsGenerating(false);
  }, [asset]);

  if (!isOpen || !editedAsset) return null;

  const isNewAsset = !asset?.id;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isNewAsset ? "Add New Asset" : `Edit Asset: ${asset?.name}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <LabeledInput label="Asset Name" id="name" name="name" value={editedAsset.name} onChange={handleChange} placeholder="e.g., MacBook Pro 16&quot;" />
          <LabeledInput label="Model" id="model" name="model" value={editedAsset.model} onChange={handleChange} placeholder="e.g., M2 Max" />
          <LabeledInput label="Serial Number" id="serialNumber" name="serialNumber" value={editedAsset.serialNumber} onChange={handleChange} placeholder="e.g., C02G8R2QJ1G5"/>
          <LabeledInput label="Purchase Date" id="purchaseDate" name="purchaseDate" type="date" value={editedAsset.purchaseDate} onChange={handleChange} />
          <LabeledInput label="Warranty End Date" id="warrantyEndDate" name="warrantyEndDate" type="date" value={editedAsset.warrantyEndDate} onChange={handleChange} />
        </div>
        <div className="space-y-4">
          <Select
            label="Assigned To"
            id="assignee"
            value={editedAsset.assignedTo || 'unassigned'}
            onChange={handleAssignmentChange}
          >
            <option value="unassigned">-- Unassigned --</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>{emp.name} ({emp.department})</option>
            ))}
          </Select>
          
          <div>
            <label htmlFor="condition" className="block text-sm font-medium text-gray-700">Condition</label>
            <textarea id="condition" name="condition" value={editedAsset.condition} onChange={handleChange} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2" placeholder="e.g., Excellent, minor scratches on casing"></textarea>
          </div>
          
          {!isNewAsset && (
            <div className="mt-6 p-4 bg-indigo-50 rounded-lg">
               <h4 className="font-semibold text-gray-800 mb-2">AI Maintenance Suggestion</h4>
               <Button onClick={handleGenerateSuggestion} disabled={isGenerating}>
                  {ICONS.magic}
                  {isGenerating ? 'Generating...' : 'Generate Suggestion'}
               </Button>
               {isGenerating && <div className="mt-2 text-sm text-gray-500">Thinking...</div>}
               {aiSuggestion && <p className="mt-2 text-sm text-gray-700 bg-white p-3 rounded">{aiSuggestion}</p>}
            </div>
          )}
        </div>
      </div>
      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>Save Changes</Button>
      </div>
    </Modal>
  );
};

export default AssetModal;