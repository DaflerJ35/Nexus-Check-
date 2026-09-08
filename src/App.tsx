import React, { useState } from 'react';
import { 
  ScreenKey, 
  PayRun, 
  StateTaxRule, 
  Contractor, 
  CheckDesignConfig, 
  ShiftEntry, 
  AuditEvent,
  Employee,
  Candidate,
  JobRequisition,
  OnboardingRecord,
  CandidateStage,
  TimecardEntry,
  TimePunchRecord,
  AbsenceReport,
  AttendanceSummary,
  PtoRequest,
  ShiftSwapRequest,
  PtoBalance
} from './types';
import { 
  INITIAL_EMPLOYEES, 
  INITIAL_CANDIDATES, 
  INITIAL_JOB_REQUISITIONS, 
  INITIAL_ONBOARDING_RECORDS,
  INITIAL_TIMECARDS,
  INITIAL_PUNCH_RECORDS,
  INITIAL_ABSENCE_REPORTS,
  INITIAL_ATTENDANCE_SUMMARIES,
  INITIAL_PTO_REQUESTS,
  INITIAL_SHIFT_SWAPS,
  INITIAL_PTO_BALANCES
} from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { DashboardScreen } from './screens/DashboardScreen';
import { RunPayrollScreen } from './screens/RunPayrollScreen';
import { CheckDesignerScreen } from './screens/CheckDesignerScreen';
import { ComplianceScreen } from './screens/ComplianceScreen';
import { ContractorsScreen } from './screens/ContractorsScreen';
import { SchedulingScreen } from './screens/SchedulingScreen';
import { TimeClockScreen } from './screens/TimeClockScreen';
import { AttendanceScreen } from './screens/AttendanceScreen';
import { PtoRequestsScreen } from './screens/PtoRequestsScreen';
import { TimeOffLeaveScreen } from './screens/TimeOffLeaveScreen';
import { EmployeePortalScreen } from './screens/EmployeePortalScreen';
import { AuditLogsScreen } from './screens/AuditLogsScreen';
import { EmployeeDirectoryScreen } from './screens/EmployeeDirectoryScreen';
import { HiringAtsScreen } from './screens/HiringAtsScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { GeneralLedgerScreen } from './screens/GeneralLedgerScreen';
import { BenefitsScreen } from './screens/BenefitsScreen';
import { TaxCenterScreen } from './screens/TaxCenterScreen';
import { PayrollReportsScreen } from './screens/PayrollReportsScreen';
import { UsersAndRolesScreen } from './screens/UsersAndRolesScreen';
import { useTheme } from './context/ThemeContext';
import { isScreenAllowed } from './utils/rbac';
import { AccessRestricted } from './components/AccessRestricted';

// Initial Mock Datasets
const INITIAL_PAY_RUNS: PayRun[] = [
  {
    id: 'PR-2024-OCT-1',
    cycle: 'Oct 01 - Oct 15, 2024',
    payDate: 'Oct 20, 2024',
    cutoffDate: 'Oct 18, 2024 at 5:00 PM EST',
    totalEmployees: 142,
    grossAmount: 482910.45,
    netDisbursements: 320280.25,
    taxWithheld: 124180.20,
    status: 'Settled',
    paymentMethod: 'Direct Deposit (ACH: Chase NACHA)',
    complianceScore: 100,
  },
  {
    id: 'PR-2024-SEP-2',
    cycle: 'Sep 16 - Sep 30, 2024',
    payDate: 'Oct 05, 2024',
    cutoffDate: 'Oct 03, 2024 at 5:00 PM EST',
    totalEmployees: 141,
    grossAmount: 476820.00,
    netDisbursements: 315400.10,
    taxWithheld: 122900.50,
    status: 'Settled',
    paymentMethod: 'Direct Deposit (ACH: Chase NACHA)',
    complianceScore: 100,
  },
  {
    id: 'PR-2024-SEP-1',
    cycle: 'Sep 01 - Sep 15, 2024',
    payDate: 'Sep 20, 2024',
    cutoffDate: 'Sep 18, 2024 at 5:00 PM EST',
    totalEmployees: 139,
    grossAmount: 468150.80,
    netDisbursements: 309720.40,
    taxWithheld: 120510.15,
    status: 'Settled',
    paymentMethod: 'Direct Deposit (ACH: Chase NACHA)',
    complianceScore: 100,
  },
  {
    id: 'PR-2024-AUG-2',
    cycle: 'Aug 16 - Aug 31, 2024',
    payDate: 'Sep 05, 2024',
    cutoffDate: 'Sep 03, 2024 at 5:00 PM EST',
    totalEmployees: 138,
    grossAmount: 465200.00,
    netDisbursements: 307900.00,
    taxWithheld: 119800.00,
    status: 'Settled',
    paymentMethod: 'Direct Deposit (ACH: Chase NACHA)',
    complianceScore: 100,
  },
];

const INITIAL_STATE_RULES: StateTaxRule[] = [
  {
    stateCode: 'CA',
    stateName: 'California',
    withholdingRate: '1.0% - 13.3% Progressive',
    hasLocalTax: true,
    suiWageBase: 7000,
    suiRate: 3.4,
    status: 'Compliant',
    remittanceFrequency: 'Semi-Weekly (EFTPS / EDD)',
    employeesCount: 58,
    formName: 'DE-9C Quarterly',
    nextDeadline: 'Oct 31, 2024',
  },
  {
    stateCode: 'NY',
    stateName: 'New York',
    withholdingRate: '4.0% - 10.9% Progressive',
    hasLocalTax: true,
    suiWageBase: 12500,
    suiRate: 4.1,
    status: 'Compliant',
    remittanceFrequency: 'Semi-Weekly (NYS-1)',
    employeesCount: 26,
    formName: 'NYS-45 Quarterly',
    nextDeadline: 'Oct 31, 2024',
  },
  {
    stateCode: 'TX',
    stateName: 'Texas',
    withholdingRate: '0.00% (No State Income Tax)',
    hasLocalTax: false,
    suiWageBase: 9000,
    suiRate: 1.8,
    status: 'Compliant',
    remittanceFrequency: 'Quarterly (TWC)',
    employeesCount: 22,
    formName: 'C-3 Employer Report',
    nextDeadline: 'Oct 31, 2024',
  },
  {
    stateCode: 'WA',
    stateName: 'Washington',
    withholdingRate: '0.00% (PFML & WA Cares Only)',
    hasLocalTax: false,
    suiWageBase: 67600,
    suiRate: 1.85,
    status: 'Compliant',
    remittanceFrequency: 'Quarterly (ESD)',
    employeesCount: 14,
    formName: 'WA Paid Family & Medical Leave',
    nextDeadline: 'Oct 31, 2024',
  },
  {
    stateCode: 'IL',
    stateName: 'Illinois',
    withholdingRate: '4.95% Flat',
    hasLocalTax: false,
    suiWageBase: 13590,
    suiRate: 3.95,
    status: 'Compliant',
    remittanceFrequency: 'Semi-Weekly (IL-501)',
    employeesCount: 9,
    formName: 'IL-941 Quarterly',
    nextDeadline: 'Oct 31, 2024',
  },
  {
    stateCode: 'FL',
    stateName: 'Florida',
    withholdingRate: '0.00% (No State Income Tax)',
    hasLocalTax: false,
    suiWageBase: 7000,
    suiRate: 2.7,
    status: 'Compliant',
    remittanceFrequency: 'Quarterly (RT-6)',
    employeesCount: 8,
    formName: 'RT-6 Reemployment Tax',
    nextDeadline: 'Oct 31, 2024',
  },
  {
    stateCode: 'MA',
    stateName: 'Massachusetts',
    withholdingRate: '5.00% Flat + PFML',
    hasLocalTax: false,
    suiWageBase: 15000,
    suiRate: 3.12,
    status: 'Compliant',
    remittanceFrequency: 'Semi-Weekly (MassTaxConnect)',
    employeesCount: 5,
    formName: 'WR-1 & PFML',
    nextDeadline: 'Oct 31, 2024',
  },
];

const INITIAL_CONTRACTORS: Contractor[] = [
  {
    id: 'CTR-801',
    name: 'Mateo Silva',
    country: 'Brazil',
    currency: 'BRL',
    localAmount: 32500,
    usdEquivalent: 5880.20,
    taxFormStatus: 'W-8BEN Verified',
    paymentRail: 'Local Pix Direct',
    status: 'Approved',
    lastInvoiceDate: 'Oct 12, 2024',
    invoiceNumber: 'INV-2024-089',
    category: 'Full-Stack Developer',
  },
  {
    id: 'CTR-802',
    name: 'Elena Rostova',
    country: 'Germany',
    currency: 'EUR',
    localAmount: 6400,
    usdEquivalent: 6980.50,
    taxFormStatus: 'W-8BEN Verified',
    paymentRail: 'SEPA Instant',
    status: 'Approved',
    lastInvoiceDate: 'Oct 14, 2024',
    invoiceNumber: 'INV-2024-092',
    category: 'UI/UX Design Lead',
  },
  {
    id: 'CTR-803',
    name: 'Kenji Takahashi',
    country: 'Japan',
    currency: 'JPY',
    localAmount: 980000,
    usdEquivalent: 6540.00,
    taxFormStatus: 'W-8BEN Verified',
    paymentRail: 'Zengin Network',
    status: 'Approved',
    lastInvoiceDate: 'Oct 11, 2024',
    invoiceNumber: 'INV-2024-085',
    category: 'ML Research Engineer',
  },
  {
    id: 'CTR-804',
    name: 'Amina Al-Mansoor',
    country: 'UAE',
    currency: 'AED',
    localAmount: 22000,
    usdEquivalent: 5990.00,
    taxFormStatus: 'W-8BEN Verified',
    paymentRail: 'UAE Central Bank Wire',
    status: 'Approved',
    lastInvoiceDate: 'Oct 13, 2024',
    invoiceNumber: 'INV-2024-091',
    category: 'Security Architect',
  },
];

const INITIAL_SHIFTS: ShiftEntry[] = [
  {
    id: 'SH-1',
    employeeName: 'Marcus Vance',
    role: 'Staff Engineer',
    department: 'Engineering',
    day: 'Mon',
    startTime: '09:00',
    endTime: '17:00',
    hours: 8,
    status: 'Scheduled',
    hourlyRate: 75,
  },
  {
    id: 'SH-2',
    employeeName: 'Liam Thorne',
    role: 'DevOps Lead',
    department: 'Engineering',
    day: 'Mon',
    startTime: '08:00',
    endTime: '16:30',
    hours: 8.5,
    status: 'Confirmed',
    hourlyRate: 85,
  },
  {
    id: 'SH-3',
    employeeName: 'Dev Patel',
    role: 'Data Architect',
    department: 'Engineering',
    day: 'Tue',
    startTime: '10:00',
    endTime: '18:00',
    hours: 8,
    status: 'Scheduled',
    hourlyRate: 80,
  },
  {
    id: 'SH-4',
    employeeName: 'Sarah Jenkins',
    role: 'Design VP',
    department: 'Product',
    day: 'Tue',
    startTime: '09:00',
    endTime: '17:00',
    hours: 8,
    status: 'Confirmed',
    hourlyRate: 90,
  },
  {
    id: 'SH-5',
    employeeName: 'Alex Rivera',
    role: 'Enterprise AE',
    department: 'Sales',
    day: 'Wed',
    startTime: '08:30',
    endTime: '17:00',
    hours: 8.5,
    status: 'Scheduled',
    hourlyRate: 65,
  },
];

const INITIAL_AUDIT_LOGS: AuditEvent[] = [
  {
    id: 'EVT-9041',
    timestamp: '2024-10-15 14:22:08 UTC',
    actor: 'admin.finance@nexushr.io',
    action: 'PAYROLL_COMMITTED',
    category: 'PAYROLL',
    details: 'Executed regular pay run PR-2024-OCT-1 for 142 employees via NACHA ACH rail.',
    ipAddress: '192.0.2.45',
    hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  },
  {
    id: 'EVT-9040',
    timestamp: '2024-10-15 11:05:19 UTC',
    actor: 'elena.rostova@nexushr.io',
    action: 'TAX_FORM_VERIFIED',
    category: 'COMPLIANCE',
    details: 'Verified W-8BEN international tax election document for Mateo Silva (Brazil).',
    ipAddress: '198.51.100.12',
    hash: '5d41402abc4b2a76b9719d911017c592',
  },
  {
    id: 'EVT-9039',
    timestamp: '2024-10-14 18:40:02 UTC',
    actor: 'marcus.vance@nexushr.io',
    action: 'SHIFT_SWAP_REQUESTED',
    category: 'SECURITY',
    details: 'Submitted voluntary Friday on-call shift exchange with Liam Thorne.',
    ipAddress: '203.0.113.88',
    hash: '098f6bcd4621d373cade4e832627b4f6',
  },
];

const INITIAL_CHECK_CONFIG: CheckDesignConfig = {
  companyName: 'ACME TECHNOLOGIES INC.',
  companyAddress: '100 Montgomery St, Suite 1800, San Francisco, CA 94104',
  companyPhone: '(415) 555-0199',
  bankName: 'JPMORGAN CHASE BANK, N.A.',
  bankCityState: 'San Francisco, CA',
  routingNumber: '121000248',
  accountNumber: '8934110294',
  startingCheckNumber: '10842',
  fractionalBankNumber: '11-24/1210',
  checkStockType: 'Top Check (Voucher Below)',
  securityTheme: 'classic-slate',
  showMicroprintBorder: true,
  showVoidWatermark: true,
  includeFractionalBankNumber: true,
  signerTitle: 'Chief Financial Officer',
};

export default function App() {
  const { activeRole, setActiveRole } = useTheme();
  const [currentScreen, setCurrentScreen] = useState<ScreenKey>('run-payroll');
  const [payRuns, setPayRuns] = useState<PayRun[]>(INITIAL_PAY_RUNS);
  const [stateRules] = useState<StateTaxRule[]>(INITIAL_STATE_RULES);
  const [contractors] = useState<Contractor[]>(INITIAL_CONTRACTORS);
  const [shifts, setShifts] = useState<ShiftEntry[]>(INITIAL_SHIFTS);
  const [auditLogs] = useState<AuditEvent[]>(INITIAL_AUDIT_LOGS);
  const [checkConfig] = useState<CheckDesignConfig>(INITIAL_CHECK_CONFIG);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(3);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  // Core Workforce State
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [jobRequisitions, setJobRequisitions] = useState<JobRequisition[]>(INITIAL_JOB_REQUISITIONS);
  const [onboardingRecords, setOnboardingRecords] = useState<OnboardingRecord[]>(INITIAL_ONBOARDING_RECORDS);
  const [timecards, setTimecards] = useState<TimecardEntry[]>(INITIAL_TIMECARDS);
  const [punchRecords, setPunchRecords] = useState<TimePunchRecord[]>(INITIAL_PUNCH_RECORDS);
  const [absenceReports, setAbsenceReports] = useState<AbsenceReport[]>(INITIAL_ABSENCE_REPORTS);
  const [attendanceSummaries, setAttendanceSummaries] = useState<AttendanceSummary[]>(INITIAL_ATTENDANCE_SUMMARIES);
  const [ptoRequests, setPtoRequests] = useState<PtoRequest[]>(INITIAL_PTO_REQUESTS);
  const [shiftSwaps, setShiftSwaps] = useState<ShiftSwapRequest[]>(INITIAL_SHIFT_SWAPS);
  const [ptoBalances, setPtoBalances] = useState<Record<string, PtoBalance>>(INITIAL_PTO_BALANCES);

  // Attendance & Absence Handlers
  const handleReportAbsence = (report: Omit<AbsenceReport, 'id' | 'reportedAt'>) => {
    const newReport: AbsenceReport = {
      ...report,
      id: `ABS-${Date.now().toString().slice(-4)}`,
      reportedAt: 'Just now',
    };
    setAbsenceReports(prev => [newReport, ...prev]);

    // Update attendance summary absence count
    setAttendanceSummaries(prev =>
      prev.map(summary => {
        if (summary.employeeId === report.employeeId) {
          const isTardy = report.impact === 'Partial / Tardy';
          return {
            ...summary,
            absenceCount: isTardy ? summary.absenceCount : summary.absenceCount + 1,
            tardyCount: isTardy ? summary.tardyCount + 1 : summary.tardyCount,
            status: isTardy ? 'Tardy Flagged' : 'Absence Flagged',
          };
        }
        return summary;
      })
    );
  };

  const handleUpdateAbsenceStatus = (reportId: string, status: AbsenceReport['status'], acknowledgedBy?: string) => {
    setAbsenceReports(prev =>
      prev.map(r => (r.id === reportId ? { ...r, status, acknowledgedBy: acknowledgedBy || r.acknowledgedBy } : r))
    );
  };

  // PTO & Shift Swap Handlers
  const handleRequestPto = (req: Omit<PtoRequest, 'id' | 'requestedAt'>) => {
    const newReq: PtoRequest = {
      ...req,
      id: `PTO-${Date.now().toString().slice(-4)}`,
      requestedAt: new Date().toISOString().split('T')[0],
    };
    setPtoRequests(prev => [newReq, ...prev]);
  };

  const handleReviewPto = (requestId: string, status: 'Approved' | 'Denied', reviewNote?: string) => {
    setPtoRequests(prev =>
      prev.map(req => {
        if (req.id !== requestId) return req;
        const updatedReq: PtoRequest = {
          ...req,
          status,
          reviewedBy: 'Administrator',
          reviewedAt: new Date().toISOString().split('T')[0],
          reviewNote: reviewNote || (status === 'Approved' ? 'Authorized by supervisor' : 'Declined due to scheduling constraints'),
        };

        if (status === 'Approved') {
          setPtoBalances(balances => {
            const current = balances[req.employeeId];
            if (!current) return balances;

            if (req.leaveCategory === 'Paid') {
              if (req.type === 'Vacation') {
                return {
                  ...balances,
                  [req.employeeId]: {
                    ...current,
                    vacationAvailable: Math.max(0, current.vacationAvailable - req.hoursRequested),
                    vacationUsedYtd: current.vacationUsedYtd + req.hoursRequested,
                  }
                };
              } else if (req.type === 'Sick Leave') {
                return {
                  ...balances,
                  [req.employeeId]: {
                    ...current,
                    sickAvailable: Math.max(0, current.sickAvailable - req.hoursRequested),
                    sickUsedYtd: current.sickUsedYtd + req.hoursRequested,
                  }
                };
              }
            } else {
              return {
                ...balances,
                [req.employeeId]: {
                  ...current,
                  unpaidUsedYtd: current.unpaidUsedYtd + req.hoursRequested,
                }
              };
            }
            return balances;
          });
        }
        return updatedReq;
      })
    );
  };

  const handleRequestSwap = (swap: Omit<ShiftSwapRequest, 'id' | 'requestedAt'>) => {
    const newSwap: ShiftSwapRequest = {
      ...swap,
      id: `SWAP-${Date.now().toString().slice(-4)}`,
      requestedAt: 'Just now',
    };
    setShiftSwaps(prev => [newSwap, ...prev]);
  };

  const handleReviewSwap = (swapId: string, status: 'Approved' | 'Declined') => {
    setShiftSwaps(prev =>
      prev.map(swap => (swap.id === swapId ? { ...swap, status, approvedBy: status === 'Approved' ? 'Supervisor On Duty' : undefined } : swap))
    );
  };

  // Shift Scheduling Handlers
  const handleAddShift = (newShift: ShiftEntry) => {
    setShifts(prev => [newShift, ...prev]);
  };

  const handleUpdateShift = (shiftId: string, updated: Partial<ShiftEntry>) => {
    setShifts(prev => prev.map(s => (s.id === shiftId ? { ...s, ...updated } : s)));
  };

  const handleDeleteShift = (shiftId: string) => {
    setShifts(prev => prev.filter(s => s.id !== shiftId));
  };

  // Time Clock & Overtime Handlers
  const handleTimePunch = (newPunch: Omit<TimePunchRecord, 'id'>, updatedTimecard?: Partial<TimecardEntry>) => {
    const punch: TimePunchRecord = {
      ...newPunch,
      id: `PCH-${Date.now()}`,
    };
    setPunchRecords(prev => [punch, ...prev]);
    if (updatedTimecard && updatedTimecard.id) {
      setTimecards(prev => {
        const exists = prev.some(tc => tc.id === updatedTimecard.id);
        if (exists) {
          return prev.map(tc => tc.id === updatedTimecard.id ? { ...tc, ...updatedTimecard } as TimecardEntry : tc);
        }
        return [updatedTimecard as TimecardEntry, ...prev];
      });
    }
  };

  const handleUpdateEmployeeHours = (employeeId: string, regularHours: number, overtimeHours: number) => {
    setEmployees(prev =>
      prev.map(emp => {
        if (emp.id !== employeeId) return emp;
        const rate = emp.hourlyRate || (emp.salaryAnnual ? Math.round(emp.salaryAnnual / 2080) : 55);
        const newGross = Math.round((regularHours * rate + overtimeHours * rate * 1.5) * 100) / 100;
        return {
          ...emp,
          regularHours,
          overtimeHours,
          grossPay: newGross > 0 ? newGross : emp.grossPay,
          taxes: Math.round((newGross > 0 ? newGross * 0.25 : emp.taxes) * 100) / 100,
          netPay: Math.round((newGross > 0 ? newGross * 0.67 : emp.netPay) * 100) / 100,
        };
      })
    );
  };

  const handleSyncTimecardsToPayroll = (syncedCards: TimecardEntry[]) => {
    setTimecards(syncedCards);
    setEmployees(prev =>
      prev.map(emp => {
        const empCards = syncedCards.filter(c => c.employeeId === emp.id);
        if (empCards.length === 0) return emp;
        const totalReg = empCards.reduce((sum, c) => sum + (c.regularHours || 0), 0);
        const totalOt = empCards.reduce((sum, c) => sum + (c.overtimeHours || 0), 0);
        const rate = emp.hourlyRate || (emp.salaryAnnual ? Math.round(emp.salaryAnnual / 2080) : 55);
        const newGross = Math.round((totalReg * rate + totalOt * rate * 1.5) * 100) / 100;
        return {
          ...emp,
          regularHours: totalReg,
          overtimeHours: totalOt,
          grossPay: newGross > 0 ? newGross : emp.grossPay,
          taxes: Math.round((newGross > 0 ? newGross * 0.25 : emp.taxes) * 100) / 100,
          netPay: Math.round((newGross > 0 ? newGross * 0.67 : emp.netPay) * 100) / 100,
        };
      })
    );
  };

  const handleAddPayRun = (newRun: Partial<PayRun>) => {
    const run: PayRun = {
      id: newRun.id || `PR-2024-${Date.now().toString().slice(-4)}`,
      cycle: newRun.cycle || 'Oct 01 - Oct 15, 2024',
      payDate: newRun.payDate || 'Oct 20, 2024',
      cutoffDate: newRun.cutoffDate || 'Oct 18, 2024 at 5:00 PM EST',
      totalEmployees: newRun.totalEmployees || employees.length,
      grossAmount: newRun.grossAmount || 482910.45,
      netDisbursements: newRun.netDisbursements || 320280.25,
      taxWithheld: newRun.taxWithheld || 124180.20,
      status: newRun.status || 'Processing',
      paymentMethod: newRun.paymentMethod || 'Direct Deposit (ACH)',
      complianceScore: 100,
    };
    setPayRuns((prev) => [run, ...prev]);
  };

  // Employee Handlers
  const handleAddEmployee = (newEmpData: Omit<Employee, 'id'>) => {
    const newId = `EMP-${1000 + employees.length + 10}`;
    const employee: Employee = {
      ...newEmpData,
      id: newId,
      grossPay: newEmpData.grossPay || (newEmpData.salaryAnnual ? newEmpData.salaryAnnual / 26 : (newEmpData.hourlyRate || 50) * 80),
      salaryBiweekly: newEmpData.salaryBiweekly || (newEmpData.salaryAnnual ? newEmpData.salaryAnnual / 26 : 4500),
      taxes: newEmpData.taxes || ((newEmpData.grossPay || 4500) * 0.25),
      deductions: newEmpData.deductions || ((newEmpData.grossPay || 4500) * 0.08),
      netPay: newEmpData.netPay || ((newEmpData.grossPay || 4500) * 0.67),
      regularHours: newEmpData.regularHours ?? 80,
      overtimeHours: newEmpData.overtimeHours ?? 0,
      bonus: newEmpData.bonus ?? 0,
    };
    setEmployees(prev => [employee, ...prev]);
  };

  const handleUpdateEmployee = (updatedEmp: Employee) => {
    setEmployees(prev => prev.map(emp => (emp.id === updatedEmp.id ? updatedEmp : emp)));
  };

  const handleDeleteEmployee = (id: string) => {
    setEmployees(prev => prev.filter(emp => emp.id !== id));
  };

  // Hiring & ATS Handlers
  const handleAddCandidate = (candidateData: Omit<Candidate, 'id'>) => {
    const newCandidate: Candidate = {
      ...candidateData,
      id: `CAN-${Date.now().toString().slice(-4)}`,
    };
    setCandidates(prev => [newCandidate, ...prev]);
  };

  const handleUpdateCandidateStage = (candidateId: string, newStage: CandidateStage) => {
    setCandidates(prev =>
      prev.map(c => (c.id === candidateId ? { ...c, stage: newStage } : c))
    );
  };

  const handleAddJobRequisition = (jobData: Omit<JobRequisition, 'id'>) => {
    const newJob: JobRequisition = {
      ...jobData,
      id: `REQ-${Date.now().toString().slice(-4)}`,
    };
    setJobRequisitions(prev => [newJob, ...prev]);
  };

  const handleTransferToOnboarding = (candidate: Candidate) => {
    // 1. Mark candidate stage as Hired
    setCandidates(prev =>
      prev.map(c => (c.id === candidate.id ? { ...c, stage: 'Hired' as CandidateStage } : c))
    );

    // 2. Check if already exists in onboarding
    const exists = onboardingRecords.some(o => o.email.toLowerCase() === candidate.email.toLowerCase());
    if (!exists) {
      const newRecord: OnboardingRecord = {
        id: `ONB-${Date.now().toString().slice(-4)}`,
        name: candidate.name,
        email: candidate.email,
        role: candidate.roleApplied,
        department: candidate.department,
        startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        manager: 'Chloe Bennett',
        location: candidate.location || 'San Francisco, CA (HQ)',
        type: 'Salary',
        compensation: candidate.expectedSalary || '$145,000 / yr',
        progressPercent: 20,
        status: 'In Progress',
        w4Status: 'Pending',
        i9Status: 'Pending Documents',
        directDepositStatus: 'Pending Setup',
        w2ElectronicConsent: true,
        tasks: [
          {
            id: `TSK-${Date.now()}-1`,
            title: 'Form W-4 Federal Tax Withholding',
            description: 'Electronic W-4 withholding election and filing status.',
            category: 'Tax & Payroll',
            status: 'Pending Signature',
            requiredForPayroll: true,
          },
          {
            id: `TSK-${Date.now()}-2`,
            title: 'Form I-9 & E-Verify Verification',
            description: 'Section 1 employee information and Section 2 document inspection.',
            category: 'Compliance',
            status: 'Pending Signature',
            requiredForPayroll: true,
          },
          {
            id: `TSK-${Date.now()}-3`,
            title: 'Direct Deposit Banking Setup',
            description: 'Bank account number and routing verification for payroll deposits.',
            category: 'Tax & Payroll',
            status: 'Not Started',
            requiredForPayroll: true,
          },
          {
            id: `TSK-${Date.now()}-4`,
            title: 'State Tax Withholding Certificate',
            description: 'State nexus tax certificate (CA DE-4 / NY IT-2104).',
            category: 'Tax & Payroll',
            status: 'Not Started',
            requiredForPayroll: true,
          },
        ],
      };
      setOnboardingRecords(prev => [newRecord, ...prev]);
    }

    // Switch to onboarding screen
    setCurrentScreen('talent-onboarding');
  };

  // Onboarding & W-2 Handlers
  const handleActivateEmployee = (record: OnboardingRecord) => {
    // 1. Create live active Employee record
    const annualSalary = parseFloat(record.compensation.replace(/[^0-9.]/g, '')) || 140000;
    const biweeklyGross = annualSalary / 26;

    const activatedEmployee: Employee = {
      id: `EMP-${1000 + employees.length + 10}`,
      name: record.name,
      email: record.email,
      role: record.role,
      department: record.department,
      location: record.location,
      startDate: record.startDate,
      type: record.type,
      status: 'Active',
      regularHours: 80,
      overtimeHours: 0,
      salaryBiweekly: biweeklyGross,
      salaryAnnual: annualSalary,
      bonus: 0,
      grossPay: biweeklyGross,
      taxes: biweeklyGross * 0.26,
      deductions: biweeklyGross * 0.08,
      netPay: biweeklyGross * 0.66,
      paymentMethod: 'Direct Deposit',
      taxFilingStatus: 'Single',
      withholdingState: record.location.includes('MA') ? 'MA' : record.location.includes('CO') ? 'CO' : 'CA',
      w4Verified: true,
      i9Verified: true,
      directDepositVerified: true,
    };

    setEmployees(prev => [activatedEmployee, ...prev]);

    // 2. Mark onboarding record as Completed / Activated
    setOnboardingRecords(prev =>
      prev.map(r => (r.id === record.id ? { ...r, status: 'Completed', progressPercent: 100 } : r))
    );
  };

  const handleUpdateTaskStatus = (
    recordId: string,
    taskId: string,
    newStatus: 'Completed' | 'In Review' | 'Pending Signature' | 'Not Started'
  ) => {
    setOnboardingRecords(prev =>
      prev.map(rec => {
        if (rec.id !== recordId) return rec;
        const updatedTasks = rec.tasks.map(t => (t.id === taskId ? { ...t, status: newStatus } : t));
        const completedCount = updatedTasks.filter(t => t.status === 'Completed').length;
        const progressPercent = Math.round((completedCount / updatedTasks.length) * 100);
        const allCompleted = progressPercent === 100;
        return {
          ...rec,
          tasks: updatedTasks,
          progressPercent,
          status: allCompleted ? 'Ready to Activate' : 'In Progress',
        };
      })
    );
  };

  const handleInitiateOnboarding = (recordData: Omit<OnboardingRecord, 'id'>) => {
    const newRecord: OnboardingRecord = {
      ...recordData,
      id: `ONB-${Date.now().toString().slice(-4)}`,
    };
    setOnboardingRecords(prev => [newRecord, ...prev]);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col font-sans">
      {/* Fixed Left Navigation Sidebar matching Template */}
      <Sidebar currentScreen={currentScreen} onNavigate={setCurrentScreen} />

      {/* Fixed Top Header Navbar matching Template */}
      <Navbar
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        unreadNotifications={unreadNotifications}
        onOpenNotifications={() => {
          setShowNotifications(true);
          setUnreadNotifications(0);
        }}
        onOpenQuickRun={() => setCurrentScreen('run-payroll')}
      />

      {/* Main Content Area: Offset by sidebar width (72 = 18rem = 288px) and top navbar height (16 = 4rem = 64px) */}
      <div className="pl-72 flex flex-col min-h-screen">
        <main className="relative pt-16 bg-background min-h-screen w-full px-space-xl py-space-lg">
          {!isScreenAllowed(activeRole, currentScreen) ? (
            <AccessRestricted
              currentScreen={currentScreen}
              activeRole={activeRole}
              onNavigate={setCurrentScreen}
              onSwitchRole={setActiveRole}
            />
          ) : (
            <>
              {currentScreen === 'run-payroll' && (
            <RunPayrollScreen
              onCommitPayRun={handleAddPayRun}
              onNavigateToCheckDesigner={() => setCurrentScreen('check-designer')}
              externalEmployees={employees}
            />
          )}

          {currentScreen === 'dashboard' && (
            <DashboardScreen
              payRuns={payRuns}
              onRunPayroll={handleAddPayRun}
              onNavigateToRunPayroll={() => setCurrentScreen('run-payroll')}
              onNavigateToCompliance={() => setCurrentScreen('tax-center')}
              onNavigateToCheckDesigner={() => setCurrentScreen('check-designer')}
              onNavigateToContractors={() => setCurrentScreen('contractors')}
            />
          )}

          {currentScreen === 'compliance' && (
            <ComplianceScreen stateRules={stateRules} />
          )}

          {currentScreen === 'contractors' && (
            <ContractorsScreen contractors={contractors} />
          )}

          {currentScreen === 'check-designer' && (
            <CheckDesignerScreen initialConfig={checkConfig} />
          )}

          {currentScreen === 'time-clock' && (
            <TimeClockScreen
              employees={employees}
              timecards={timecards}
              punchRecords={punchRecords}
              onPunch={handleTimePunch}
              onSyncToPayroll={handleSyncTimecardsToPayroll}
              onAddManualTimecard={(entry) => setTimecards(prev => [{ ...entry, id: `TC-${Date.now()}` }, ...prev])}
              onUpdateEmployeeHours={handleUpdateEmployeeHours}
            />
          )}

          {currentScreen === 'attendance' && (
            <AttendanceScreen
              employees={employees}
              attendanceSummaries={attendanceSummaries}
              absenceReports={absenceReports}
              onReportAbsence={handleReportAbsence}
              onUpdateAbsenceStatus={handleUpdateAbsenceStatus}
            />
          )}

          {(currentScreen === 'pto-requests' || currentScreen === 'time-off-leave') && (
            <TimeOffLeaveScreen />
          )}

          {currentScreen === 'scheduling' && (
            <SchedulingScreen
              shifts={shifts}
              employees={employees}
              onAddShift={handleAddShift}
              onUpdateShift={handleUpdateShift}
              onDeleteShift={handleDeleteShift}
            />
          )}

          {currentScreen === 'employee-directory' && (
            <EmployeeDirectoryScreen
              employees={employees}
              onAddEmployee={handleAddEmployee}
              onUpdateEmployee={handleUpdateEmployee}
              onDeleteEmployee={handleDeleteEmployee}
              onNavigateToPayroll={() => setCurrentScreen('run-payroll')}
            />
          )}

          {currentScreen === 'talent-hiring' && (
            <HiringAtsScreen
              candidates={candidates}
              jobRequisitions={jobRequisitions}
              onAddCandidate={handleAddCandidate}
              onUpdateCandidateStage={handleUpdateCandidateStage}
              onAddJobRequisition={handleAddJobRequisition}
              onTransferToOnboarding={handleTransferToOnboarding}
            />
          )}

          {currentScreen === 'talent-onboarding' && (
            <OnboardingScreen
              onboardingRecords={onboardingRecords}
              onActivateEmployee={handleActivateEmployee}
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onInitiateOnboarding={handleInitiateOnboarding}
              onNavigateToDirectory={() => setCurrentScreen('employee-directory')}
            />
          )}

          {(currentScreen === 'employee-portal' ||
            currentScreen === 'org-chart') && (
            <EmployeePortalScreen />
          )}

          {currentScreen === 'benefits' && (
            <BenefitsScreen />
          )}

          {currentScreen === 'general-ledger' && (
            <GeneralLedgerScreen />
          )}

          {currentScreen === 'tax-center' && (
            <TaxCenterScreen />
          )}

          {currentScreen === 'payroll-reports' && (
            <PayrollReportsScreen />
          )}

          {currentScreen === 'audit-logs' && (
            <AuditLogsScreen logs={auditLogs} />
          )}

          {currentScreen === 'users-roles' && (
            <UsersAndRolesScreen onNavigate={setCurrentScreen} />
          )}
            </>
          )}
        </main>
      </div>

      {/* Regulatory Notifications Drawer */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-surface-container-lowest h-full border-l border-surface-container p-space-lg shadow-2xl flex flex-col justify-between animate-fadeIn text-on-surface">
            <div>
              <div className="flex items-center justify-between border-b border-surface-container-low pb-space-md">
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-secondary text-[20px]">notifications_active</span>
                  <h3 className="font-title-md text-title-md font-bold text-on-surface">Regulatory Alerts</h3>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="rounded-lg p-1 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              <div className="mt-space-md space-y-space-sm font-body-sm text-body-sm">
                <div className="rounded-xl border border-surface-container-low bg-secondary-container p-space-md">
                  <div className="flex items-center justify-between font-bold text-on-secondary-container">
                    <span>IRS Form 941 Clearing</span>
                    <span className="font-mono text-[10px] text-secondary">12m ago</span>
                  </div>
                  <p className="text-on-secondary-container text-xs mt-1">
                    Quarterly Federal deposit of $512,400.00 reconciled and verified via EFTPS batch protocol.
                  </p>
                </div>

                <div className="rounded-xl border border-surface-container-low bg-surface-container-low p-space-md">
                  <div className="flex items-center justify-between font-bold text-on-surface">
                    <span>CA EDD DE-9C Match</span>
                    <span className="font-mono text-[10px] text-on-surface-variant">1h ago</span>
                  </div>
                  <p className="text-on-surface-variant text-xs mt-1">
                    California Employment Development Department roster confirmed 412 active state wage records.
                  </p>
                </div>

                <div className="rounded-xl border border-surface-container-low bg-surface-container-low p-space-md">
                  <div className="flex items-center justify-between font-bold text-on-surface">
                    <span>FX Forward Locked</span>
                    <span className="font-mono text-[10px] text-on-surface-variant">3h ago</span>
                  </div>
                  <p className="text-on-surface-variant text-xs mt-1">
                    EUR/USD and GBP/USD exchange rates secured for international contractor disbursement window.
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowNotifications(false)}
              className="w-full rounded-lg bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container py-2.5 font-title-sm text-title-sm shadow-sm cursor-pointer transition-all active:scale-95"
            >
              Mark All as Acknowledged
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
