const AssetStatus = {
  Available: 'Available',
  Assigned: 'Assigned',
  InRepair: 'In Repair',
  Disposed: 'Disposed',
};

const EmployeeStatus = {
  Active: 'Active',
  OnLeave: 'On Leave',
  Resigned: 'Resigned',
  Terminated: 'Terminated',
};

const LeaveStatus = {
    Pending: 'Pending',
    Approved: 'Approved',
    Rejected: 'Rejected',
};

const ExpenseStatus = {
    Pending: 'Pending',
    Approved: 'Approved',
    Rejected: 'Rejected',
    Reimbursed: 'Reimbursed',
};

const PayrollStatus = {
    Pending: 'Pending',
    Processed: 'Processed',
    Paid: 'Paid',
};

const DocumentCategory = {
    Policy: 'Policy',
    Handbook: 'Handbook',
    Template: 'Template',
    Form: 'Form',
};

const CompensationStatus = {
    Pending: 'Pending',
    Approved: 'Approved',
    Rejected: 'Rejected',
};

const WorkflowType = {
  Onboarding: 'Onboarding',
  Offboarding: 'Offboarding',
};

const TaskStatus = {
    Todo: 'To Do',
    Done: 'Done',
};

const NotificationType = {
    Leave: 'Leave',
    Expense: 'Expense',
    System: 'System',
    Asset: 'Asset',
    Payroll: 'Payroll',
    Performance: 'Performance',
    Document: 'Document',
    Talent: 'Talent',
};

const ReviewStatus = {
  NotStarted: 'Not Started',
  ManagerReview: 'Manager Review',
  EmployeeAcknowledgment: 'Employee Acknowledgment',
  Completed: 'Completed',
};

const Rating = {
  NeedsImprovement: 'Needs Improvement',
  MeetsExpectations: 'Meets Expectations',
  ExceedsExpectations: 'Exceeds Expectations',
  Outstanding: 'Outstanding',
};

const AttendanceStatus = {
    Present: 'Present',
    Absent: 'Absent',
    HalfDay: 'Half Day',
    OnLeave: 'On Leave',
};

const TalentStatus = {
    Open: 'Open',
    Closed: 'Closed',
    OnHold: 'On Hold',
};

const CandidateStage = {
    Applied: 'Applied',
    Screening: 'Screening',
    Interview: 'Interview',
    Offer: 'Offer',
    Hired: 'Hired',
    Rejected: 'Rejected',
};

module.exports = {
    AssetStatus,
    EmployeeStatus,
    LeaveStatus,
    ExpenseStatus,
    PayrollStatus,
    DocumentCategory,
    CompensationStatus,
    WorkflowType,
    TaskStatus,
    NotificationType,
    ReviewStatus,
    Rating,
    AttendanceStatus,
    TalentStatus,
    CandidateStage
};
