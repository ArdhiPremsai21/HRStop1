import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Document, DocumentCategory, DocumentTemplateType, Employee, ChatMessage, DocumentAcknowledgment } from '../types';
import { generateHrDocument, queryDocument } from '../services/geminiService';
import { useAuth } from '../contexts/AuthContext';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Select from './ui/Select';
import LabeledInput from './ui/LabeledInput';
import { ICONS } from '../constants';

interface DocumentModalProps {
  document: Document | null;
  employees: Employee[];
  companyName: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (doc: Document) => void;
  acknowledgments: DocumentAcknowledgment[];
  onRequireAcknowledgment: (documentId: string) => void;
  onAcknowledge: (documentId: string) => void;
}

const DocumentModal: React.FC<DocumentModalProps> = ({ document, employees, companyName, isOpen, onClose, onSave, acknowledgments, onRequireAcknowledgment, onAcknowledge }) => {
  const [editedDoc, setEditedDoc] = useState<Document | null>(document);
  const [activeTab, setActiveTab] = useState('generate');
  const { currentUser } = useAuth();

  // AI Generator State
  const [templateType, setTemplateType] = useState<DocumentTemplateType>(DocumentTemplateType.OfferLetter);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // AI Chat State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userQuestion, setUserQuestion] = useState('');
  const [isQueryingAI, setIsQueryingAI] = useState(false);
  const chatHistoryRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    setEditedDoc(document);
    // Reset AI state when modal opens or document changes
    if (isOpen) {
        setActiveTab(document?.id ? 'view' : 'generate');
        setGeneratedContent('');
        setCustomPrompt('');
        setSelectedEmployeeId('');
        setChatHistory([]);
        setUserQuestion('');
    }
  }, [document, isOpen]);

    useEffect(() => {
        // Scroll to bottom of chat history when it updates
        if(chatHistoryRef.current) {
            chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
        }
    }, [chatHistory])

  const handleManualChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    if (!editedDoc) return;
    setEditedDoc({ ...editedDoc, [e.target.name]: e.target.value });
  };

  const handleGenerate = useCallback(async () => {
    setIsGenerating(true);
    setGeneratedContent('Generating, please wait...');
    const selectedEmployee = employees.find(e => e.id === selectedEmployeeId);
    const content = await generateHrDocument(templateType, companyName, customPrompt, selectedEmployee);
    setGeneratedContent(content);
    setIsGenerating(false);
  }, [templateType, selectedEmployeeId, customPrompt, employees, companyName]);

  const handleAskAI = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuestion.trim() || !editedDoc?.content) return;

    const question = userQuestion;
    setChatHistory(prev => [...prev, { sender: 'user', text: question }]);
    setUserQuestion('');
    setIsQueryingAI(true);

    const answer = await queryDocument(editedDoc.content, question);

    setChatHistory(prev => [...prev, { sender: 'ai', text: answer }]);
    setIsQueryingAI(false);

  }, [userQuestion, editedDoc]);

  const handleSave = () => {
    if (activeTab === 'generate' && generatedContent) {
        const selectedEmployee = employees.find(e => e.id === selectedEmployeeId);
        const newDoc: Document = {
            id: '',
            name: selectedEmployee ? `${templateType} for ${selectedEmployee.name}` : `${templateType} - ${customPrompt.substring(0, 20)}`,
            category: DocumentCategory.Template,
            version: 'v1.0',
            lastUpdated: new Date().toISOString().split('T')[0],
            description: `AI-generated ${templateType}.`,
            content: generatedContent,
        };
        onSave(newDoc);
    } else if (activeTab === 'upload' && editedDoc) {
      onSave(editedDoc);
    }
  };

  if (!isOpen || !editedDoc) return null;

  const isNewDoc = !document?.id;
  const isPolicy = templateType === DocumentTemplateType.PolicyDocument;
  const userAcknowledgment = acknowledgments.find(ack => ack.documentId === document?.id && ack.employeeId === currentUser.id);

  const renderContent = () => {
    if (!isNewDoc) { // View existing document with AI chat
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[70vh]">
                {/* Left Column: Document Content */}
                <div className="space-y-2 overflow-y-auto flex flex-col h-full">
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">{editedDoc.name}</h3>
                     <div className="flex justify-between items-center text-xs text-gray-500 py-1">
                        <span>Category: <span className="font-medium text-indigo-600">{editedDoc.category}</span></span>
                        <span>Version: <span className="font-medium">{editedDoc.version}</span></span>
                        <span>Updated: <span className="font-medium">{editedDoc.lastUpdated}</span></span>
                    </div>
                    <div className="prose prose-sm max-w-none text-gray-700 bg-gray-50 p-4 rounded-md flex-grow">
                        <p className="whitespace-pre-wrap">{editedDoc.content}</p>
                    </div>
                     {/* ACTION BAR */}
                    {document?.requiresAcknowledgment && !userAcknowledgment && currentUser.userRole !== 'Admin' && (
                        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md flex justify-between items-center">
                            <p className="text-sm font-medium text-yellow-800">Your acknowledgment is required for this document.</p>
                            <Button onClick={() => onAcknowledge(document.id)}>Read and Acknowledge</Button>
                        </div>
                    )}
                    {document?.requiresAcknowledgment && userAcknowledgment && (
                        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md text-center">
                            <p className="text-sm font-medium text-green-800">Acknowledged by you on {new Date(userAcknowledgment.acknowledgedAt).toLocaleDateString()}</p>
                        </div>
                    )}
                </div>
                {/* Right Column: AI Chat Assistant */}
                <div className="flex flex-col bg-white border border-gray-200 rounded-lg">
                    <div className="p-4 border-b">
                        <h4 className="font-semibold text-gray-800">Ask AI about this Document</h4>
                        <p className="text-xs text-gray-500">Get instant answers from the document content.</p>
                    </div>
                    <div ref={chatHistoryRef} className="flex-1 p-4 space-y-4 overflow-y-auto">
                       {chatHistory.map((msg, index) => (
                           <div key={index} className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                               <div className={`flex flex-col w-full max-w-[320px] leading-1.5 p-3 border-gray-200 ${msg.sender === 'ai' ? 'bg-gray-100 rounded-e-xl rounded-es-xl' : 'bg-indigo-100 rounded-s-xl rounded-ee-xl'}`}>
                                   <p className="text-sm font-normal text-gray-900">{msg.text}</p>
                               </div>
                           </div>
                       ))}
                       {isQueryingAI && (
                           <div className="flex items-start gap-2.5">
                               <div className="flex flex-col w-full max-w-[320px] leading-1.5 p-3 border-gray-200 bg-gray-100 rounded-e-xl rounded-es-xl">
                                   <p className="text-sm font-normal text-gray-500">Thinking...</p>
                               </div>
                           </div>
                       )}
                    </div>
                    <form onSubmit={handleAskAI} className="p-4 border-t">
                        <div className="relative">
                            <textarea
                                value={userQuestion}
                                onChange={e => setUserQuestion(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) handleAskAI(e); }}
                                placeholder="Ask a question..."
                                rows={2}
                                className="block w-full pr-16 p-2.5 text-sm text-gray-900 bg-white rounded-lg border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                                disabled={isQueryingAI}
                            />
                            <button type="submit" className="absolute right-2.5 bottom-2.5 p-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:ring-4 focus:outline-none focus:ring-indigo-300 disabled:bg-indigo-300" disabled={isQueryingAI || !userQuestion.trim()}>
                                {ICONS.send}
                                <span className="sr-only">Send message</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        )
    }

    return (
        <div>
            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setActiveTab('generate')} className={`${activeTab === 'generate' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Generate with AI
                    </button>
                    <button onClick={() => setActiveTab('upload')} className={`${activeTab === 'upload' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                        Upload Manually
                    </button>
                </nav>
            </div>
            {/* Tab Content */}
            <div className="pt-6">
                {activeTab === 'generate' && (
                    <div className="space-y-4">
                        <Select label="Document Type" id="templateType" value={templateType} onChange={e => setTemplateType(e.target.value as DocumentTemplateType)}>
                            {Object.values(DocumentTemplateType).map(t => <option key={t} value={t}>{t}</option>)}
                        </Select>
                        
                        <Select label="Select Employee (if applicable)" id="selectedEmployeeId" value={selectedEmployeeId} onChange={e => setSelectedEmployeeId(e.target.value)} disabled={isPolicy}>
                            <option value="">-- Select Employee --</option>
                            {employees.filter(e => e.status === 'Active').map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                        </Select>

                        <div>
                            <label htmlFor="customPrompt" className="block text-sm font-medium text-gray-700">{isPolicy ? 'Policy Topic' : 'Custom Instructions / Details'}</label>
                            <textarea id="customPrompt" value={customPrompt} onChange={e => setCustomPrompt(e.target.value)} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" placeholder={isPolicy ? 'e.g., A policy for social media usage at work' : 'e.g., Include a $5,000 signing bonus.'}></textarea>
                        </div>
                        
                        <Button onClick={handleGenerate} disabled={isGenerating || (isPolicy ? !customPrompt : !selectedEmployeeId)}>
                            {ICONS.magic}
                            {isGenerating ? 'Generating...' : 'Generate Document'}
                        </Button>

                        {generatedContent && (
                             <div>
                                <h4 className="font-semibold text-gray-800 border-b pb-2 mt-4">Generated Preview</h4>
                                <div className="prose prose-sm max-w-none text-gray-700 bg-gray-50 p-4 rounded-md max-h-60 overflow-y-auto mt-2">
                                    <pre className="whitespace-pre-wrap font-sans">{generatedContent}</pre>
                                </div>
                            </div>
                        )}
                    </div>
                )}
                {activeTab === 'upload' && (
                    <div className="space-y-4">
                        <LabeledInput label="Document Name" id="name" name="name" value={editedDoc.name} onChange={handleManualChange} placeholder="e.g., Employee Handbook" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select label="Category" id="category" name="category" value={editedDoc.category} onChange={handleManualChange}>
                                {Object.values(DocumentCategory).map(cat => (<option key={cat} value={cat}>{cat}</option>))}
                            </Select>
                            <LabeledInput label="Version" id="version" name="version" value={editedDoc.version} onChange={handleManualChange} placeholder="e.g., v1.0" />
                        </div>
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea id="description" name="description" value={editedDoc.description} onChange={handleManualChange} rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
                        </div>
                        {/* Placeholder for file upload UI */}
                         <div>
                            <label className="block text-sm font-medium text-gray-700">File</label>
                            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md"><div className="space-y-1 text-center"><svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg><div className="flex text-sm text-gray-600"><label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500"><input id="file-upload" name="file-upload" type="file" className="sr-only" /></label><p className="pl-1">Click to upload</p></div></div></div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
  }

  const getSaveButtonText = () => {
      if (activeTab === 'generate') return 'Save Generated Document';
      if (activeTab === 'upload') return 'Upload Document';
      return 'Save';
  }

  const modalSizeClass = isNewDoc ? 'sm:max-w-2xl' : 'sm:max-w-6xl';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isNewDoc ? 'Create Document' : `View Document: ${document?.name}`}>
        <div className={modalSizeClass}>
            {renderContent()}
            <div className="mt-8 pt-4 border-t flex justify-between items-center">
                 <div>
                    {currentUser.userRole === 'Admin' && !document?.requiresAcknowledgment && !isNewDoc && (
                        <Button variant="secondary" onClick={() => onRequireAcknowledgment(document.id)}>Require Acknowledgment</Button>
                    )}
                 </div>
                <div className="flex space-x-2">
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    {isNewDoc && <Button variant="primary" onClick={handleSave} disabled={activeTab === 'generate' && !generatedContent}>{getSaveButtonText()}</Button>}
                    {!isNewDoc && <Button variant="primary" onClick={onClose}>Close</Button>}
                </div>
            </div>
        </div>
    </Modal>
  );
};

export default DocumentModal;