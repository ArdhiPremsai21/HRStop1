import React from 'react';
import Button from './ui/Button';

interface ReportWidgetProps {
  title: string;
  children: React.ReactNode;
}

const ReportWidget: React.FC<ReportWidgetProps> = ({ title, children }) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
        <div className="flex space-x-2">
            <Button variant="secondary" className="!px-2 !py-1 text-xs" onClick={() => alert('Exporting to CSV...')}>Export CSV</Button>
            <Button variant="secondary" className="!px-2 !py-1 text-xs" onClick={() => alert('Exporting to PDF...')}>Export PDF</Button>
        </div>
      </div>
      <div className="h-64">{children}</div>
    </div>
  );
};

export default ReportWidget;