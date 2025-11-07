import React from 'react';
import { useAuth } from '../contexts/AuthContext';
// FIX: Add MOCK_MY_HOME_DATA to import list to fix module member not found error.
import { MOCK_EMPLOYEES, MOCK_LEAVE_BALANCES, MOCK_LEAVE_REQUESTS, MOCK_ASSETS, MOCK_EXPENSES, MOCK_MY_HOME_DATA } from '../data/mockData';
import ProfileView from './my-home/ProfileView';
import DetailsView from './my-home/DetailsView';
import SkillsView from './my-home/SkillsView';
import DocumentsView from './my-home/DocumentsView';
import BankView from './my-home/BankView';
import JobHistoryView from './my-home/JobHistoryView';
import ReferencesView from './my-home/ReferencesView';
import EducationView from './my-home/EducationView';
import CertificationView from './my-home/CertificationView';
import FamilyView from './my-home/FamilyView';
import EmergencyView from './my-home/EmergencyView';
import ChangePasswordView from './my-home/ChangePasswordView';

interface MyHomeDashboardProps {
    activeMyHomeSubView: string;
}

const MyHomeDashboard: React.FC<MyHomeDashboardProps> = ({ activeMyHomeSubView }) => {
    const { currentUser } = useAuth();
    
    // In a real app, this would be a single API call per sub-view. For demo, we get all data.
    const employeeData = MOCK_EMPLOYEES.find(e => e.id === currentUser.id);
    const leaveBalances = MOCK_LEAVE_BALANCES.filter(b => b.employeeId === currentUser.id);
    const leaveRequests = MOCK_LEAVE_REQUESTS.filter(r => r.employeeId === currentUser.id);
    const assets = MOCK_ASSETS.filter(a => a.assignedTo === currentUser.id);
    const expenses = MOCK_EXPENSES.filter(e => e.employeeId === currentUser.id);
    const myHomeData = MOCK_MY_HOME_DATA[currentUser.id];


    if (!employeeData || !myHomeData) {
        return <div className="text-center text-red-500">Error: Could not find employee data for ID {currentUser.id}.</div>
    }

    const renderView = () => {
        switch (activeMyHomeSubView) {
            case 'profile':
                return <ProfileView 
                    employee={employeeData} 
                    allEmployees={MOCK_EMPLOYEES}
                    leaveBalances={leaveBalances}
                    leaveRequests={leaveRequests}
                    assets={assets}
                    expenses={expenses}
                />;
            case 'details':
                return <DetailsView initialDetails={myHomeData.personalDetails} />;
            case 'skills':
                return <SkillsView initialSkills={myHomeData.skills} />;
            case 'documents':
                 return <DocumentsView initialDocuments={myHomeData.documents} employeeName={currentUser.name} />;
            case 'bank':
                return <BankView initialBankDetails={myHomeData.bankDetails} />;
            case 'jobHistory':
                return <JobHistoryView initialJobHistory={myHomeData.jobHistory} />;
            case 'references':
                return <ReferencesView initialReferences={myHomeData.references} />;
            case 'education':
                return <EducationView initialEducation={myHomeData.education} />;
            case 'certification':
                 return <CertificationView initialCertifications={myHomeData.certifications} employeeName={currentUser.name} />;
            case 'family':
                return <FamilyView initialFamilyMembers={myHomeData.family} />;
            case 'emergency':
                return <EmergencyView initialContacts={myHomeData.emergencyContacts} />;
            case 'changePassword':
                return <ChangePasswordView />;
            default:
                return (
                    <div className="bg-white p-12 rounded-lg shadow-md text-center">
                        <h2 className="text-xl font-semibold text-gray-700">Content for "{activeMyHomeSubView}"</h2>
                        <p className="mt-2 text-gray-500">This section is under development and will be available soon.</p>
                    </div>
                );
        }
    }

    return (
        <div className="container mx-auto space-y-6">
            {renderView()}
        </div>
    );
};

export default MyHomeDashboard;