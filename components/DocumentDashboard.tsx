import React, { useState, useMemo, useCallback } from 'react';
import { MOCK_DOCUMENTS, MOCK_EMPLOYEES, MOCK_GENERAL_SETTINGS, MOCK_DOCUMENT_ACKNOWLEDGMENTS } from '../data/mockData';
import { Document, DocumentCategory, Employee, GeneralSettings, DocumentAcknowledgment, EmployeeStatus } from '../types';
import DocumentTable from './DocumentTable';
import StatCard from './StatCard';
import Input from './ui/Input';
import Button from './ui/Button';
import DocumentModal from './DocumentModal';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import AnnouncementGeneratorWidget from './AnnouncementGeneratorWidget';

const DocumentDashboard: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>(MOCK_DOCUMENTS);
  const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [generalSettings] = useState<GeneralSettings>(MOCK_GENERAL_SETTINGS);
  const [acknowledgments, setAcknowledgments] = useState<DocumentAcknowledgment[]>(MOCK_DOCUMENT_ACKNOWLEDGMENTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<DocumentCategory | 'all'>('all');
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { currentUser } = useAuth();


  const stats = useMemo(() => {
    const total = documents.length;
    const policies = documents.filter(d => d.category === DocumentCategory.Policy).length;
    const templates = documents.filter(d => d.category === DocumentCategory.Template).length;
    const forms = documents.filter(d => d.category === DocumentCategory.Form).length;
    return { total, policies, templates, forms };
  }, [documents]);

  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      const matchesSearch =
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = categoryFilter === 'all' || doc.category === categoryFilter;

      return matchesSearch && matchesFilter;
    });
  }, [documents, searchTerm, categoryFilter]);

  const handleViewDetails = useCallback((doc: Document) => {
    setSelectedDoc(doc);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedDoc(null);
  }, []);
  
  const handleCreateNew = useCallback(() => {
    setSelectedDoc({
      id: '',
      name: '',
      category: DocumentCategory.Policy,
      version: 'v1.0',
      lastUpdated: new Date().toISOString().split('T')[0],
      description: '',
      content: 'Placeholder content for the new document.'
    });
    setIsModalOpen(true);
  }, []);

  const handleSaveDoc = useCallback((updatedDoc: Document) => {
    if (updatedDoc.id) { // This modal is view-only for existing, so we only handle new ones
      // setDocuments(prev => prev.map(doc => doc.id === updatedDoc.id ? updatedDoc : doc));
    } else { // Add new doc
        const newDoc: Document = {
            ...updatedDoc,
            id: `doc-${new Date().getTime()}`,
        };
        setDocuments(prev => [newDoc, ...prev]);
    }
    handleCloseModal();
  }, [handleCloseModal]);
  
  const handleRequireAcknowledgment = useCallback((documentId: string) => {
    setDocuments(prev => prev.map(doc => doc.id === documentId ? { ...doc, requiresAcknowledgment: true } : doc));
    alert(`Acknowledgment is now required for this document. All active employees will be notified (simulation).`);
    handleCloseModal();
  }, [handleCloseModal]);
  
  const handleAcknowledgeDocument = useCallback((documentId: string) => {
    const newAck: DocumentAcknowledgment = {
      documentId,
      employeeId: currentUser.id,
      acknowledgedAt: new Date().toISOString(),
    };
    setAcknowledgments(prev => [...prev, newAck]);
  }, [currentUser.id]);


  return (
    <div className="container mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Documents" value={stats.total} icon={ICONS.documents} color="bg-blue-100 text-blue-600" />
        <StatCard title="Policies" value={stats.policies} icon={ICONS.reports} color="bg-indigo-100 text-indigo-600" />
        <StatCard title="Templates" value={stats.templates} icon={ICONS.magic} color="bg-purple-100 text-purple-600" />
        <StatCard title="Forms" value={stats.forms} icon={ICONS.leave} color="bg-green-100 text-green-600" />
      </div>

      {(currentUser.userRole === 'Admin' || currentUser.userRole === 'Manager') && (
        <AnnouncementGeneratorWidget />
      )}

      <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-1/3">
            <Input 
                icon={ICONS.search}
                type="text"
                placeholder="Search by document name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="flex items-center space-x-2">
            <select
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as DocumentCategory | 'all')}
            >
                <option value="all">All Categories</option>
                {Object.values(DocumentCategory).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                ))}
            </select>
        </div>
        {currentUser.userRole === 'Admin' && (
            <Button variant="primary" onClick={handleCreateNew}>
                {ICONS.plus}
                <span className="ml-2">Create Document</span>
            </Button>
        )}
      </div>

      <DocumentTable 
        documents={filteredDocuments}
        onViewDetails={handleViewDetails}
        acknowledgments={acknowledgments}
        totalEmployees={employees.filter(e => e.status === EmployeeStatus.Active || e.status === EmployeeStatus.OnLeave).length}
      />
      
      <DocumentModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        document={selectedDoc}
        onSave={handleSaveDoc}
        employees={employees}
        companyName={generalSettings.companyName}
        acknowledgments={acknowledgments}
        onRequireAcknowledgment={handleRequireAcknowledgment}
        onAcknowledge={handleAcknowledgeDocument}
      />
    </div>
  );
};

export default DocumentDashboard;