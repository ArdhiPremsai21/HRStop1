import React, { useState } from 'react';
import { Skill } from '../../types';
import SectionHeader from './common/SectionHeader';
import Button from '../ui/Button';
import StarRating from './common/StarRating';
import { ICONS } from '../../constants';

interface SkillsViewProps {
  initialSkills: Skill[];
}

const SkillsView: React.FC<SkillsViewProps> = ({ initialSkills }) => {
  const [skills, setSkills] = useState(initialSkills);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillRating, setNewSkillRating] = useState(0);

  const handleAddSkill = () => {
    if (!newSkillName.trim() || newSkillRating === 0) {
      alert("Please enter a skill name and provide a rating.");
      return;
    }
    const newSkill: Skill = {
      id: `skill-${new Date().getTime()}`,
      name: newSkillName.trim(),
      rating: newSkillRating,
      status: 'Pending',
    };
    setSkills(prev => [...prev, newSkill]);
    setNewSkillName('');
    setNewSkillRating(0);
  };

  const handleRemoveSkill = (id: string) => {
    setSkills(prev => prev.filter(skill => skill.id !== id));
  };

  const handleRatingChange = (id: string, rating: number) => {
    setSkills(prev =>
      prev.map(skill => (skill.id === id ? { ...skill, rating } : skill))
    );
  };

  const handleSave = () => {
    // API call to POST/PUT /api/employee/{id}/skills would go here
    console.log("Saving skills:", skills);
    alert("Skills saved successfully! (Simulated)");
  };
  
  const statusColorMap: Record<string, string> = {
    Approved: 'bg-green-100 text-green-800',
    Pending: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      <SectionHeader title="My Skills" />
      <div className="p-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Skill</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {skills.map(skill => (
                <tr key={skill.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{skill.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <StarRating rating={skill.rating} onRatingChange={(r) => handleRatingChange(skill.id, r)} />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColorMap[skill.status]}`}>
                      {skill.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button onClick={() => handleRemoveSkill(skill.id)} className="text-red-500 hover:text-red-700">
                      {ICONS.delete}
                    </button>
                  </td>
                </tr>
              ))}
              {/* New Skill Row */}
              <tr className="bg-gray-50">
                <td className="px-6 py-4">
                  <input
                    type="text"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="Enter new skill..."
                    className="block w-full border-gray-300 rounded-md shadow-sm sm:text-sm p-2"
                  />
                </td>
                <td className="px-6 py-4">
                  <StarRating rating={newSkillRating} onRatingChange={setNewSkillRating} />
                </td>
                <td className="px-6 py-4">
                  <Button onClick={handleAddSkill} className="bg-blue-600 hover:bg-blue-700 text-white">Add</Button>
                </td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={handleSave}>Save Skills</Button>
        </div>
      </div>
    </div>
  );
};

export default SkillsView;
