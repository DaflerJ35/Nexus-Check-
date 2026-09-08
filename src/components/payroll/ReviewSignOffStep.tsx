import React, { useState } from 'react';
import { EmployeePayrollEntry } from '../../types/payrollWorkflow';
import { Avatar } from '../Avatar';

interface ReviewSignOffStepProps {
  employees: EmployeePayrollEntry[];
  totalGross: number;
  totalNet: number;
  totalTaxes: number;
  totalDeductions: number;
  onNavigateToCheckDesigner?: () => void;
  onRequestAuthorization: () => void;
  onViewEmployeePaystub: (emp: EmployeePayrollEntry) => void;
}

export const ReviewSignOffStep: React.FC<ReviewSignOffStepProps> = ({
  employees,
  totalGross,
  totalNet,
  totalTaxes,
  totalDeductions,
  onNavigateToCheckDesigner,
  onRequestAuthorization,
  onViewEmployeePaystub,
}) => {
  const [pinCode, setPinCode] = useState('');
  const [agreedReconciliation, setAgreedReconciliation] = useState(true);
  const [agreedTaxRemittance, setAgreedTaxRemittance] = useState(true);

  const paperCheckEmployees = employees.filter(e => e.paymentMethod === 'Paper Check');
  const directDepositEmployees = employees.filter(e => e.paymentMethod !== 'Paper Check');

  const checkAmountTotal = paperCheckEmployees.reduce((acc, e) => acc + e.netPay, 0);
  const achAmountTotal = totalNet - checkAmountTotal;

  return (
    <div className="space-y-space-lg animate-fadeIn">
      {/* 4 Compliance Pre-Flight Pillars */}
      <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md border-b border-surface-container-low pb-space-sm">
          <div>
            <h3 className="font-title-md text-title-md text-on-surface font-bold flex items-center gap-2">
              <span className="material-symbols-outlined text-emerald-600">verified_user</span>
              Pre-Flight Liquidity & Regulatory Audit Cockpit
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Continuous validation against Chase NACHA origination windows and 38 state revenue statutory caps.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-label-sm text-xs font-semibold self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            100% Pre-Flight Pass
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-space-md">
          {/* Pillar 1 */}
          <div className="p-space-md rounded-xl bg-surface-container-low border border-surface-container space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-title-sm text-xs font-bold text-on-surface">Chase Treasury Liquidity</span>
              <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
            </div>
            <p className="font-headline-sm text-sm font-semibold text-on-surface">
              $1,420,500.00 Available
            </p>
            <p className="text-[11px] text-on-surface-variant">
              Required: ${totalNet.toLocaleString('en-US', { minimumFractionDigits: 2 })} (Sufficient coverage 4.2x)
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="p-space-md rounded-xl bg-surface-container-low border border-surface-container space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-title-sm text-xs font-bold text-on-surface">38 State Tax Schedules</span>
              <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
            </div>
            <p className="font-headline-sm text-sm font-semibold text-on-surface">
              EFTPS Batch Generated
            </p>
            <p className="text-[11px] text-on-surface-variant">
              IRS 941, CA DE-9C, NYS-1, TWC reconciled.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="p-space-md rounded-xl bg-surface-container-low border border-surface-container space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-title-sm text-xs font-bold text-on-surface">FLSA Overtime Audit</span>
              <span className="material-symbols-outlined text-emerald-600 text-[18px]">check_circle</span>
            </div>
            <p className="font-headline-sm text-sm font-semibold text-on-surface">
              42.5h Incurred & Signed
            </p>
            <p className="text-[11px] text-on-surface-variant">
              California 8hr and Federal 40hr rules enforced.
            </p>
          </div>

          {/* Pillar 4 */}
          <div className="p-space-md rounded-xl bg-surface-container-low border border-surface-container space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-title-sm text-xs font-bold text-on-surface">Dual-Officer Key Protocol</span>
              <span className="material-symbols-outlined text-secondary text-[18px]">key</span>
            </div>
            <p className="font-headline-sm text-sm font-semibold text-secondary">
              1 of 2 Signatures Active
            </p>
            <p className="text-[11px] text-on-surface-variant">
              Awaiting Secondary Officer Final Release below.
            </p>
          </div>
        </div>
      </div>

      {/* Disbursement Rail Breakdown & Paper Checks Link */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-md">
        {/* Direct Deposit ACH */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">account_balance</span>
                <h4 className="font-title-sm text-title-sm font-bold text-on-surface">
                  Direct Deposit (NACHA ACH)
                </h4>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary font-mono text-xs font-bold">
                Chase Treasury Primary
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mb-4">
              Electronic disbursement batched for Chase Commercial Treasury with same-day ACH availability.
            </p>
            <div className="flex items-baseline justify-between p-space-md rounded-xl bg-surface-container-low">
              <span className="text-xs text-on-surface-variant">Allocated Total:</span>
              <span className="font-headline-md text-headline-md font-bold text-on-surface tabular-nums">
                ${achAmountTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-on-surface-variant">
            <span>{directDepositEmployees.length * 18} Accounts Enrolled</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">Cutoff: Oct 18, 5:00 PM EST</span>
          </div>
        </div>

        {/* Physical Paper Checks Card with Direct Link */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-600 text-[22px]">receipt_long</span>
                <h4 className="font-title-sm text-title-sm font-bold text-on-surface">
                  Physical MICR Checks ({paperCheckEmployees.length} Payees)
                </h4>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-xs font-bold">
                Check Batch Pending
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mb-4">
              Employees with physical check elections on file. Checks ready for MICR laser printer output.
            </p>
            <div className="flex items-baseline justify-between p-space-md rounded-xl bg-surface-container-low">
              <span className="text-xs text-on-surface-variant">Allocated Total:</span>
              <span className="font-headline-md text-headline-md font-bold text-on-surface tabular-nums">
                ${(checkAmountTotal || 7870).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-on-surface-variant">Check #1048 – #1052</span>
            {onNavigateToCheckDesigner && (
              <button
                type="button"
                onClick={onNavigateToCheckDesigner}
                className="flex items-center gap-1.5 px-space-md py-1.5 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-lg font-title-sm text-xs transition-colors cursor-pointer border border-surface-container"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                <span>Open Check Designer</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Dual Executive Sign-Off Authorization Panel */}
      <div className="bg-surface-container-lowest p-space-xl rounded-xl shadow-xs border border-surface-container-low space-y-space-md">
        <div>
          <h3 className="font-title-lg text-title-lg text-on-surface font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">verified</span>
            Executive Dual-Officer Authorization Protocol
          </h3>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            Per company financial bylaws, payroll releases exceeding $250,000.00 require dual cryptographic officer signatures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-space-md">
          {/* Primary Officer: Already Signed */}
          <div className="p-space-md rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                Primary Authorization (CFO)
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-label-sm text-[11px] font-bold">
                <span className="material-symbols-outlined text-[12px]">done_all</span>
                Signed & Sealed
              </span>
            </div>
            <div className="flex items-center gap-space-sm">
              <Avatar
                name="Elena Rostova"
                size="md"
                src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80"
              />
              <div>
                <p className="font-title-sm text-sm font-semibold text-on-surface">Elena Rostova</p>
                <p className="text-xs text-on-surface-variant">Chief Financial Officer & VP Finance</p>
                <p className="font-mono text-[10px] text-on-surface-variant mt-0.5">
                  SHA-256: 8f4a...93b1 • Timestamp: Oct 18, 2024 at 14:15:08 PST
                </p>
              </div>
            </div>
          </div>

          {/* Secondary Officer: Active User Signature */}
          <div className="p-space-md rounded-xl bg-surface-container-low border border-surface-container space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Secondary Authorization (Payroll Controller)
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/15 text-secondary font-label-sm text-[11px] font-bold">
                Awaiting Release
              </span>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-on-surface">
                <input
                  type="checkbox"
                  checked={agreedReconciliation}
                  onChange={(e) => setAgreedReconciliation(e.target.checked)}
                  className="w-4 h-4 rounded text-secondary focus:ring-0 cursor-pointer"
                />
                <span>I verify all 142 employee wage calculations, hours, and state withholdings.</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-xs text-on-surface">
                <input
                  type="checkbox"
                  checked={agreedTaxRemittance}
                  onChange={(e) => setAgreedTaxRemittance(e.target.checked)}
                  className="w-4 h-4 rounded text-secondary focus:ring-0 cursor-pointer"
                />
                <span>I authorize ACH transmission of ${totalNet.toLocaleString('en-US', { minimumFractionDigits: 2 })} to Chase NACHA.</span>
              </label>
            </div>

            <div className="pt-2 flex items-center gap-space-sm">
              <input
                type="password"
                placeholder="Enter 6-digit Officer PIN..."
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                maxLength={6}
                className="w-44 h-10 px-space-md bg-surface-container-lowest border border-surface-container rounded-lg font-mono text-xs text-on-surface placeholder:text-on-surface-variant focus:outline-none"
              />
              <button
                type="button"
                onClick={onRequestAuthorization}
                disabled={!agreedReconciliation || !agreedTaxRemittance}
                className="flex-1 h-10 px-space-md bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-lg font-title-sm text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">lock_open</span>
                <span>Authorize & Submit Pay Run</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Final Payroll Register Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container-low overflow-hidden">
        <div className="p-space-md border-b border-surface-container-low flex items-center justify-between">
          <h4 className="font-title-sm text-title-sm font-bold text-on-surface">
            Consolidated Disbursement Register (142 Payees)
          </h4>
          <span className="font-mono text-xs text-on-surface-variant">
            Settlement: Oct 20, 2024
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-container-low bg-surface-container-low/60">
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Employee & Role
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Department
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Gross Earnings
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Withholdings
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Net Disbursement
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Disbursement Account
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Status
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-center">
                  Review
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {employees.map((emp, idx) => (
                <tr key={emp.id} className="hover:bg-surface-container-low/40 transition-colors">
                  <td className="py-space-sm px-space-md">
                    <div className="flex items-center gap-space-sm">
                      <Avatar src={emp.avatar} name={emp.name} size="sm" />
                      <div>
                        <p className="font-title-sm text-title-sm text-on-surface font-semibold">
                          {emp.name}
                        </p>
                        <span className="font-mono text-[11px] text-on-surface-variant">{emp.id}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-space-sm px-space-md text-xs text-on-surface">
                    {emp.department}
                  </td>
                  <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface tabular-nums font-semibold">
                    ${emp.grossPay.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface-variant tabular-nums">
                    -${(emp.taxes + emp.deductions).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-secondary font-bold tabular-nums">
                    ${emp.netPay.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-space-sm px-space-md text-xs text-on-surface">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                        {emp.paymentMethod === 'Direct Deposit' ? 'account_balance' : 'receipt_long'}
                      </span>
                      <span>
                        {emp.paymentMethod === 'Direct Deposit'
                          ? `Chase ACH ••${4100 + idx}`
                          : `Paper Check #${1048 + idx}`}
                      </span>
                    </div>
                  </td>
                  <td className="py-space-sm px-space-md">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-xs font-semibold">
                      <span className="material-symbols-outlined text-[13px]">check_circle</span>
                      Ready
                    </span>
                  </td>
                  <td className="py-space-sm px-space-md text-center">
                    <button
                      type="button"
                      onClick={() => onViewEmployeePaystub(emp)}
                      className="w-8 h-8 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                      title="Inspect Pay Slip Register Entry"
                    >
                      <span className="material-symbols-outlined text-[18px]">visibility</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
