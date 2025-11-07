import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Document, ChatMessage } from '../types';
import { queryAllPolicies } from '../services/geminiService';
import { ICONS } from '../constants';
import Button from './ui/Button';

interface PolicyChatbotWidgetProps {
    documents: Document[];
}

interface AIChatMessage extends ChatMessage {
    sources?: string[];
}

const PolicyChatbotWidget: React.FC<PolicyChatbotWidgetProps> = ({ documents }) => {
    const [chatHistory, setChatHistory] = useState<AIChatMessage[]>([]);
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
        
        const { answer, sources } = await queryAllPolicies(message, documents);

        setChatHistory(prev => [...prev, { sender: 'ai', text: answer, sources }]);
        setIsQuerying(false);

    }, [documents]);

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage(userMessage);
    };

    const suggestedQuestions = [
        "How many sick days do we get?",
        "What is the work from home policy?",
        "How do I submit an expense?",
    ];

    return (
        <div className="bg-white p-6 rounded-lg shadow-md h-full flex flex-col">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Company Policy AI Assistant</h3>
            <div className="flex-1 space-y-4 overflow-y-auto p-2 bg-gray-50 rounded-md border min-h-0">
                {chatHistory.length === 0 && (
                     <div className="text-center text-sm text-gray-500 pt-4">
                        <p>Ask a question about company policies, handbooks, and more.</p>
                         <div className="mt-4 flex flex-wrap justify-center gap-2">
                            {suggestedQuestions.map(q => (
                                <Button key={q} variant="secondary" className="!text-xs !px-2 !py-1" onClick={() => handleSendMessage(q)}>{q}</Button>
                            ))}
                        </div>
                    </div>
                )}
                {chatHistory.map((msg, index) => (
                    <div key={index}>
                        <div className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                            <div className={`flex flex-col w-full max-w-md leading-1.5 p-3 border-gray-200 ${msg.sender === 'ai' ? 'bg-white rounded-e-xl rounded-es-xl shadow-sm' : 'bg-indigo-100 rounded-s-xl rounded-ee-xl'}`}>
                                <p className="text-sm font-normal text-gray-900 whitespace-pre-wrap">{msg.text}</p>
                            </div>
                        </div>
                        {msg.sender === 'ai' && msg.sources && msg.sources.length > 0 && (
                            <div className="mt-2 text-xs text-gray-500 max-w-md">
                                <span className="font-semibold">Sources:</span> {msg.sources.join(', ')}
                            </div>
                        )}
                    </div>
                ))}
                {isQuerying && (
                     <div className="flex items-start gap-2.5">
                        <div className="flex flex-col w-full max-w-md leading-1.5 p-3 border-gray-200 bg-white rounded-e-xl rounded-es-xl shadow-sm">
                            <p className="text-sm font-normal text-gray-500">Searching policies...</p>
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
                        placeholder="e.g., What is our WFH policy?"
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

export default PolicyChatbotWidget;
