import React, { useState, useMemo, useCallback } from 'react';
import { MOCK_EMPLOYEES, MOCK_COMPENSATION } from '../data/mockData';
import { Employee, Compensation, CompensationStatus, EmployeeStatus } from '../types';
import CompensationTable from './CompensationTable';
import StatCard from './StatCard';
import Input from './ui/Input';
import Button from './ui/Button';
import CompensationModal from './CompensationModal';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';

const CompensationDashboard: React.FC = () => {
  const [compensations, setCompensations] = useState<Compensation[]>(MOCK_COMPENSATION);
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CompensationStatus | 'all'>('all');
  const [selectedComp, setSelectedComp] = useState<Compensation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { currentUser } = useAuth();

  const userVisibleCompensations = useMemo(() => {
    if (!currentUser) return [];
     switch (currentUser.userRole) {
      case 'Super Admin':
      case 'Admin':
        return compensations;
      case 'Manager':
        const teamIds = employees.filter(e => e.managerId === currentUser.id).map(e => e.id);
        return compensations.filter(c => c.employeeId === currentUser.id || teamIds.includes(c.employeeId));
      case 'Employee':
        return compensations.filter(c => c.employeeId === currentUser.id);
      default:
        return [];
    }
  }, [compensations, currentUser, employees]);

  const stats = useMemo(() => {
    const total = userVisibleCompensations.length;
    const pending = userVisibleCompensations.filter(c => c.status === CompensationStatus.Pending).length;
    // Avg Salary stat should be admin/manager only and should reflect the visible employees
    let visibleEmployeesForAvgSalary: Employee[] = [];
    if (currentUser) {
        if(['Admin', 'Super Admin'].includes(currentUser.userRole)) {
            visibleEmployeesForAvgSalary = employees.filter(e => e.status === EmployeeStatus.Active);
        } else if (currentUser.userRole === 'Manager') {
            visibleEmployeesForAvgSalary = employees.filter(e => e.status === EmployeeStatus.Active && (e.id === currentUser.id || e.managerId === currentUser.id));
        }
    }
    const avgSalary = visibleEmployeesForAvgSalary.reduce((sum, e) => sum + e.baseSalary, 0) / (visibleEmployeesForAvgSalary.length || 1);
    return { total, pending, avgSalary };
  }, [userVisibleCompensations, employees, currentUser]);

  const filteredCompensations = useMemo(() => {
    const sorted = [...userVisibleCompensations].sort((a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime());
    return sorted.filter(comp => {
      const employee = employees.find(e => e.id === comp.employeeId);
      const matchesSearch =
        employee?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        comp.reason.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = statusFilter === 'all' || comp.status === statusFilter;

      return matchesSearch && matchesFilter;
    });
  }, [userVisibleCompensations, searchTerm, statusFilter, employees]);

  const handleViewDetails = useCallback((comp: Compensation) => {
    setSelectedComp(comp);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedComp(null);
  }, []);
  
  const handleAddNew = useCallback(() => {
    setSelectedComp({
      id: '',
      employeeId: '',
      effectiveDate: new Date().toISOString().split('T')[0],
      baseSalary: 0,
      bonus: 0,
      stockOptions: '',
      reason: '',
      status: CompensationStatus.Pending,
    });
    setIsModalOpen(true);
  }, []);

  const handleSave = useCallback((updatedComp: Compensation) => {
    if (updatedComp.id) { // Update existing
      setCompensations(prev => 
        prev.map(c => c.id === updatedComp.id ? updatedComp : c)
      );
    } else { // Add new
        const newComp: Compensation = {
            ...updatedComp,
            id: `comp-${new Date().getTime()}`,
        };
        setCompensations(prev => [newComp, ...prev]);
    }
    // If the new comp is approved, update the employee's main salary record
    if(updatedComp.status === CompensationStatus.Approved) {
        setEmployees(prev => prev.map(e => e.id === updatedComp.employeeId ? {...e, baseSalary: updatedComp.baseSalary} : e))
    }
    handleCloseModal();
  }, [handleCloseModal]);
  
  const handleApprove = (id: string) => {
      let compToApprove: Compensation | undefined;
      setCompensations(prev => prev.map(c => {
          if (c.id === id) {
              compToApprove = {...c, status: CompensationStatus.Approved};
              return compToApprove;
          }
          return c;
      }));
      if (compToApprove) {
        setEmployees(prev => prev.map(e => e.id === compToApprove!.employeeId ? {...e, baseSalary: compToApprove!.baseSalary} : e));
      }
  };

  const handleReject = (id: string) => {
      setCompensations(prev => prev.map(c => c.id === id ? {...c, status: CompensationStatus.Rejected} : c));
  };


  return (
    <div className="container mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revisions" value={stats.total} icon={ICONS.reports} color="bg-blue-100 text-blue-600" />
        {['Admin', 'Super Admin'].includes(currentUser.userRole) && <StatCard title="Pending Approvals" value={stats.pending} icon={ICONS.settings} color="bg-yellow-100 text-yellow-600" />}
        {(['Admin', 'Super Admin', 'Manager'].includes(currentUser.userRole)) && <StatCard title="Avg. Base Salary" value={`$${stats.avgSalary.toLocaleString(undefined, {maximumFractionDigits: 0})}`} icon={ICONS.payroll} color="bg-green-100 text-green-600" />}
      </div>

       {['Admin', 'Super Admin'].includes(currentUser.userRole) && (
            <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="w-full md:w-1/3">
                    <Input 
                        icon={ICONS.search}
                        type="text"
                        placeholder="Search by employee or reason..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center space-x-2">
                    <select
                        className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as CompensationStatus | 'all')}
                    >
                        <option value="all">All Statuses</option>
                        {Object.values(CompensationStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>
                <Button variant="primary" onClick={handleAddNew}>
                    {ICONS.plus}
                    <span className="ml-2">Add Revision</span>
                </Button>
            </div>
       )}

      <CompensationTable 
        compensations={filteredCompensations} 
        employees={employees} 
        onViewDetails={handleViewDetails}
        onApprove={handleApprove}
        onReject={handleReject}
      />
      
      <CompensationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        compensation={selectedComp}
        employees={employees}
        onSave={handleSave}
      />
    </div>
  );
};

export default CompensationDashboard;