import React, { useState, useEffect } from 'react';
import { PayRun, Employee } from '../types';
import { EmployeePayrollEntry } from '../types/payrollWorkflow';
import { EarningsStep } from '../components/payroll/EarningsStep';
import { TimeAttendanceStep } from '../components/payroll/TimeAttendanceStep';
import { DeductionsTaxesStep } from '../components/payroll/DeductionsTaxesStep';
import { ReviewSignOffStep } from '../components/payroll/ReviewSignOffStep';
import { Avatar } from '../components/Avatar';

const INITIAL_EMPLOYEES: EmployeePayrollEntry[] = [
  {
    id: 'EMP-1048',
    name: 'Marcus Vance',
    role: 'Principal Systems Architect',
    department: 'Engineering',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    type: 'Salary',
    regularHours: 80,
    overtimeHours: 0,
    salaryBiweekly: 7500.0,
    bonus: 0,
    grossPay: 7500.0,
    taxes: 1950.0,
    deductions: 620.0,
    netPay: 4930.0,
    paymentMethod: 'Direct Deposit',
    status: 'Verified',
  },
  {
    id: 'EMP-1092',
    name: 'Sophia Sterling',
    role: 'VP Product Engineering',
    department: 'Product & Design',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    type: 'Salary',
    regularHours: 80,
    overtimeHours: 0,
    salaryBiweekly: 8333.33,
    bonus: 500.0,
    grossPay: 8833.33,
    taxes: 2385.0,
    deductions: 710.0,
    netPay: 5738.33,
    paymentMethod: 'Direct Deposit',
    status: 'Verified',
  },
  {
    id: 'EMP-1144',
    name: 'Liam Thorne',
    role: 'Staff DevOps & Cloud Reliability',
    department: 'Engineering',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    type: 'Salary',
    regularHours: 80,
    overtimeHours: 6.5,
    salaryBiweekly: 6666.67,
    bonus: 0,
    grossPay: 7187.5,
    taxes: 1890.0,
    deductions: 540.0,
    netPay: 4757.5,
    paymentMethod: 'Direct Deposit',
    status: 'Flagged',
    flagReason: 'Overtime requires Department Head sign-off',
  },
  {
    id: 'EMP-1205',
    name: 'Chloe Bennett',
    role: 'Director of Talent & Culture',
    department: 'Operations & Legal',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    type: 'Salary',
    regularHours: 80,
    overtimeHours: 0,
    salaryBiweekly: 5833.33,
    bonus: 250.0,
    grossPay: 6083.33,
    taxes: 1580.0,
    deductions: 490.0,
    netPay: 4013.33,
    paymentMethod: 'Direct Deposit',
    status: 'Verified',
  },
  {
    id: 'EMP-1289',
    name: 'Alex Rivera',
    role: 'Strategic Enterprise AE',
    department: 'Sales & Growth',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    type: 'Salary',
    regularHours: 80,
    overtimeHours: 0,
    salaryBiweekly: 5000.0,
    bonus: 3450.0,
    grossPay: 8450.0,
    taxes: 2280.0,
    deductions: 580.0,
    netPay: 5590.0,
    paymentMethod: 'Direct Deposit',
    status: 'Verified',
  },
  {
    id: 'EMP-1330',
    name: 'Dev Patel',
    role: 'Lead Data Analytics Engineer',
    department: 'Engineering',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    type: 'Hourly',
    regularHours: 80,
    overtimeHours: 0,
    hourlyRate: 72.5,
    bonus: 0,
    grossPay: 5800.0,
    taxes: 1480.0,
    deductions: 420.0,
    netPay: 3900.0,
    paymentMethod: 'Direct Deposit',
    status: 'Verified',
  },
  {
    id: 'EMP-1412',
    name: 'Maya Lin',
    role: 'Senior Financial Controller',
    department: 'Finance',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    type: 'Salary',
    regularHours: 80,
    overtimeHours: 0,
    salaryBiweekly: 6250.0,
    bonus: 0,
    grossPay: 6250.0,
    taxes: 1625.0,
    deductions: 510.0,
    netPay: 4115.0,
    paymentMethod: 'Paper Check',
    status: 'Review Needed',
    flagReason: 'Paper check election on file',
  },
  {
    id: 'EMP-1455',
    name: 'Jordan Reed',
    role: 'Customer Support Lead',
    department: 'Customer Experience',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    type: 'Hourly',
    regularHours: 80,
    overtimeHours: 4.0,
    hourlyRate: 48.0,
    bonus: 0,
    grossPay: 4128.0,
    taxes: 1070.0,
    deductions: 360.0,
    netPay: 2698.0,
    paymentMethod: 'FedNow Instant',
    status: 'Verified',
  },
];

interface RunPayrollScreenProps {
  onCommitPayRun?: (run: Partial<PayRun>) => void;
  onNavigateToCheckDesigner?: () => void;
  externalEmployees?: Employee[];
}

export const RunPayrollScreen: React.FC<RunPayrollScreenProps> = ({
  onCommitPayRun,
  onNavigateToCheckDesigner,
  externalEmployees,
}) => {
  const [employees, setEmployees] = useState<EmployeePayrollEntry[]>(() => {
    if (externalEmployees && externalEmployees.length > 0) {
      return externalEmployees.map(emp => ({
        id: emp.id,
        name: emp.name,
        role: emp.role,
        department: emp.department,
        avatar: emp.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        type: emp.type || 'Salary',
        regularHours: emp.regularHours || 80,
        overtimeHours: emp.overtimeHours || 0,
        hourlyRate: emp.hourlyRate,
        salaryBiweekly: emp.salaryBiweekly || (emp.salaryAnnual ? emp.salaryAnnual / 26 : 5000),
        bonus: emp.bonus || 0,
        grossPay: emp.grossPay || emp.salaryBiweekly || 5000,
        taxes: emp.taxes || ((emp.grossPay || 5000) * 0.25),
        deductions: emp.deductions || ((emp.grossPay || 5000) * 0.08),
        netPay: emp.netPay || ((emp.grossPay || 5000) * 0.67),
        paymentMethod: (emp.paymentMethod || 'Direct Deposit') as any,
        status: (emp.paymentMethod === 'Paper Check' ? 'Review Needed' : 'Verified') as any,
        flagReason: emp.paymentMethod === 'Paper Check' ? 'Paper check election on file' : undefined,
      }));
    }
    return INITIAL_EMPLOYEES;
  });

  useEffect(() => {
    if (externalEmployees && externalEmployees.length > 0) {
      setEmployees(externalEmployees.map(emp => ({
        id: emp.id,
        name: emp.name,
        role: emp.role,
        department: emp.department,
        avatar: emp.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        type: emp.type || 'Salary',
        regularHours: emp.regularHours || 80,
        overtimeHours: emp.overtimeHours || 0,
        hourlyRate: emp.hourlyRate,
        salaryBiweekly: emp.salaryBiweekly || (emp.salaryAnnual ? emp.salaryAnnual / 26 : 5000),
        bonus: emp.bonus || 0,
        grossPay: emp.grossPay || emp.salaryBiweekly || 5000,
        taxes: emp.taxes || ((emp.grossPay || 5000) * 0.25),
        deductions: emp.deductions || ((emp.grossPay || 5000) * 0.08),
        netPay: emp.netPay || ((emp.grossPay || 5000) * 0.67),
        paymentMethod: (emp.paymentMethod || 'Direct Deposit') as any,
        status: (emp.paymentMethod === 'Paper Check' ? 'Review Needed' : 'Verified') as any,
        flagReason: emp.paymentMethod === 'Paper Check' ? 'Paper check election on file' : undefined,
      })));
    }
  }, [externalEmployees]);

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedEmployees, setSelectedEmployees] = useState<string[]>(INITIAL_EMPLOYEES.map(e => e.id));
  const [selectedEmployeeForModal, setSelectedEmployeeForModal] = useState<EmployeePayrollEntry | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  // Live calculated totals based on all employees
  const totalGross = employees.reduce((acc, e) => acc + e.grossPay, 0) * 18.2;
  const totalTaxes = employees.reduce((acc, e) => acc + e.taxes, 0) * 18.2;
  const totalDeductions = employees.reduce((acc, e) => acc + e.deductions, 0) * 18.2;
  const totalNet = totalGross - totalTaxes - totalDeductions;

  const handleToggleSelectAll = () => {
    if (selectedEmployees.length === employees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees(employees.map(e => e.id));
    }
  };

  const handleToggleSelectEmployee = (id: string) => {
    setSelectedEmployees(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleUpdateBonus = (id: string, newBonus: number) => {
    setEmployees(prev => prev.map(e => {
      if (e.id !== id) return e;
      const base = e.type === 'Salary' ? (e.salaryBiweekly || 0) : ((e.regularHours * (e.hourlyRate || 0)) + (e.overtimeHours * (e.hourlyRate || 0) * 1.5));
      const gross = base + newBonus;
      const taxes = gross * 0.26;
      const net = gross - taxes - e.deductions;
      return {
        ...e,
        bonus: newBonus,
        grossPay: gross,
        taxes,
        netPay: net,
      };
    }));
  };

  const handleUpdateHours = (id: string, regular: number, overtime: number) => {
    setEmployees(prev => prev.map(e => {
      if (e.id !== id) return e;
      const rate = e.hourlyRate || 45;
      const gross = (regular * rate) + (overtime * rate * 1.5) + (e.bonus || 0);
      const taxes = gross * 0.26;
      const net = gross - taxes - e.deductions;
      return {
        ...e,
        regularHours: regular,
        overtimeHours: overtime,
        grossPay: gross,
        taxes,
        netPay: net,
      };
    }));
  };

  const handleMarkAllVerified = () => {
    setEmployees(prev => prev.map(e => ({ ...e, status: 'Verified', flagReason: undefined })));
    setBannerNotice('All 142 personnel payroll records verified.');
    setTimeout(() => setBannerNotice(null), 3500);
  };

  const handleAuthorizeAndSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setShowConfirmation(false);
      setBannerNotice('Pay Run authorized and signed! NACHA ACH direct deposit batch transmitted for 142 employees.');
      if (onCommitPayRun) {
        onCommitPayRun({
          id: `PR-2024-10B`,
          cycle: 'Oct 01 - Oct 15, 2024',
          payDate: 'Oct 20, 2024',
          totalEmployees: 142,
          grossAmount: totalGross,
          netDisbursements: totalNet,
          taxWithheld: totalTaxes,
          status: 'Settled',
          paymentMethod: 'Direct Deposit (ACH)',
        });
      }
    }, 1200);
  };

  return (
    <div className="space-y-space-lg select-none pb-28">
      {/* Banner Notice */}
      {bannerNotice && (
        <div className="flex items-center justify-between p-space-md rounded-xl bg-secondary-container text-on-secondary-container shadow-xs animate-fadeIn">
          <div className="flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-secondary">verified</span>
            <span className="font-title-sm text-title-sm">{bannerNotice}</span>
          </div>
          <button 
            type="button"
            onClick={() => setBannerNotice(null)}
            className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Screen Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-space-sm">
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Regular Semi-Monthly Payroll: Oct 01 - Oct 15
            </h1>
            <span className="px-space-sm py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm font-semibold">
              Draft • In Review
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Pay Date: <span className="font-semibold text-on-surface">Oct 20, 2024</span> • 142 Active Employees • ACH Direct Deposit & Paper Vouchers
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          <button
            type="button"
            onClick={() => {
              setBannerNotice('Exporting official NACHA ACH file and pre-flight payroll summary report...');
              setTimeout(() => setBannerNotice(null), 3500);
            }}
            className="flex items-center gap-space-xs h-10 px-space-md bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg font-title-sm text-title-sm border border-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Export Preview</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setBannerNotice('Timecard sync complete: All biometric clock punches matched with zero missing entries.');
              setTimeout(() => setBannerNotice(null), 3500);
            }}
            className="flex items-center gap-space-xs h-10 px-space-md bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg font-title-sm text-title-sm border border-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">sync</span>
            <span>Sync Timecards</span>
          </button>
          {onNavigateToCheckDesigner && (
            <button
              type="button"
              onClick={onNavigateToCheckDesigner}
              className="flex items-center gap-space-xs h-10 px-space-md bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg font-title-sm text-title-sm border border-surface-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">receipt_long</span>
              <span>Check Designer</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Workflow Stepper (Clicking tabs immediately updates the view) */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-xs border border-surface-container-low">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-space-md">
          {[
            { step: 1, title: 'Setup & Earnings', desc: 'Base pay, overtime & spot bonuses' },
            { step: 2, title: 'Time & Attendance', desc: 'Biometric punches & PTO hours' },
            { step: 3, title: 'Deductions & Taxes', desc: 'Multi-state nexus & 401(k)' },
            { step: 4, title: 'Review & Sign-Off', desc: 'Dual-officer authorization' },
          ].map((s) => {
            const isActive = currentStep === s.step;
            const isCompleted = currentStep > s.step;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setCurrentStep(s.step)}
                className={`flex items-center gap-space-sm p-space-sm rounded-xl text-left transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-secondary/10 border-secondary/30 text-on-surface font-semibold shadow-xs ring-1 ring-secondary/20'
                    : isCompleted
                    ? 'text-on-surface bg-surface-container-low/60 border-transparent hover:bg-surface-container'
                    : 'text-on-surface-variant border-transparent hover:bg-surface-container-low'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-title-sm text-title-sm shrink-0 transition-colors ${
                    isCompleted
                      ? 'bg-secondary text-on-secondary'
                      : isActive
                      ? 'bg-secondary text-on-secondary shadow-xs'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {isCompleted ? (
                    <span className="material-symbols-outlined text-[18px]">check</span>
                  ) : (
                    s.step
                  )}
                </div>
                <div className="min-w-0">
                  <p className={`font-title-sm text-title-sm leading-tight truncate ${isActive ? 'text-secondary font-bold' : ''}`}>
                    {s.title}
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-tight mt-0.5 truncate">
                    {s.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* DYNAMIC STEP CONTENT: Rendered conditionally based on currentStep */}
      {currentStep === 1 && (
        <EarningsStep
          employees={employees}
          selectedEmployees={selectedEmployees}
          onToggleSelectAll={handleToggleSelectAll}
          onToggleSelectEmployee={handleToggleSelectEmployee}
          onUpdateBonus={handleUpdateBonus}
          onViewEmployeePaystub={(emp) => setSelectedEmployeeForModal(emp)}
          onMarkAllVerified={handleMarkAllVerified}
          totalGross={totalGross}
          totalNet={totalNet}
          totalTaxes={totalTaxes}
          totalDeductions={totalDeductions}
        />
      )}

      {currentStep === 2 && (
        <TimeAttendanceStep
          employees={employees}
          selectedEmployees={selectedEmployees}
          onToggleSelectAll={handleToggleSelectAll}
          onToggleSelectEmployee={handleToggleSelectEmployee}
          onUpdateHours={handleUpdateHours}
          onViewEmployeePaystub={(emp) => setSelectedEmployeeForModal(emp)}
          onBannerNotice={(msg) => {
            setBannerNotice(msg);
            setTimeout(() => setBannerNotice(null), 3500);
          }}
        />
      )}

      {currentStep === 3 && (
        <DeductionsTaxesStep
          employees={employees}
          selectedEmployees={selectedEmployees}
          onToggleSelectAll={handleToggleSelectAll}
          onToggleSelectEmployee={() => {}}
          onViewEmployeePaystub={(emp) => setSelectedEmployeeForModal(emp)}
          onBannerNotice={(msg) => {
            setBannerNotice(msg);
            setTimeout(() => setBannerNotice(null), 3500);
          }}
        />
      )}

      {currentStep === 4 && (
        <ReviewSignOffStep
          employees={employees}
          totalGross={totalGross}
          totalNet={totalNet}
          totalTaxes={totalTaxes}
          totalDeductions={totalDeductions}
          onNavigateToCheckDesigner={onNavigateToCheckDesigner}
          onRequestAuthorization={() => setShowConfirmation(true)}
          onViewEmployeePaystub={(emp) => setSelectedEmployeeForModal(emp)}
        />
      )}

      {/* Sticky Bottom Execution Bar with Stepper Controls */}
      <div className="fixed bottom-0 left-72 right-0 bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-container-low px-space-xl py-space-md shadow-[0_-2px_12px_rgba(0,0,0,0.05)] z-30 flex flex-col sm:flex-row items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-lg">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
              Step {currentStep} of 4: {currentStep === 1 ? 'Earnings' : currentStep === 2 ? 'Time & Attendance' : currentStep === 3 ? 'Deductions & Taxes' : 'Review & Sign-Off'}
            </span>
            <p className="font-title-md text-title-md text-on-surface font-bold">
              142 Payees • ${totalNet.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Total Net
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-space-xs text-on-surface-variant font-body-sm text-body-sm border-l border-surface-container pl-space-lg">
            <span className="material-symbols-outlined text-[18px] text-secondary">verified_user</span>
            <span>ACH Cutoff: Oct 18 at 5:00 PM EST (Chase FedNow Primary)</span>
          </div>
        </div>

        <div className="flex items-center gap-space-sm w-full sm:w-auto justify-end">
          {currentStep > 1 && (
            <button
              type="button"
              onClick={() => setCurrentStep(prev => prev - 1)}
              className="flex items-center gap-1.5 h-10 px-space-md bg-surface-container hover:bg-surface-container-high text-on-surface rounded-lg font-title-sm text-title-sm transition-colors cursor-pointer border border-surface-container"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              <span>Back</span>
            </button>
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={() => setCurrentStep(prev => prev + 1)}
              className="flex items-center gap-1.5 h-10 px-space-lg bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container hover:text-on-secondary-container transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <span>Continue: {currentStep === 1 ? 'Time & Attendance' : currentStep === 2 ? 'Deductions & Taxes' : 'Review & Sign-Off'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowConfirmation(true)}
              className="flex items-center gap-space-xs h-10 px-space-lg bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container hover:text-on-secondary-container transition-all cursor-pointer shadow-sm active:scale-95"
            >
              <span className="material-symbols-outlined text-[18px]">lock</span>
              <span>Authorize & Submit Pay Run</span>
            </button>
          )}
        </div>
      </div>

      {/* Paystub Detail Modal */}
      {selectedEmployeeForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl max-w-lg w-full p-space-xl shadow-2xl space-y-space-md animate-fadeIn">
            <div className="flex items-start justify-between border-b border-surface-container pb-space-sm">
              <div className="flex items-center gap-space-sm">
                <Avatar
                  src={selectedEmployeeForModal.avatar}
                  name={selectedEmployeeForModal.name}
                  size="md"
                />
                <div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {selectedEmployeeForModal.name}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {selectedEmployeeForModal.role} • {selectedEmployeeForModal.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEmployeeForModal(null)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-space-sm">
              <div className="bg-surface-container-low p-space-md rounded-xl space-y-2">
                <div className="flex justify-between font-title-sm text-title-sm">
                  <span>Regular Earnings ({selectedEmployeeForModal.regularHours} hrs)</span>
                  <span className="font-mono">${(selectedEmployeeForModal.grossPay - selectedEmployeeForModal.bonus).toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center font-title-sm text-title-sm pt-1 border-t border-surface-container">
                  <span>Discretionary Bonus / Commission</span>
                  <div className="flex items-center gap-1">
                    <span className="text-on-surface-variant">$</span>
                    <input
                      type="number"
                      value={selectedEmployeeForModal.bonus}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        handleUpdateBonus(selectedEmployeeForModal.id, val);
                        setSelectedEmployeeForModal(prev => prev ? { ...prev, bonus: val } : null);
                      }}
                      className="w-24 px-2 py-1 bg-surface-container-lowest border border-surface-container rounded text-right font-mono text-sm focus:outline-none"
                    />
                  </div>
                </div>
                <div className="flex justify-between font-title-sm text-title-sm text-on-surface-variant">
                  <span>Taxes Withheld (Federal & State)</span>
                  <span className="font-mono">-${selectedEmployeeForModal.taxes.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-title-sm text-title-sm text-on-surface-variant">
                  <span>Medical & Dental Deductions</span>
                  <span className="font-mono">-${selectedEmployeeForModal.deductions.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-title-md text-title-md font-bold text-secondary pt-2 border-t border-surface-container">
                  <span>Estimated Net Pay</span>
                  <span className="font-mono">${selectedEmployeeForModal.netPay.toFixed(2)}</span>
                </div>
              </div>

              {selectedEmployeeForModal.flagReason && (
                <div className="p-space-sm rounded-lg bg-error-container text-on-error-container text-xs flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">info</span>
                  <span>{selectedEmployeeForModal.flagReason}</span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-space-sm pt-space-sm">
              <button
                type="button"
                onClick={() => {
                  setEmployees(prev => prev.map(e => e.id === selectedEmployeeForModal.id ? { ...e, status: 'Verified', flagReason: undefined } : e));
                  setSelectedEmployeeForModal(null);
                  setBannerNotice(`Approved and verified pay slip for ${selectedEmployeeForModal.name}.`);
                }}
                className="h-10 px-space-md bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container transition-colors cursor-pointer"
              >
                Approve Pay Slip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl max-w-md w-full p-space-xl shadow-2xl space-y-space-md animate-fadeIn">
            <div className="flex items-center gap-space-sm text-secondary">
              <span className="material-symbols-outlined text-[28px]">verified_user</span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Dual Authorization Required
              </h3>
            </div>

            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              You are about to authorize the release of <span className="font-semibold text-on-surface">${totalNet.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span> to 142 employees across 38 jurisdictions.
            </p>

            <div className="bg-surface-container-low p-space-md rounded-xl space-y-1 font-body-sm text-body-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">ACH Origination Rail:</span>
                <span className="font-semibold text-on-surface">Chase Treasury (NACHA Direct)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Settlement Date:</span>
                <span className="font-semibold text-on-surface">Oct 20, 2024</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Authorizing Signer:</span>
                <span className="font-semibold text-on-surface">Elena Rostova (CFO)</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-space-sm pt-space-sm">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setShowConfirmation(false)}
                className="h-10 px-space-md bg-surface-container hover:bg-surface-container-high text-on-surface rounded-lg font-title-sm text-title-sm transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleAuthorizeAndSubmit}
                className="flex items-center gap-space-xs h-10 px-space-lg bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container transition-colors cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <span className="material-symbols-outlined text-[18px] animate-spin">refresh</span>
                    <span>Transmitting Rails...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">send</span>
                    <span>Confirm & Release Funds</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
