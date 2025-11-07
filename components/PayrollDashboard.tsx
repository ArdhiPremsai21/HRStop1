import React, { useState, useMemo, useCallback } from 'react';
import { MOCK_EMPLOYEES, MOCK_PAYROLL } from '../data/mockData';
import { Employee, Payroll, PayrollStatus } from '../types';
import PayrollTable from './PayrollTable';
import PayslipModal from './PayslipModal';
import StatCard from './StatCard';
import Input from './ui/Input';
import Button from './ui/Button';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';
import { auditPayrollRecord } from '../services/geminiService';

const PayrollDashboard: React.FC = () => {
  const [payrolls, setPayrolls] = useState<Payroll[]>(MOCK_PAYROLL);
  const [employees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<PayrollStatus | 'all'>('all');
  const [selectedPayroll, setSelectedPayroll] = useState<Payroll | null>(null);
  const [previousPayroll, setPreviousPayroll] = useState<Payroll | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const { currentUser } = useAuth();

  const userVisiblePayrolls = useMemo(() => {
    if (!currentUser) return [];
    if (['Admin', 'Super Admin'].includes(currentUser.userRole)) {
      return payrolls;
    }
    // Employees/Managers can only see their own payroll records
    return payrolls.filter(p => p.employeeId === currentUser.id);

  }, [payrolls, currentUser]);

  const stats = useMemo(() => {
    const currentPeriodPayrolls = userVisiblePayrolls.filter(p => p.payPeriodStart === '2024-07-01');
    const totalAmount = currentPeriodPayrolls.reduce((sum, p) => sum + p.netSalary, 0);
    const paidCount = currentPeriodPayrolls.filter(r => r.status === PayrollStatus.Paid).length;
    const pendingCount = userVisiblePayrolls.filter(r => r.status === PayrollStatus.Pending).length;
    return { totalAmount, paidCount, pendingCount, totalPayrolls: userVisiblePayrolls.length };
  }, [userVisiblePayrolls]);

  const filteredPayrolls = useMemo(() => {
    return userVisiblePayrolls.filter(payroll => {
      const employee = employees.find(e => e.id === payroll.employeeId);
      const matchesSearch =
        employee?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payroll.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = statusFilter === 'all' || payroll.status === statusFilter;

      return matchesSearch && matchesFilter;
    });
  }, [userVisiblePayrolls, searchTerm, statusFilter, employees]);

  const handleViewPayslip = useCallback((payroll: Payroll) => {
    // Find the previous payroll record for comparison
    const currentPeriodDate = new Date(payroll.payPeriodStart + 'T00:00:00'); // Ensure proper date parsing
    const previousPeriodDate = new Date(currentPeriodDate.getFullYear(), currentPeriodDate.getMonth() - 1, 1);
    const previousPeriodStart = previousPeriodDate.toISOString().split('T')[0];

    const prevPayroll = payrolls.find(p => p.employeeId === payroll.employeeId && p.payPeriodStart === previousPeriodStart);

    setSelectedPayroll(payroll);
    setPreviousPayroll(prevPayroll || null);
    setIsModalOpen(true);
  }, [payrolls]);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedPayroll(null);
    setPreviousPayroll(null);
  }, []);

  const handleRunAudit = useCallback(async () => {
    setIsAuditing(true);

    const currentPeriodPayrolls = payrolls.filter(p => p.payPeriodStart === '2024-07-01');
    const auditPromises = currentPeriodPayrolls.map(currentPayroll => {
        const previousPeriodDate = new Date(currentPayroll.payPeriodStart + 'T00:00:00');
        previousPeriodDate.setMonth(previousPeriodDate.getMonth() - 1);
        const previousPeriodStart = previousPeriodDate.toISOString().split('T')[0];
        
        const previousPayrollRecord = payrolls.find(p => p.employeeId === currentPayroll.employeeId && p.payPeriodStart === previousPeriodStart) || null;
        
        return auditPayrollRecord(currentPayroll, previousPayrollRecord).then(auditResult => ({
            payrollId: currentPayroll.id,
            auditResult,
        }));
    });

    const results = await Promise.all(auditPromises);
    
    setPayrolls(prevPayrolls => {
        const updatedPayrolls = [...prevPayrolls];
        results.forEach(({ payrollId, auditResult }) => {
            const index = updatedPayrolls.findIndex(p => p.id === payrollId);
            if (index !== -1) {
                updatedPayrolls[index].aiAudit = auditResult;
            }
        });
        return updatedPayrolls;
    });

    setIsAuditing(false);
    alert('AI Audit Complete. Flagged items are marked in the table.');
  }, [payrolls]);

  return (
    <div className="container mx-auto space-y-6">
      {['Admin', 'Super Admin'].includes(currentUser.userRole) && (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Payroll (July)" value={`$${stats.totalAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} icon={ICONS.payroll} color="bg-green-100 text-green-600" />
                <StatCard title="Employees Paid (July)" value={stats.paidCount} icon={ICONS.employees} color="bg-blue-100 text-blue-600" />
                <StatCard title="Pending Payrolls" value={stats.pendingCount} icon={ICONS.settings} color="bg-yellow-100 text-yellow-600" />
                <StatCard title="Total Records" value={stats.totalPayrolls} icon={ICONS.reports} color="bg-purple-100 text-purple-600" />
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="w-full md:w-1/3">
                    <Input 
                        icon={ICONS.search}
                        type="text"
                        placeholder="Search by employee name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center space-x-2">
                    <select
                        className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as PayrollStatus | 'all')}
                    >
                        <option value="all">All Statuses</option>
                        {Object.values(PayrollStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="secondary" onClick={handleRunAudit} disabled={isAuditing}>
                      {ICONS.magic}
                      <span className="ml-2">{isAuditing ? 'Auditing...' : 'Run AI Audit'}</span>
                  </Button>
                  <Button variant="primary" onClick={() => alert('Running payroll simulation...')}>
                      {ICONS.plus}
                      <span className="ml-2">Run Payroll</span>
                  </Button>
                </div>
            </div>
        </>
      )}

      <PayrollTable
        payrolls={filteredPayrolls}
        employees={employees} 
        onViewPayslip={handleViewPayslip}
      />
      
      <PayslipModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        payroll={selectedPayroll}
        previousPayroll={previousPayroll}
        employee={employees.find(e => e.id === selectedPayroll?.employeeId) || null}
      />
    </div>
  );
};

export default PayrollDashboard;