import React, { useState, useEffect, useRef } from 'react';
import { Expense, Employee, ExpenseCategoryItem, ExpenseStatus } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import LabeledInput from './ui/LabeledInput';
import { useAuth } from '../contexts/AuthContext';
import { ICONS } from '../constants';
import { parseReceipt } from '../services/geminiService';

interface ExpenseModalProps {
  expense: Expense | null;
  employees: Employee[];
  expenseCategories: ExpenseCategoryItem[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (expense: Expense) => void;
  isAnalyzing: boolean;
  onAnalyze: (expense: Expense) => void;
}

const ExpenseModal: React.FC<ExpenseModalProps> = ({ expense, employees, expenseCategories, isOpen, onClose, onSave, isAnalyzing, onAnalyze }) => {
  const [editedExpense, setEditedExpense] = useState<Expense | null>(expense);
  const { currentUser } = useAuth();
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditedExpense(expense);
    setReceiptImage(null);
    setIsParsing(false);
  }, [expense, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!editedExpense) return;
    const { name, value, type } = e.target;
    
    setEditedExpense({
      ...editedExpense,
      [name]: type === 'number' ? parseFloat(value) : value,
    });
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImage(reader.result as string); // This is the data URL
      };
      reader.readAsDataURL(file);
    }
  };

  const handleParseReceipt = async () => {
    if (!receiptImage) return;

    setIsParsing(true);
    const base64Data = receiptImage.split(',')[1];
    const result = await parseReceipt(base64Data);

    if (result && editedExpense) {
      setEditedExpense({
        ...editedExpense,
        amount: result.total,
        expenseDate: result.date,
        description: `[${result.vendor}] ${editedExpense.description || ''}`.trim(),
      });
      alert('Receipt data extracted successfully!');
    } else {
      alert('Could not extract data from the receipt. Please enter it manually.');
    }
    setIsParsing(false);
  };


  const handleSave = () => {
    if (editedExpense) {
      onSave(editedExpense);
    }
  };

  if (!isOpen || !editedExpense) return null;

  const isNewExpense = !expense?.id;
  const employee = employees.find(e => e.id === editedExpense.employeeId);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isNewExpense ? 'Submit Expense' : `Expense Details: ${employee?.name}`}>
      <div className="space-y-4">
        <Select
            label="Employee"
            id="employeeId"
            name="employeeId"
            value={editedExpense.employeeId}
            onChange={handleChange}
            disabled={!isNewExpense}
        >
            <option value="">-- Select Employee --</option>
            {employees.filter(e => e.status === 'Active').map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
            ))}
        </Select>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
              label="Category"
              id="category"
              name="category"
              value={editedExpense.category}
              onChange={handleChange}
          >
              {expenseCategories.map(cat => (
                  <option key={cat.id} value={cat.name}>{cat.name}</option>
              ))}
          </Select>
          <LabeledInput label="Amount ($)" id="amount" name="amount" type="number" value={editedExpense.amount} onChange={handleChange} placeholder="0.00" />
        </div>
        <LabeledInput label="Expense Date" id="expenseDate" name="expenseDate" type="date" value={editedExpense.expenseDate} onChange={handleChange} />
        <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
            <textarea id="description" name="description" value={editedExpense.description} onChange={handleChange} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm p-2"></textarea>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Receipt</label>
          <div className="mt-1">
            {!receiptImage ? (
                <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                    <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <div className="flex text-sm text-gray-600">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                        <span>Upload a file</span>
                        <input ref={fileInputRef} id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/*"/>
                        </label>
                        <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                    </div>
                </div>
            ) : (
                <div className="relative">
                    <img src={receiptImage} alt="Receipt preview" className="w-full h-auto max-h-60 object-contain rounded-md border bg-gray-100" />
                    <Button variant="danger" className="!absolute top-2 right-2 !px-2 !py-1 text-xs" onClick={() => { setReceiptImage(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}>
                        Clear
                    </Button>
                </div>
            )}
            </div>
            {receiptImage && (
            <div className="mt-2 p-3 bg-indigo-50 rounded-lg">
                <Button onClick={handleParseReceipt} disabled={isParsing}>
                {ICONS.magic}
                {isParsing ? 'Parsing...' : 'Parse Receipt with AI'}
                </Button>
            </div>
            )}
        </div>

        {!isNewExpense && (
             <Select
                label="Status"
                id="status"
                name="status"
                value={editedExpense.status}
                onChange={handleChange}
            >
                {Object.values(ExpenseStatus).map(status => (
                <option key={status} value={status}>{status}</option>
                ))}
            </Select>
        )}

        {(currentUser.userRole === 'Admin' || currentUser.userRole === 'Manager') && !isNewExpense && (
            <div className="mt-4 p-4 bg-indigo-50 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-2">AI Anomaly Detection</h4>
                <Button onClick={() => onAnalyze(editedExpense)} disabled={isAnalyzing}>
                    {ICONS.magic}
                    {isAnalyzing ? 'Analyzing...' : 'Analyze Expense'}
                </Button>
                {isAnalyzing && <div className="mt-2 text-sm text-gray-500">Thinking...</div>}
                {editedExpense.aiAnalysis && (
                    <div className={`mt-2 p-3 rounded-md text-sm ${editedExpense.aiAnalysis.flagged ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                        <p><strong>{editedExpense.aiAnalysis.flagged ? 'Flagged:' : 'OK:'}</strong> {editedExpense.aiAnalysis.reason}</p>
                    </div>
                )}
            </div>
        )}

      </div>
      <div className="mt-8 pt-4 border-t flex justify-end space-x-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={handleSave}>Save Changes</Button>
      </div>
    </Modal>
  );
};

export default ExpenseModal;