import React, { useState, useCallback } from 'react';
import { Employee } from '../types';
import { generateBragDocSummary } from '../services/geminiService';
import Button from './ui/Button';
import { ICONS } from '../constants';

interface BragDocAssistantWidgetProps {
  employee: Employee;
}

const BragDocAssistantWidget: React.FC<BragDocAssistantWidgetProps> = ({ employee }) => {
  const [bulletPoints, setBulletPoints] = useState('');
  const [generatedSummary, setGeneratedSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');

  const handleGenerate = useCallback(async () => {
    if (!bulletPoints.trim()) return;
    setIsGenerating(true);
    setGeneratedSummary('');
    const summary = await generateBragDocSummary(bulletPoints, employee);
    setGeneratedSummary(summary);
    setIsGenerating(false);
  }, [bulletPoints, employee]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedSummary).then(() => {
        setCopySuccess('Copied!');
        setTimeout(() => setCopySuccess(''), 2000);
    }, () => {
        setCopySuccess('Failed to copy');
    });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-purple-100 text-purple-600 rounded-full mr-3">
          {ICONS.magic}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-700">My Brag Document Assistant</h3>
          <p className="text-sm text-gray-500">Turn your wins into a powerful self-assessment.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-2">
          <label htmlFor="bullet-points" className="block text-sm font-medium text-gray-700">1. List your accomplishments</label>
          <textarea
            id="bullet-points"
            value={bulletPoints}
            onChange={(e) => setBulletPoints(e.target.value)}
            rows={8}
            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="- Launched the new dashboard feature&#10;- Mentored the new intern&#10;- Refactored the authentication module"
          />
          <Button onClick={handleGenerate} disabled={isGenerating || !bulletPoints.trim()}>
            {ICONS.magic} {isGenerating ? 'Drafting...' : 'Draft My Summary'}
          </Button>
        </div>

        {/* Output */}
        <div className="space-y-2">
          <label htmlFor="generated-summary" className="block text-sm font-medium text-gray-700">2. Your AI-drafted summary</label>
          <div className="relative">
            <textarea
              id="generated-summary"
              readOnly
              value={isGenerating ? 'Thinking...' : generatedSummary}
              rows={8}
              className="block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm bg-gray-50 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Your professional summary will appear here..."
            />
            {generatedSummary && (
                <div className="absolute top-2 right-2">
                    <Button onClick={handleCopy} variant="secondary" className="!px-2 !py-1 text-xs">
                        {copySuccess || 'Copy'}
                    </Button>
                </div>
            )}
          </div>
          <p className="text-xs text-gray-500">Review, edit, and copy this summary into your official performance review.</p>
        </div>
      </div>
    </div>
  );
};

export default BragDocAssistantWidget;
