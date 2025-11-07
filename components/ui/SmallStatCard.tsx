
import React from 'react';

interface SmallStatCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: string;
}

const SmallStatCard: React.FC<SmallStatCardProps> = ({ icon, value, label, color }) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm flex items-center space-x-4">
      <div className={`p-3 rounded-full ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  );
};

export default SmallStatCard;
