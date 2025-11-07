import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Employee, EmployeeStatus, Role } from '../types';
import EmployeeTable from './EmployeeTable';
import StatCard from './StatCard';
import Input from './ui/Input';
import Button from './ui/Button';
import EmployeeModal from './EmployeeModal';
import { ICONS } from '../constants';
import { useAuth } from '../contexts/AuthContext';

interface EmployeeDashboardProps {
  roles: Role[];
}

const API_URL = 'http://localhost:3001/api';

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ roles }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<EmployeeStatus | 'all'>('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { currentUser } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEmployees = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`${API_URL}/employees`);
        const data = await res.json();
        setEmployees(data);
      } catch (error) {
        console.error("Failed to fetch employees:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEmployees();
  }, []);

  const userVisibleEmployees = useMemo(() => {
    if (!currentUser) return [];
    switch (currentUser.userRole) {
      case 'Super Admin':
      case 'Admin':
        return employees;
      case 'Manager':
        // Show manager and their direct reports
        return employees.filter(e => e.id === currentUser.id || e.managerId === currentUser.id);
      case 'Employee':
        // Employees only see themselves
        return employees.filter(e => e.id === currentUser.id);
      default:
        return [];
    }
  }, [employees, currentUser]);

  const stats = useMemo(() => {
    const total = userVisibleEmployees.length;
    const active = userVisibleEmployees.filter(e => e.status === EmployeeStatus.Active).length;
    const onLeave = userVisibleEmployees.filter(e => e.status === EmployeeStatus.OnLeave).length;
    const resigned = userVisibleEmployees.filter(e => e.status === EmployeeStatus.Resigned).length;
    return { total, active, onLeave, resigned };
  }, [userVisibleEmployees]);

  const filteredEmployees = useMemo(() => {
    return userVisibleEmployees.filter(employee => {
      const matchesSearch =
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.role.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = statusFilter === 'all' || employee.status === statusFilter;

      return matchesSearch && matchesFilter;
    });
  }, [userVisibleEmployees, searchTerm, statusFilter]);

  const handleViewDetails = useCallback((employee: Employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
  }, []);
  
  const handleAddNewEmployee = useCallback(() => {
    setSelectedEmployee({
      id: '', // Empty ID signifies a new employee
      name: '',
      email: '',
      department: '',
      role: '',
      avatarUrl: `https://picsum.photos/seed/${Math.random()}/200/200`, // random avatar
      status: EmployeeStatus.Active,
      baseSalary: 0,
      userRole: 'Employee',
      hireDate: new Date().toISOString().split('T')[0],
      employeeCode: '',
      designation: '',
      phone: '',
      band: '',
      employmentType: 'Full Time Permanent',
      serviceStatus: 'Probation',
      location: '',
      shift: '',
    });
    setIsModalOpen(true);
  }, []);

  const handleSaveEmployee = useCallback(async (employeeToSave: Employee) => {
    // This is a simplified save. A full implementation would use PUT/POST like in AssetDashboard.
    if (employeeToSave.id) { // Update existing employee
      setEmployees(prevEmployees => 
        prevEmployees.map(employee => 
          employee.id === employeeToSave.id ? employeeToSave : employee
        )
      );
    } else { // Add new employee
        const newEmployee: Employee = {
            ...employeeToSave,
            id: `emp-${new Date().getTime()}`, // Generate a simple unique ID
        };
        setEmployees(prevEmployees => [...prevEmployees, newEmployee]);
    }
    handleCloseModal();
  }, [handleCloseModal, setEmployees]);
  
  if (isLoading) {
    return <div>Loading employees...</div>
  }

  return (
    <div className="container mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Employees" value={stats.total} icon={ICONS.employees} color="bg-blue-100 text-blue-600" />
        <StatCard title="Active" value={stats.active} icon={ICONS.employees} color="bg-cyan-100 text-cyan-600" />
        <StatCard title="On Leave" value={stats.onLeave} icon={ICONS.assets} color="bg-purple-100 text-purple-600" />
        <StatCard title="Resigned/Term." value={`${stats.resigned}/${userVisibleEmployees.filter(e => e.status === EmployeeStatus.Terminated).length}`} icon={ICONS.settings} color="bg-red-100 text-red-600" />
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="w-full md:w-1/3">
            <Input 
                icon={ICONS.search}
                type="text"
                placeholder="Search by name, email, role..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="flex items-center space-x-2">
            <select
                className="block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as EmployeeStatus | 'all')}
            >
                <option value="all">All Statuses</option>
                {Object.values(EmployeeStatus).map(status => (
                    <option key={status} value={status}>{status}</option>
                ))}
            </select>
        </div>
        {['Admin', 'Super Admin'].includes(currentUser.userRole) && (
          <Button variant="primary" onClick={handleAddNewEmployee}>
              {ICONS.plus}
              <span className="ml-2">Add Employee</span>
          </Button>
        )}
      </div>

      <EmployeeTable employees={filteredEmployees} onViewDetails={handleViewDetails} />
      
      <EmployeeModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        employee={selectedEmployee}
        onSave={handleSaveEmployee}
        roles={roles}
      />
    </div>
  );
};

export default EmployeeDashboard;