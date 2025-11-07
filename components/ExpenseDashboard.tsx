import React, { useState, useMemo, useCallback } from 'react';
import { MOCK_EMPLOYEES, MOCK_EXPENSES, MOCK_EXPENSE_CATEGORIES } from '../data/mockData';
import { Employee, Expense, ExpenseStatus, ExpenseCategoryItem, NotificationType } from '../types';
import ExpenseTable from './ExpenseTable';
import StatCard from './StatCard';
import Input from './ui/Input';
import Button from './ui/Button';
import ExpenseModal from './ExpenseModal';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { analyzeExpense } from '../services/geminiService';

const ExpenseDashboard: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>(MOCK_EXPENSES);
  const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [expenseCategories] = useState<ExpenseCategoryItem[]>(MOCK_EXPENSE_CATEGORIES);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ExpenseStatus | 'all'>('all');
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { currentUser } = useAuth();
  const { addNotification } = useNotification();

  const userVisibleExpenses = useMemo(() => {
    if (!currentUser) return [];
    switch (currentUser.userRole) {
      case 'Super Admin':
      case 'Admin':
        return expenses;
      case 'Manager':
        const teamIds = employees.filter(e => e.managerId === currentUser.id).map(e => e.id);
        return expenses.filter(exp => exp.employeeId === currentUser.id || teamIds.includes(exp.employeeId));
      case 'Employee':
        return expenses.filter(exp => exp.employeeId === currentUser.id);
      default:
        return [];
    }
  }, [expenses, currentUser, employees]);

  const stats = useMemo(() => {
    const total = userVisibleExpenses.length;
    const pending = userVisibleExpenses.filter(r => r.status === ExpenseStatus.Pending).length;
    const approved = userVisibleExpenses.filter(r => r.status === ExpenseStatus.Approved).length;
    const totalAmount = userVisibleExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    return { total, pending, approved, totalAmount };
  }, [userVisibleExpenses]);

  const filteredExpenses = useMemo(() => {
    return userVisibleExpenses.filter(expense => {
      const employee = employees.find(e => e.id === expense.employeeId);
      const matchesSearch =
        employee?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = statusFilter === 'all' || expense.status === statusFilter;

      return matchesSearch && matchesFilter;
    });
  }, [userVisibleExpenses, searchTerm, statusFilter, employees]);

  const handleViewDetails = useCallback((expense: Expense) => {
    setSelectedExpense(expense);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedExpense(null);
  }, []);
  
  const handleAddNewExpense = useCallback(() => {
    setSelectedExpense({
      id: '', // Empty ID signifies a new request
      employeeId: currentUser.userRole === 'Employee' ? currentUser.id : '',
      category: expenseCategories.find(c => c.name === 'Other')?.name || '',
      amount: 0,
      expenseDate: new Date().toISOString().split('T')[0],
      description: '',
      status: ExpenseStatus.Pending,
    });
    setIsModalOpen(true);
  }, [expenseCategories, currentUser]);

  const handleSaveExpense = useCallback((updatedExpense: Expense) => {
    if (updatedExpense.id) { // Update existing request
      setExpenses(prev => 
        prev.map(exp => 
          exp.id === updatedExpense.id ? updatedExpense : exp
        )
      );
    } else { // Add new request
        const newExpense: Expense = {
            ...updatedExpense,
            id: `exp-${new Date().getTime()}`,
        };
        setExpenses(prev => [...prev, newExpense]);
        
        // --- Send Notification to Manager ---
        const employee = employees.find(e => e.id === newExpense.employeeId);
        if (employee && employee.managerId) {
            const manager = employees.find(e => e.id === employee.managerId);
            if (manager) {
                addNotification({
                    userId: manager.id,
                    type: NotificationType.Expense,
                    message: `${employee.name} submitted a new expense claim for $${newExpense.amount.toFixed(2)}.`,
                    linkTo: 'expenses',
                });
            }
        } else if (employee) {
            // If no manager, notify admin
            const admin = employees.find(e => e.userRole === 'Admin');
            if (admin && admin.id !== employee.id) {
                  addNotification({
                    userId: admin.id,
                    type: NotificationType.Expense,
                    message: `${employee.name} submitted a new expense claim for $${newExpense.amount.toFixed(2)}.`,
                    linkTo: 'expenses',
                });
            }
        }
    }
    handleCloseModal();
  }, [handleCloseModal, employees, addNotification]);

  const handleApprove = (expenseId: string) => {
      setExpenses(prev => prev.map(r => r.id === expenseId ? {...r, status: ExpenseStatus.Approved} : r));
  };

  const handleReject = (expenseId: string) => {
      setExpenses(prev => prev.map(r => r.id === expenseId ? {...r, status: ExpenseStatus.Rejected} : r));
  };
  
  const handleAnalyzeExpense = useCallback(async (expenseToAnalyze: Expense) => {
    setIsAnalyzing(true);
    const result = await analyzeExpense(expenseToAnalyze, expenses);
    setExpenses(prev =>
      prev.map(exp =>
        exp.id === expenseToAnalyze.id ? { ...exp, aiAnalysis: result } : exp
      )
    );
    setSelectedExpense(prev => (prev ? { ...prev, aiAnalysis: result } : null));
    setIsAnalyzing(false);
  }, [expenses]);


  return (
    <div className="container mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Claims" value={stats.total} icon={ICONS.reports} color="bg-blue-100 text-blue-600" />
        <StatCard title="Total Amount" value={`$${stats.totalAmount.toLocaleString()}`} icon={ICONS.expenses} color="bg-purple-100 text-purple-600" />
        <StatCard title="Pending" value={stats.pending} icon={ICONS.settings} color="bg-yellow-100 text-yellow-600" />
        <StatCard title="Approved" value={stats.approved} icon={ICONS.employees} color="bg-green-100 text-green-600" />
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-1/3">
            <Input 
                icon={ICONS.search}
                type="text"
                placeholder="Search by employee, category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="flex items-center space-x-2">
            <select
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ExpenseStatus | 'all')}
            >
                <option value="all">All Statuses</option>
                {Object.values(ExpenseStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                ))}
            </select>
        </div>
        <Button variant="primary" onClick={handleAddNewExpense}>
            {ICONS.plus}
            <span className="ml-2">Submit Expense</span>
        </Button>
      </div>

      <ExpenseTable 
        expenses={filteredExpenses} 
        employees={employees} 
        onViewDetails={handleViewDetails}
        onApprove={handleApprove}
        onReject={handleReject}
      />
      
      <ExpenseModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        expense={selectedExpense}
        employees={employees}
        expenseCategories={expenseCategories}
        onSave={handleSaveExpense}
        isAnalyzing={isAnalyzing}
        onAnalyze={handleAnalyzeExpense}
      />
    </div>
  );
};

export default ExpenseDashboard;