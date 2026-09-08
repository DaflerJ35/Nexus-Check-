import React, { useState } from 'react';

export const EmployeePortalScreen: React.FC = () => {
  const [checkingPercent, setCheckingPercent] = useState<number>(80);
  const [filingStatus, setFilingStatus] = useState<string>('Single');
  const [dependentsClaimed, setDependentsClaimed] = useState<number>(0);
  const [extraWithholding, setExtraWithholding] = useState<number>(50);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  const savingsPercent = 100 - checkingPercent;

  const grossSemiMonthly = 7291.67; // $175,000 / 24
  const preTaxDeductions = 437.50 + 150.00 + 180.00 + 32.00; // 401k, HSA, Med, Dental = $799.50
  const taxableGross = grossSemiMonthly - preTaxDeductions;

  // Withholding adjustment
  const fedTax = 980.20 + extraWithholding - dependentsClaimed * 38;
  const ficaTaxes = 452.08 + 105.73; // SS + Medicare
  const caTaxes = 482.10 + 72.92; // SIT + SDI
  const totalTaxes = fedTax + ficaTaxes + caTaxes;
  const netTakeHome = taxableGross - totalTaxes;

  const checkingAmount = (netTakeHome * checkingPercent) / 100;
  const savingsAmount = (netTakeHome * savingsPercent) / 100;

  const handleSaveElections = () => {
    setSaveBanner('IRS Form W-4 elections and ACH direct deposit split saved successfully.');
    setTimeout(() => setSaveBanner(null), 5000);
  };

  return (
    <div className="space-y-6">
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Employee Compensation & Benefits Portal</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Personal compensation statement, digital paystub inspection, and dynamic W-4 withholding simulator.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-[16px] text-slate-500">download</span>
            <span>Download Official Paystub</span>
          </button>
          <button
            onClick={handleSaveElections}
            className="flex items-center gap-2 rounded-lg bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container px-4 py-2 font-title-sm text-title-sm shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>Save Withholding Elections</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Col: Digital Interactive Paystub (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm font-sans">
            {/* Paystub Header */}
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-[10px] font-bold text-blue-600 tracking-wider uppercase">EARNINGS STATEMENT</span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">Nexus Global Operations Inc.</h3>
                <p className="text-xs text-slate-500">555 Mission St, San Francisco, CA 94105</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-900">Pay Period: Sep 01 - Sep 15, 2026</p>
                <p className="text-[11px] text-slate-500">Pay Date: Sep 18, 2026</p>
                <p className="text-[10px] font-mono text-slate-400 mt-0.5">Voucher #10452-9A</p>
              </div>
            </div>

            {/* Employee Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] font-medium block">EMPLOYEE NAME</span>
                <span className="font-bold text-slate-900 text-sm">Elena Rostova</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] font-medium block">EMPLOYEE ID</span>
                <span className="font-mono font-semibold text-slate-700">NEX-4102</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] font-medium block">TAX CLASSIFICATION</span>
                <span className="font-semibold text-slate-900">{filingStatus}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] font-medium block">ANNUAL SALARY</span>
                <span className="font-mono font-bold text-emerald-700">$175,000.00</span>
              </div>
            </div>

            {/* Breakdown Columns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-5 border-b border-slate-200 text-xs">
              {/* Earnings & Pre-tax */}
              <div className="space-y-2.5">
                <p className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-1.5">
                  Earnings & Pre-Tax Benefits
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-500">Regular Salary (86.67 hrs):</span>
                  <span className="font-mono font-semibold text-slate-900">${grossSemiMonthly.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">401(k) Contribution (6%):</span>
                  <span className="font-mono font-semibold text-rose-600">-$437.50</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">HSA Health Savings Account:</span>
                  <span className="font-mono font-semibold text-rose-600">-$150.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Medical Insurance (PPO):</span>
                  <span className="font-mono font-semibold text-rose-600">-$180.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Dental & Vision Premium:</span>
                  <span className="font-mono font-semibold text-rose-600">-$32.00</span>
                </div>
              </div>

              {/* Statutory Tax Withholdings */}
              <div className="space-y-2.5">
                <p className="font-bold text-slate-900 text-xs border-b border-slate-100 pb-1.5">
                  Taxes & Statutory Deductions
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-500">Federal Income Tax (W-4):</span>
                  <span className="font-mono font-semibold text-rose-600">-${fedTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Social Security (6.20%):</span>
                  <span className="font-mono font-semibold text-rose-600">-${(ficaTaxes * 0.81).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Medicare Hospital Tax (1.45%):</span>
                  <span className="font-mono font-semibold text-rose-600">-${(ficaTaxes * 0.19).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">California State Tax (SIT):</span>
                  <span className="font-mono font-semibold text-rose-600">-${(caTaxes * 0.87).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">CA Disability Insurance (SDI):</span>
                  <span className="font-mono font-semibold text-rose-600">-${(caTaxes * 0.13).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Net Take-Home Hero Strip */}
            <div className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-slate-50 -mx-6 -mb-6 p-6 rounded-b-xl border-t border-slate-200">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">NET DISBURSEMENT AMOUNT</span>
                <p className="text-2xl font-bold text-emerald-700 font-mono tracking-tight mt-0.5">
                  ${netTakeHome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>

              <div className="text-left sm:text-right text-xs">
                <p className="text-slate-900 font-semibold">ACH Direct Deposit</p>
                <p className="text-slate-500 font-mono text-[11px] mt-0.5">Primary Chase: ${(checkingAmount).toFixed(2)} ({checkingPercent}%)</p>
                <p className="text-slate-500 font-mono text-[11px]">High-Yield Savings: ${(savingsAmount).toFixed(2)} ({savingsPercent}%)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Interactive Elections & Benefits (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Direct Deposit Split Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-blue-600">split</span>
              <span>Direct Deposit Multi-Account Split</span>
            </h3>
            <p className="text-slate-500 text-xs">
              Automatically allocate your semi-monthly take-home between checking and high-yield savings.
            </p>

            <div className="pt-2">
              <div className="flex justify-between font-semibold text-xs text-slate-700 mb-2">
                <span>Primary Checking ({checkingPercent}%)</span>
                <span>Savings ({savingsPercent}%)</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={checkingPercent}
                onChange={(e) => setCheckingPercent(Number(e.target.value))}
                className="w-full cursor-pointer accent-blue-600 h-2 bg-slate-100 rounded-lg"
              />
              <div className="flex justify-between font-mono font-bold text-sm mt-3">
                <span className="text-slate-900">${checkingAmount.toFixed(2)}</span>
                <span className="text-emerald-700">${savingsAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Form W-4 Withholding Tuning */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm text-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-blue-600">tune</span>
              <span>IRS Form W-4 Withholding Simulator</span>
            </h3>

            <div>
              <label className="block font-medium text-slate-700 text-xs mb-1">Tax Filing Status (Step 1c)</label>
              <select
                value={filingStatus}
                onChange={(e) => setFilingStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 font-medium focus:bg-white focus:border-blue-600 focus:outline-hidden cursor-pointer"
              >
                <option value="Single">Single or Married filing separately</option>
                <option value="Married Filing Jointly">Married filing jointly (or qualifying surviving spouse)</option>
                <option value="Head of Household">Head of household</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-700 text-xs mb-1">Dependents (Step 3)</label>
                <input
                  type="number"
                  min="0"
                  max="6"
                  value={dependentsClaimed}
                  onChange={(e) => setDependentsClaimed(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-slate-900 font-bold focus:bg-white focus:border-blue-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 text-xs mb-1">Extra Withholding ($)</label>
                <input
                  type="number"
                  min="0"
                  step="25"
                  value={extraWithholding}
                  onChange={(e) => setExtraWithholding(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-slate-900 font-bold focus:bg-white focus:border-blue-600 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-2">
              <div className="flex justify-between">
                <span>Federal Tax Per Period:</span>
                <span className="font-bold text-slate-900 font-mono">${fedTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Annual Federal Liability:</span>
                <span className="font-bold text-emerald-700 font-mono">${(fedTax * 24).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
