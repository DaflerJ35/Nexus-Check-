import React, { useState } from 'react';
import { EmployeePayrollEntry } from '../../types/payrollWorkflow';
import { Avatar } from '../Avatar';

interface EarningsStepProps {
  employees: EmployeePayrollEntry[];
  selectedEmployees: string[];
  onToggleSelectAll: () => void;
  onToggleSelectEmployee: (id: string) => void;
  onUpdateBonus: (id: string, newBonus: number) => void;
  onViewEmployeePaystub: (emp: EmployeePayrollEntry) => void;
  onMarkAllVerified: () => void;
  totalGross: number;
  totalNet: number;
  totalTaxes: number;
  totalDeductions: number;
}

export const EarningsStep: React.FC<EarningsStepProps> = ({
  employees,
  selectedEmployees,
  onToggleSelectAll,
  onToggleSelectEmployee,
  onUpdateBonus,
  onViewEmployeePaystub,
  onMarkAllVerified,
  totalGross,
  totalNet,
  totalTaxes,
  totalDeductions,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filteredEmployees = employees.filter((e) => {
    const matchesSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = departmentFilter === 'All' || e.department === departmentFilter;
    const matchesStatus = statusFilter === 'All' || e.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const totalBonuses = employees.reduce((acc, e) => acc + (e.bonus || 0), 0) * 18.2;
  const baseEarnings = totalGross - totalBonuses;

  return (
    <div className="space-y-space-md animate-fadeIn">
      {/* Live Earnings Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        {/* Total Gross */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Total Gross Pay
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">payments</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              ${totalGross.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="font-label-sm text-label-sm text-secondary font-semibold flex items-center">
                <span className="material-symbols-outlined text-[14px]">arrow_upward</span> +3.2%
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">vs previous cycle</span>
            </div>
          </div>
        </div>

        {/* Regular Base Earnings */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Regular Base Earnings
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">work</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              ${baseEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>Salary $295.4k</span>
              <span>•</span>
              <span>Hourly $60.8k</span>
            </div>
          </div>
        </div>

        {/* Bonuses & Spot Incentives */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Bonuses & Incentives
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">stars</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-secondary tabular-nums">
              ${totalBonuses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>Performance & Spot Awards</span>
            </div>
          </div>
        </div>

        {/* Payees Active */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Total Payees Active
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">group</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              142 Personnel
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>138 ACH Direct Deposit</span>
              <span>•</span>
              <span>4 Check</span>
            </div>
          </div>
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
              placeholder="Search by employee name, role, or ID..."
              className="w-full h-10 pl-10 pr-space-md bg-surface-container-low rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:bg-surface-container-lowest transition-colors border border-transparent focus:border-surface-container"
              type="text"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm">
          {/* Department Filter */}
          <div className="flex items-center gap-space-xs">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Dept:</span>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="h-10 px-space-md bg-surface-container-low border border-surface-container rounded-lg font-title-sm text-title-sm text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="All">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Product & Design">Product & Design</option>
              <option value="Sales & Growth">Sales & Growth</option>
              <option value="Operations & Legal">Operations & Legal</option>
              <option value="Finance">Finance</option>
              <option value="Customer Experience">Customer Experience</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-space-xs">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-space-md bg-surface-container-low border border-surface-container rounded-lg font-title-sm text-title-sm text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Verified">Verified Only</option>
              <option value="Flagged">Flagged Only</option>
              <option value="Review Needed">Review Needed</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onMarkAllVerified}
            className="h-10 px-space-md bg-surface-container-high hover:bg-surface-container text-on-surface rounded-lg font-title-sm text-title-sm transition-colors cursor-pointer"
          >
            Mark All Verified
          </button>
        </div>
      </div>

      {/* Employee Earnings Table */}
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
                  Pay Type
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Base Rate
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Reg Hours
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  OT Hours
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Spot Bonus ($)
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Gross Pay
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Payment Rail
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Status
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-center">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {filteredEmployees.map((emp) => {
                const isSelected = selectedEmployees.includes(emp.id);
                return (
                  <tr
                    key={emp.id}
                    className={`hover:bg-surface-container-low/40 transition-colors ${
                      isSelected ? 'bg-surface-container-low/20' : ''
                    }`}
                  >
                    <td className="py-space-sm px-space-md">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelectEmployee(emp.id)}
                        className="w-4 h-4 rounded text-secondary focus:ring-0 cursor-pointer"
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
                      <span className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded">
                        {emp.type}
                      </span>
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface">
                      {emp.type === 'Salary'
                        ? `$${(emp.salaryBiweekly || 5000).toLocaleString('en-US', { minimumFractionDigits: 2 })}/bi`
                        : `$${(emp.hourlyRate || 45).toFixed(2)}/hr`}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface">
                      {emp.regularHours.toFixed(1)}h
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono">
                      {emp.overtimeHours > 0 ? (
                        <span className="text-secondary font-semibold">
                          +{emp.overtimeHours.toFixed(1)}h
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">—</span>
                      )}
                    </td>
                    <td className="py-space-sm px-space-md text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onUpdateBonus(emp.id, (emp.bonus || 0) + 250)}
                          className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors cursor-pointer"
                          title="Add $250 spot incentive"
                        >
                          +$250
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdateBonus(emp.id, (emp.bonus || 0) + 500)}
                          className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors cursor-pointer"
                          title="Add $500 spot incentive"
                        >
                          +$500
                        </button>
                        <span className="font-data-mono text-data-mono font-semibold text-secondary ml-1 tabular-nums">
                          ${(emp.bonus || 0).toFixed(2)}
                        </span>
                      </div>
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface font-bold tabular-nums">
                      ${emp.grossPay.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-space-sm px-space-md">
                      <div className="flex items-center gap-1 font-body-sm text-body-sm text-on-surface">
                        <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                          {emp.paymentMethod === 'Direct Deposit'
                            ? 'account_balance'
                            : emp.paymentMethod === 'FedNow Instant'
                            ? 'bolt'
                            : 'receipt_long'}
                        </span>
                        <span className="truncate">{emp.paymentMethod}</span>
                      </div>
                    </td>
                    <td className="py-space-sm px-space-md">
                      {emp.status === 'Verified' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                          <span className="material-symbols-outlined text-[13px]">check_circle</span>
                          Verified
                        </span>
                      )}
                      {emp.status === 'Flagged' && (
                        <span 
                          title={emp.flagReason}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-semibold cursor-help"
                        >
                          <span className="material-symbols-outlined text-[13px]">error</span>
                          Flagged
                        </span>
                      )}
                      {emp.status === 'Review Needed' && (
                        <span 
                          title={emp.flagReason}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-container text-on-surface font-label-sm text-label-sm font-semibold cursor-help"
                        >
                          <span className="material-symbols-outlined text-[13px]">schedule</span>
                          Review
                        </span>
                      )}
                    </td>
                    <td className="py-space-sm px-space-md text-center">
                      <button
                        type="button"
                        onClick={() => onViewEmployeePaystub(emp)}
                        className="w-8 h-8 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                        title="View Paystub Details & Adjustments"
                      >
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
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
