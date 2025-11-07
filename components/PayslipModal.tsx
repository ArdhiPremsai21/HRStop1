import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Payroll, Employee, ChatMessage } from '../types';
import { queryPayslip } from '../services/geminiService';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { ICONS } from '../constants';

interface PayslipModalProps {
  payroll: Payroll | null;
  previousPayroll: Payroll | null;
  employee: Employee | null;
  isOpen: boolean;
  onClose: () => void;
}

const PayslipModal: React.FC<PayslipModalProps> = ({ payroll, previousPayroll, employee, isOpen, onClose }) => {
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
    if (!message.trim() || !payroll) return;

    setChatHistory(prev => [...prev, { sender: 'user', text: message }]);
    setUserMessage('');
    setIsQuerying(true);

    const aiResponse = await queryPayslip(payroll, previousPayroll, message);
    
    setChatHistory(prev => [...prev, { sender: 'ai', text: aiResponse }]);
    setIsQuerying(false);

  }, [payroll, previousPayroll]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(userMessage);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  if (!isOpen || !payroll || !employee) return null;
  
  const suggestedQuestions = [
      "Explain my deductions.",
      "Compare this to last month.",
      "Why is my net pay different?",
      "What is my gross salary?",
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Payslip for ${employee.name}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payslip Details */}
        <div className="bg-gray-50 p-6 rounded-lg border">
          <div className="flex justify-between items-start pb-4 border-b">
            <div>
              <h1 className="text-2xl font-bold text-indigo-600">HRStop</h1>
              <p className="text-sm text-gray-500">123 Corporate Lane, Business City, 54321</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-700 text-right">Payslip</h2>
              <p className="text-sm text-gray-500 text-right">Pay Period: {payroll.payPeriodStart} to {payroll.payPeriodEnd}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 py-4 border-b">
              <div>
                  <p className="font-semibold text-gray-800">{employee.name}</p>
                  <p className="text-sm text-gray-500">{employee.role}</p>
                  <p className="text-sm text-gray-500">{employee.department} Department</p>
              </div>
               <div>
                  <p className="text-sm text-gray-500"><span className="font-medium text-gray-600">Employee ID:</span> {employee.id}</p>
                  <p className="text-sm text-gray-500"><span className="font-medium text-gray-600">Email:</span> {employee.email}</p>
               </div>
          </div>
          <div className="grid grid-cols-2 gap-8 py-4">
              <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Earnings</h4>
                  <div className="flex justify-between text-sm">
                      <p>Gross Salary</p>
                      <p className="font-mono">{formatCurrency(payroll.grossSalary)}</p>
                  </div>
                  <div className="flex justify-between text-sm font-semibold mt-4 pt-2 border-t">
                      <p>Total Earnings</p>
                      <p className="font-mono">{formatCurrency(payroll.grossSalary)}</p>
                  </div>
              </div>
               <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Deductions</h4>
                  <div className="flex justify-between text-sm">
                      <p>Taxes &amp; Contributions</p>
                      <p className="font-mono">{formatCurrency(payroll.deductions)}</p>
                  </div>
                  <div className="flex justify-between text-sm font-semibold mt-4 pt-2 border-t">
                      <p>Total Deductions</p>
                      <p className="font-mono">{formatCurrency(payroll.deductions)}</p>
                  </div>
              </div>
          </div>
          <div className="bg-indigo-100 p-4 rounded-md mt-4 flex justify-between items-center">
              <h3 className="text-lg font-bold text-indigo-800">NET PAY</h3>
              <p className="text-2xl font-bold text-indigo-800 font-mono">{formatCurrency(payroll.netSalary)}</p>
          </div>
        </div>

        {/* AI Chat Assistant */}
        <div className="flex flex-col bg-white border border-gray-200 rounded-lg max-h-[70vh]">
            <div className="p-4 border-b">
                <h4 className="font-semibold text-gray-800">Ask AI About This Payslip</h4>
                <p className="text-xs text-gray-500">Get instant, personalized explanations.</p>
            </div>
            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
               {chatHistory.length === 0 && (
                   <div className="text-center text-sm text-gray-500">
                       <p>Ask a question or try one of the suggestions below.</p>
                       <div className="mt-4 flex flex-wrap justify-center gap-2">
                           {suggestedQuestions.map(q => (
                               <Button key={q} variant="secondary" className="!text-xs !px-2 !py-1" onClick={() => handleSendMessage(q)}>{q}</Button>
                           ))}
                       </div>
                   </div>
               )}
               {chatHistory.map((msg, index) => (
                   <div key={index} className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                       <div className={`flex flex-col w-full max-w-md leading-1.5 p-3 border-gray-200 ${msg.sender === 'ai' ? 'bg-gray-100 rounded-e-xl rounded-es-xl' : 'bg-indigo-100 rounded-s-xl rounded-ee-xl'}`}>
                           <p className="text-sm font-normal text-gray-900 whitespace-pre-wrap">{msg.text}</p>
                       </div>
                   </div>
               ))}
               {isQuerying && (
                   <div className="flex items-start gap-2.5">
                       <div className="flex flex-col w-full max-w-md leading-1.5 p-3 border-gray-200 bg-gray-100 rounded-e-xl rounded-es-xl">
                           <p className="text-sm font-normal text-gray-500">Thinking...</p>
                       </div>
                   </div>
               )}
               <div ref={chatBottomRef} />
            </div>
            <form onSubmit={handleFormSubmit} className="p-4 border-t">
                <div className="relative">
                    <input
                        value={userMessage}
                        onChange={e => setUserMessage(e.target.value)}
                        placeholder="e.g., Why did my deductions change?"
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
      </div>
      <div className="mt-6 pt-4 border-t flex justify-end">
        <Button variant="primary" onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
};

export default PayslipModal;