import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Employee, ChatMessage, LeaveBalance, LeaveRequest, Asset, Expense } from '../../types';
import { queryMyProfile } from '../../services/geminiService';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { ICONS } from '../../constants';

interface MyHomeAIAgentProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee;
  leaveBalances: LeaveBalance[];
  leaveRequests: LeaveRequest[];
  assets: Asset[];
  expenses: Expense[];
}

const MyHomeAIAgent: React.FC<MyHomeAIAgentProps> = ({ isOpen, onClose, employee, ...rest }) => {
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userMessage, setUserMessage] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setChatHistory([]);
      setUserMessage('');
      setIsQuerying(false);
    }
  }, [isOpen]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;

    setChatHistory(prev => [...prev, { sender: 'user', text: message }]);
    setUserMessage('');
    setIsQuerying(true);

    const userContext = {
      profile: employee,
      leaveBalances: rest.leaveBalances,
      recentLeaveRequests: rest.leaveRequests.slice(0, 5), // Only include recent ones for context
      assignedAssets: rest.assets,
      recentExpenses: rest.expenses.slice(0, 5),
    };

    const aiResponse = await queryMyProfile(message, userContext);

    setChatHistory(prev => [...prev, { sender: 'ai', text: aiResponse }]);
    setIsQuerying(false);

  }, [employee, rest]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(userMessage);
  };

  const suggestedQuestions = [
    "What is my annual leave balance?",
    "What assets are assigned to me?",
    "When was my last leave request?",
    "Summarize my recent expenses.",
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="My HR Assistant">
      <div className="flex flex-col h-[60vh]">
        <div className="flex-1 p-4 space-y-4 overflow-y-auto bg-gray-50 rounded-md">
          {chatHistory.length === 0 && (
            <div className="text-center text-sm text-gray-500 pt-4">
              <p>Hi {employee.name.split(' ')[0]}! Ask me anything about your profile, leaves, assets, and more.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {suggestedQuestions.map(q => (
                  <Button key={q} variant="secondary" className="!text-xs !px-2 !py-1" onClick={() => handleSendMessage(q)}>{q}</Button>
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
              placeholder="e.g., How many sick days do I have left?"
              className="block w-full pr-16 p-2.5 text-sm text-gray-900 bg-white rounded-lg border border-gray-300 focus:ring-indigo-500 focus:border-indigo-500"
              disabled={isQuerying}
            />
            <button type="submit" className="absolute right-2.5 bottom-2.5 p-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:ring-4 focus:outline-none focus:ring-indigo-300 disabled:bg-indigo-300" disabled={isQuerying || !userMessage.trim()}>
              {ICONS.send}
              <span className="sr-only">Send message</span>
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default MyHomeAIAgent;
