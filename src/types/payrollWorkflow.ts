export interface EmployeePayrollEntry {
  id: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
  type: 'Salary' | 'Hourly';
  regularHours: number;
  overtimeHours: number;
  hourlyRate?: number;
  salaryBiweekly?: number;
  bonus: number;
  grossPay: number;
  taxes: number;
  deductions: number;
  netPay: number;
  paymentMethod: 'Direct Deposit' | 'Paper Check' | 'FedNow Instant';
  status: 'Verified' | 'Flagged' | 'Review Needed';
  flagReason?: string;
  // Step 2: Time & Attendance
  clockDevice?: string;
  scheduledHours?: number;
  ptoHours?: number;
  punchStatus?: 'Matched' | 'Flagged' | 'Manual Punch';
  // Step 3: Deductions & Taxes
  stateNexus?: string;
  federalTax?: number;
  stateTax?: number;
  ficaTax?: number;
  benefitDeductions?: number;
  retirement401k?: number;
  // Banking / Disbursement details
  bankAccountRef?: string;
}
