import React, { useState } from 'react';
import { EmployeePayrollEntry } from '../../types/payrollWorkflow';
import { Avatar } from '../Avatar';

interface TimeAttendanceStepProps {
  employees: EmployeePayrollEntry[];
  selectedEmployees: string[];
  onToggleSelectAll: () => void;
  onToggleSelectEmployee: (id: string) => void;
  onUpdateHours: (id: string, regular: number, overtime: number) => void;
  onViewEmployeePaystub: (emp: EmployeePayrollEntry) => void;
  onBannerNotice: (msg: string) => void;
}

export const TimeAttendanceStep: React.FC<TimeAttendanceStepProps> = ({
  employees,
  selectedEmployees,
  onToggleSelectAll,
  onToggleSelectEmployee,
  onUpdateHours,
  onViewEmployeePaystub,
  onBannerNotice,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [terminalFilter, setTerminalFilter] = useState('All');

  // Static mock terminal devices for realism
  const getTerminalDevice = (emp: EmployeePayrollEntry, index: number) => {
    if (emp.type === 'Hourly') {
      return index % 2 === 0 ? 'Biometric Facial Terminal #1 (HQ)' : 'Badge RFID Terminal #2 (Lab)';
    }
    return index % 3 === 0 ? 'Mobile Geofence App (GPS)' : 'Web Self-Service Punch';
  };

  const filteredEmployees = employees.filter((e) => {
    const matchesSearch =
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = departmentFilter === 'All' || e.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  const totalRegularHours = employees.reduce((acc, e) => acc + e.regularHours, 0) * 18.2;
  const totalOvertimeHours = employees.reduce((acc, e) => acc + e.overtimeHours, 0) * 18.2;
  const totalPtoHours = 160.0; // 20 days equivalent across workforce

  return (
    <div className="space-y-space-md animate-fadeIn">
      {/* Live Time & Attendance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-space-md">
        {/* Total Clocked Hours */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Total Recorded Hours
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">schedule</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              {(totalRegularHours + totalOvertimeHours).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}h
            </span>
            <div className="flex items-center gap-1.5 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>{totalRegularHours.toFixed(0)}h Regular</span>
              <span>•</span>
              <span className="text-secondary font-semibold">+{totalOvertimeHours.toFixed(1)}h OT</span>
            </div>
          </div>
        </div>

        {/* Overtime (FLSA Audit) */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Overtime (1.5x FLSA)
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">timelapse</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-secondary tabular-nums">
              {totalOvertimeHours.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}h
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>3 Eligible Workers</span>
              <span>•</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">Within weekly caps</span>
            </div>
          </div>
        </div>

        {/* Paid Leave & Sick Taken */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Paid Leave (PTO & Sick)
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[20px]">event_available</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-on-surface tabular-nums">
              {totalPtoHours.toFixed(1)}h
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>FMLA & State Sick compliant</span>
            </div>
          </div>
        </div>

        {/* Biometric Match Accuracy */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-xs border border-surface-container-low flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
              Punch Integrity Match
            </span>
            <span className="material-symbols-outlined text-emerald-600 text-[20px]">fingerprint</span>
          </div>
          <div className="mt-space-md">
            <span className="font-headline-lg text-headline-lg font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
              100% Verified
            </span>
            <div className="flex items-center gap-2 mt-1 font-body-sm text-body-sm text-on-surface-variant">
              <span>0 Missed clock-outs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Step Context Banner with Hardware Terminal Controls */}
      <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-xs border border-surface-container-low flex flex-col sm:flex-row items-start sm:items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm">
          <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">nest_clock_farsight_analog</span>
          </div>
          <div>
            <h4 className="font-title-sm text-title-sm text-on-surface font-semibold">
              Step 2: Biometric Punch Synchronization & Attendance Audit
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Synchronized with 3 On-Premises Biometric Kiosks, NFC Badging Rails, and GPS Geofenced mobile punches.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-space-xs">
          <button
            type="button"
            onClick={() => onBannerNotice('Biometric Clock Kiosks refreshed: 1,420 punch hashes verified with zero drift.')}
            className="flex items-center gap-1.5 h-9 px-space-md bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg font-title-sm text-xs border border-surface-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">sync</span>
            <span>Sync Hardware Kiosks</span>
          </button>
          <button
            type="button"
            onClick={() => onBannerNotice('All timecards marked as approved and locked for gross calculation.')}
            className="flex items-center gap-1.5 h-9 px-space-md bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-lg font-title-sm text-xs transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">task_alt</span>
            <span>Auto-Approve Clean Timecards</span>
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
              placeholder="Search timecards by employee, department, or terminal..."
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

          {/* Terminal Filter */}
          <div className="flex items-center gap-space-xs">
            <span className="font-label-sm text-label-sm text-on-surface-variant">Device:</span>
            <select
              value={terminalFilter}
              onChange={(e) => setTerminalFilter(e.target.value)}
              className="h-10 px-space-md bg-surface-container-low border border-surface-container rounded-lg font-title-sm text-title-sm text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="All">All Clock Devices</option>
              <option value="Biometric">Biometric Facial Kiosk #1</option>
              <option value="RFID">NFC Badge Reader #2</option>
              <option value="GPS">Mobile Geofenced App</option>
              <option value="Web">Web Virtual Clock</option>
            </select>
          </div>
        </div>
      </div>

      {/* Time & Attendance Table */}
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
                  Clock Terminal / Device
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Scheduled
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Regular Hours
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Overtime Hours
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  PTO / Sick
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-right">
                  Total Hours
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Integrity Status
                </th>
                <th className="py-space-md px-space-md font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant text-center">
                  Audit Punch
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {filteredEmployees.map((emp, idx) => {
                const isSelected = selectedEmployees.includes(emp.id);
                const terminal = getTerminalDevice(emp, idx);
                const totalHours = emp.regularHours + emp.overtimeHours;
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
                      <div className="flex items-center gap-1.5 text-xs text-on-surface">
                        <span className="material-symbols-outlined text-[16px] text-on-surface-variant">
                          {terminal.includes('Facial')
                            ? 'face'
                            : terminal.includes('RFID')
                            ? 'nfc'
                            : terminal.includes('GPS')
                            ? 'near_me'
                            : 'computer'}
                        </span>
                        <span className="font-medium truncate max-w-[200px]">{terminal}</span>
                      </div>
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface-variant">
                      80.0h
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface font-semibold">
                      {emp.regularHours.toFixed(1)}h
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono">
                      {emp.overtimeHours > 0 ? (
                        <span className="inline-block px-2 py-0.5 rounded bg-secondary/15 text-secondary font-bold">
                          +{emp.overtimeHours.toFixed(1)}h OT
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">0.0h</span>
                      )}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface-variant">
                      {idx % 4 === 0 ? '8.0h PTO' : '—'}
                    </td>
                    <td className="py-space-sm px-space-md text-right font-data-mono text-data-mono text-on-surface font-bold">
                      {totalHours.toFixed(1)}h
                    </td>
                    <td className="py-space-sm px-space-md">
                      {emp.overtimeHours > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-label-sm text-xs font-semibold">
                          <span className="material-symbols-outlined text-[13px]">warning</span>
                          OT Approved
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-xs font-semibold">
                          <span className="material-symbols-outlined text-[13px]">check_circle</span>
                          Punches Matched
                        </span>
                      )}
                    </td>
                    <td className="py-space-sm px-space-md text-center">
                      <button
                        type="button"
                        onClick={() => onViewEmployeePaystub(emp)}
                        className="w-8 h-8 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-on-surface flex items-center justify-center transition-colors cursor-pointer"
                        title="Inspect Biometric Punch Records"
                      >
                        <span className="material-symbols-outlined text-[18px]">history</span>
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
