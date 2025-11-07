import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { ICONS } from '../constants';
import Button from './ui/Button';

interface AnalyticsChatWidgetProps {
    chatHistory: ChatMessage[];
    isQuerying: boolean;
    onSendMessage: (message: string) => void;
}

const AnalyticsChatWidget: React.FC<AnalyticsChatWidgetProps> = ({ chatHistory, isQuerying, onSendMessage }) => {
    const [userMessage, setUserMessage] = useState('');
    const chatBottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory]);

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSendMessage(userMessage);
        setUserMessage('');
    };

    const suggestedQuestions = [
        "Summarize our current headcount.",
        "Show expense totals by category.",
        "Which department has the most active employees?",
        "Compare hires to departures."
    ];

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Ask AI Analytics</h3>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-2 bg-gray-50 rounded-md border min-h-0">
                {chatHistory.length === 0 && (
                    <div className="text-center text-sm text-gray-500 pt-4">
                        <p>Ask a question about the reports or try a suggestion.</p>
                        <div className="mt-4 flex flex-wrap justify-center gap-2">
                            {suggestedQuestions.map(q => (
                                <Button key={q} variant="secondary" className="!text-xs !px-2 !py-1" onClick={() => onSendMessage(q)}>{q}</Button>
                            ))}
                        </div>
                    </div>
                )}
                {chatHistory.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                        <div className={`flex flex-col w-full max-w-md leading-1.5 p-3 border-gray-200 ${msg.sender === 'ai' ? 'bg-white rounded-e-xl rounded-es-xl shadow-sm' : 'bg-indigo-100 rounded-s-xl rounded-ee-xl'}`}>
                            <p className="text-sm font-normal text-gray-900 whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isQuerying && (
                    <div className="flex items-start gap-2.5">
                        <div className="flex flex-col w-full max-w-md leading-1.5 p-3 border-gray-200 bg-white rounded-e-xl rounded-es-xl shadow-sm">
                            <p className="text-sm font-normal text-gray-500">Thinking...</p>
                        </div>
                    </div>
                )}
                <div ref={chatBottomRef} />
            </div>
            <form onSubmit={handleFormSubmit} className="mt-4">
                <div className="relative">
                    <input
                        value={userMessage}
                        onChange={e => setUserMessage(e.target.value)}
                        placeholder="e.g., How many people are in Engineering?"
                        className="block w-full pr-16 p-2.5 text-sm text-gray-900 bg-white rounded-lg border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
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

export default AnalyticsChatWidget;