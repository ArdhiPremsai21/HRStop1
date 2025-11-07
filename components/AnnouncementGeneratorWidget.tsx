import React, { useState, useCallback } from 'react';
import { generateCompanyAnnouncement } from '../services/geminiService';
import Button from './ui/Button';
import { ICONS } from '../constants';
import LabeledInput from './ui/LabeledInput';
import Select from './ui/Select';

const AnnouncementGeneratorWidget: React.FC = () => {
  const [title, setTitle] = useState('');
  const [keyPoints, setKeyPoints] = useState('');
  const [tone, setTone] = useState('Professional');
  const [callToAction, setCallToAction] = useState('');
  const [generatedAnnouncement, setGeneratedAnnouncement] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copySuccess, setCopySuccess] = useState('');

  const handleGenerate = useCallback(async () => {
    if (!title.trim() || !keyPoints.trim()) return;
    setIsGenerating(true);
    setGeneratedAnnouncement('');
    const announcement = await generateCompanyAnnouncement(title, keyPoints, tone, callToAction);
    setGeneratedAnnouncement(announcement);
    setIsGenerating(false);
  }, [title, keyPoints, tone, callToAction]);

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedAnnouncement).then(() => {
        setCopySuccess('Copied!');
        setTimeout(() => setCopySuccess(''), 2000);
    }, () => {
        setCopySuccess('Failed to copy');
    });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <div className="flex items-center mb-4">
        <div className="p-2 bg-cyan-100 text-cyan-600 rounded-full mr-3">
          {ICONS.documents}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-700">AI Announcement Generator</h3>
          <p className="text-sm text-gray-500">Draft company-wide messages in seconds.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Form */}
        <div className="space-y-4">
          <LabeledInput label="1. Announcement Title" id="ann-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Q3 All-Hands Meeting" />
          
          <Select label="2. Desired Tone" id="ann-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
            <option>Professional</option>
            <option>Casual & Fun</option>
            <option>Formal</option>
            <option>Urgent</option>
            <option>Celebratory</option>
          </Select>
            
          <div>
            <label htmlFor="ann-key-points" className="block text-sm font-medium text-gray-700">3. Key Points (one per line)</label>
            <textarea
              id="ann-key-points"
              value={keyPoints}
              onChange={(e) => setKeyPoints(e.target.value)}
              rows={4}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm"
              placeholder="- Date: Friday, July 26th at 10 AM PST&#10;- Agenda: Review Q2 results and discuss Q3 goals&#10;- Please submit questions in advance"
            />
          </div>

          <LabeledInput label="4. Call to Action (Optional)" id="ann-cta" value={callToAction} onChange={(e) => setCallToAction(e.target.value)} placeholder="e.g., RSVP via the calendar invite" />

          <Button onClick={handleGenerate} disabled={isGenerating || !title.trim() || !keyPoints.trim()}>
            {ICONS.magic} {isGenerating ? 'Generating...' : 'Generate Announcement'}
          </Button>
        </div>

        {/* Output */}
        <div className="space-y-2">
          <label htmlFor="generated-announcement" className="block text-sm font-medium text-gray-700">5. Generated Draft</label>
          <div className="relative">
            <div
              id="generated-announcement"
              className="prose prose-sm max-w-none w-full h-80 overflow-y-auto border border-gray-300 rounded-md shadow-sm p-4 bg-gray-50"
            >
              {isGenerating ? (
                <p className="text-gray-500">Thinking...</p>
              ) : generatedAnnouncement ? (
                 <pre className="whitespace-pre-wrap font-sans bg-transparent p-0 m-0">{generatedAnnouncement}</pre>
              ) : (
                <p className="text-gray-400">Your generated announcement will appear here...</p>
              )}
            </div>
            {generatedAnnouncement && (
                <div className="absolute top-2 right-2">
                    <Button onClick={handleCopy} variant="secondary" className="!px-2 !py-1 text-xs">
                        {copySuccess || 'Copy'}
                    </Button>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementGeneratorWidget;
