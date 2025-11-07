import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Employee, Document, AIChatMessage } from '../types';
import { queryOnboardingBuddy } from '../services/geminiService';
import { ICONS } from '../constants';
import Button from './ui/Button';

interface OnboardingBuddyWidgetProps {
    newHire: Employee;
    manager?: Employee;
    documents: Document[];
    employees: Employee[];
}

const OnboardingBuddyWidget: React.FC<OnboardingBuddyWidgetProps> = ({ newHire, manager, documents, employees }) => {
    const welcomeMessage = `Hi ${newHire.name.split(' ')[0]}! 👋 I'm Buddy, your personal onboarding assistant. Welcome to the ${newHire.department} team! I'm here to help you get settled in. Feel free to ask me anything about company policies, benefits, or who's who. What's on your mind?`;
    
    const [chatHistory, setChatHistory] = useState<AIChatMessage[]>([{ sender: 'ai', text: welcomeMessage, sources: []}]);
    const [userMessage, setUserMessage] = useState('');
    const [isQuerying, setIsQuerying] = useState(false);
    const chatBottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory]);

    const handleSendMessage = useCallback(async (message: string) => {
        if (!message.trim()) return;

        setChatHistory(prev => [...prev, { sender: 'user', text: message }]);
        setUserMessage('');
        setIsQuerying(true);
        
        const { answer, sources } = await queryOnboardingBuddy(message, newHire, manager, documents, employees);

        setChatHistory(prev => [...prev, { sender: 'ai', text: answer, sources }]);
        setIsQuerying(false);

    }, [newHire, manager, documents, employees]);

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(userMessage);
    };

    const suggestedQuestions = [
        "What's the dress code?",
        "When is payday?",
        "How do I set up my benefits?",
    ];

    return (
        <div className="bg-white p-6 rounded-lg shadow-md h-full flex flex-col">
            <div className="flex items-center mb-4">
                <div className="p-2 bg-teal-100 text-teal-600 rounded-full mr-3">
                   {ICONS.buddy}
                </div>
                <div>
                    <h3 className="text-lg font-semibold text-gray-700">Your Onboarding Buddy</h3>
                    <p className="text-sm text-gray-500">Here to help you get started!</p>
                </div>
            </div>
            
            <div className="flex-1 space-y-4 overflow-y-auto p-2 bg-gray-50 rounded-md border min-h-0">
                {chatHistory.map((msg, index) => (
                    <div key={index}>
                        <div className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                            <div className={`flex flex-col w-full max-w-md leading-1.5 p-3 border-gray-200 ${msg.sender === 'ai' ? 'bg-white rounded-e-xl rounded-es-xl shadow-sm' : 'bg-indigo-100 rounded-s-xl rounded-ee-xl'}`}>
                                <p className="text-sm font-normal text-gray-900 whitespace-pre-wrap">{msg.text}</p>
                            </div>
                        </div>
                        {msg.sender === 'ai' && msg.sources && msg.sources.length > 0 && (
                            <div className="mt-2 text-xs text-gray-500 max-w-md">
                                <span className="font-semibold">Source:</span> {msg.sources.join(', ')}
                            </div>
                        )}
                    </div>
                ))}
                {isQuerying && (
                     <div className="flex items-start gap-2.5">
                        <div className="flex flex-col w-full max-w-md leading-1.5 p-3 border-gray-200 bg-white rounded-e-xl rounded-es-xl shadow-sm">
                            <p className="text-sm font-normal text-gray-500">Let me check on that for you...</p>
                        </div>
                    </div>
                )}
                <div ref={chatBottomRef} />
            </div>
             <div className="py-2 flex flex-wrap justify-start gap-2">
                {suggestedQuestions.map(q => (
                    <Button key={q} variant="secondary" className="!text-xs !px-2 !py-1" onClick={() => handleSendMessage(q)}>{q}</Button>
                ))}
            </div>
             <form onSubmit={handleFormSubmit} className="mt-2">
                <div className="relative">
                    <input
                        value={userMessage}
                        onChange={e => setUserMessage(e.target.value)}
                        placeholder="Ask me anything..."
                        className="block w-full pr-12 p-2.5 text-sm text-gray-900 bg-white rounded-lg border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
                        disabled={isQuerying}
                    />
                    <button type="submit" className="absolute right-2.5 bottom-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:ring-4 focus:outline-none focus:ring-indigo-300 disabled:bg-indigo-300 p-1.5" disabled={isQuerying || !userMessage.trim()}>
                        {ICONS.send}
                        <span className="sr-only">Send message</span>
                    </button>
                </div>
            </form>
        </div>
    );
};

export default OnboardingBuddyWidget;