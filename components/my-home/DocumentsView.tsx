import React, { useRef, useState } from 'react';
import { EmployeeDocument } from '../../types';
import SectionHeader from './common/SectionHeader';
import Button from '../ui/Button';
import { ICONS } from '../../constants';
import LabeledInput from '../ui/LabeledInput';

interface DocumentsViewProps {
  initialDocuments: EmployeeDocument[];
  employeeName: string;
}

const mandatoryDocs = [
  'Aadhaar',
  'PAN Card',
  'PF-Form 11',
  'PF-Nomination Form-2',
  'Gratuity-Nomination Form-F',
  'ESIC',
  'Experience Letter',
  'Bank Passbook/Cancelled Cheque',
];

const DocumentUploadRow: React.FC<{ title: string, isMandatory?: boolean }> = ({ title, isMandatory = false }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileName(e.target.files?.[0]?.name || '');
  };

  const handleUpload = () => {
    if (!fileName) {
        alert(`Please select a file for ${title}.`);
        return;
    }
    // API call to upload would go here
    console.log(`Uploading ${fileName} for ${title}`);
    alert(`Uploading ${title}... (Simulated)`);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-3 border-b">
      <div className="font-semibold text-sm text-gray-700">
        {title} {isMandatory && <span className="text-red-500">*</span>}
      </div>
      <div className="col-span-2 flex items-center space-x-2">
        <div className="relative flex-grow">
          <input
            type="text"
            readOnly
            value={fileName}
            placeholder="No file chosen"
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
        <Button onClick={handleUpload} className="bg-blue-600 text-white hover:bg-blue-700">
            {ICONS.upload}
        </Button>
      </div>
    </div>
  );
};

const DocumentsView: React.FC<DocumentsViewProps> = ({ initialDocuments, employeeName }) => {

    const [customTitle, setCustomTitle] = useState('');
    const [customDescription, setCustomDescription] = useState('');
    const [customIdNumber, setCustomIdNumber] = useState('');

    const handleCustomUpload = () => {
        if(!customTitle) {
            alert("Please provide a title for your custom document.");
            return;
        }
        alert(`Uploading custom document: ${customTitle}... (Simulated)`);
    }

  return (
    <div className="bg-white rounded-lg shadow-md">
      <SectionHeader title="My Documents" />
      <div className="p-6 space-y-8">
        <div>
            <h4 className="text-md font-semibold text-gray-800 mb-2">Standard Documents</h4>
            <div className="border rounded-md">
                {mandatoryDocs.map(doc => (
                    <DocumentUploadRow key={doc} title={doc} isMandatory={true} />
                ))}
            </div>
        </div>
        <div>
            <h4 className="text-md font-semibold text-gray-800 mb-2">Add Other Documents</h4>
             <div className="border rounded-md p-4 space-y-4">
                <LabeledInput label="Document Title" value={customTitle} onChange={e => setCustomTitle(e.target.value)} />
                <LabeledInput label="Description" value={customDescription} onChange={e => setCustomDescription(e.target.value)} />
                <LabeledInput label="Identification Number" value={customIdNumber} onChange={e => setCustomIdNumber(e.target.value)} />
                <DocumentUploadRow title="File" />
                 <div className="flex justify-end">
                    <Button onClick={handleCustomUpload}>Upload Document</Button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentsView;
