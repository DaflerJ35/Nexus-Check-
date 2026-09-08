import React, { useState } from 'react';
import { PayRun } from '../types';

interface DashboardScreenProps {
  payRuns: PayRun[];
  onRunPayroll: (run: Partial<PayRun>) => void;
  onNavigateToRunPayroll?: () => void;
  onNavigateToCompliance: () => void;
  onNavigateToCheckDesigner: () => void;
  onNavigateToContractors: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  payRuns,
  onRunPayroll,
  onNavigateToRunPayroll,
  onNavigateToCompliance,
  onNavigateToCheckDesigner,
  onNavigateToContractors,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRun, setSelectedRun] = useState<PayRun | null>(null);
  const [showRunModal, setShowRunModal] = useState<boolean>(false);
  const [runStep, setRunStep] = useState<number>(1);
  const [isProcessingRun, setIsProcessingRun] = useState<boolean>(false);
  const [notificationBanner, setNotificationBanner] = useState<string | null>(null);

  const filteredRuns = payRuns.filter((run) => {
    const matchesFilter = filterStatus === 'All' || run.status === filterStatus;
    const matchesSearch =
      run.cycle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      run.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleStartPayrollProcess = () => {
    setIsProcessingRun(true);
    setTimeout(() => {
      setIsProcessingRun(false);
      setRunStep(3);
    }, 1000);
  };

  const handleFinalizeRun = () => {
    const newRun: PayRun = {
      id: `PR-2026-${Math.floor(Math.random() * 899 + 100)}`,
      cycle: 'Sep 16 - Sep 30, 2026',
      payDate: 'Oct 05, 2026',
      cutoffDate: 'Oct 02, 2026 at 5:00 PM EST',
      totalEmployees: 1420,
      grossAmount: 3450200.00,
      netDisbursements: 2625000.00,
      taxWithheld: 825200.00,
      status: 'Processing',
      paymentMethod: 'Direct Deposit (ACH)',
      complianceScore: 100,
    };
    onRunPayroll(newRun);
    setShowRunModal(false);
    setRunStep(1);
    setNotificationBanner(`Successfully queued Pay Run ${newRun.id}. NACHA batch originated to FedNow.`);
    setTimeout(() => setNotificationBanner(null), 5000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-space-lg select-none pb-12">
      {/* Alert banner if active */}
      {notificationBanner && (
        <div className="flex items-center justify-between p-space-md rounded-xl bg-secondary-container text-on-secondary-container shadow-xs animate-fadeIn">
          <div className="flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-secondary">verified</span>
            <span className="font-title-sm text-title-sm">{notificationBanner}</span>
          </div>
          <button onClick={() => setNotificationBanner(null)} className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-black/5 cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Page Title & Controls matching Template 1 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-space-md">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
            Executive Command Center
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Real-time workforce metrics, payroll disbursements, and automated tax compliance across 38 jurisdictions.
          </p>
        </div>
        <div className="flex items-center gap-space-sm">
          <button
            onClick={onNavigateToCheckDesigner}
            className="flex items-center gap-space-xs h-10 px-space-md bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg font-title-sm text-title-sm border border-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">receipt_long</span>
            <span>Check Designer</span>
          </button>
          <button
            onClick={() => {
              if (onNavigateToRunPayroll) onNavigateToRunPayroll();
              else {
                setRunStep(1);
                setShowRunModal(true);
              }
            }}
            className="flex items-center gap-space-xs h-10 px-space-md bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container hover:text-on-secondary-container transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">play_circle</span>
            <span>Run Regular Payroll</span>
          </button>
        </div>
      </div>

      {/* Metric Cards - 4 Light Containers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        {/* Card 1: Next Payroll Run */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_1px_6px_rgba(0,0,0,0.03)] border border-surface-container-low flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Next Scheduled Pay Run
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface">
              <span className="material-symbols-outlined text-[18px]">calendar_today</span>
            </div>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
              Oct 20, 2024
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 flex items-center gap-1.5">
              <span>Cutoff: Oct 18, 5:00 PM EST</span>
              <span>•</span>
              <span className="font-semibold text-secondary">142 Payees</span>
            </p>
          </div>
        </div>

        {/* Card 2: MTD Total Disbursements */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_1px_6px_rgba(0,0,0,0.03)] border border-surface-container-low flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              MTD Disbursements
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-secondary">
              <span className="material-symbols-outlined text-[18px]">payments</span>
            </div>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              $482,910.45
            </span>
            <p className="font-body-sm text-body-sm text-secondary font-semibold mt-1 flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
              <span>+3.2% vs previous month</span>
            </p>
          </div>
        </div>

        {/* Card 3: Multi-State Tax Reserve */}
        <div 
          onClick={onNavigateToCompliance}
          className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_1px_6px_rgba(0,0,0,0.03)] border border-surface-container-low flex flex-col justify-between cursor-pointer hover:border-surface-container transition-colors group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Tax Nexus & Filing Reserve
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface group-hover:text-secondary transition-colors">
              <span className="material-symbols-outlined text-[18px]">verified</span>
            </div>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              $124,180.20
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 group-hover:text-secondary transition-colors">
              38 Active State Jurisdictions →
            </p>
          </div>
        </div>

        {/* Card 4: Total Workforce Headcount */}
        <div 
          onClick={onNavigateToContractors}
          className="bg-surface-container-lowest p-space-lg rounded-xl shadow-[0_1px_6px_rgba(0,0,0,0.03)] border border-surface-container-low flex flex-col justify-between cursor-pointer hover:border-surface-container transition-colors group"
        >
          <div className="flex justify-between items-start">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Total Active Personnel
            </span>
            <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface group-hover:text-secondary transition-colors">
              <span className="material-symbols-outlined text-[18px]">groups</span>
            </div>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface">
              142 Personnel
            </span>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
              128 W-2 Employees • 14 Global Contractors
            </p>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-space-md">
        {/* Left Column: Recent Pay Runs Table & Visual Graph (2 Cols) */}
        <div className="lg:col-span-2 space-y-space-md">
          {/* Table Container */}
          <div className="bg-surface-container-lowest rounded-xl shadow-[0_1px_6px_rgba(0,0,0,0.03)] border border-surface-container-low p-space-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-md border-b border-surface-container-low">
              <div>
                <h2 className="font-title-md text-title-md text-on-surface font-semibold">
                  Recent Payroll Batches & Executions
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  FedNow real-time rails, Chase NACHA batches, and paper disbursement records
                </p>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-space-xs">
                {(['All', 'Settled', 'Processing', 'Draft'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`px-space-sm py-1 rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer ${
                      filterStatus === st
                        ? 'bg-surface-container-high text-on-surface font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container-low'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            <div className="divide-y divide-surface-container-low mt-space-sm">
              {filteredRuns.map((run) => (
                <div
                  key={run.id}
                  onClick={() => setSelectedRun(run)}
                  className="py-space-md flex items-center justify-between hover:bg-surface-container-low/50 px-space-xs rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-space-md">
                    <div className="w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center text-on-surface">
                      <span className="material-symbols-outlined text-[20px]">
                        {run.paymentMethod.includes('Real-Time')
                          ? 'bolt'
                          : run.paymentMethod.includes('Paper')
                          ? 'receipt_long'
                          : 'account_balance'}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-title-sm text-title-sm text-on-surface font-semibold">
                          {run.cycle}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full font-label-sm text-label-sm font-semibold ${
                            run.status === 'Settled'
                              ? 'bg-secondary-container text-on-secondary-container'
                              : run.status === 'Processing'
                              ? 'bg-surface-container-high text-on-surface'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          {run.status}
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        {run.id} • Paid on {run.payDate} • {run.totalEmployees} payees
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-data-mono text-data-mono text-on-surface font-bold text-base tabular-nums">
                      {formatCurrency(run.netDisbursements)}
                    </span>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                      Gross: {formatCurrency(run.grossAmount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Variance Breakdown / Analytics Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-[0_1px_6px_rgba(0,0,0,0.03)] border border-surface-container-low p-space-lg">
            <h3 className="font-title-md text-title-md text-on-surface font-semibold mb-space-md">
              Cost Center & Earnings Breakdown
            </h3>
            <div className="space-y-space-sm font-body-sm text-body-sm">
              <div>
                <div className="flex justify-between text-on-surface font-medium mb-1">
                  <span>Gross Base Wages & Salaries</span>
                  <span className="font-data-mono">$384,200.00 (79.5%)</span>
                </div>
                <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                  <div className="h-full bg-secondary" style={{ width: '79.5%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-on-surface font-medium mb-1">
                  <span>Federal, FICA & State Withholdings</span>
                  <span className="font-data-mono">$124,180.20 (25.7%)</span>
                </div>
                <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                  <div className="h-full bg-on-surface" style={{ width: '25.7%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-on-surface font-medium mb-1">
                  <span>Medical, Vision & 401(k) Pre-Tax Benefits</span>
                  <span className="font-data-mono">$38,450.00 (7.9%)</span>
                </div>
                <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                  <div className="h-full bg-secondary-container" style={{ width: '7.9%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Actions & Regulatory Radar (1 Col) */}
        <div className="space-y-space-md">
          {/* Quick Actions Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-[0_1px_6px_rgba(0,0,0,0.03)] border border-surface-container-low p-space-lg">
            <h3 className="font-title-md text-title-md text-on-surface font-semibold mb-space-sm">
              Quick Operations
            </h3>
            <div className="space-y-space-xs">
              <button
                onClick={() => {
                  if (onNavigateToRunPayroll) onNavigateToRunPayroll();
                  else {
                    setRunStep(1);
                    setShowRunModal(true);
                  }
                }}
                className="w-full flex items-center justify-between p-space-sm rounded-lg hover:bg-surface-container-low transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-secondary text-[20px]">payments</span>
                  <div>
                    <p className="font-title-sm text-title-sm text-on-surface leading-tight">Run Semi-Monthly Payroll</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Review 142 timecards & approve</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">chevron_right</span>
              </button>

              <button
                onClick={onNavigateToCheckDesigner}
                className="w-full flex items-center justify-between p-space-sm rounded-lg hover:bg-surface-container-low transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-on-surface text-[20px]">receipt_long</span>
                  <div>
                    <p className="font-title-sm text-title-sm text-on-surface leading-tight">Check Designer & MICR Studio</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">ANSI standard check stock</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">chevron_right</span>
              </button>

              <button
                onClick={onNavigateToCompliance}
                className="w-full flex items-center justify-between p-space-sm rounded-lg hover:bg-surface-container-low transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-on-surface text-[20px]">account_balance</span>
                  <div>
                    <p className="font-title-sm text-title-sm text-on-surface leading-tight">Tax Nexus Center</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Review 38 state filings</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">chevron_right</span>
              </button>

              <button
                onClick={onNavigateToContractors}
                className="w-full flex items-center justify-between p-space-sm rounded-lg hover:bg-surface-container-low transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-on-surface text-[20px]">public</span>
                  <div>
                    <p className="font-title-sm text-title-sm text-on-surface leading-tight">Global Contractor FX</p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">W-8BEN & cross-border rails</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* Compliance & Audit Radar */}
          <div className="bg-surface-container-lowest rounded-xl shadow-[0_1px_6px_rgba(0,0,0,0.03)] border border-surface-container-low p-space-lg space-y-space-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-title-md text-title-md text-on-surface font-semibold">
                Compliance Radar
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                100% Score
              </span>
            </div>

            <div className="space-y-space-xs font-body-sm text-body-sm">
              <div className="p-space-sm rounded-lg bg-surface-container-low flex items-start gap-space-sm">
                <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">check_circle</span>
                <div>
                  <p className="font-title-sm text-title-sm text-on-surface">IRS Form 941 Match</p>
                  <p className="text-on-surface-variant text-xs">Quarterly Federal withholding verified with EFTPS</p>
                </div>
              </div>

              <div className="p-space-sm rounded-lg bg-surface-container-low flex items-start gap-space-sm">
                <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">check_circle</span>
                <div>
                  <p className="font-title-sm text-title-sm text-on-surface">California EDD DE-9C</p>
                  <p className="text-on-surface-variant text-xs">412 active remote employees registered</p>
                </div>
              </div>

              <div className="p-space-sm rounded-lg bg-surface-container-low flex items-start gap-space-sm">
                <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">check_circle</span>
                <div>
                  <p className="font-title-sm text-title-sm text-on-surface">SOC-2 Immutable Ledger</p>
                  <p className="text-on-surface-variant text-xs">All disbursements signed with SHA-256 signatures</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pay Run Initiation Modal */}
      {showRunModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl max-w-lg w-full p-space-xl shadow-2xl space-y-space-md animate-fadeIn">
            <div className="flex items-start justify-between border-b border-surface-container pb-space-sm">
              <div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Run Payroll: Oct 01 - Oct 15
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Step {runStep} of 3: Pre-Flight Settlement Check
                </p>
              </div>
              <button
                onClick={() => setShowRunModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {runStep === 1 && (
              <div className="space-y-space-sm font-body-md text-body-md text-on-surface">
                <p className="text-on-surface-variant">
                  Ready to calculate net disbursements for <span className="font-semibold text-on-surface">142 employees</span>.
                </p>
                <div className="bg-surface-container-low p-space-md rounded-xl space-y-2">
                  <div className="flex justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface-variant">Estimated Gross:</span>
                    <span className="font-mono font-bold">$482,910.45</span>
                  </div>
                  <div className="flex justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface-variant">Federal & State Taxes:</span>
                    <span className="font-mono font-bold text-on-surface-variant">-$124,180.20</span>
                  </div>
                  <div className="flex justify-between font-title-sm text-title-sm pt-2 border-t border-surface-container text-secondary">
                    <span>Est. Net ACH Disbursement:</span>
                    <span className="font-mono font-bold">$320,280.25</span>
                  </div>
                </div>
              </div>
            )}

            {runStep === 2 && (
              <div className="py-space-xl text-center space-y-space-sm">
                <span className="material-symbols-outlined text-secondary text-[40px] animate-spin">
                  sync
                </span>
                <p className="font-title-md text-title-md text-on-surface font-semibold">
                  Validating Multi-State Tax Rules...
                </p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  Checking NACHA transit routing codes and state withholding reciprocity.
                </p>
              </div>
            )}

            {runStep === 3 && (
              <div className="space-y-space-sm">
                <div className="p-space-md rounded-xl bg-secondary-container text-on-secondary-container text-center">
                  <span className="material-symbols-outlined text-[32px] text-secondary">verified_user</span>
                  <h4 className="font-title-md text-title-md font-bold mt-1">Pre-Flight Validation Succeeded</h4>
                  <p className="text-xs mt-1">142/142 timecards validated. 0 compliance errors flagged.</p>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-space-sm pt-space-sm">
              <button
                onClick={() => setShowRunModal(false)}
                className="h-10 px-space-md bg-surface-container hover:bg-surface-container-high text-on-surface rounded-lg font-title-sm text-title-sm transition-colors cursor-pointer"
              >
                Cancel
              </button>
              {runStep === 1 && (
                <button
                  onClick={() => {
                    setRunStep(2);
                    handleStartPayrollProcess();
                  }}
                  className="h-10 px-space-md bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container transition-colors cursor-pointer"
                >
                  Start Pre-Flight Verification
                </button>
              )}
              {runStep === 3 && (
                <button
                  onClick={handleFinalizeRun}
                  className="h-10 px-space-md bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container transition-colors cursor-pointer"
                >
                  Authorize & Commit Pay Run
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pay Run Summary Detail Modal */}
      {selectedRun && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl max-w-md w-full p-space-xl shadow-2xl space-y-space-md animate-fadeIn">
            <div className="flex items-start justify-between border-b border-surface-container pb-space-sm">
              <div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  {selectedRun.id}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {selectedRun.cycle}
                </p>
              </div>
              <button
                onClick={() => setSelectedRun(null)}
                className="w-8 h-8 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="bg-surface-container-low p-space-md rounded-xl space-y-2 font-body-sm text-body-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Disbursement Status:</span>
                <span className="font-semibold text-secondary">{selectedRun.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Settlement Date:</span>
                <span className="font-mono">{selectedRun.payDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Payment Method:</span>
                <span>{selectedRun.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Active Payees:</span>
                <span className="font-mono">{selectedRun.totalEmployees}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-surface-container font-title-sm text-title-sm text-on-surface">
                <span>Net Released:</span>
                <span className="font-mono text-secondary font-bold">{formatCurrency(selectedRun.netDisbursements)}</span>
              </div>
            </div>

            <div className="flex justify-end pt-space-sm">
              <button
                onClick={() => setSelectedRun(null)}
                className="h-10 px-space-md bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
