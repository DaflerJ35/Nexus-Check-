import React, { useState } from 'react';
import { EmployeePayrollEntry } from '../../types/payrollWorkflow';
import { Avatar } from '../Avatar';

interface DeductionsTaxesStepProps {
  employees: EmployeePayrollEntry[];
  selectedEmployees: string[];
  onToggleSelectAll: () => void;
  onToggleSelectEmployee: () => void;
  onViewEmployeePaystub: (emp: EmployeePayrollEntry) => void;
  onBannerNotice: (msg: string) => void;
}

export const DeductionsTaxesStep: React.FC<DeductionsTaxesStepProps> = ({
  employees,
  selectedEmployees,
  onToggleSelectAll,
  onViewEmployeePaystub,
  onBannerNotice,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('All');

  // State Tax Jurisdictions for realism
  const getStateNexus = (idx: number) => {
    const states = [
      'CA - EDD (SDI + SIT 9.3%)',
      'NY - NYS-1 & NYC Resident',
      'TX - Franchise (0% State Tax)',
      'WA - WA Cares & PFML',
      'IL - IDOR (4.95% Flat)',
      'FL - Reemployment (0% State Tax)',
    ];
    return states[idx % states.length];
  };

  const filteredEmployees = employees.filter((e) => {
    const matchesSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const totalTaxes = employees.reduce((acc, e) => acc + e.taxes, 0) * 18.2;
  const totalDeductions = employees.reduce((acc, e) => acc + e.deductions, 0) * 18.2;
  const totalFica = totalTaxes * 0.42; // FICA portion
  const totalPretax = totalDeductions * 0.68; // 401k & Health pre-tax

  return (
    <div className="space-y-space-md animate-fadeIn">
      {/* Live Deductions & Taxes Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        {/* Total Taxes */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Statutory Tax Withholding
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">account_balance</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              ${totalTaxes.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>FIT $82.4k</span>
              <span>•</span>
              <span>SIT & Local $41.7k</span>
            </div>
          </div>
        </div>

        {/* Multi-State Nexus Jurisdictions */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Multi-State Nexus
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">map</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-secondary tabular-nums">
              38 Active States
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>Automated SUI Wage Base Tracking</span>
            </div>
          </div>
        </div>

        {/* Benefits & 401(k) Pre-Tax */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Pre-Tax 401(k) & Benefits
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">health_and_safety</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              ${totalPretax.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>Section 125 Pre-Tax Shelter</span>
            </div>
          </div>
        </div>

        {/* Employer Match & FICA */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Employer Statutory Match
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">corporate_fare</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              ${totalFica.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>7.65% Employer FICA / FUTA</span>
            </div>
          </div>
        </div>
      </div>

      {/* Step Context Banner */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-xs border border-surface-container-low flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm">
          <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">policy</span>
          </div>
          <div>
            <h4 className="font-title-sm text-title-sm text-on-surface font-semibold">
              Step 3: Multi-State Statutory Nexus & Elective Benefit Deductions
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Real-time circular withholding tables matched for Federal, State SUI/SDI, and 401(k) Safe Harbor.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-space-xs">
          <button
            type="button"
            onClick={() => onBannerNotice('Statutory tax brackets updated: 38 state withholding schedules synced.')}
            className="flex items-center gap-1.5 h-9 px-space-md bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg font-title-sm text-xs border border-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">refresh</span>
            <span>Recalculate Nexus Rates</span>
          </button>
          <button
            type="button"
            onClick={() => onBannerNotice('Form 941 & State DE-9C pre-flight tax remittance schedule exported.')}
            className="flex items-center gap-1.5 h-9 px-space-md bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-lg font-title-sm text-xs transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">file_download</span>
            <span>Export Tax Schedule</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-xs border border-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm flex-1 max-w-lg">
          <div className="relative flex items-center flex-1">
            <span className="material-symbols-outlined absolute left-space-md text-[18px] text-on-surface-variant pointer-events-none">
              search
            </span>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by employee, tax nexus, or withholding ID..."
              className="w-full h-10 pl-10 pr-space-md bg-surface-container-low rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:bg-surface-container-lowest transition-colors border border-transparent focus:border-surface-container"
              type="text"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm">
          <div className="flex items-center gap-space-xs">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Jurisdiction:</span>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="h-10 px-space-md bg-surface-container-low border border-surface-container rounded-lg font-title-sm text-title-sm text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="All">All 38 Jurisdictions</option>
              <option value="CA">California (EDD)</option>
              <option value="NY">New York (NYS-1)</option>
              <option value="TX">Texas (TWC)</option>
              <option value="WA">Washington (PFML)</option>
              <option value="IL">Illinois (IDOR)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Deductions & Taxes Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-xs border border-surface-container-low overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-surface-container-low bg-surface-container-low/60">
                <th className="py-space-md px-space-md w-10">
                  <input
                    type="checkbox"
                    checked={selectedEmployees.length === employees.length}
                    onChange={onToggleSelectAll}
                    className="w-4 h-4 rounded text-secondary focus:ring-0 cursor-pointer"
                  />
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Employee & Role
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Statutory Tax Nexus
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Gross Pay
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Federal (FIT)
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  State (SIT)
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  FICA (7.65%)
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  401(k) Pre-Tax
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Total Deductions
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Net Take-Home
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-center">
                  Audit
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {filteredEmployees.map((emp, idx) => {
                const nexus = getStateNexus(idx);
                const fit = emp.taxes * 0.6;
                const sit = emp.taxes * 0.4;
                const fica = emp.grossPay * 0.0765;
                const k401 = emp.deductions * 0.55;
                return (
                  <tr
                    key={emp.id}
                    className="hover:bg-surface-container-low/40 transition-colors"
                  >
                    <td className="py-space-sm px-space-md">
                      <input
                        type="checkbox"
                        checked={selectedEmployees.includes(emp.id)}
                        readOnly
                        className="w-4 h-4 rounded text-secondary focus:ring-0"
                      />
                    </td>
                    <td className="py-space-sm px-space-md">
                      <div className="flex items-center gap-space-sm">
                        <Avatar src={emp.avatar} name={emp.name} size="sm" />
                        <div>
                          <p className="font-title-sm text-title-sm text-on-surface font-semibold">
                            {emp.name}
                          </p>
                          <div className="flex items-center gap-1.5 text-on-surface-variant font-body-sm text-body-sm">
                            <span className="font-mono text-[11px]">{emp.id}</span>
                            <span>•</span>
                            <span className="truncate max-w-[140px]">{emp.role}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-space-sm px-space-md">
                      <span className="inline-flex items-center gap-1 font-mono text-xs px-2 py-0.5 rounded bg-surface-container text-on-surface font-medium">
                        <span className="material-symbols-outlined text-[14px] text-on-surface-variant">flag</span>
                        {nexus}
                      </span>
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface font-semibold tabular-nums">
                      ${emp.grossPay.toFixed(2)}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface-variant tabular-nums">
                      -${fit.toFixed(2)}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface-variant tabular-nums">
                      -${sit.toFixed(2)}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface-variant tabular-nums">
                      -${fica.toFixed(2)}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-secondary font-medium tabular-nums">
                      -${k401.toFixed(2)}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface-variant font-semibold tabular-nums">
                      -${(emp.taxes + emp.deductions).toFixed(2)}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-secondary font-bold tabular-nums">
                      ${emp.netPay.toFixed(2)}
                    </td>
                    <td className="py-space-sm px-space-md text-center">
                      <button
                        type="button"
                        onClick={() => onViewEmployeePaystub(emp)}
                        className="w-8 h-8 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                        title="View Detailed Statutory Tax Breakdown"
                      >
                        <span className="material-symbols-outlined text-[18px]">receipt</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
