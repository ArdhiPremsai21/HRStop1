import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Employee } from '../types';
import { MOCK_EMPLOYEES } from '../data/mockData';

interface AuthContextType {
  currentUser: Employee;
  setCurrentUser: (user: Employee) => void;
  users: Employee[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Default to the Admin user on initial load
  const adminUser = MOCK_EMPLOYEES.find(e => e.userRole === 'Admin') || MOCK_EMPLOYEES[0];
  const [currentUser, setCurrentUser] = useState<Employee>(adminUser);
  const users = MOCK_EMPLOYEES;

  return (
    <AuthContext.Provider value={{ currentUser, setCurrentUser, users }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
