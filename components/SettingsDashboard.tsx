import React, { useState } from 'react';
import { MOCK_GENERAL_SETTINGS, MOCK_LEAVE_POLICIES, MOCK_EXPENSE_CATEGORIES } from '../data/mockData';
import { GeneralSettings, LeavePolicy, ExpenseCategoryItem, Role } from '../types';
import LabeledInput from './ui/LabeledInput';
import Button from './ui/Button';
import { useAuth } from '../contexts/AuthContext';
import { ICONS } from '../constants';

interface SettingsDashboardProps {
  roles: Role[];
  setRoles: React.Dispatch<React.SetStateAction<Role[]>>;
}


const SettingsDashboard: React.FC<SettingsDashboardProps> = ({ roles, setRoles }) => {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>(MOCK_GENERAL_SETTINGS);
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicy[]>(MOCK_LEAVE_POLICIES);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategoryItem[]>(MOCK_EXPENSE_CATEGORIES);
  const [newRoleName, setNewRoleName] = useState('');

  const handleGeneralChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGeneralSettings({ ...generalSettings, [e.target.name]: e.target.value });
  };
  
  const handlePolicyChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const newPolicies = [...leavePolicies];
    const field = e.target.name as keyof LeavePolicy;
    (newPolicies[index][field] as any) = e.target.type === 'number' ? parseInt(e.target.value, 10) : e.target.value;
    setLeavePolicies(newPolicies);
  };
  
  const handleCategoryChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
      const newCategories = [...expenseCategories];
      newCategories[index].name = e.target.value;
      setExpenseCategories(newCategories);
  }

  const handleAddNewRole = () => {
    if (!newRoleName.trim()) {
      alert("Role name cannot be empty.");
      return;
    }
    if (roles.some(role => role.name.toLowerCase() === newRoleName.trim().toLowerCase())) {
      alert("A role with this name already exists.");
      return;
    }
    const newRole: Role = {
      id: `role-${new Date().getTime()}`,
      name: newRoleName.trim()
    };
    setRoles(prev => [...prev, newRole]);
    setNewRoleName('');
  };

  const handleDeleteRole = (roleId: string) => {
    // Prevent deleting default roles
    if (['role-admin', 'role-manager', 'role-employee', 'role-super-admin'].includes(roleId)) {
      alert("Cannot delete default roles.");
      return;
    }
    if (window.confirm("Are you sure you want to delete this role? This cannot be undone.")) {
      setRoles(prev => prev.filter(role => role.id !== roleId));
    }
  };


  const handleSaveChanges = (section: string) => {
      // In a real app, this would trigger an API call
      alert(`${section} settings saved successfully! (Simulated)`);
  };

  const tabs = [
    { key: 'general', name: 'General' },
    { key: 'leave', name: 'Leave Policies' },
    { key: 'expenses', name: 'Expense Categories' },
  ];

  if (['Admin', 'Super Admin'].includes(currentUser.userRole)) {
    tabs.push({ key: 'roles', name: 'Roles & Permissions' });
  }


  return (
    <div className="container mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Application Settings</h2>
        <p className="text-gray-500">Manage your organization's configuration.</p>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`${
                  activeTab === tab.key
                    ? 'border-indigo-500 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'general' && (
            <div className="max-w-md space-y-4">
              <h3 className="text-lg font-medium text-gray-900">General Company Settings</h3>
              <LabeledInput
                label="Company Name"
                id="companyName"
                name="companyName"
                value={generalSettings.companyName}
                onChange={handleGeneralChange}
              />
               <div className="pt-2">
                <Button onClick={() => handleSaveChanges('General')}>Save General Settings</Button>
              </div>
            </div>
          )}

          {activeTab === 'leave' && (
             <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Manage Leave Policies</h3>
              <div className="space-y-4">
                {leavePolicies.map((policy, index) => (
                  <div key={policy.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-md bg-gray-50 items-center">
                    <LabeledInput
                      label="Policy Name"
                      id={`policy-name-${policy.id}`}
                      name="name"
                      value={policy.name}
                      onChange={(e) => handlePolicyChange(index, e)}
                    />
                    <LabeledInput
                      label="Days Allocated"
                      id={`policy-days-${policy.id}`}
                      name="days"
                      type="number"
                      value={policy.days}
                      onChange={(e) => handlePolicyChange(index, e)}
                    />
                     <div className="pt-6">
                        <Button variant="danger" className="!px-2 !py-1 text-xs" onClick={() => alert('Delete action is disabled in demo.')}>Remove</Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={() => alert('Add action is disabled in demo.')}>Add New Policy</Button>
                <Button onClick={() => handleSaveChanges('Leave')}>Save Leave Policies</Button>
              </div>
            </div>
          )}
          
          {activeTab === 'expenses' && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Manage Expense Categories</h3>
              <div className="space-y-4">
                {expenseCategories.map((category, index) => (
                  <div key={category.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-md bg-gray-50 items-center">
                    <div className="md:col-span-2">
                        <LabeledInput
                          label="Category Name"
                          id={`category-name-${category.id}`}
                          name="name"
                          value={category.name}
                          onChange={(e) => handleCategoryChange(index, e)}
                        />
                    </div>
                     <div className="pt-6">
                        <Button variant="danger" className="!px-2 !py-1 text-xs" onClick={() => alert('Delete action is disabled in demo.')}>Remove</Button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex justify-end space-x-2">
                <Button variant="secondary" onClick={() => alert('Add action is disabled in demo.')}>Add New Category</Button>
                <Button onClick={() => handleSaveChanges('Expense')}>Save Expense Categories</Button>
              </div>
            </div>
          )}

          {activeTab === 'roles' && ['Admin', 'Super Admin'].includes(currentUser.userRole) && (
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">Manage User Roles</h3>
              <div className="space-y-4 max-w-lg">
                <div className="p-4 border rounded-lg bg-gray-50">
                    <h4 className="font-semibold text-gray-700">Add New Role</h4>
                    <div className="flex items-center space-x-2 mt-2">
                        <div className="flex-grow">
                          <LabeledInput
                              label=""
                              id="newRoleName"
                              name="newRoleName"
                              value={newRoleName}
                              onChange={(e) => setNewRoleName(e.target.value)}
                              placeholder="e.g., Intern, Contractor"
                          />
                        </div>
                        <div className="pt-6">
                            <Button onClick={handleAddNewRole}>Add Role</Button>
                        </div>
                    </div>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Existing Roles</h4>
                    <ul className="space-y-2">
                        {roles.map(role => (
                            <li key={role.id} className="flex justify-between items-center p-3 border rounded-md">
                                <span className="font-medium text-gray-800">{role.name}</span>
                                {!['Admin', 'Manager', 'Employee', 'Super Admin'].includes(role.name) ? (
                                    <button onClick={() => handleDeleteRole(role.id)} className="text-red-500 hover:text-red-700" title="Delete Role">
                                        {ICONS.delete}
                                    </button>
                                ) : (
                                    <span className="text-xs text-gray-400">Default Role</span>
                                )}
                            </li>
                        ))}
                    </ul>
                    <p className="text-xs text-gray-500 mt-4">Note: Permissions for new roles default to the 'Employee' permission set. Full permission management is a future enhancement.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsDashboard;