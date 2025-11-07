import React, { useState, useRef } from 'react';
import { BankDetails } from '../../types';
import SectionHeader from './common/SectionHeader';
import LabeledInput from '../ui/LabeledInput';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { ICONS } from '../../constants';

interface BankViewProps {
  initialBankDetails: BankDetails;
}

const BankView: React.FC<BankViewProps> = ({ initialBankDetails }) => {
  const [details, setDetails] = useState(initialBankDetails);
  const [fileName, setFileName] = useState(initialBankDetails.documentFileName || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setDetails(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      // In a real app, you'd handle the file object itself
    }
  };

  const handleUpdate = () => {
    if (!details.bankName || !details.accountNumber) {
      alert("Bank Name and Account Number are required.");
      return;
    }
    const finalDetails = { ...details, documentFileName: fileName };
    // API call to PUT /api/employee/{id}/bank would go here
    console.log("Updating bank details:", finalDetails);
    alert("Bank details updated successfully! (Simulated)");
  };

  return (
    <div className="bg-white rounded-lg shadow-md max-w-4xl mx-auto">
      <SectionHeader title="Bank Account Details" />
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LabeledInput label="Bank Name" name="bankName" value={details.bankName} onChange={handleChange} required />
          <LabeledInput label="Account Number" name="accountNumber" value={details.accountNumber} onChange={handleChange} required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <LabeledInput label="IFSC Code" name="ifscCode" value={details.ifscCode} onChange={handleChange} />
            <LabeledInput label="Branch Address" name="branchAddress" value={details.branchAddress} onChange={handleChange} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select label="Account Type" name="accountType" value={details.accountType} onChange={handleChange}>
            <option>Saving</option>
            <option>Current</option>
          </Select>
          <Select label="Payment Mode" name="paymentMode" value={details.paymentMode} onChange={handleChange}>
            <option>Bank Transfer</option>
            <option>Cheque</option>
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Bank Document</label>
          <div className="mt-1 flex items-center space-x-2">
            <div className="relative flex-grow">
              <input
                type="text"
                readOnly
                value={fileName}
                placeholder="Upload cancelled cheque or passbook copy"
                className="w-full bg-gray-100 border-gray-300 rounded-md shadow-sm sm:text-sm p-2"
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
            <Button onClick={() => fileInputRef.current?.click()} variant="secondary">Browse</Button>
          </div>
        </div>
        <div className="pt-4 flex justify-end">
          <Button onClick={handleUpdate} className="bg-blue-600 hover:bg-blue-700 text-white">Update Details</Button>
        </div>
      </div>
    </div>
  );
};

export default BankView;
