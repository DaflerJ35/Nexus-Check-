import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';

interface EmployeePortalScreenProps {
  initialTab?: string;
}

export const EmployeePortalScreen: React.FC<EmployeePortalScreenProps> = ({ initialTab = 'dashboard' }) => {
  const { activeRole } = useTheme();
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [checkingPercent, setCheckingPercent] = useState<number>(80);
  const [filingStatus, setFilingStatus] = useState<string>('Single');
  const [dependentsClaimed, setDependentsClaimed] = useState<number>(0);
  const [extraWithholding, setExtraWithholding] = useState<number>(50);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Profile editable state
  const [phone, setPhone] = useState('(415) 555-0128');
  const [address, setAddress] = useState('742 Evergreen Terrace, Apt 4B, San Francisco, CA 94110');
  const [emergencyContact, setEmergencyContact] = useState('Elena Vance (Spouse) • (415) 555-0199');

  const savingsPercent = 100 - checkingPercent;

  const grossSemiMonthly = 7500.00; // $180,000 / 24
  const preTaxDeductions = 450.00 + 150.00 + 180.00 + 32.00; // 401k, HSA, Med, Dental = $812.00
  const taxableGross = grossSemiMonthly - preTaxDeductions;

  // Withholding adjustment
  const fedTax = 1020.40 + extraWithholding - dependentsClaimed * 38;
  const ficaTaxes = 465.00 + 108.75; // SS + Medicare
  const caTaxes = 495.20 + 75.00; // SIT + SDI
  const totalTaxes = fedTax + ficaTaxes + caTaxes;
  const netTakeHome = taxableGross - totalTaxes;

  const checkingAmount = (netTakeHome * checkingPercent) / 100;
  const savingsAmount = (netTakeHome * savingsPercent) / 100;

  const handleSaveElections = () => {
    setSaveBanner('IRS Form W-4 elections and ACH direct deposit split saved successfully.');
    setTimeout(() => setSaveBanner(null), 5000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveBanner('Personal contact details & emergency contact updated in personnel file.');
    setTimeout(() => setSaveBanner(null), 4000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Save Notification */}
      {saveBanner && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800 shadow-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-emerald-600">check_circle</span>
            <span className="font-semibold">{saveBanner}</span>
          </div>
          <button onClick={() => setSaveBanner(null)} className="text-emerald-600 hover:text-emerald-900 cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-surface-container pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-secondary/15 text-secondary font-mono">
              Self-Service Hub
            </span>
            <span className="text-xs text-on-surface-variant font-mono">
              Logged in as: Marcus Vance (EMP-1048)
            </span>
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface font-bold tracking-tight mt-1">
            Employee Self-Service Portal
          </h1>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Manage your personal profile, review digital pay vouchers, configure tax forms, and monitor your benefits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl border border-surface-container bg-surface-container-lowest px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container transition-all cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">download</span>
            <span>Download Official Paystub</span>
          </button>
          <button
            onClick={handleSaveElections}
            className="flex items-center gap-2 rounded-xl bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container px-4 py-2 font-title-sm text-xs shadow-xs transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[16px]">save</span>
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-surface-container text-xs">
        {[
          { id: 'dashboard', label: 'My Dashboard', icon: 'dashboard' },
          { id: 'paystubs', label: 'Pay Stubs & Earnings', icon: 'payments' },
          { id: 'tax-docs', label: 'Tax Documents (W-2)', icon: 'description' },
          { id: 'direct-deposit', label: 'Direct Deposit', icon: 'account_balance' },
          { id: 'profile', label: 'My Profile', icon: 'person' },
          { id: 'benefits', label: 'My Benefits & Dependents', icon: 'health_and_safety' },
          { id: 'timesheet', label: 'My Timesheet', icon: 'timelapse' },
          { id: 'documents', label: 'My Documents', icon: 'folder_shared' },
          { id: 'security', label: 'Security & Settings', icon: 'security' },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-xl font-semibold transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
              activeTab === tab.id
                ? 'bg-secondary text-on-secondary shadow-xs'
                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB: DASHBOARD / PAYSTUBS */}
      {(activeTab === 'dashboard' || activeTab === 'paystubs') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
          {/* Left Col: Digital Interactive Paystub (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-surface-container bg-surface-container-lowest p-6 shadow-xs font-sans">
              {/* Paystub Header */}
              <div className="flex items-start justify-between border-b border-surface-container pb-4">
                <div>
                  <span className="text-[10px] font-bold text-secondary tracking-wider uppercase font-mono">
                    OFFICIAL EARNINGS STATEMENT
                  </span>
                  <h3 className="text-lg font-bold text-on-surface mt-0.5">Apex Global Technologies LLC</h3>
                  <p className="text-xs text-on-surface-variant">555 Mission St, Suite 2400, San Francisco, CA 94105</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-on-surface">Pay Period: Oct 01 - Oct 15, 2024</p>
                  <p className="text-[11px] text-on-surface-variant">Pay Date: Oct 20, 2024</p>
                  <p className="text-[10px] font-mono text-secondary mt-0.5">Direct Deposit Ref: #ACH-982104</p>
                </div>
              </div>

              {/* Employee Info */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-surface-container text-xs">
                <div>
                  <span className="text-on-surface-variant text-[10px] font-medium block">EMPLOYEE NAME</span>
                  <span className="font-bold text-on-surface text-sm">Marcus Vance</span>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] font-medium block">EMPLOYEE ID</span>
                  <span className="font-mono font-semibold text-on-surface">EMP-1048</span>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] font-medium block">TAX CLASSIFICATION</span>
                  <span className="font-semibold text-on-surface">{filingStatus}</span>
                </div>
                <div>
                  <span className="text-on-surface-variant text-[10px] font-medium block">ANNUAL SALARY</span>
                  <span className="font-mono font-bold text-secondary">$180,000.00</span>
                </div>
              </div>

              {/* Breakdown Columns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-b border-surface-container text-xs">
                {/* Earnings & Pre-tax */}
                <div className="space-y-2.5">
                  <p className="font-bold text-on-surface text-xs border-b border-surface-container-low pb-1.5">
                    Earnings & Pre-Tax Deductions
                  </p>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Regular Salary (80.0 hrs):</span>
                    <span className="font-mono font-semibold text-on-surface">${grossSemiMonthly.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">401(k) Contribution (6%):</span>
                    <span className="font-mono font-semibold text-rose-600">-$450.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">HSA Health Savings Account:</span>
                    <span className="font-mono font-semibold text-rose-600">-$150.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Medical Insurance (Anthem PPO):</span>
                    <span className="font-mono font-semibold text-rose-600">-$180.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Delta Dental & VSP Vision:</span>
                    <span className="font-mono font-semibold text-rose-600">-$32.00</span>
                  </div>
                </div>

                {/* Statutory Tax Withholdings */}
                <div className="space-y-2.5">
                  <p className="font-bold text-on-surface text-xs border-b border-surface-container-low pb-1.5">
                    Taxes & Statutory Withholdings
                  </p>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Federal Income Tax (W-4):</span>
                    <span className="font-mono font-semibold text-rose-600">-${fedTax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Social Security (6.20%):</span>
                    <span className="font-mono font-semibold text-rose-600">-${(ficaTaxes * 0.81).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Medicare Hospital Tax (1.45%):</span>
                    <span className="font-mono font-semibold text-rose-600">-${(ficaTaxes * 0.19).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">California State Tax (SIT):</span>
                    <span className="font-mono font-semibold text-rose-600">-${(caTaxes * 0.87).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">CA Disability Insurance (SDI):</span>
                    <span className="font-mono font-semibold text-rose-600">-${(caTaxes * 0.13).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Net Take-Home Hero Strip */}
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-surface-container-low -mx-6 -mb-6 p-6 rounded-b-2xl border-t border-surface-container">
                <div>
                  <span className="text-[10px] uppercase font-bold text-on-surface-variant tracking-wider">
                    NET TAKE-HOME DISBURSEMENT
                  </span>
                  <p className="text-2xl font-bold text-secondary font-mono tracking-tight mt-0.5">
                    ${netTakeHome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>

                <div className="text-left sm:text-right text-xs">
                  <p className="text-on-surface font-semibold">ACH Direct Deposit</p>
                  <p className="text-on-surface-variant font-mono text-[11px] mt-0.5">
                    Primary Checking (Chase x-4819): ${(checkingAmount).toFixed(2)} ({checkingPercent}%)
                  </p>
                  <p className="text-on-surface-variant font-mono text-[11px]">
                    Marcus High-Yield Savings: ${(savingsAmount).toFixed(2)} ({savingsPercent}%)
                  </p>
                </div>
              </div>
            </div>

            {/* Historical Paystubs Table */}
            <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-5 shadow-xs">
              <h4 className="font-title-sm text-xs font-bold uppercase tracking-wider text-on-surface mb-3">
                Historical Paystub Statements
              </h4>
              <div className="divide-y divide-surface-container-low text-xs">
                {[
                  { date: 'Oct 20, 2024', period: 'Oct 01 - Oct 15, 2024', gross: 7500.00, net: 4930.00, id: 'STUB-104' },
                  { date: 'Oct 05, 2024', period: 'Sep 16 - Sep 30, 2024', gross: 7500.00, net: 4930.00, id: 'STUB-103' },
                  { date: 'Sep 20, 2024', period: 'Sep 01 - Sep 15, 2024', gross: 7500.00, net: 4930.00, id: 'STUB-102' },
                  { date: 'Sep 05, 2024', period: 'Aug 16 - Aug 31, 2024', gross: 7500.00, net: 4930.00, id: 'STUB-101' },
                ].map(s => (
                  <div key={s.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-on-surface">{s.date}</div>
                      <div className="text-[11px] text-on-surface-variant">{s.period}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-on-surface">${s.net.toFixed(2)}</div>
                      <div className="text-[10px] text-on-surface-variant font-mono">Gross ${s.gross.toFixed(2)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="p-1 text-on-surface-variant hover:text-secondary cursor-pointer"
                      title="Download PDF"
                    >
                      <span className="material-symbols-outlined text-[18px]">download</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Col: Interactive Elections & Benefits (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Direct Deposit Split Card */}
            <div className="rounded-2xl border border-surface-container bg-surface-container-lowest p-6 shadow-xs text-xs space-y-4">
              <h3 className="text-sm font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-secondary">call_split</span>
                <span>Direct Deposit Multi-Account Split</span>
              </h3>
              <p className="text-on-surface-variant text-xs leading-relaxed">
                Automatically allocate your net take-home between your primary operating checking and your high-yield savings account.
              </p>

              <div className="pt-2">
                <div className="flex justify-between font-semibold text-xs text-on-surface mb-2">
                  <span>Primary Checking ({checkingPercent}%)</span>
                  <span>High-Yield Savings ({savingsPercent}%)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={checkingPercent}
                  onChange={(e) => setCheckingPercent(Number(e.target.value))}
                  className="w-full cursor-pointer accent-secondary h-2 bg-surface-container rounded-lg"
                />
                <div className="flex justify-between font-mono font-bold text-sm mt-3">
                  <span className="text-on-surface">${checkingAmount.toFixed(2)}</span>
                  <span className="text-secondary">${savingsAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Form W-4 Withholding Simulator */}
            <div className="rounded-2xl border border-surface-container bg-surface-container-lowest p-6 shadow-xs text-xs space-y-4">
              <h3 className="text-sm font-bold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-secondary">tune</span>
                <span>IRS Form W-4 Withholding Simulator</span>
              </h3>

              <div>
                <label className="block font-medium text-on-surface text-xs mb-1">Tax Filing Status (Step 1c)</label>
                <select
                  value={filingStatus}
                  onChange={(e) => setFilingStatus(e.target.value)}
                  className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-on-surface font-medium focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden cursor-pointer"
                >
                  <option value="Single">Single or Married filing separately</option>
                  <option value="Married Filing Jointly">Married filing jointly (or qualifying surviving spouse)</option>
                  <option value="Head of Household">Head of household</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-on-surface text-xs mb-1">Dependents (Step 3)</label>
                  <input
                    type="number"
                    min="0"
                    max="6"
                    value={dependentsClaimed}
                    onChange={(e) => setDependentsClaimed(Number(e.target.value))}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 font-mono text-on-surface font-bold focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-medium text-on-surface text-xs mb-1">Extra Withholding ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="25"
                    value={extraWithholding}
                    onChange={(e) => setExtraWithholding(Number(e.target.value))}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 font-mono text-on-surface font-bold focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-surface-container bg-surface-container-low p-4 text-xs text-on-surface-variant space-y-2">
                <div className="flex justify-between">
                  <span>Federal Tax Per Period:</span>
                  <span className="font-bold text-on-surface font-mono">${fedTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Projected Annual Federal Tax:</span>
                  <span className="font-bold text-secondary font-mono">${(fedTax * 24).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: TAX DOCUMENTS (W-2) */}
      {activeTab === 'tax-docs' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-6 shadow-xs">
            <h3 className="font-title-sm text-sm font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">description</span>
              <span>Annual Tax Documents & Form W-2 Archive</span>
            </h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Download IRS Form W-2 Wage and Tax Statements and Form 1095-C ACA Health Coverage offers.
            </p>

            <div className="mt-4 divide-y divide-surface-container-low text-xs">
              {[
                { year: '2025', title: 'IRS Form W-2 Wage and Tax Statement', status: 'Electronically Delivered', availableDate: 'Jan 15, 2026', size: '142 KB' },
                { year: '2025', title: 'Form 1095-C Employer-Provided Health Insurance Offer', status: 'Available', availableDate: 'Jan 20, 2026', size: '98 KB' },
                { year: '2024', title: 'IRS Form W-2 Wage and Tax Statement', status: 'Archived', availableDate: 'Jan 18, 2025', size: '138 KB' },
                { year: '2023', title: 'IRS Form W-2 Wage and Tax Statement', status: 'Archived', availableDate: 'Jan 22, 2024', size: '135 KB' },
              ].map(doc => (
                <div key={doc.year + doc.title} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center font-mono font-bold text-secondary text-xs shrink-0">
                      {doc.year}
                    </div>
                    <div>
                      <div className="font-semibold text-on-surface">{doc.title}</div>
                      <div className="text-[11px] text-on-surface-variant">
                        Generated {doc.availableDate} • {doc.size} • <span className="text-emerald-600 font-medium">{doc.status}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-secondary hover:text-on-secondary text-on-surface font-semibold text-xs transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    <span className="material-symbols-outlined text-[16px]">download</span>
                    <span>Download PDF</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PROFILE */}
      {activeTab === 'profile' && (
        <div className="max-w-3xl bg-surface-container-lowest border border-surface-container rounded-2xl p-6 shadow-xs space-y-6 animate-fadeIn">
          <div>
            <h3 className="font-title-sm text-sm font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">badge</span>
              <span>Personal Profile & Contact Information</span>
            </h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Update your residential address, personal mobile phone number, and primary emergency contact.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-on-surface-variant font-medium mb-1">Full Legal Name</label>
                <input
                  type="text"
                  readOnly
                  value="Marcus Vance"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-xl text-on-surface font-semibold cursor-not-allowed border border-surface-container"
                />
                <span className="text-[10px] text-on-surface-variant mt-1 block">Legal name changes require HR approval.</span>
              </div>
              <div>
                <label className="block text-on-surface-variant font-medium mb-1">Work Email</label>
                <input
                  type="text"
                  readOnly
                  value="marcus.vance@nexushr.io"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-xl text-on-surface font-semibold cursor-not-allowed border border-surface-container"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-on-surface-variant font-medium mb-1">Personal Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-surface rounded-xl text-on-surface font-semibold border border-surface-container focus:border-secondary focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-on-surface-variant font-medium mb-1">Job Title / Department</label>
                <input
                  type="text"
                  readOnly
                  value="Principal Systems Architect • Engineering"
                  className="w-full px-3 py-2 bg-surface-container-low rounded-xl text-on-surface font-semibold cursor-not-allowed border border-surface-container"
                />
              </div>
            </div>

            <div>
              <label className="block text-on-surface-variant font-medium mb-1">Residential Street Address (W-2 Sourcing)</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 bg-surface rounded-xl text-on-surface font-semibold border border-surface-container focus:border-secondary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-on-surface-variant font-medium mb-1">Emergency Contact Information</label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full px-3 py-2 bg-surface rounded-xl text-on-surface font-semibold border border-surface-container focus:border-secondary focus:outline-none"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-secondary text-on-secondary font-semibold text-xs shadow-xs hover:bg-secondary-container hover:text-on-secondary-container transition-all cursor-pointer"
              >
                Save Contact Updates
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB: BENEFITS & DEPENDENTS */}
      {activeTab === 'benefits' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="font-title-sm text-sm font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">health_and_safety</span>
              <span>Active Health & Retirement Coverage</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container">
                <span className="text-[10px] uppercase font-mono font-bold text-secondary">MEDICAL PLAN</span>
                <div className="font-bold text-on-surface text-sm mt-1">Anthem Blue Cross Premier PPO</div>
                <div className="text-on-surface-variant mt-1">Tier: Employee Only</div>
                <div className="font-mono text-xs font-semibold text-on-surface mt-2">$180.00 / pay period</div>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container">
                <span className="text-[10px] uppercase font-mono font-bold text-secondary">RETIREMENT 401(K)</span>
                <div className="font-bold text-on-surface text-sm mt-1">Fidelity Pre-Tax 401(k)</div>
                <div className="text-on-surface-variant mt-1">Contribution: 6% ($450/period)</div>
                <div className="font-mono text-xs font-semibold text-emerald-600 mt-2">Employer Match: 4% ($300)</div>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container">
                <span className="text-[10px] uppercase font-mono font-bold text-secondary">HEALTH SAVINGS (HSA)</span>
                <div className="font-bold text-on-surface text-sm mt-1">Optum Bank Triple-Tax-Advantaged</div>
                <div className="text-on-surface-variant mt-1">Annual Cap: $4,150.00</div>
                <div className="font-mono text-xs font-semibold text-on-surface mt-2">$150.00 / pay period</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: DIRECT DEPOSIT */}
      {activeTab === 'direct-deposit' && (
        <div className="max-w-2xl bg-surface-container-lowest border border-surface-container rounded-2xl p-6 shadow-xs space-y-4 animate-fadeIn">
          <h3 className="font-title-sm text-sm font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-secondary">account_balance</span>
            <span>Bank Routing & Direct Deposit Settings</span>
          </h3>
          <p className="text-xs text-on-surface-variant">
            Verified ACH bank accounts linked to your payroll disbursement profile.
          </p>

          <div className="space-y-3 pt-2 text-xs">
            <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[20px]">account_balance</span>
                </div>
                <div>
                  <div className="font-bold text-on-surface">JPMorgan Chase Bank, N.A. (Primary)</div>
                  <div className="text-[11px] text-on-surface-variant font-mono">
                    Routing: *****0248 • Account: *******4819
                  </div>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold">
                    Verified for ACH NACHA
                  </span>
                </div>
              </div>
              <div className="font-mono font-bold text-on-surface text-sm">
                {checkingPercent}% Allocation
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[20px]">savings</span>
                </div>
                <div>
                  <div className="font-bold text-on-surface">Marcus High-Yield Savings (Secondary)</div>
                  <div className="text-[11px] text-on-surface-variant font-mono">
                    Routing: *****1210 • Account: *******9211
                  </div>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold">
                    Verified for ACH NACHA
                  </span>
                </div>
              </div>
              <div className="font-mono font-bold text-on-surface text-sm">
                {savingsPercent}% Allocation
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: DOCUMENTS & SECURITY */}
      {(activeTab === 'documents' || activeTab === 'security' || activeTab === 'timesheet') && (
        <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-6 shadow-xs text-xs animate-fadeIn space-y-4">
          <h3 className="font-title-sm text-sm font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-secondary">verified_user</span>
            <span>{activeTab === 'documents' ? 'Employee Personnel Documents' : activeTab === 'security' ? 'Account Security & MFA' : 'Timesheet Records'}</span>
          </h3>
          <p className="text-on-surface-variant">
            {activeTab === 'documents'
              ? 'Official corporate documents, signed offer letter, and employee handbook acknowledgment.'
              : activeTab === 'security'
              ? 'Multi-factor authentication (MFA) credentials and active sessions.'
              : 'Recent punch entries and recorded billable project hours.'}
          </p>

          <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-on-surface">Status:</span>
              <span className="text-emerald-600 font-bold">100% Up to Date</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-on-surface-variant">Security Perimeter:</span>
              <span className="font-mono text-on-surface">SOC2 Encrypted Personal Vault</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
