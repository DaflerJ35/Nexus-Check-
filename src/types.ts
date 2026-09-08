export type ScreenKey = 
  | 'dashboard'
  | 'run-payroll'
  | 'check-designer'
  | 'talent-hiring'
  | 'talent-onboarding'
  | 'time-clock'
  | 'attendance'
  | 'time-off-leave'
  | 'pto-requests' // backward compatibility alias
  | 'scheduling'
  | 'employee-directory'
  | 'org-chart'
  | 'benefits'
  | 'general-ledger'
  | 'tax-center'
  | 'compliance'
  | 'contractors'
  | 'employee-portal'
  | 'audit-logs'
  | 'payroll-reports'
  | 'users-roles'
  | 'printer-setup';

export interface PayRun {
  id: string;
  cycle: string;
  payDate: string;
  cutoffDate?: string;
  totalEmployees: number;
  grossAmount: number;
  netDisbursements: number;
  taxWithheld: number;
  status: 'Draft' | 'Pending Approval' | 'Processing' | 'Settled' | 'Flagged';
  paymentMethod: 'Direct Deposit (ACH)' | 'Real-Time Rails (FedNow)' | 'Paper Check Batch' | string;
  complianceScore?: number;
}

export interface StateTaxRule {
  stateCode: string;
  stateName: string;
  nexusType?: 'Physical' | 'Remote Economic' | 'Trailing Nexus';
  employeeCount?: number;
  employeesCount?: number;
  withholdingRate: string;
  suiRate: string | number;
  suiWageBase?: number;
  reciprocityWith?: string[];
  hasLocalTax?: boolean;
  localTaxesActive?: boolean;
  nextFilingDate?: string;
  nextDeadline?: string;
  status: 'Compliant' | 'Review Required' | 'Filing Due';
  totalLiabilityMonth?: number;
  remittanceFrequency?: string;
  formName?: string;
}

export interface GlobalContractor {
  id: string;
  name: string;
  role?: string;
  category?: string;
  country: string;
  flag?: string;
  currency: string;
  localAmount?: number;
  invoiceAmount?: number;
  usdEquivalent: number;
  fxRate?: number;
  taxForm?: 'W-8BEN Verified' | 'W-8BEN Expiring' | 'Pending Review';
  taxFormStatus?: string;
  bankRail?: string;
  paymentRail?: string;
  paymentStatus?: 'Approved' | 'Queued' | 'Paid' | 'Hold';
  status?: string;
  invoiceNumber: string;
  lastInvoiceDate?: string;
}

export type Contractor = GlobalContractor;

export interface CheckDesignConfig {
  companyName: string;
  companyAddress: string;
  companyPhone?: string;
  bankName: string;
  bankCityState: string;
  routingNumber: string;
  accountNumber: string;
  startingCheckNumber: number | string;
  checkStockType: string;
  showVoidWatermark: boolean;
  showMicroprintBorder: boolean;
  signatureStyle?: 'Single Signer Line' | 'Dual Authorized Signers' | 'Digital Signature Stamp';
  authorizedSignerTitle?: string;
  signerTitle?: string;
  checkColorTheme?: string;
  securityTheme?: string;
  memoDefault?: string;
  includeFractionalBankNumber?: boolean;
  fractionalBankNumber?: string;
}

export interface ShiftSlot {
  id: string;
  employeeId?: string;
  employeeName: string;
  role?: string;
  avatar?: string;
  department: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  date?: string;
  startTime: string;
  endTime: string;
  hours: number;
  breakMinutes?: number;
  ratePerHour?: number;
  hourlyRate?: number;
  predictedOvertime?: boolean;
  shiftStatus?: 'Confirmed' | 'Pending Swap' | 'Open Shift';
  status?: string;
  station?: string;
  notes?: string;
}

export type ShiftEntry = ShiftSlot;

export interface TimecardEntry {
  id: string;
  employeeId: string;
  employeeName: string;
  avatar?: string;
  role?: string;
  department: string;
  date: string;
  clockIn: string;
  lunchOut?: string | null;
  lunchIn?: string | null;
  clockOut?: string | null;
  lunchBreakMinutes: number;
  grossHours: number;
  netHours: number;
  regularHours: number;
  overtimeHours: number;
  doubleTimeHours: number;
  hourlyRate: number;
  grossPay: number;
  status: 'Approved' | 'Pending Review' | 'Flagged Discrepancy';
  location?: string;
  notes?: string;
}

export interface TimePunchRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  punchType: 'Clock In' | 'Lunch Out' | 'Lunch In' | 'Clock Out';
  timestamp: string;
  formattedTime: string;
  location: string;
  method: 'Biometric Kiosk' | 'Web Portal' | 'Mobile GPS' | 'Manager Manual Override';
  notes?: string;
}

export interface AuditRecord {
  id: string;
  timestamp: string;
  actor: string;
  actorRole?: string;
  action: string;
  target?: string;
  category?: string;
  sha256Hash?: string;
  hash?: string;
  ipAddress?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  details: string;
}

export type AuditEvent = AuditRecord;

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  department: string;
  avatar?: string;
  type: 'Salary' | 'Hourly';
  salaryAnnual?: number;
  salaryBiweekly?: number;
  hourlyRate?: number;
  regularHours?: number;
  overtimeHours?: number;
  bonus?: number;
  grossPay?: number;
  taxes?: number;
  deductions?: number;
  netPay?: number;
  status: 'Active' | 'On Leave' | 'Terminated' | 'Pending Onboarding';
  location: string;
  startDate: string;
  paymentMethod: 'Direct Deposit' | 'Paper Check' | 'FedNow Instant';
  bankName?: string;
  accountLast4?: string;
  routingLast4?: string;
  taxFilingStatus?: 'Single' | 'Married Filing Jointly' | 'Head of Household';
  withholdingState?: string;
  dependentsCount?: number;
  w4Verified?: boolean;
  i9Verified?: boolean;
  directDepositVerified?: boolean;
  notes?: string;
}

export type CandidateStage = 
  | 'Sourced'
  | 'Applied'
  | 'Screening'
  | 'Interview'
  | 'Offer'
  | 'Hired'
  | 'Archived';

export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  roleApplied: string;
  department: string;
  stage: CandidateStage;
  source: 'LinkedIn' | 'Referral' | 'Careers Page' | 'Inbound' | 'Recruiter';
  rating: number; // 1-5
  appliedDate: string;
  expectedSalary: string;
  location: string;
  resumeSummary?: string;
  notes?: string[];
  interviewer?: string;
}

export interface JobRequisition {
  id: string;
  title: string;
  department: string;
  location: string;
  type: 'Full-Time' | 'Part-Time' | 'Contract';
  salaryRange: string;
  status: 'Active' | 'Draft' | 'Closed' | 'On Hold';
  openPositions: number;
  applicantsCount: number;
  hiringManager: string;
  postedDate: string;
  urgent?: boolean;
}

export interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  category: 'Compliance' | 'Tax & Payroll' | 'IT & Hardware' | 'HR & Benefits';
  status: 'Completed' | 'In Review' | 'Pending Signature' | 'Not Started';
  completedDate?: string;
  verifiedBy?: string;
  requiredForPayroll: boolean;
}

export interface OnboardingRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  startDate: string;
  manager: string;
  location: string;
  type: 'Salary' | 'Hourly';
  compensation: string;
  progressPercent: number;
  status: 'In Progress' | 'Action Required' | 'Ready to Activate' | 'Completed';
  tasks: OnboardingTask[];
  w4Status: 'Submitted' | 'Verified' | 'Pending';
  i9Status: 'Section 1 Signed' | 'Section 2 Verified' | 'Pending Documents';
  directDepositStatus: 'ACH Configured' | 'Paper Check Requested' | 'Pending Setup';
  w2ElectronicConsent: boolean;
}

export interface AbsenceReport {
  id: string;
  employeeId: string;
  employeeName: string;
  avatar?: string;
  department: string;
  date: string;
  shiftTime?: string;
  type: 'Illness / Sick' | 'Tardy / Running Late' | 'Family Emergency' | 'Transportation Delay' | 'Personal Emergency' | 'Bereavement' | 'Other';
  impact: 'Full Shift' | 'Partial / Tardy' | 'Early Departure';
  tardyMinutes?: number;
  reason: string;
  contactNumber?: string;
  coverageNeeded: boolean;
  status: 'Reported' | 'Acknowledged' | 'Covered' | 'Excused' | 'Unexcused';
  reportedAt: string;
  acknowledgedBy?: string;
}

export interface AttendanceSummary {
  id: string;
  employeeId: string;
  employeeName: string;
  avatar?: string;
  department: string;
  role: string;
  scheduledHoursPeriod: number;
  workedHoursPeriod: number;
  scheduledHoursYtd: number;
  workedHoursYtd: number;
  adherencePercent: number;
  tardyCount: number;
  absenceCount: number;
  status: 'On Track' | 'Over-Adherent' | 'Under Hours' | 'Tardy Flagged' | 'Absence Flagged';
}

export interface PtoRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  avatar?: string;
  department: string;
  leaveCategory: 'Paid' | 'Unpaid';
  type: 'Vacation' | 'Sick Leave' | 'Personal Day' | 'Floating Holiday' | 'Unpaid Personal' | 'Unpaid Medical / FMLA' | 'Bereavement' | 'Jury Duty';
  startDate: string;
  endDate: string;
  hoursRequested: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Denied' | 'Cancelled';
  requestedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
}

export interface ShiftSwapRequest {
  id: string;
  requestorId: string;
  requestorName: string;
  requestorAvatar?: string;
  originalShiftId: string;
  originalShiftDetails: string;
  originalShiftDate: string;
  swapType: 'Direct Peer Swap' | 'Open Shift Drop';
  targetPeerId?: string;
  targetPeerName?: string;
  targetPeerAvatar?: string;
  targetShiftId?: string;
  targetShiftDetails?: string;
  reason: string;
  status: 'Pending Peer Acceptance' | 'Peer Accepted - Pending Supervisor' | 'Approved' | 'Declined';
  requestedAt: string;
  approvedBy?: string;
}

export interface PtoBalance {
  employeeId: string;
  vacationAvailable: number;
  vacationAccruedYtd: number;
  vacationUsedYtd: number;
  sickAvailable: number;
  sickUsedYtd: number;
  floatingHolidayAvailable: number;
  unpaidUsedYtd: number;
  // Extended detailed balance properties
  personalAvailable?: number;
  personalUsedYtd?: number;
  otherPaidAvailable?: number;
  otherPaidUsedYtd?: number;
  pendingHours?: number;
  scheduledHours?: number;
  carryoverHours?: number;
  expirationDate?: string;
  accrualRate?: string;
  nextAccrualDate?: string;
}

// ==========================================
// 1. GENERAL LEDGER / FINANCIAL ACCOUNTS
// ==========================================
export type FinancialAccountType = 
  | 'Checking' 
  | 'Savings' 
  | 'Cash' 
  | 'Payroll' 
  | 'Tax Holding' 
  | 'Other';

export interface FinancialAccount {
  id: string;
  accountName: string;
  accountType: FinancialAccountType;
  financialInstitution: string;
  last4: string;
  openingBalance: number;
  currentBalance: number;
  isActive: boolean;
  description?: string;
  createdAt: string;
}

export type LedgerTransactionCategory =
  | 'Gross Payroll'
  | 'Employee Tax Withholding'
  | 'Employer Payroll Taxes'
  | 'Employee Benefits'
  | 'Employer Benefits Match'
  | 'Garnishments & Deductions'
  | 'Net Pay Disbursement'
  | 'Payroll Bank Withdrawal'
  | 'Internal Transfer'
  | 'Tax Holding Remittance'
  | 'Vendor Operating Expense'
  | 'Client Fee / Income'
  | 'Bank Adjustment / Reconciliation';

export interface LedgerTransaction {
  id: string;
  date: string;
  transactionId: string;
  accountId: string;
  accountName: string;
  description: string;
  payeePayer: string;
  category: LedgerTransactionCategory;
  debit: number; // Money Out
  credit: number; // Money In
  runningBalance: number;
  payrollRef?: string;
  employeeRef?: string;
  vendorRef?: string;
  paymentMethod: 'ACH' | 'FedNow' | 'Wire' | 'Paper Check' | 'Electronic Debit' | 'Journal Entry';
  checkNumber?: string;
  notes?: string;
  attachment?: string;
  createdBy: string;
  createdDate: string;
  reconciliationStatus: 'Reconciled' | 'Unreconciled';
  isAutoPayrollPosted?: boolean;
}

// ==========================================
// 2. BENEFITS MANAGEMENT
// ==========================================
export type BenefitPlanType =
  | 'Medical'
  | 'Dental'
  | 'Vision'
  | 'Life Insurance'
  | 'Disability'
  | 'Retirement / 401(k)'
  | 'HSA'
  | 'FSA'
  | 'Employee Assistance Program'
  | 'Supplemental Benefits'
  | 'Custom Benefit';

export interface BenefitPlan {
  id: string;
  planName: string;
  provider: string;
  planType: BenefitPlanType;
  planYear: string;
  coverageStart: string;
  coverageEnd: string;
  employeeCost: number; // Per paycheck deduction
  employerContribution: number; // Per paycheck contribution
  payrollDeductionFrequency: 'Semi-Monthly' | 'Bi-Weekly' | 'Monthly' | 'Weekly';
  taxDesignation: 'Pre-Tax' | 'Post-Tax';
  eligibilityRules: string;
  waitingPeriod: 'First of month following hire' | '30 days' | '60 days' | 'Immediate';
  dependentCoverage: boolean;
  enrollmentStatus: 'Open' | 'Closed' | 'Year-Round Qualifying';
  documents: { title: string; url: string; size: string }[];
  providerContact: string;
  providerPhone?: string;
  providerWebsite?: string;
  notes?: string;
  enrolledCount: number;
}

export interface EmployeeBenefitEnrollment {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  planId: string;
  planName: string;
  planType: BenefitPlanType;
  coverageTier: 'Employee Only' | 'Employee + Spouse' | 'Employee + Child(ren)' | 'Family';
  employeeCostPerPaycheck: number;
  employerCostPerPaycheck: number;
  effectiveDate: string;
  enrollmentStatus: 'Enrolled' | 'Pending Approval' | 'Waived' | 'Terminated';
  beneficiaries?: string;
  coveredDependentsCount: number;
}

export interface BenefitDependent {
  id: string;
  employeeId: string;
  employeeName: string;
  name: string;
  relationship: 'Spouse' | 'Child' | 'Domestic Partner' | 'Other';
  dob: string;
  ssnMasked: string;
  coveredPlans: string[];
  documentVerified: boolean;
}

// ==========================================
// 3. TAX CENTER & FILINGS
// ==========================================
export type FilingStatus = 
  | 'Prepared' 
  | 'Ready to File' 
  | 'Filed Externally' 
  | 'Electronically Submitted' 
  | 'Accepted' 
  | 'Due Soon' 
  | 'Overdue'
  | 'Paid'
  | 'Action Required';

export interface TaxFilingItem {
  id: string;
  form: string;
  formTitle: string;
  jurisdiction: 'Federal' | string;
  reportingPeriod: string;
  dueDate: string;
  taxLiability: number;
  amountPaid: number;
  remainingBalance: number;
  status: FilingStatus;
  filedDate?: string;
  confirmationNumber?: string;
  paymentStatus: 'Paid' | 'Partially Paid' | 'Unpaid' | 'Pending Clearing';
  category: 'Federal 941/944' | 'Federal 940 FUTA' | 'State SIT/SUI' | 'Local' | 'Annual W-2/W-3';
  notes?: string;
}

export interface TaxDepositPayment {
  id: string;
  agency: string;
  depositType: 'Federal 941 (EFTPS)' | 'Federal 940 (FUTA)' | 'CA EDD (DE-88)' | 'WA ESD / PFML' | 'NY DTF (NYS-1)' | string;
  amount: number;
  period: string;
  dueDate: string;
  paymentDate?: string;
  status: 'Scheduled' | 'Cleared' | 'Pending' | 'Action Required';
  confirmationTrace?: string;
}

export interface YearEndW2ValidationRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  ssnMasked: string;
  nameSsnStatus: 'SSA Validated' | 'Mismatch Flagged' | 'Pending Check';
  addressVerified: boolean;
  box1Wages: number;
  box2FedTax: number;
  box3SocialSecurityWages: number;
  box4SocialSecurityTax: number;
  box5MedicareWages: number;
  box6MedicareTax: number;
  box16StateWages: number;
  box17StateTax: number;
  reconciliationStatus: 'Balanced' | 'Variance Detected';
  distributionMethod: 'Electronic Consent' | 'Paper Mail';
  status: 'Draft' | 'Approved for Print / Dispatch' | 'Dispatched';
}

// ==========================================
// 4. PAYROLL REPORTS
// ==========================================
export type ReportCategory = 
  | 'All'
  | 'Payroll'
  | 'Employees'
  | 'Taxes'
  | 'Deductions'
  | 'Time & Leave'
  | 'Accounting'
  | 'Year-End';

export interface ReportItemMeta {
  id: string;
  title: string;
  category: ReportCategory;
  description: string;
  isFavorite?: boolean;
  lastGenerated?: string;
  tags: string[];
}

// ==========================================
// 5. TIME OFF & LEAVE EXTENSIONS
// ==========================================
export type ExtendedLeaveCategory = 
  | 'Vacation / Personal Time' 
  | 'Sick Time' 
  | 'Family or Medical Leave' 
  | 'Other Leave';

export interface LeavePolicyConfig {
  id: string;
  name: string;
  category: ExtendedLeaveCategory;
  isPaid: boolean;
  accrualMethod: 'Per Pay Period' | 'Per Hour Worked' | 'Annual Frontload' | 'No Accrual (Unlimited)';
  accrualRate: number; // e.g., 3.33 hours per pay period
  maxBalance: number; // e.g. 120
  carryoverLimit: number; // e.g. 40
  annualGrantHours: number;
  waitingPeriodDays: number;
  eligibility: 'All Full-Time' | 'All Employees' | 'Salaried Only';
  minIncrementHours: number; // e.g. 1 or 4
  approvalRequired: boolean;
  documentationRequired: boolean;
  allowNegativeBalance: boolean;
  negativeLimitHours: number;
  expirationRules: string;
}

export interface FmlaCaseRecord {
  id: string;
  caseNumber: string;
  employeeId: string;
  employeeName: string;
  workState: string;
  reasonCategory: 'Employee Serious Health Condition' | 'Care for Family Member' | 'Birth / Bonding' | 'Military Exigency';
  scheduleType: 'Continuous' | 'Intermittent' | 'Reduced Schedule';
  requestedStart: string;
  estimatedEnd: string;
  approvedStart?: string;
  approvedEnd?: string;
  eligibilityStatus: 'Eligible (1250h / 12mo met)' | 'Under Review' | 'Not Eligible';
  noticeNoticeWh381Sent: boolean;
  certificationWh380Requested: boolean;
  certificationReceived: boolean;
  designationNoticeWh382Sent: boolean;
  approvedLeaveWeeks: number;
  hoursUsed: number;
  remainingProtectedHours: number; // Standard 480h (12 weeks)
  returnToWorkDate?: string;
  status: 'Pending Review' | 'Approved Active' | 'Completed / Closed' | 'Denied';
  medicalDocsSecured: boolean; // RBAC marker
}

// ==========================================
// 6. DESKTOP PRINTER & CALIBRATION ENGINE
// ==========================================
export interface PrinterMargins {
  top: number; // in inches
  bottom: number;
  left: number;
  right: number;
}

export interface PrinterDevice {
  id: string;
  name: string;
  manufacturer: 'HP' | 'Canon' | 'Epson' | 'Brother' | 'Microsoft' | 'Generic';
  connectionType: 'Network / Wi-Fi' | 'USB Direct' | 'Virtual Driver';
  driverName: string;
  isDefault: boolean;
  status: 'Ready' | 'Printing' | 'Offline' | 'Toner Low';
  supportedPaperSizes: string[];
  hardwareMargins: PrinterMargins; // Non-printable physical margins
  dpiResolutions: number[];
  defaultDpi: number;
  trays: string[];
  supportsDuplex: boolean;
  supportsBorderless: boolean;
}

export interface PrinterCalibrationProfile {
  printerId: string;
  printerName: string;
  paperSize: string; // 'US Letter (8.5 × 11 in)'
  orientation: 'portrait' | 'landscape';
  horizontalOffset: number; // in inches, e.g. +0.03
  verticalOffset: number; // in inches, e.g. -0.06
  topMarginOverride?: number;
  bottomMarginOverride?: number;
  leftMarginOverride?: number;
  rightMarginOverride?: number;
  scalePercent: 100; // MUST be 100%
  lastCalibratedDate: string;
  calibratedBy: string;
}

export interface CheckStockTemplate {
  id: string;
  name: string;
  description: string;
  checkPosition: 'top' | 'middle' | 'bottom' | 'three_per_page' | 'custom';
  checkHeightInches: number; // Standard 3.5 in
  voucherCount: number; // 2 or 0
  perforationOffsets: number[]; // e.g. [3.5, 7.0] in inches from top
}

