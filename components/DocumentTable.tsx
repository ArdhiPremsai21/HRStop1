import React from 'react';
import { Document, DocumentAcknowledgment } from '../types';
import Button from './ui/Button';
import { ICONS } from '../constants';

interface DocumentTableProps {
  documents: Document[];
  onViewDetails: (document: Document) => void;
  acknowledgments: DocumentAcknowledgment[];
  totalEmployees: number;
}

const DocumentTable: React.FC<DocumentTableProps> = ({ documents, onViewDetails, acknowledgments, totalEmployees }) => {
  return (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Document Name</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acknowledgment Status</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
            <th scope="col" className="relative px-6 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {documents.map((doc) => {
            const ackCount = acknowledgments.filter(ack => ack.documentId === doc.id).length;
            return (
              <tr key={doc.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                      <div className="p-2 bg-gray-100 rounded-md mr-4 text-gray-600">
                          {ICONS.documents}
                      </div>
                      <div>
                          <div className="text-sm font-medium text-gray-900">{doc.name}</div>
                          <div className="text-sm text-gray-500 max-w-xs truncate">{doc.description} (v{doc.version})</div>
                      </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-100 text-indigo-800">
                      {doc.category}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {doc.requiresAcknowledgment ? (
                      <div className="flex items-center">
                          <div className="w-24 bg-gray-200 rounded-full h-2.5 mr-2">
                              <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${totalEmployees > 0 ? (ackCount / totalEmployees) * 100 : 0}%` }}></div>
                          </div>
                          <span className="font-medium">{ackCount} / {totalEmployees}</span>
                      </div>
                  ) : (
                      'Not Required'
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.lastUpdated}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Button variant="secondary" onClick={() => onViewDetails(doc)}>
                    View
                  </Button>
                </td>
              </tr>
            );
        })}
        </tbody>
      </table>
    </div>
  );
};

export default DocumentTable;