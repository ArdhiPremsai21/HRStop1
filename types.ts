export enum AssetStatus {
  Available = 'Available',
  Assigned = 'Assigned',
  InRepair = 'In Repair',
  Disposed = 'Disposed',
}

export enum EmployeeStatus {
  Active = 'Active',
  OnLeave = 'On Leave',
  Resigned = 'Resigned',
  Terminated = 'Terminated',
}

export enum LeaveStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    Rejected = 'Rejected',
}

export enum ExpenseStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    Rejected = 'Rejected',
    Reimbursed = 'Reimbursed',
}

export enum PayrollStatus {
    Pending = 'Pending',
    Processed = 'Processed',
    Paid = 'Paid',
}

export enum DocumentCategory {
    Policy = 'Policy',
    Handbook = 'Handbook',
    Template = 'Template',
    Form = 'Form',
}

export enum CompensationStatus {
    Pending = 'Pending',
    Approved = 'Approved',
    // FIX: Add 'Rejected' status to allow rejecting compensation changes.
    Rejected = 'Rejected',
}

export enum DocumentTemplateType {
  OfferLetter = 'Offer Letter',
  PromotionLetter = 'Promotion Letter',
  TerminationLetter = 'Termination Letter',
  PolicyDocument = 'Policy Document',
}

export enum WorkflowType {
  Onboarding = 'Onboarding',
  Offboarding = 'Offboarding',
}

export enum TaskStatus {
    Todo = 'To Do',
    Done = 'Done',
}

export enum NotificationType {
    Leave = 'Leave',
    Expense = 'Expense',
    System = 'System',
    Asset = 'Asset',
    Payroll = 'Payroll',
    Performance = 'Performance',
    Document = 'Document',
    Talent = 'Talent',
}

export enum ReviewStatus {
  NotStarted = 'Not Started',
  ManagerReview = 'Manager Review',
  EmployeeAcknowledgment = 'Employee Acknowledgment',
  Completed = 'Completed',
}

export enum Rating {
  NeedsImprovement = 'Needs Improvement',
  MeetsExpectations = 'Meets Expectations',
  ExceedsExpectations = 'Exceeds Expectations',
  Outstanding = 'Outstanding',
}

export enum AttendanceStatus {
    Present = 'Present',
    Absent = 'Absent',
    HalfDay = 'Half Day',
    OnLeave = 'On Leave',
}

export enum TalentStatus {
    Open = 'Open',
    Closed = 'Closed',
    OnHold = 'On Hold',
}

export enum CandidateStage {
    Applied = 'Applied',
    Screening = 'Screening',
    Interview = 'Interview',
    Offer = 'Offer',
    Hired = 'Hired',
    Rejected = 'Rejected',
}

export interface Role {
  id: string;
  name: string;
}

export interface Asset {
  id: string;
  name: string;
  model: string;
  serialNumber: string;
  purchaseDate: string;
  warrantyEndDate: string;
  status: AssetStatus;
  assignedTo?: string; // Employee ID
  condition: string;
  imageUrl: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  avatarUrl: string;
  status: EmployeeStatus;
  baseSalary: number;
  userRole: string;
  managerId?: string;
  hireDate: string; // YYYY-MM-DD
  // New fields for My Home
  employeeCode: string;
  designation: string;
  phone: string;
  band: string;
  employmentType: string;
  serviceStatus: string;
  location: string;
  shift: string;
}

export interface LeaveRequest {
    id: string;
    employeeId: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    reason: string;
    status: LeaveStatus;
    appliedOn: string;
    appliedById: string;
    updatedById?: string;
}

export type CreditType = 'Comp Off' | 'Overtime Credit' | 'Special Approval';

export interface CompOffRequest {
    id: string;
    employeeId: string;
    creditType: CreditType;
    startDate: string; 
    endDate: string;
    isHalfDay: boolean;
    totalDays: number;
    reason: string;
    status: LeaveStatus; 
    approvedBy?: string; // Manager ID
    requestedOn: string;
    lastUpdated: string;
}

export interface Expense {
    id: string;
    employeeId: string;
    category: string;
    amount: number;
    expenseDate: string;
    description: string;
    receiptUrl?: string;
    status: ExpenseStatus;
    aiAnalysis?: { flagged: boolean; reason: string; };
}

export interface Payroll {
    id: string;
    employeeId: string;
    payPeriodStart: string;
    payPeriodEnd: string;
    grossSalary: number;
    deductions: number;
    netSalary: number;
    status: PayrollStatus;
    aiAudit?: { flagged: boolean; reason: string; };
}

export interface Document {
    id: string;
    name: string;
    category: DocumentCategory;
    version: string;
    lastUpdated: string;
    content: string; // For this demo, content is just a string
    description: string;
    requiresAcknowledgment?: boolean;
}

export interface Compensation {
    id: string;
    employeeId: string;
    effectiveDate: string;
    baseSalary: number;
    bonus: number;
    stockOptions: string;
    reason: string;
    status: CompensationStatus;
}

// Settings-related types
export interface GeneralSettings {
  companyName: string;
}

export interface LeavePolicy {
  id: string;
  name: string;
  days: number;
}

export interface LeaveBalance {
    employeeId: string;
    policyId: string;
    entitled: number;
    credited: number;
    availed: number;
    remaining: number;
}

export interface ExpenseCategoryItem {
  id: string;
  name: string;
}

// AI Chat related types
export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

// Onboarding Buddy AI Chat
export interface AIChatMessage extends ChatMessage {
    sources?: string[];
}

// Workflow related types
export interface WorkflowTask {
    id: string;
    name: string;
    status: TaskStatus;
}

export interface ExitInterviewAnalysis {
    primaryReasonForLeaving: string;
    keyThemes: string[];
    actionableSuggestions: string[];
    overallSentiment: 'Positive' | 'Neutral' | 'Negative' | 'Mixed';
}

export interface WorkflowInstance {
    id: string;
    employeeId: string;
    type: WorkflowType;
    startDate: string;
    tasks: WorkflowTask[];
    exitInterviewNotes?: string;
    exitInterviewAnalysis?: ExitInterviewAnalysis;
}

// Notification types
export interface Notification {
  id: string;
  userId: string; // The ID of the employee who should see this notification
  type: NotificationType;
  message: string;
  timestamp: string; // ISO string
  read: boolean;
  linkTo?: string; // e.g., 'leave', 'expenses'
}

// Performance Management types
export interface PerformanceReview {
  id: string;
  employeeId: string;
  managerId: string;
  reviewCycle: string; // e.g., "Q3 2024"
  status: ReviewStatus;
  rating?: Rating;
  managerComments?: string;
  employeeComments?: string;
  goals?: string;
}

// Document Acknowledgment
export interface DocumentAcknowledgment {
  documentId: string;
  employeeId: string;
  acknowledgedAt: string; // ISO string
}

// Attendance
export interface AttendanceRecord {
    id: string;
    employeeId: string;
    date: string; // YYYY-MM-DD
    status: AttendanceStatus;
    notes?: string;
}

// Talent Acquisition
export interface JobOpening {
    id: string;
    title: string;
    department: string;
    status: TalentStatus;
    description: string;
    responsibilities: string[]; // key points for AI
}

export interface Candidate {
    id: string;
    jobOpeningId: string;
    name: string;
    email: string;
    avatarUrl: string;
    stage: CandidateStage;
    resume: string; // The full resume text
    aiScreening?: {
        matchScore: number; // 0-100
        summary: string;
        justification: string;
    }
}

export interface AttendanceAnalysis {
    patternFound: boolean;
    observation: string;
    suggestion: string;
}

export interface FeedbackSummary {
    strengths: string[];
    areasForImprovement: string[];
    overallSummary: string;
}

export interface LeaveImpactAnalysis {
    coverageSummary: string;
    projectImpact: string;
    recommendation: string;
}

export interface CompanyEvent {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    department: string; // or 'all' for company-wide
}

// --- My Home Module Types ---

export interface PersonalDetails {
  title: 'Mr' | 'Mrs' | 'Ms';
  firstName: string;
  middleName: string;
  lastName: string;
  dob: string;
  pob: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  domicile: string;
  citizenship: string;
  religion: string;
  maritalStatus: 'Single' | 'Married' | 'Divorced';
  marriageDate?: string;
  drivingLicence: string;
  passportNumber: string;
  aadhaarNumber: string;
  pan: string;
  uan: string;
  mobile: string;
  workPhone: string;
  personalEmail: string;
  linkedIn: string;
  slackUser: string;
  skype: string;
  permanentAddress: string;
  presentAddress: string;
  skills: string;
  previousExperienceYears: number;
  previousExperienceMonths: number;
}

export interface Skill {
  id: string;
  name: string;
  rating: number; // 1-5
  status: 'Approved' | 'Pending';
}

export interface EmployeeDocument {
    id: string;
    title: string;
    description?: string;
    identificationNumber?: string;
    fileName?: string;
    fileSize?: string;
    uploadedBy: string; // Employee Name
    uploadedOn: string; // Date
    status: 'Approved' | 'Pending';
}

export interface BankDetails {
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    branchAddress: string;
    accountType: 'Saving' | 'Current';
    paymentMode: 'Bank Transfer' | 'Cheque';
    documentFileName?: string;
}

export interface JobHistory {
    id: string;
    employer: string;
    jobTitle: string;
    employeeCode: string;
    joiningDate: string;
    relievingDate: string;
    lastCTC: number;
    reasonForLeaving: string;
    documentFileName?: string;
}

export interface Reference {
    id: string;
    name: string;
    jobTitle: string;
    company: string;
    email: string;
    mobile: string;
}

export interface Education {
    id: string;
    degree: string;
    specialization: string;
    college: string;
    university: string;
    yearOfPassing: number;
    percentage: number;
    documentFileName?: string;
}

export interface Certification {
    id: string;
    category: string;
    title: string;
    description: string;
    documentFileName?: string;
    fileSize?: string;
    uploadedBy: string; // Employee Name
    uploadedOn: string;
    status: 'Approved' | 'Pending';
}

export interface FamilyMember {
    id: string;
    name: string;
    relationship: string;
    dob: string;
    gender: 'Male' | 'Female' | 'Other';
    occupation: string;
    phone: string;
    address: string;
    isDependent: boolean;
    includeInMedical: boolean;
    isBeneficiary: boolean;
    documentFileName?: string;
}

export interface EmergencyContact {
    id: string;
    name: string;
    relationship: string;
    dob: string;
    occupation: string;
    phone: string;
    address: string;
}

// Wrapper for all My Home data for an employee
export interface MyHomeData {
  personalDetails: PersonalDetails;
  skills: Skill[];
  documents: EmployeeDocument[];
  bankDetails: BankDetails;
  jobHistory: JobHistory[];
  references: Reference[];
  education: Education[];
  certifications: Certification[];
  family: FamilyMember[];
  emergencyContacts: EmergencyContact[];
}
