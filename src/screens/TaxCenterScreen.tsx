import React, { useState } from 'react';
import { 
  TaxFilingItem, 
  TaxDepositPayment, 
  YearEndW2ValidationRecord, 
  FilingStatus 
} from '../types';
import { 
  INITIAL_TAX_FILINGS, 
  INITIAL_TAX_DEPOSITS, 
  INITIAL_YEAR_END_W2S 
} from '../data/taxCenterData';

export const TaxCenterScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    | 'overview' 
    | 'federal' 
    | 'state_local' 
    | 'filings' 
    | 'payments' 
    | 'year_end' 
    | 'documents' 
    | 'history' 
    | 'settings'
  >('overview');

  const [filings, setFilings] = useState<TaxFilingItem[]>(INITIAL_TAX_FILINGS);
  const [deposits, setDeposits] = useState<TaxDepositPayment[]>(INITIAL_TAX_DEPOSITS);
  const [w2Records, setW2Records] = useState<YearEndW2ValidationRecord[]>(INITIAL_YEAR_END_W2S);

  // Selected filing modal
  const [selectedFiling, setSelectedFiling] = useState<TaxFilingItem | null>(null);
  const [showPayModal, setShowPayModal] = useState<boolean>(false);
  const [payAmount, setPayAmount] = useState<number>(0);

  // Alert notification
  const [alert, setAlert] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);
  const triggerAlert = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 4500);
  };

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(val);
  };

  // Status Badge Helper
  const renderStatusBadge = (status: FilingStatus) => {
    switch (status) {
      case 'Accepted':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">✓ Accepted</span>;
      case 'Electronically Submitted':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">Submitted</span>;
      case 'Ready to File':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">Ready to File</span>;
      case 'Prepared':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">Prepared</span>;
      case 'Due Soon':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">Due Soon</span>;
      case 'Overdue':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">Overdue</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">{status}</span>;
    }
  };

  const handleMarkAsFiled = (filingId: string) => {
    setFilings(filings.map(f => {
      if (f.id === filingId) {
        return {
          ...f,
          status: 'Electronically Submitted',
          filedDate: new Date().toISOString().split('T')[0],
          confirmationNumber: `TRACE-MEF-${Math.floor(100000 + Math.random() * 900000)}`,
        };
      }
      return f;
    }));
    triggerAlert('Filing transmission dispatched to IRS/State MeF gateway. Confirmation trace recorded.', 'success');
  };

  const handleRecordDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFiling || payAmount <= 0) return;

    const updatedRemaining = Math.max(0, selectedFiling.remainingBalance - payAmount);
    setFilings(filings.map(f => {
      if (f.id === selectedFiling.id) {
        return {
          ...f,
          amountPaid: f.amountPaid + payAmount,
          remainingBalance: updatedRemaining,
          paymentStatus: updatedRemaining === 0 ? 'Paid' : 'Partially Paid',
        };
      }
      return f;
    }));

    const newDeposit: TaxDepositPayment = {
      id: `DEP-${Date.now()}`,
      agency: selectedFiling.jurisdiction === 'Federal' ? 'IRS (EFTPS)' : selectedFiling.jurisdiction,
      depositType: selectedFiling.form,
      amount: payAmount,
      period: selectedFiling.reportingPeriod,
      dueDate: selectedFiling.dueDate,
      paymentDate: new Date().toISOString().split('T')[0],
      status: 'Cleared',
      confirmationTrace: `EFTPS-${Math.floor(10000000 + Math.random() * 90000000)}`,
    };

    setDeposits([newDeposit, ...deposits]);
    setShowPayModal(false);
    setSelectedFiling(null);
    triggerAlert(`Tax payment of ${formatMoney(payAmount)} posted via electronic EFTPS settlement.`, 'success');
  };

  // Top metrics
  const nextDeadline = 'Oct 31, 2026 (Q3 Form 941 & State Returns)';
  const currentTaxLiability = filings.reduce((sum, f) => sum + f.taxLiability, 0);
  const upcomingDepositsTotal = deposits.filter(d => d.status === 'Scheduled').reduce((sum, d) => sum + d.amount, 0);
  const filingsDueCount = filings.filter(f => f.status === 'Ready to File' || f.status === 'Due Soon').length;
  const completedFilingsCount = filings.filter(f => f.status === 'Accepted' || f.status === 'Electronically Submitted').length;

  return (
    <div className="space-y-6 pb-20 select-none">
      {/* Alert Notification */}
      {alert && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs ${
          alert.type === 'error' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
        }`}>
          <span>{alert.msg}</span>
          <button onClick={() => setAlert(null)} className="cursor-pointer hover:opacity-70">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Tax Center & Filings</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
              IRS Modernized e-File (MeF) Ready
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Federal, State, and Local payroll tax compliance command center, EFTPS deposits, and annual W-2/W-3 reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('year_end')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-amber-600">stars</span>
            <span>Year-End W-2 Center</span>
          </button>
          <button
            type="button"
            onClick={() => triggerAlert('Automated tax calendar synchronized with IRS Notice 15 (Circular E) schedules.', 'info')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">sync</span>
            <span>Sync Agency Feeds</span>
          </button>
        </div>
      </div>

      {/* Top 6 KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-amber-700">Next Deadline</div>
          <div className="text-sm font-bold text-slate-900 mt-1">Oct 31, 2026</div>
          <div className="text-[11px] text-amber-600 mt-0.5">Q3 941 & State 9C</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-slate-400">Total Liability YTD</div>
          <div className="text-base font-bold text-slate-900 mt-1 font-mono">{formatMoney(currentTaxLiability)}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Federal + Multi-State</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-blue-600">Upcoming Deposits</div>
          <div className="text-base font-bold text-blue-800 mt-1 font-mono">{formatMoney(upcomingDepositsTotal)}</div>
          <div className="text-[11px] text-blue-600 mt-0.5">Scheduled EFTPS clearing</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-indigo-700">Filings Due</div>
          <div className="text-xl font-bold text-indigo-700 mt-1">{filingsDueCount} Forms</div>
          <div className="text-[11px] text-indigo-600 mt-0.5">Ready for sign & dispatch</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-emerald-700">Completed Filings</div>
          <div className="text-xl font-bold text-emerald-700 mt-1">{completedFilingsCount} Forms</div>
          <div className="text-[11px] text-emerald-600 mt-0.5">Accepted by agencies</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-slate-500">Action Required</div>
          <div className="text-xl font-bold text-emerald-700 mt-1">0 Flagged</div>
          <div className="text-[11px] text-emerald-600 mt-0.5">100% compliant</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
        {[
          { key: 'overview', label: 'Overview & Calendar', icon: 'calendar_month' },
          { key: 'federal', label: 'Federal Taxes (941/940)', icon: 'account_balance' },
          { key: 'state_local', label: 'State & Local Taxes', icon: 'map' },
          { key: 'filings', label: `Returns & Filings (${filings.length})`, icon: 'fact_check' },
          { key: 'payments', label: `Payments & Deposits (${deposits.length})`, icon: 'payments' },
          { key: 'year_end', label: 'Year-End (W-2 & W-3)', icon: 'stars' },
          { key: 'documents', label: 'Tax Documents', icon: 'folder' },
          { key: 'history', label: 'Audit History', icon: 'history' },
          { key: 'settings', label: 'Tax Setup & PINs', icon: 'settings' },
        ].map(t => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key as any)}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === t.key
                ? 'border-slate-900 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & CALENDAR */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Urgent Deadlines Banner */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start justify-between gap-3 text-xs">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-amber-600 text-[22px] shrink-0 mt-0.5">warning</span>
              <div>
                <strong className="text-amber-900 font-bold text-sm block">Q3 2026 Quarterly Filings Due in 7 Days</strong>
                <p className="text-amber-800 mt-0.5">
                  IRS Form 941, California DE-9C, Washington PFML, and New York NYS-45 returns are prepared with balanced wage schedules and zero remaining tax balance. Dispatches can be transmitted with 1-click.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('filings')}
              className="px-3.5 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-semibold whitespace-nowrap shadow-xs cursor-pointer"
            >
              Review Filings
            </button>
          </div>

          {/* Tax Calendar Component */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-600 text-[18px]">calendar_today</span>
                <h3 className="font-bold text-sm text-slate-900">Tax Compliance Calendar & Critical Milestones</h3>
              </div>
              <span className="text-xs text-slate-500">Semi-Weekly Depositor Schedule</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Next 7 Days</span>
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded">Urgent</span>
                </div>
                <div className="font-bold text-slate-900">Oct 23, 2026</div>
                <p className="text-slate-600 text-[11px]">EFTPS Semi-Weekly Deposit for Oct 15 pay date cleared ($124,180.20).</p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Next 30 Days</span>
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded">Quarterly</span>
                </div>
                <div className="font-bold text-slate-900">Oct 31, 2026</div>
                <p className="text-slate-600 text-[11px]">Q3 Form 941, CA DE-9C, WA ESD, and NY NYS-45 filing deadline.</p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Quarterly</span>
                  <span className="text-[10px] font-bold text-slate-700 bg-slate-200 px-1.5 py-0.2 rounded">FUTA</span>
                </div>
                <div className="font-bold text-slate-900">Jan 31, 2027</div>
                <p className="text-slate-600 text-[11px]">Q4 Form 941 & Annual Form 940 (Federal Unemployment) transmittal.</p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Year-End</span>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded">Annual</span>
                </div>
                <div className="font-bold text-slate-900">Jan 31, 2027</div>
                <p className="text-slate-600 text-[11px]">Furnish Forms W-2 to employees and file Copy A with SSA / BSO.</p>
              </div>
            </div>
          </div>

          {/* Staged Returns Preview */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Upcoming Filings Requiring Authorization ({filingsDueCount})
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('filings')}
                className="text-xs text-blue-600 font-semibold hover:underline cursor-pointer"
              >
                View all filings →
              </button>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {filings.filter(f => f.status === 'Ready to File').map(f => (
                <div key={f.id} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 hover:bg-slate-50">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-sm font-bold text-slate-900">{f.form}</strong>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-600 font-medium">{f.jurisdiction}</span>
                      {renderStatusBadge(f.status)}
                    </div>
                    <div className="text-slate-500 text-[11px] mt-0.5">{f.formTitle} — {f.reportingPeriod}</div>
                    <div className="text-slate-600 text-xs mt-1">
                      Tax Liability: <strong className="font-mono text-slate-800">{formatMoney(f.taxLiability)}</strong> | 
                      Paid: <strong className="font-mono text-emerald-700">{formatMoney(f.amountPaid)}</strong> | 
                      Remaining Due: <strong className="font-mono text-slate-900">{formatMoney(f.remainingBalance)}</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedFiling(f)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-white text-slate-700 font-semibold cursor-pointer"
                    >
                      Review Return
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMarkAsFiled(f.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white font-semibold cursor-pointer shadow-xs"
                    >
                      E-File Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FEDERAL TAXES */}
      {activeTab === 'federal' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Federal Payroll Tax Obligations (IRS)</h3>
            <p className="text-xs text-slate-500">
              Breakdown of Federal Income Tax (FIT), Social Security (OASDI), Medicare (HI), Additional Medicare, and Federal Unemployment (FUTA).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Form 941 (Employer Quarterly)</span>
                <div className="text-lg font-bold text-slate-900 font-mono">$247,080.70</div>
                <div className="text-slate-500">Includes $112k employee FIT, $107k OASDI, $28k Medicare.</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Form 940 (FUTA Annual)</span>
                <div className="text-lg font-bold text-slate-900 font-mono">$5,964.00</div>
                <div className="text-slate-500">0.6% on statutory $7,000 wage base per covered employee.</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Form W-2 / W-3 Wage Statements</span>
                <div className="text-lg font-bold text-emerald-700 font-mono">142 Statements</div>
                <div className="text-slate-500">Ready for SSA Business Services Online (BSO) filing.</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STATE & LOCAL TAXES */}
      {activeTab === 'state_local' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Multi-State Payroll Tax Registrations</h3>
            <p className="text-xs text-slate-500">
              State Income Tax (SIT), State Unemployment Insurance (SUI), and Mandatory Paid Family & Medical Leave (PFML).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">California (EDD)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">58 Staff</span>
                </div>
                <div className="text-slate-600 text-[11px]">
                  Account: <strong>992-4819-2</strong><br />
                  Forms: DE-9C (Quarterly), DE-88 (Coupons)<br />
                  SUI Rate: 3.4% • ETT: 0.1% • SDI: 1.1%
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Washington (ESD / DOR)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">32 Staff</span>
                </div>
                <div className="text-slate-600 text-[11px]">
                  Account: <strong>604-192-881</strong><br />
                  Forms: WA-PFML & WA Cares Combined<br />
                  SUI: 1.25% • PFML: 0.8% • WA Cares: 0.58%
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">New York (DTF / DOL)</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">18 Staff</span>
                </div>
                <div className="text-slate-600 text-[11px]">
                  Account: <strong>NY-884-1029</strong><br />
                  Forms: NYS-45 & NYS-1 Deposits<br />
                  Includes NYC Resident Local Withholding
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FILINGS TABLE */}
      {activeTab === 'filings' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-600 text-[18px]">fact_check</span>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Quarterly & Annual Payroll Tax Returns ({filings.length})
              </span>
            </div>
            <span className="text-xs text-slate-500">MeF Compliant</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                  <th className="py-2.5 px-4">Form & Title</th>
                  <th className="py-2.5 px-3">Jurisdiction</th>
                  <th className="py-2.5 px-3">Reporting Period</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3 text-right">Tax Liability</th>
                  <th className="py-2.5 px-3 text-right">Paid</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filings.map(f => (
                  <tr key={f.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{f.form}</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[240px]">{f.formTitle}</div>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-700">{f.jurisdiction}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">{f.reportingPeriod}</td>
                    <td className="py-3 px-3 font-mono font-bold text-slate-800">{f.dueDate}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{formatMoney(f.taxLiability)}</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-700">{formatMoney(f.amountPaid)}</td>
                    <td className="py-3 px-3 text-center">{renderStatusBadge(f.status)}</td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedFiling(f)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer mr-1"
                      >
                        Inspect
                      </button>
                      {f.status === 'Ready to File' && (
                        <button
                          type="button"
                          onClick={() => handleMarkAsFiled(f.id)}
                          className="px-2.5 py-1 rounded bg-slate-900 hover:bg-black text-white font-semibold cursor-pointer shadow-xs"
                        >
                          E-File
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: PAYMENTS & DEPOSITS */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-600 text-[18px]">payments</span>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                EFTPS & State Tax Deposit Payment Traces ({deposits.length})
              </span>
            </div>
            <span className="text-xs text-slate-500">Automated ACH Credit/Debit</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                  <th className="py-2.5 px-4">Agency</th>
                  <th className="py-2.5 px-3">Deposit Type</th>
                  <th className="py-2.5 px-3">Pay Period</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                  <th className="py-2.5 px-3">Due Date</th>
                  <th className="py-2.5 px-3">Payment Date</th>
                  <th className="py-2.5 px-3">Trace / Confirmation #</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deposits.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{d.agency}</td>
                    <td className="py-3 px-3">{d.depositType}</td>
                    <td className="py-3 px-3 text-slate-600">{d.period}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{formatMoney(d.amount)}</td>
                    <td className="py-3 px-3 font-mono text-slate-700">{d.dueDate}</td>
                    <td className="py-3 px-3 font-mono text-slate-700">{d.paymentDate || 'Scheduled'}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">{d.confirmationTrace || 'Pending Clearing'}</td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        d.status === 'Cleared' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {d.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: YEAR-END W-2 & W-3 */}
      {activeTab === 'year_end' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Year-End W-2 Wage & Tax Statement Audit</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Social Security Administration (SSA) BSO transmittal file generation and employee Box reconciliation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => triggerAlert('Generated IRS W-2 PDF packets for all 142 employees. Staged for electronic delivery.', 'success')}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
              >
                Generate W-2 Packets
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Box 1 Wages</span>
                <strong className="text-base font-mono text-slate-900">$18,420,500.00</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Box 2 Fed Withholding</span>
                <strong className="text-base font-mono text-slate-900">$2,940,110.00</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Box 3 OASDI Wage Base</span>
                <strong className="text-base font-mono text-slate-900">$18,100,000.00</strong>
              </div>
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                <span className="text-emerald-700 block text-[10px] uppercase font-bold">Wage Matching Audit</span>
                <strong className="text-base font-bold text-emerald-800">100% Balanced (Zero Variance)</strong>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Employee Form W-2 Sample Audit ({w2Records.length} of 142)
              </span>
              <span className="text-xs text-slate-500">SSA BSO Status: Pre-Validated</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                    <th className="py-2.5 px-4">Employee</th>
                    <th className="py-2.5 px-3">SSN Status</th>
                    <th className="py-2.5 px-3 text-right">Box 1 Wages</th>
                    <th className="py-2.5 px-3 text-right">Box 2 Fed Tax</th>
                    <th className="py-2.5 px-3 text-right">Box 3 SS Wages</th>
                    <th className="py-2.5 px-3 text-right">Box 5 Med Wages</th>
                    <th className="py-2.5 px-3">Reconciliation</th>
                    <th className="py-2.5 px-3">Distribution</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {w2Records.map(w => (
                    <tr key={w.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {w.employeeName}
                        <span className="font-mono text-slate-500 text-[11px] font-normal block">{w.ssnMasked}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {w.nameSsnStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{formatMoney(w.box1Wages)}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">{formatMoney(w.box2FedTax)}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">{formatMoney(w.box3SocialSecurityWages)}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">{formatMoney(w.box5MedicareWages)}</td>
                      <td className="py-3 px-3 text-emerald-700 font-semibold">{w.reconciliationStatus}</td>
                      <td className="py-3 px-3 text-slate-600">{w.distributionMethod}</td>
                      <td className="py-3 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {w.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: TAX DOCUMENTS, HISTORY, SETTINGS */}
      {(activeTab === 'documents' || activeTab === 'history' || activeTab === 'settings') && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-700">
              {activeTab === 'documents' ? 'folder' : activeTab === 'history' ? 'history' : 'settings'}
            </span>
            <h3 className="font-bold text-base text-slate-900 capitalize">{activeTab} Center</h3>
          </div>
          <p className="text-xs text-slate-500">
            {activeTab === 'documents' && 'Archived PDF copies of signed 941 schedules, DE-9C state returns, and EFTPS bank notices.'}
            {activeTab === 'history' && 'Immutable audit log of all tax calculations, e-file submissions, and IRS acceptance receipt acknowledgments.'}
            {activeTab === 'settings' && 'Corporate Federal EIN, State Unemployment account rates, and IRS Reporting Agent 8655 PIN authorizations.'}
          </p>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-2">
            <div className="font-semibold text-slate-900">Configured Entity Identifiers:</div>
            <div>• Federal Employer Identification Number (EIN): <strong className="font-mono">84-9102849</strong></div>
            <div>• IRS 10-Digit EFTPS Tax Identification PIN: <strong className="font-mono">••••••••98</strong></div>
            <div>• California EDD Employer Account Number: <strong className="font-mono">992-4819-2</strong></div>
            <div>• Washington Employment Security UBI / ESD: <strong className="font-mono">604-192-881</strong></div>
          </div>
        </div>
      )}

      {/* MODAL: INSPECT FILING DETAILS */}
      {selectedFiling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">{selectedFiling.form} — Return Summary</h3>
                <span className="text-xs text-slate-500">{selectedFiling.jurisdiction} • {selectedFiling.reportingPeriod}</span>
              </div>
              <button onClick={() => setSelectedFiling(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Liability</span>
                  <strong className="text-lg font-mono text-slate-900">{formatMoney(selectedFiling.taxLiability)}</strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Status</span>
                  <div className="mt-0.5">{renderStatusBadge(selectedFiling.status)}</div>
                </div>
              </div>

              <div className="p-3 border rounded-lg space-y-1.5">
                <div>Due Date: <strong className="font-mono">{selectedFiling.dueDate}</strong></div>
                <div>Amount Paid: <strong className="font-mono text-emerald-700">{formatMoney(selectedFiling.amountPaid)}</strong></div>
                <div>Remaining Due: <strong className="font-mono text-slate-900">{formatMoney(selectedFiling.remainingBalance)}</strong></div>
                {selectedFiling.confirmationNumber && (
                  <div>Trace Confirmation: <strong className="font-mono text-blue-700">{selectedFiling.confirmationNumber}</strong></div>
                )}
                {selectedFiling.notes && (
                  <div className="pt-2 border-t text-slate-600 italic">{selectedFiling.notes}</div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setPayAmount(selectedFiling.remainingBalance);
                  setShowPayModal(true);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
              >
                Record Payment
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFiling(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-semibold cursor-pointer hover:bg-slate-50"
                >
                  Close
                </button>
                {selectedFiling.status === 'Ready to File' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleMarkAsFiled(selectedFiling.id);
                      setSelectedFiling(null);
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white font-semibold cursor-pointer shadow-xs"
                  >
                    Submit Electronic Return
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RECORD PAYMENT */}
      {showPayModal && selectedFiling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Record Tax Deposit Payment</h3>
              <button onClick={() => setShowPayModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleRecordDeposit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Return</label>
                <div className="font-bold text-slate-900">{selectedFiling.form} — {selectedFiling.reportingPeriod}</div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Payment Amount ($ USD) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-bold focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white font-semibold cursor-pointer"
                >
                  Confirm Settlement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
