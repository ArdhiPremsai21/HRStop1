import React from 'react';

interface SectionHeaderProps {
  title: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title }) => {
  return (
    <div className="bg-gray-50 border-b rounded-t-lg px-6 py-4">
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    </div>
  );
};

export default SectionHeader;