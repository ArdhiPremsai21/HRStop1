import React from 'react';

interface QuickStatProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: string;
  onClick?: () => void;
}

const QuickStat: React.FC<QuickStatProps> = ({ icon, value, label, color, onClick }) => {
  const isClickable = !!onClick;

  const content = (
    <>
      <div className={`p-3 rounded-full ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </>
  );
  
  if (isClickable) {
    return (
      <button 
        onClick={onClick} 
        className="flex items-center space-x-3 p-3 text-left w-full rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500 transition-colors"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="flex items-center space-x-3 p-3">
      {content}
    </div>
  );
};

export default QuickStat;