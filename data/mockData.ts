// FIX: Import 'CreditType' to resolve 'Cannot find name' error.
import { Asset, Employee, AssetStatus, EmployeeStatus, LeaveRequest, LeaveStatus, Expense, ExpenseStatus, Payroll, PayrollStatus, Document, DocumentCategory, Compensation, CompensationStatus, GeneralSettings, LeavePolicy, ExpenseCategoryItem, WorkflowInstance, WorkflowType, TaskStatus, Notification, NotificationType, PerformanceReview, ReviewStatus, Rating, DocumentAcknowledgment, AttendanceRecord, AttendanceStatus, JobOpening, Candidate, TalentStatus, CandidateStage, CompanyEvent, LeaveBalance, CompOffRequest, MyHomeData, CreditType } from '../types';

export const MOCK_GENERAL_SETTINGS: GeneralSettings = {
    companyName: 'HRStop Inc.',
};

export const MOCK_LEAVE_POLICIES: LeavePolicy[] = [
    { id: 'lp-001', name: 'Annual Leave', days: 25 },
    { id: 'lp-002', name: 'Sick Leave', days: 10 },
    { id: 'lp-003', name: 'Unpaid Leave', days: 99 },
    { id: 'lp-004', name: 'Maternity Leave', days: 90 },
    { id: 'lp-005', name: 'Paternity Leave', days: 10 },
    { id: 'lp-006', name: 'Wellness Day', days: 5 },
    { id: 'lp-007', name: 'Comp Off', days: 0 },
];

export const MOCK_EXPENSE_CATEGORIES: ExpenseCategoryItem[] = [
    { id: 'ec-001', name: 'Travel' },
    { id: 'ec-002', name: 'Meals & Entertainment' },
    { id: 'ec-003', name: 'Accommodation' },
    { id: 'ec-004', name: 'Software & Subscriptions' },
    { id: 'ec-005', name: 'Office Supplies' },
    { id: 'ec-006', name: 'Home Office Stipend' },
    { id: 'ec-007', name: 'Client Entertainment' },
    { id: 'ec-008', name: 'Other' },
];

const today = new Date();
const ninetyDaysAgo = new Date();
ninetyDaysAgo.setDate(today.getDate() - 90);

export const MOCK_EMPLOYEES: Employee[] = [
  { id: 'emp-999', name: 'Super Admin User', email: 'super@example.com', department: 'System', role: 'System Administrator', avatarUrl: 'https://picsum.photos/id/42/200/200', status: EmployeeStatus.Active, baseSalary: 250000, userRole: 'Super Admin', hireDate: '2020-01-01', employeeCode: '001', designation: 'Chief Everything Officer', phone: '+1 555 000 0000', band: 'CXO', employmentType: 'Full Time Permanent', serviceStatus: 'Confirmed', location: 'Headquarters', shift: 'Always On' },
  { id: 'emp-001', name: 'Alice Johnson', email: 'alice.j@example.com', department: 'Engineering', role: 'Frontend Developer', avatarUrl: 'https://picsum.photos/id/1027/200/200', status: EmployeeStatus.Active, baseSalary: 95000, userRole: 'Manager', hireDate: '2022-03-15', employeeCode: '401', designation: 'Senior Frontend Developer', phone: '+91 98765 43210', band: 'M03', employmentType: 'Full Time Permanent', serviceStatus: 'Confirmed', location: 'Mumbai - Andheri', shift: 'General Shift, 09:00 AM - 06:00 PM' },
  { id: 'emp-002', name: 'Bob Smith', email: 'bob.s@example.com', department: 'Engineering', role: 'Backend Developer', avatarUrl: 'https://picsum.photos/id/1005/200/200', status: EmployeeStatus.Active, baseSalary: 105000, userRole: 'Employee', managerId: 'emp-001', hireDate: new Date(today.setDate(today.getDate() - 10)).toISOString().split('T')[0], employeeCode: '402', designation: 'Backend Developer', phone: '+91 8291263322', band: 'M04', employmentType: 'Full Time Permanent', serviceStatus: 'Confirmed', location: 'Mumbai - Andheri', shift: 'UK Operations, 11:00 AM - 08:00 PM' },
  { id: 'emp-003', name: 'Charlie Brown', email: 'charlie.b@example.com', department: 'Product', role: 'Product Manager', avatarUrl: 'https://picsum.photos/id/1011/200/200', status: EmployeeStatus.OnLeave, baseSalary: 120000, userRole: 'Manager', hireDate: '2021-08-20', employeeCode: '201', designation: 'Lead Product Manager', phone: '+1 555 123 4567', band: 'M05', employmentType: 'Full Time Permanent', serviceStatus: 'Confirmed', location: 'Remote', shift: 'Flexible' },
  { id: 'emp-004', name: 'Diana Prince', email: 'diana.p@example.com', department: 'Marketing', role: 'Marketing Lead', avatarUrl: 'https://picsum.photos/id/1012/200/200', status: EmployeeStatus.Active, baseSalary: 110000, userRole: 'Manager', hireDate: '2023-01-10', employeeCode: '501', designation: 'Head of Marketing', phone: '+1 555 987 6543', band: 'M05', employmentType: 'Full Time Permanent', serviceStatus: 'Confirmed', location: 'New York', shift: 'General Shift, 09:00 AM - 06:00 PM' },
  { id: 'emp-005', name: 'Ethan Hunt', email: 'ethan.h@example.com', department: 'Sales', role: 'Sales Executive', avatarUrl: 'https://picsum.photos/id/1013/200/200', status: EmployeeStatus.Active, baseSalary: 85000, userRole: 'Employee', managerId: 'emp-004', hireDate: '2023-06-01', employeeCode: '601', designation: 'Sales Executive', phone: '+1 555 222 3333', band: 'E03', employmentType: 'Full Time Permanent', serviceStatus: 'Probation', location: 'New York', shift: 'US Shift, 09:00 AM - 06:00 PM' },
  { id: 'emp-006', name: 'Fiona Glenanne', email: 'fiona.g@example.com', department: 'HR', role: 'HR Manager', avatarUrl: 'https://picsum.photos/id/1014/200/200', status: EmployeeStatus.Active, baseSalary: 98000, userRole: 'Admin', hireDate: '2020-02-18', employeeCode: '101', designation: 'HR Manager', phone: '+1 555 444 5555', band: 'M04', employmentType: 'Full Time Permanent', serviceStatus: 'Confirmed', location: 'Mumbai - Andheri', shift: 'General Shift, 09:00 AM - 06:00 PM' },
  { id: 'emp-007', name: 'George Costanza', email: 'george.c@example.com', department: 'Finance', role: 'Accountant', avatarUrl: 'https://picsum.photos/id/1015/200/200', status: EmployeeStatus.Resigned, baseSalary: 78000, userRole: 'Employee', hireDate: '2022-11-05', employeeCode: '701', designation: 'Accountant', phone: '+1 555 666 7777', band: 'E04', employmentType: 'Full Time Permanent', serviceStatus: 'Resigned', location: 'New York', shift: 'General Shift, 09:00 AM - 06:00 PM' },
  { id: 'emp-008', name: 'Hannah Montana', email: 'hannah.m@example.com', department: 'Engineering', role: 'UI/UX Designer', avatarUrl: 'https://picsum.photos/id/1016/200/200', status: EmployeeStatus.Terminated, baseSalary: 92000, userRole: 'Employee', managerId: 'emp-003', hireDate: '2023-09-01', employeeCode: '403', designation: 'UI/UX Designer', phone: '+1 555 888 9999', band: 'E03', employmentType: 'Full Time Permanent', serviceStatus: 'Terminated', location: 'Remote', shift: 'Flexible' },
];

export const MOCK_ASSETS: Asset[] = [
  {
    id: 'asset-001',
    name: 'MacBook Pro 16"',
    model: 'M2 Max',
    serialNumber: 'C02G8R2QJ1G5',
    purchaseDate: '2023-01-15',
    warrantyEndDate: '2026-01-14',
    status: AssetStatus.Assigned,
    assignedTo: 'emp-001',
    condition: 'Excellent',
    imageUrl: 'https://picsum.photos/id/26/400/300',
  },
  {
    id: 'asset-002',
    name: 'Dell XPS 15',
    model: '9520',
    serialNumber: 'F8T9K3L',
    purchaseDate: '2023-02-20',
    warrantyEndDate: '2026-02-19',
    status: AssetStatus.Assigned,
    assignedTo: 'emp-002',
    condition: 'Good',
    imageUrl: 'https://picsum.photos/id/0/400/300',
  },
  {
    id: 'asset-003',
    name: 'iPhone 14 Pro',
    model: 'A2890',
    serialNumber: 'VMX4C2PY79',
    purchaseDate: '2023-03-10',
    warrantyEndDate: '2025-03-09',
    status: AssetStatus.Available,
    condition: 'New',
    imageUrl: 'https://picsum.photos/id/160/400/300',
  },
  {
    id: 'asset-004',
    name: 'Logitech MX Master 3S',
    model: '910-006556',
    serialNumber: '2230LZ07B2U8',
    purchaseDate: '2022-11-05',
    warrantyEndDate: '2024-11-04',
    status: AssetStatus.InRepair,
    assignedTo: 'emp-003',
    condition: 'Fair - Scroll wheel issue',
    imageUrl: 'https://picsum.photos/id/367/400/300',
  },
  {
    id: 'asset-005',
    name: 'Herman Miller Aeron',
    model: 'Size B',
    serialNumber: 'HM-AERON-B-123',
    purchaseDate: '2021-08-01',
    warrantyEndDate: '2033-07-31',
    status: AssetStatus.Assigned,
    assignedTo: 'emp-004',
    condition: 'Excellent',
    imageUrl: 'https://picsum.photos/id/431/400/300',
  },
  {
    id: 'asset-006',
    name: 'Lenovo ThinkPad X1',
    model: 'Gen 10',
    serialNumber: 'X1C10-ABCDE',
    purchaseDate: '2023-05-12',
    warrantyEndDate: '2026-05-11',
    status: AssetStatus.Available,
    condition: 'New',
    imageUrl: 'https://picsum.photos/id/2/400/300',
  },
  {
    id: 'asset-007',
    name: 'Old Dell Latitude',
    model: 'E5450',
    serialNumber: 'OLD-DELL-123',
    purchaseDate: '2018-04-11',
    warrantyEndDate: '2021-04-10',
    status: AssetStatus.Disposed,
    condition: 'Poor - Recycled',
    imageUrl: 'https://picsum.photos/id/180/400/300',
  },
];

export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
    { id: 'leave-001', employeeId: 'emp-001', leaveType: 'Annual Leave', startDate: '2024-08-01', endDate: '2024-08-05', reason: 'Family vacation.', status: LeaveStatus.Approved, appliedOn: '2024-07-10', appliedById: 'emp-001', updatedById: 'emp-006' },
    { id: 'leave-002', employeeId: 'emp-002', leaveType: 'Sick Leave', startDate: '2024-07-22', endDate: '2024-07-22', reason: 'Flu symptoms.', status: LeaveStatus.Approved, appliedOn: '2024-07-22', appliedById: 'emp-001', updatedById: 'emp-001' },
    { id: 'leave-003', employeeId: 'emp-004', leaveType: 'Annual Leave', startDate: '2024-09-10', endDate: '2024-09-15', reason: 'Personal trip.', status: LeaveStatus.Pending, appliedOn: '2024-07-20', appliedById: 'emp-004' },
    { id: 'leave-004', employeeId: 'emp-005', leaveType: 'Unpaid Leave', startDate: '2024-07-30', endDate: '2024-07-30', reason: 'Personal appointment.', status: LeaveStatus.Pending, appliedOn: '2024-07-25', appliedById: 'emp-005' },
    { id: 'leave-005', employeeId: 'emp-001', leaveType: 'Sick Leave', startDate: '2024-06-15', endDate: '2024-06-15', reason: 'Migraine.', status: LeaveStatus.Rejected, appliedOn: '2024-06-15', appliedById: 'emp-001', updatedById: 'emp-006' },
];

export const MOCK_LEAVE_BALANCES: LeaveBalance[] = [
    // emp-001 Alice
    { employeeId: 'emp-001', policyId: 'lp-001', entitled: 25, credited: 2, availed: 4, remaining: 23 }, // Annual
    { employeeId: 'emp-001', policyId: 'lp-007', entitled: 0, credited: 5, availed: 2, remaining: 3 }, // Comp Off
    // emp-002 Bob
    { employeeId: 'emp-002', policyId: 'lp-001', entitled: 25, credited: 0, availed: 0, remaining: 25 }, // Annual
    { employeeId: 'emp-002', policyId: 'lp-007', entitled: 0, credited: 2, availed: 0, remaining: 2 }, // Comp Off
     // emp-004 Diana
    { employeeId: 'emp-004', policyId: 'lp-001', entitled: 25, credited: 0, availed: 6, remaining: 19 }, // Annual
    { employeeId: 'emp-004', policyId: 'lp-007', entitled: 0, credited: 1, availed: 1, remaining: 0 }, // Comp Off
    // emp-005 Ethan
    { employeeId: 'emp-005', policyId: 'lp-001', entitled: 20, credited: 0, availed: 2, remaining: 18 }, // Annual
    { employeeId: 'emp-005', policyId: 'lp-007', entitled: 0, credited: 0, availed: 0, remaining: 0 }, // Comp Off
     // emp-006 Fiona
    { employeeId: 'emp-006', policyId: 'lp-001', entitled: 30, credited: 0, availed: 10, remaining: 20 }, // Annual
    { employeeId: 'emp-006', policyId: 'lp-007', entitled: 0, credited: 4, availed: 1, remaining: 3 }, // Comp Off
];

export const MOCK_CREDIT_TYPES: CreditType[] = ['Comp Off', 'Overtime Credit', 'Special Approval'];

export const MOCK_COMP_OFF_REQUESTS: CompOffRequest[] = [
    { id: 'co-001', employeeId: 'emp-001', creditType: 'Comp Off', startDate: '2024-07-20', endDate: '2024-07-20', isHalfDay: false, totalDays: 1, reason: 'Worked on Saturday for server maintenance', status: LeaveStatus.Approved, approvedBy: 'emp-006', requestedOn: '2024-07-21', lastUpdated: '2024-07-22' },
    { id: 'co-002', employeeId: 'emp-002', creditType: 'Overtime Credit', startDate: '2024-07-27', endDate: '2024-07-28', isHalfDay: false, totalDays: 2, reason: 'Weekend deployment support', status: LeaveStatus.Pending, requestedOn: '2024-07-29', lastUpdated: '2024-07-29' },
    { id: 'co-003', employeeId: 'emp-001', creditType: 'Comp Off', startDate: '2024-06-15', endDate: '2024-06-15', isHalfDay: true, totalDays: 0.5, reason: 'Client demo preparation on weekend morning', status: LeaveStatus.Rejected, requestedOn: '2024-06-16', lastUpdated: '2024-06-17', approvedBy: 'emp-006' },
    { id: 'co-004', employeeId: 'emp-005', creditType: 'Special Approval', startDate: '2024-08-03', endDate: '2024-08-03', isHalfDay: false, totalDays: 1, reason: 'Prepared for Sales audit over the weekend', status: LeaveStatus.Pending, requestedOn: '2024-08-04', lastUpdated: '2024-08-04' },
];


export const MOCK_EXPENSES: Expense[] = [
    { id: 'exp-001', employeeId: 'emp-001', category: 'Software & Subscriptions', amount: 29.99, expenseDate: '2024-07-15', description: 'Figma Pro Subscription', status: ExpenseStatus.Reimbursed, receiptUrl: '#' },
    { id: 'exp-002', employeeId: 'emp-002', category: 'Travel', amount: 450.75, expenseDate: '2024-07-10', description: 'Flight to Client Meeting', status: ExpenseStatus.Approved, receiptUrl: '#' },
    { id: 'exp-003', employeeId: 'emp-004', category: 'Meals & Entertainment', amount: 85.50, expenseDate: '2024-07-20', description: 'Team Lunch', status: ExpenseStatus.Pending, receiptUrl: '#' },
    { id: 'exp-004', employeeId: 'emp-005', category: 'Accommodation', amount: 320.00, expenseDate: '2024-06-25', description: 'Hotel for Sales Conference', status: ExpenseStatus.Reimbursed, receiptUrl: '#' },
    { id: 'exp-005', employeeId: 'emp-001', category: 'Office Supplies', amount: 45.20, expenseDate: '2024-07-18', description: 'New Keyboard', status: ExpenseStatus.Pending, receiptUrl: '#' },
    { id: 'exp-006', employeeId: 'emp-006', category: 'Other', amount: 150.00, expenseDate: '2024-05-30', description: 'Professional Development Course', status: ExpenseStatus.Rejected, receiptUrl: '#' },
    { 
        id: 'exp-007', 
        employeeId: 'emp-004', 
        category: 'Meals & Entertainment', 
        amount: 850.50, 
        expenseDate: '2024-07-20', 
        description: 'Client Dinner', 
        status: ExpenseStatus.Pending, 
        receiptUrl: '#', 
        aiAnalysis: { flagged: true, reason: 'Amount is significantly above average for this category.' } 
    },
];

const generatePayrollForEmployee = (employee: Employee, payPeriodStart: string, payPeriodEnd: string, status: PayrollStatus): Payroll => {
    const grossSalary = employee.baseSalary / 12; // Monthly
    const deductions = grossSalary * 0.22; // Simplified 22% deduction for taxes, etc.
    const netSalary = grossSalary - deductions;

    return {
        id: `pay-${employee.id}-${payPeriodStart.substring(0, 7)}`,
        employeeId: employee.id,
        payPeriodStart,
        payPeriodEnd,
        grossSalary,
        deductions,
        netSalary,
        status,
    };
};

export const MOCK_PAYROLL: Payroll[] = [
    generatePayrollForEmployee(MOCK_EMPLOYEES[0], '2024-07-01', '2024-07-31', PayrollStatus.Paid),
    generatePayrollForEmployee(MOCK_EMPLOYEES[1], '2024-07-01', '2024-07-31', PayrollStatus.Paid),
    generatePayrollForEmployee(MOCK_EMPLOYEES[3], '2024-07-01', '2024-07-31', PayrollStatus.Processed),
    generatePayrollForEmployee(MOCK_EMPLOYEES[4], '2024-07-01', '2024-07-31', PayrollStatus.Processed),
    generatePayrollForEmployee(MOCK_EMPLOYEES[5], '2024-07-01', '2024-07-31', PayrollStatus.Pending),
    generatePayrollForEmployee(MOCK_EMPLOYEES[0], '2024-06-01', '2024-06-30', PayrollStatus.Paid),
    generatePayrollForEmployee(MOCK_EMPLOYEES[1], '2024-06-01', '2024-06-30', PayrollStatus.Paid),
];

export const MOCK_DOCUMENTS: Document[] = [
    {
        id: 'doc-001',
        name: 'Employee Handbook',
        category: DocumentCategory.Handbook,
        version: 'v2.1',
        lastUpdated: '2024-07-01',
        description: 'The official company-wide handbook for all employees.',
        content: 'Welcome to HRStop Inc. This handbook covers our policies and procedures. Our dress code is business casual. Payday is the last business day of the month. For benefits setup, please visit the portal linked in your onboarding email.',
        requiresAcknowledgment: true,
    },
    {
        id: 'doc-002',
        name: 'Work From Home Policy',
        category: DocumentCategory.Policy,
        version: 'v1.3',
        lastUpdated: '2024-06-15',
        description: 'Guidelines and policies regarding remote work.',
        content: 'Employees may work from home up to two days per week with manager approval. All remote work must be conducted from a secure and professional environment. The head of the Engineering department is Alice Johnson.'
    },
    {
        id: 'doc-003',
        name: 'Expense Reimbursement Form',
        category: DocumentCategory.Form,
        version: 'v1.0',
        lastUpdated: '2023-11-20',
        description: 'Standard form for submitting expense claims.',
        content: 'This is a placeholder for the expense form content. Please download the official PDF.'
    },
    {
        id: 'doc-004',
        name: 'Performance Review Template',
        category: DocumentCategory.Template,
        version: 'v1.5',
        lastUpdated: '2024-05-30',
        description: 'Template for managers to conduct quarterly performance reviews.',
        content: 'This template includes sections for goals, achievements, areas for improvement, and manager feedback.'
    },
    {
        id: 'doc-005',
        name: 'IT Security Policy',
        category: DocumentCategory.Policy,
        version: 'v3.0',
        lastUpdated: '2024-07-22',
        description: 'Comprehensive policy on information security and data protection.',
        content: 'This policy covers data encryption, password requirements, acceptable use of company assets, and incident reporting procedures.'
    },
];

export const MOCK_DOCUMENT_ACKNOWLEDGMENTS: DocumentAcknowledgment[] = [
    { documentId: 'doc-001', employeeId: 'emp-001', acknowledgedAt: '2024-07-20T10:00:00Z' },
    { documentId: 'doc-001', employeeId: 'emp-003', acknowledgedAt: '2024-07-21T11:30:00Z' },
    { documentId: 'doc-001', employeeId: 'emp-004', acknowledgedAt: '2024-07-19T09:00:00Z' },
    // emp-002 and emp-005 have not acknowledged yet
    { documentId: 'doc-001', employeeId: 'emp-006', acknowledgedAt: '2024-07-18T15:00:00Z' },
];

export const MOCK_COMPENSATION: Compensation[] = [
    { id: 'comp-001', employeeId: 'emp-001', effectiveDate: '2024-01-01', baseSalary: 95000, bonus: 5000, stockOptions: '100 RSUs', reason: 'Promotion to Senior Developer', status: CompensationStatus.Approved },
    { id: 'comp-002', employeeId: 'emp-001', effectiveDate: '2023-01-01', baseSalary: 85000, bonus: 3000, stockOptions: '50 RSUs', reason: 'Initial Offer', status: CompensationStatus.Approved },
    { id: 'comp-003', employeeId: 'emp-002', effectiveDate: '2024-02-01', baseSalary: 105000, bonus: 8000, stockOptions: '150 RSUs', reason: 'Annual Review', status: CompensationStatus.Approved },
    { id: 'comp-004', employeeId: 'emp-004', effectiveDate: '2024-08-01', baseSalary: 118000, bonus: 10000, stockOptions: '200 RSUs', reason: 'Performance Incentive', status: CompensationStatus.Pending },
    { id: 'comp-005', employeeId: 'emp-005', effectiveDate: '2023-06-01', baseSalary: 85000, bonus: 10000, stockOptions: 'N/A', reason: 'Sales Commission Structure', status: CompensationStatus.Approved },
    { id: 'comp-006', employeeId: 'emp-006', effectiveDate: '2024-03-01', baseSalary: 98000, bonus: 4000, stockOptions: '50 RSUs', reason: 'Annual Review', status: CompensationStatus.Approved },
];

export const ONBOARDING_TASK_TEMPLATES = [
    'Complete and sign offer letter',
    'Fill out new hire paperwork (I-9, W-4)',
    'Set up company email and accounts',
    'Receive company hardware (laptop, phone)',
    'Attend company orientation',
    'Meet the team and direct manager',
    'Review the employee handbook',
];

export const OFFBOARDING_TASK_TEMPLATES = [
    'Submit resignation letter',
    'Conduct exit interview',
    'Return all company assets (laptop, keys, badge)',
    'Transfer knowledge and ongoing projects',
    'Final payroll processing',
    'Deactivate system accounts',
];


export const MOCK_WORKFLOWS: WorkflowInstance[] = [
    {
        id: 'wf-001',
        employeeId: 'emp-002',
        type: WorkflowType.Onboarding,
        startDate: '2024-07-20',
        tasks: [
            { id: 't-001', name: 'Complete and sign offer letter', status: TaskStatus.Done },
            { id: 't-002', name: 'Fill out new hire paperwork', status: TaskStatus.Done },
            { id: 't-003', name: 'Set up company email and accounts', status: TaskStatus.Done },
            { id: 't-004', name: 'Receive company hardware', status: TaskStatus.Todo },
            { id: 't-005', name: 'Attend company orientation', status: TaskStatus.Todo },
        ]
    },
    {
        id: 'wf-002',
        employeeId: 'emp-007',
        type: WorkflowType.Offboarding,
        startDate: '2024-06-15',
        tasks: [
            { id: 't-006', name: 'Submit resignation letter', status: TaskStatus.Done },
            { id: 't-007', name: 'Conduct exit interview', status: TaskStatus.Done },
            { id: 't-008', name: 'Return all company assets', status: TaskStatus.Done },
            { id: 't-009', name: 'Final payroll processing', status: TaskStatus.Done },
        ],
        exitInterviewNotes: "George enjoyed his team but felt his salary was not competitive with the market. He mentioned a lack of clear career progression paths for accountants. He also suggested that the company could improve its communication during project handoffs. Overall, he was positive about his time here but the new offer was too good to pass up.",
    }
];

export const MOCK_NOTIFICATIONS: Notification[] = [
    // Notifications for Admin (Fiona)
    { id: 'notif-001', userId: 'emp-006', type: NotificationType.Leave, message: 'Diana Prince has requested Annual Leave.', timestamp: '2024-07-22T09:00:00Z', read: false, linkTo: 'leave' },
    { id: 'notif-002', userId: 'emp-006', type: NotificationType.Expense, message: 'Ethan Hunt submitted a new expense claim.', timestamp: '2024-07-21T14:30:00Z', read: false, linkTo: 'expenses' },
    { id: 'notif-003', userId: 'emp-006', type: NotificationType.System, message: 'A new version of the Employee Handbook is available.', timestamp: '2024-07-20T10:00:00Z', read: true, linkTo: 'documents' },

    // Notifications for Manager (Alice)
    { id: 'notif-004', userId: 'emp-001', type: NotificationType.Leave, message: 'Bob Smith has requested Sick Leave.', timestamp: '2024-07-22T08:15:00Z', read: false, linkTo: 'leave' },
    { id: 'notif-005', userId: 'emp-001', type: NotificationType.Performance, message: 'Reminder: Complete the Q2 performance review for Bob Smith.', timestamp: '2024-07-19T11:00:00Z', read: true, linkTo: 'performance' },

    // Notifications for Employee (Bob)
    { id: 'notif-006', userId: 'emp-002', type: NotificationType.Asset, message: 'Your Dell XPS 15 has been assigned to you.', timestamp: '2024-07-20T16:00:00Z', read: true, linkTo: 'assets' },
    { id: 'notif-007', userId: 'emp-002', type: NotificationType.Document, message: 'Please acknowledge the updated Employee Handbook.', timestamp: '2024-07-20T10:05:00Z', read: false, linkTo: 'documents' },
];

export const MOCK_PERFORMANCE_REVIEWS: PerformanceReview[] = [
    { id: 'pr-001', employeeId: 'emp-002', managerId: 'emp-001', reviewCycle: 'Q2 2024', status: ReviewStatus.ManagerReview, goals: 'Lead one frontend component library initiative.' },
    { id: 'pr-002', employeeId: 'emp-005', managerId: 'emp-004', reviewCycle: 'Q2 2024', status: ReviewStatus.Completed, rating: Rating.ExceedsExpectations, managerComments: 'Ethan consistently exceeded his sales targets.', employeeComments: 'I felt well-supported this quarter.' },
    { id: 'pr-003', employeeId: 'emp-001', managerId: 'emp-006', reviewCycle: 'Q2 2024', status: ReviewStatus.EmployeeAcknowledgment, rating: Rating.MeetsExpectations, managerComments: 'Alice is a reliable team lead.', goals: 'Improve documentation for the team\'s projects.' },
];

export const MOCK_ATTENDANCE_RECORDS: AttendanceRecord[] = [
    { id: 'ar-001', employeeId: 'emp-001', date: '2024-07-22', status: AttendanceStatus.Present },
    { id: 'ar-002', employeeId: 'emp-001', date: '2024-07-19', status: AttendanceStatus.HalfDay, notes: 'Doctor appointment' },
    { id: 'ar-003', employeeId: 'emp-001', date: '2024-07-15', status: AttendanceStatus.Absent },
    { id: 'ar-004', employeeId: 'emp-002', date: '2024-07-15', status: AttendanceStatus.Present },
    { id: 'ar-005', employeeId: 'emp-004', date: '2024-07-18', status: AttendanceStatus.Present },
];


export const MOCK_JOB_OPENINGS: JobOpening[] = [
    {
        id: 'job-001',
        title: 'Senior Backend Developer',
        department: 'Engineering',
        status: TalentStatus.Open,
        description: 'We are seeking an experienced Backend Developer to join our core services team. You will be responsible for designing, building, and maintaining the APIs that power our platform.',
        responsibilities: [
            'Design and implement RESTful services and APIs.',
            'Maintain and improve database performance and scalability.',
            'Collaborate with frontend developers on feature integration.',
            'Write clean, maintainable, and well-tested code.'
        ]
    },
    {
        id: 'job-002',
        title: 'Product Marketing Manager',
        department: 'Marketing',
        status: TalentStatus.Open,
        description: 'Join our marketing team to lead the go-to-market strategy for new product features. You will be the expert on our customers, the market, and our competition.',
        responsibilities: [
            'Develop product positioning and messaging.',
            'Create compelling content for marketing campaigns.',
            'Analyze market trends and competitive landscape.',
            'Collaborate with product and sales teams.'
        ]
    },
    {
        id: 'job-003',
        title: 'Junior Accountant',
        department: 'Finance',
        status: TalentStatus.OnHold,
        description: 'This position is currently on hold. We are looking for a detail-oriented Junior Accountant to assist with our financial operations.',
        responsibilities: [ 'Assist with accounts payable and receivable.', 'Help prepare monthly financial reports.' ]
    },
];

export const MOCK_CANDIDATES: Candidate[] = [
    { id: 'cand-001', jobOpeningId: 'job-001', name: 'Zoe Miller', email: 'zoe.m@example.com', avatarUrl: 'https://picsum.photos/id/1/200/200', stage: CandidateStage.Applied, resume: 'Experienced Backend Dev with 5+ years in Python/Django. Led a team to refactor a monolithic API, improving latency by 30%. Skilled in PostgreSQL, Redis, and AWS.' },
    { id: 'cand-002', jobOpeningId: 'job-001', name: 'David Lee', email: 'david.l@example.com', avatarUrl: 'https://picsum.photos/id/2/200/200', stage: CandidateStage.Screening, resume: 'Senior Software Engineer specializing in Node.js and microservices architecture. Strong background in cloud infrastructure and CI/CD pipelines. Proficient in TypeScript and GraphQL.' },
    { id: 'cand-003', jobOpeningId: 'job-001', name: 'Grace Hall', email: 'grace.h@example.com', avatarUrl: 'https://picsum.photos/id/3/200/200', stage: CandidateStage.Interview, resume: 'Full-stack developer with a focus on backend Java/Spring Boot. Experience with both SQL and NoSQL databases. Passionate about writing clean code and TDD.' },
    { id: 'cand-004', jobOpeningId: 'job-002', name: 'Leo Chen', email: 'leo.c@example.com', avatarUrl: 'https://picsum.photos/id/4/200/200', stage: CandidateStage.Offer, resume: 'Product Marketing professional with 7 years of experience in B2B SaaS. Proven track record of successful product launches and GTM strategies. Excellent communication and content creation skills.' },
    { id: 'cand-005', jobOpeningId: 'job-002', name: 'Ivy Adams', email: 'ivy.a@example.com', avatarUrl: 'https://picsum.photos/id/5/200/200', stage: CandidateStage.Hired, resume: 'Marketing Manager with expertise in digital campaigns and market analysis. Data-driven approach to decision-making. Previously grew user base by 25% YoY.' },
    { id: 'cand-006', jobOpeningId: 'job-001', name: 'Sam Wilson', email: 'sam.w@example.com', avatarUrl: 'https://picsum.photos/id/6/200/200', stage: CandidateStage.Rejected, resume: 'Recent computer science graduate. Some internship experience with PHP. Eager to learn backend technologies.' },
];

export const MOCK_COMPANY_EVENTS: CompanyEvent[] = [
    { id: 'evt-001', name: 'Q3 Code Freeze', startDate: '2024-09-12', endDate: '2024-09-20', department: 'Engineering' },
    { id: 'evt-002', name: 'Annual Sales Conference', startDate: '2024-08-20', endDate: '2024-08-25', department: 'Sales' },
    { id: 'evt-003', name: 'Company-wide Offsite', startDate: '2024-10-05', endDate: '2024-10-07', department: 'all' },
    { id: 'evt-004', name: 'Marketing Campaign Launch', startDate: '2024-09-01', endDate: '2024-09-05', department: 'Marketing' },
];

// FIX: Add MOCK_MY_HOME_DATA export to fix import error.
export const MOCK_MY_HOME_DATA: Record<string, MyHomeData> = {
  'emp-001': {
    personalDetails: {
      title: 'Ms',
      firstName: 'Alice',
      middleName: '',
      lastName: 'Johnson',
      dob: '1990-05-15',
      pob: 'New York, USA',
      gender: 'Female',
      bloodGroup: 'O+',
      domicile: 'USA',
      citizenship: 'USA',
      religion: 'Agnostic',
      maritalStatus: 'Single',
      marriageDate: undefined,
      drivingLicence: 'D1234567',
      passportNumber: 'P9876543',
      aadhaarNumber: 'N/A',
      pan: 'ABCDE1234F',
      uan: '100987654321',
      mobile: '+91 98765 43210',
      workPhone: '',
      personalEmail: 'alice.personal@email.com',
      linkedIn: 'linkedin.com/in/alicejohnson',
      slackUser: '@alice',
      skype: 'alice.j',
      permanentAddress: '123 Main St, Anytown, USA',
      presentAddress: '456 Oak Ave, Mumbai, India',
      skills: 'React, TypeScript, GraphQL, Project Management',
      previousExperienceYears: 5,
      previousExperienceMonths: 2,
    },
    skills: [
      { id: 'skill-1', name: 'React', rating: 5, status: 'Approved' },
      { id: 'skill-2', name: 'TypeScript', rating: 4, status: 'Approved' },
      { id: 'skill-3', name: 'GraphQL', rating: 3, status: 'Pending' },
    ],
    documents: [
      { id: 'doc-emp-1', title: 'Passport', fileName: 'passport.pdf', uploadedBy: 'Alice Johnson', uploadedOn: '2022-03-10', status: 'Approved' },
      { id: 'doc-emp-2', title: 'PAN Card', fileName: 'pan.pdf', uploadedBy: 'Alice Johnson', uploadedOn: '2022-03-10', status: 'Approved' },
    ],
    bankDetails: {
      bankName: 'Global Bank Inc.',
      accountNumber: '**** **** 1234',
      ifscCode: 'GBIN000123',
      branchAddress: 'Mumbai Main Branch',
      accountType: 'Saving',
      paymentMode: 'Bank Transfer',
    },
    jobHistory: [
      { id: 'jh-1', employer: 'Tech Solutions LLC', jobTitle: 'Software Engineer', employeeCode: 'TS567', joiningDate: '2019-01-10', relievingDate: '2022-02-28', lastCTC: 75000, reasonForLeaving: 'Career growth' },
    ],
    references: [
      { id: 'ref-1', name: 'John Doe', jobTitle: 'Senior Manager', company: 'Tech Solutions LLC', email: 'john.doe@techsolutions.com', mobile: '555-0101' },
    ],
    education: [
      { id: 'edu-1', degree: 'B.S. in Computer Science', specialization: 'Software Development', college: 'State University', university: 'State University', yearOfPassing: 2018, percentage: 88 },
    ],
    certifications: [
      { id: 'cert-1', category: 'Certification', title: 'Certified React Developer', description: 'Advanced React certification from React Academy.', uploadedBy: 'Alice Johnson', uploadedOn: '2021-06-15', status: 'Approved' },
    ],
    family: [
      { id: 'fam-1', name: 'Robert Johnson', relationship: 'Father', dob: '1960-10-20', gender: 'Male', occupation: 'Retired', phone: '555-0102', address: '123 Main St, Anytown, USA', isDependent: false, includeInMedical: false, isBeneficiary: true },
    ],
    emergencyContacts: [
      { id: 'emg-1', name: 'Robert Johnson', relationship: 'Father', dob: '1960-10-20', occupation: 'Retired', phone: '555-0102', address: '123 Main St, Anytown, USA' },
    ],
  },
};

// Auto-populate for other users for demo purposes
MOCK_EMPLOYEES.forEach(emp => {
    if (!MOCK_MY_HOME_DATA[emp.id]) {
      const dataCopy = JSON.parse(JSON.stringify(MOCK_MY_HOME_DATA['emp-001']));
      dataCopy.personalDetails.firstName = emp.name.split(' ')[0];
      dataCopy.personalDetails.lastName = emp.name.split(' ')[1] || '';
      MOCK_MY_HOME_DATA[emp.id] = dataCopy;
    }
});
