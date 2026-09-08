import React, { useState } from 'react';
import { ShiftSlot, Employee } from '../types';
import { Avatar } from '../components/Avatar';

interface SchedulingScreenProps {
  shifts: ShiftSlot[];
  employees?: Employee[];
  onAddShift?: (newShift: ShiftSlot) => void;
  onUpdateShift?: (shiftId: string, updated: Partial<ShiftSlot>) => void;
  onDeleteShift?: (shiftId: string) => void;
}

export const SchedulingScreen: React.FC<SchedulingScreenProps> = ({
  shifts: initialShifts,
  employees = [],
  onAddShift,
  onUpdateShift,
  onDeleteShift,
}) => {
  const [shifts, setShifts] = useState<ShiftSlot[]>(initialShifts);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [selectedShift, setSelectedShift] = useState<ShiftSlot | null>(null);
  const [swapTarget, setSwapTarget] = useState<string>('');
  const [alertDismissed, setAlertDismissed] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Add Shift Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [shiftForm, setShiftForm] = useState({
    employeeId: employees.length > 0 ? employees[0].id : '',
    employeeName: employees.length > 0 ? employees[0].name : 'Marcus Vance',
    role: employees.length > 0 ? employees[0].role : 'Staff Engineer',
    department: 'Engineering',
    day: 'Mon' as 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun',
    startTime: '08:00',
    endTime: '16:30',
    breakMinutes: 30,
    hourlyRate: 75,
    station: 'Station 1 - HQ',
    notes: '',
  });

  const departments = [
    'All',
    'Engineering',
    'Customer Operations',
    'Distribution Center',
    'Product',
    'Sales',
    'Operations',
  ];

  const days: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun')[] = [
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun',
  ];

  const DAY_METADATA: Record<
    'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun',
    { label: string; full: string; date: string; isToday?: boolean; isWeekend?: boolean }
  > = {
    Mon: { label: 'Mon', full: 'Monday', date: 'Sep 07' },
    Tue: { label: 'Tue', full: 'Tuesday', date: 'Sep 08', isToday: true },
    Wed: { label: 'Wed', full: 'Wednesday', date: 'Sep 09' },
    Thu: { label: 'Thu', full: 'Thursday', date: 'Sep 10' },
    Fri: { label: 'Fri', full: 'Friday', date: 'Sep 11' },
    Sat: { label: 'Sat', full: 'Saturday', date: 'Sep 12', isWeekend: true },
    Sun: { label: 'Sun', full: 'Sunday', date: 'Sep 13', isWeekend: true },
  };

  const filteredShifts = shifts.filter((s) => {
    return selectedDepartment === 'All' || s.department.toLowerCase().includes(selectedDepartment.toLowerCase());
  });

  // Calculate shift hours automatically from start & end time & break
  const calculateHoursFromTimes = (start: string, end: string, breakMins: number = 30): number => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    if (isNaN(startH) || isNaN(endH)) return 8;

    let startTotalMins = startH * 60 + (startM || 0);
    let endTotalMins = endH * 60 + (endM || 0);
    if (endTotalMins < startTotalMins) {
      endTotalMins += 24 * 60; // overnight shift
    }
    const netMins = Math.max(0, endTotalMins - startTotalMins - breakMins);
    return Math.round((netMins / 60) * 10) / 10;
  };

  const calculatedFormHours = calculateHoursFromTimes(
    shiftForm.startTime,
    shiftForm.endTime,
    shiftForm.breakMinutes
  );
  const isFormOvertime = calculatedFormHours > 8.0;

  const totalWeeklyLaborCost = shifts.reduce((sum, s) => {
    const rate = s.ratePerHour || s.hourlyRate || 65;
    const regularCost = Math.min(s.hours, 8) * rate;
    const otHours = Math.max(0, s.hours - 8);
    const otCost = otHours * (rate * 1.5);
    return sum + regularCost + otCost;
  }, 0);

  const weeklyBudget = 195000;
  const budgetUtilization = ((totalWeeklyLaborCost * 14) / weeklyBudget) * 100;
  const overtimeRiskCount = shifts.filter((s) => s.predictedOvertime || s.hours > 8).length;

  // Open add modal pre-set for a specific day
  const handleOpenAddForDay = (day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun') => {
    setShiftForm((prev) => ({
      ...prev,
      day,
    }));
    setIsAddModalOpen(true);
  };

  // Select employee in Add Shift form
  const handleEmployeeSelect = (empId: string) => {
    const emp = employees.find((e) => e.id === empId);
    if (emp) {
      setShiftForm((prev) => ({
        ...prev,
        employeeId: emp.id,
        employeeName: emp.name,
        role: emp.role,
        department: emp.department || 'Engineering',
        hourlyRate: emp.hourlyRate || (emp.salaryAnnual ? Math.round(emp.salaryAnnual / 2080) : 65),
      }));
    }
  };

  // Handle Add Shift Submit
  const handleAddShiftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hours = calculateHoursFromTimes(shiftForm.startTime, shiftForm.endTime, shiftForm.breakMinutes);
    const matchedEmp = employees.find((e) => e.name === shiftForm.employeeName);

    const newShift: ShiftSlot = {
      id: `SH-${Date.now()}`,
      employeeId: shiftForm.employeeId || matchedEmp?.id,
      employeeName: shiftForm.employeeName,
      role: shiftForm.role,
      avatar:
        matchedEmp?.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      department: shiftForm.department,
      day: shiftForm.day,
      startTime: shiftForm.startTime,
      endTime: shiftForm.endTime,
      hours: hours,
      breakMinutes: shiftForm.breakMinutes,
      ratePerHour: shiftForm.hourlyRate,
      hourlyRate: shiftForm.hourlyRate,
      predictedOvertime: hours > 8.0,
      shiftStatus: 'Confirmed',
      status: 'Confirmed',
      station: shiftForm.station,
      notes: shiftForm.notes,
    };

    setShifts((prev) => [...prev, newShift]);
    if (onAddShift) {
      onAddShift(newShift);
    }
    setIsAddModalOpen(false);
    showToast(`Successfully added shift for ${newShift.employeeName} on ${newShift.day} (${newShift.hours}h).`);
  };

  // Handle Shift Swap
  const handleSwapShift = () => {
    if (!selectedShift || !swapTarget) return;
    const targetEmp = employees.find((e) => e.name === swapTarget);

    const updated = {
      ...selectedShift,
      employeeName: swapTarget,
      employeeId: targetEmp?.id,
      avatar: targetEmp?.avatar || selectedShift.avatar,
      role: targetEmp?.role || selectedShift.role,
      predictedOvertime: false,
      shiftStatus: 'Confirmed' as const,
    };

    setShifts((prev) =>
      prev.map((s) => (s.id === selectedShift.id ? updated : s))
    );

    if (onUpdateShift) {
      onUpdateShift(selectedShift.id, updated);
    }

    setSelectedShift(null);
    setSwapTarget('');
    showToast(`Shift reassigned to ${swapTarget}.`);
  };

  // Delete Shift
  const handleDeleteShift = (shiftId: string) => {
    setShifts((prev) => prev.filter((s) => s.id !== shiftId));
    if (onDeleteShift) {
      onDeleteShift(shiftId);
    }
    setSelectedShift(null);
    showToast('Shift removed from schedule.');
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 flex items-center gap-2 bg-secondary text-on-secondary px-4 py-3 rounded-xl shadow-lg animate-fadeIn border border-secondary-container">
          <span className="material-symbols-outlined text-[20px]">calendar_today</span>
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Predictive Overtime Alert Banner */}
      {overtimeRiskCount > 0 && !alertDismissed && (
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 shadow-xs">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-amber-600 text-[20px] mt-0.5">warning</span>
            <div>
              <p className="font-bold text-xs text-amber-900">
                Predictive Overtime Detected: {overtimeRiskCount} Shifts at Risk of 1.5x Premium
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                California Labor Code Sec. 510 mandates 1.5x overtime for shifts exceeding 8.0 daily hours. Reassigning or adjusting shift durations saves labor expense.
              </p>
            </div>
          </div>
          <button
            onClick={() => setAlertDismissed(true)}
            className="rounded-lg px-3 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer shrink-0"
          >
            Dismiss Alert
          </button>
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-secondary font-label-md text-label-md uppercase tracking-wider mb-1">
            <span className="material-symbols-outlined text-[16px]">calendar_month</span>
            <span>Workforce Scheduling & Roster</span>
          </div>
          <h2 className="text-xl font-bold text-on-surface">Predictive Workforce Scheduling</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Assign employee shifts to the calendar, balance daily hours, and prevent unintended 1.5x overtime premiums.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Add Shift Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container rounded-xl font-title-sm text-title-sm font-bold shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">add_circle</span>
            <span>+ Schedule Employee Shift</span>
          </button>

          {/* Budget Bar summary */}
          <div className="rounded-xl border border-surface-container bg-surface-container-lowest p-3 shadow-xs w-64 hidden md:block">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-on-surface text-xs">Labor Budget Burn</span>
              <span className="font-mono font-bold text-secondary">{budgetUtilization.toFixed(1)}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-surface-container overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  budgetUtilization > 95 ? 'bg-rose-500' : budgetUtilization > 85 ? 'bg-amber-500' : 'bg-secondary'
                }`}
                style={{ width: `${Math.min(budgetUtilization, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Department Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {departments.map((dept) => (
          <button
            key={dept}
            onClick={() => setSelectedDepartment(dept)}
            className={`px-3.5 py-1.5 rounded-lg font-title-sm text-title-sm whitespace-nowrap transition-all cursor-pointer ${
              selectedDepartment === dept
                ? 'bg-on-surface text-surface-container-lowest shadow-xs font-semibold'
                : 'bg-surface-container-lowest border border-surface-container text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            {dept}
          </button>
        ))}
      </div>

      {/* Weekly Schedule Grid */}
      <div className="rounded-2xl border border-surface-container-low bg-surface-container-lowest p-5 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
          {days.map((day) => {
            const meta = DAY_METADATA[day];
            const dayShifts = filteredShifts.filter((s) => s.day === day);
            const totalDayHours = dayShifts.reduce((sum, s) => sum + s.hours, 0);

            const isToday = meta.isToday;
            const isWeekend = meta.isWeekend;

            return (
              <div
                key={day}
                className={`rounded-xl p-3 min-h-[420px] flex flex-col transition-all ${
                  isToday
                    ? 'bg-secondary/5 border-2 border-secondary/40 shadow-xs ring-1 ring-secondary/20'
                    : isWeekend
                    ? 'bg-surface-container-lowest/40 border border-dashed border-surface-container'
                    : 'bg-surface-container-low/50 border border-surface-container-low hover:border-surface-container'
                }`}
              >
                {/* Day Column Header with date and "+ Add" quick button */}
                <div className="border-b border-surface-container-low pb-2.5 mb-2.5">
                  <div className="flex items-start justify-between gap-1">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-on-surface uppercase tracking-wider">
                          {meta.label}
                        </span>
                        {isToday && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase bg-secondary text-on-secondary">
                            TODAY
                          </span>
                        )}
                        {isWeekend && (
                          <span className="px-1 py-0.2 rounded text-[9px] font-medium text-on-surface-variant bg-surface-container">
                            WKD
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-on-surface-variant block mt-0.5 font-medium">
                        {meta.date}
                      </span>
                    </div>

                    <button
                      onClick={() => handleOpenAddForDay(day)}
                      title={`Schedule shift on ${meta.full} (${meta.date})`}
                      className="h-6 w-6 rounded-md bg-surface-container-lowest border border-surface-container flex items-center justify-center text-on-surface-variant hover:text-secondary hover:border-secondary hover:bg-secondary/10 transition-all cursor-pointer shadow-2xs"
                    >
                      <span className="material-symbols-outlined text-[16px]">add</span>
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-on-surface-variant">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-surface-container font-semibold">
                      <span className="material-symbols-outlined text-[12px] text-secondary">pace</span>
                      {totalDayHours.toFixed(1)}h
                    </span>
                    <span className="text-on-surface-variant/80 font-sans">
                      {dayShifts.length} {dayShifts.length === 1 ? 'shift' : 'shifts'}
                    </span>
                  </div>
                </div>

                {/* Shift Cards List */}
                <div className="space-y-2.5 flex-1">
                  {dayShifts.map((shift) => (
                    <div
                      key={shift.id}
                      onClick={() => setSelectedShift(shift)}
                      className={`p-3 rounded-xl text-left transition-all cursor-pointer hover:scale-[1.01] ${
                        shift.predictedOvertime || shift.hours > 8
                          ? 'border border-amber-500/40 bg-amber-500/10 text-on-surface shadow-2xs ring-1 ring-amber-500/20'
                          : 'border border-surface-container bg-surface-container-lowest hover:border-secondary/50 text-on-surface shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={shift.avatar}
                          name={shift.employeeName}
                          size="xs"
                        />
                        <div className="truncate flex-1">
                          <p className="font-bold text-xs leading-tight truncate text-on-surface">{shift.employeeName}</p>
                          <p className="text-[10px] text-on-surface-variant truncate">{shift.department}</p>
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-on-surface-variant text-[10px]">
                          {shift.startTime} - {shift.endTime}
                        </span>
                        <span className="font-bold text-on-surface bg-surface-container-low px-1.5 py-0.5 rounded text-[10px]">
                          {shift.hours}h
                        </span>
                      </div>

                      {(shift.predictedOvertime || shift.hours > 8) && (
                        <div className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-amber-800 dark:text-amber-200 bg-amber-500/20 border border-amber-500/30 px-1.5 py-0.5 rounded">
                          <span className="material-symbols-outlined text-[12px]">schedule</span>
                          <span>Overtime Risk (&gt;8h)</span>
                        </div>
                      )}
                    </div>
                  ))}

                  {dayShifts.length === 0 && (
                    <div
                      onClick={() => handleOpenAddForDay(day)}
                      className="h-full min-h-[140px] flex flex-col items-center justify-center text-center p-3 border-2 border-dashed border-surface-container rounded-xl hover:border-secondary/40 hover:bg-surface-container-lowest/80 cursor-pointer transition-all group"
                    >
                      <span className="material-symbols-outlined text-outline group-hover:text-secondary text-[24px]">
                        calendar_add_on
                      </span>
                      <p className="text-[11px] text-on-surface-variant group-hover:text-secondary mt-1 font-medium">
                        + Schedule Shift
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL 1: ADD SHIFT TO CALENDAR */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="w-full max-w-lg rounded-2xl border border-surface-container bg-surface-container-lowest p-6 shadow-2xl text-on-surface">
            <div className="flex items-center justify-between border-b border-surface-container pb-3">
              <div>
                <h3 className="text-base font-bold text-on-surface">
                  Schedule Shift on Calendar
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Assign personnel, set shift times, and automatically verify daily overtime rules.
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleAddShiftSubmit} className="py-4 space-y-3.5 text-xs">
              {/* Employee Selection */}
              <div>
                <label className="block font-semibold text-on-surface text-xs mb-1">
                  Assign Employee <span className="text-red-500">*</span>
                </label>
                {employees.length > 0 ? (
                  <select
                    value={shiftForm.employeeId}
                    onChange={(e) => handleEmployeeSelect(e.target.value)}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-on-surface font-bold focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden cursor-pointer"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} — {emp.role} ({emp.department})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={shiftForm.employeeName}
                    onChange={(e) => setShiftForm({ ...shiftForm, employeeName: e.target.value })}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-on-surface font-bold"
                  />
                )}
              </div>

              {/* Day of Week & Department */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-on-surface text-xs mb-1">
                    Day of Week <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={shiftForm.day}
                    onChange={(e) => setShiftForm({ ...shiftForm, day: e.target.value as any })}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-on-surface font-bold focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden cursor-pointer"
                  >
                    {days.map((d) => (
                      <option key={d} value={d}>
                        {d} ({DAY_METADATA[d]?.date})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-on-surface text-xs mb-1">
                    Department
                  </label>
                  <select
                    value={shiftForm.department}
                    onChange={(e) => setShiftForm({ ...shiftForm, department: e.target.value })}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-on-surface font-medium focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden cursor-pointer"
                  >
                    <option value="Engineering">Engineering & SRE</option>
                    <option value="Customer Operations">Customer Operations</option>
                    <option value="Distribution Center">Distribution Center</option>
                    <option value="Product">Product & Design</option>
                    <option value="Sales">Sales & Growth</option>
                    <option value="Operations">Operations</option>
                  </select>
                </div>
              </div>

              {/* Shift Start & End Times */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-on-surface text-xs mb-1">
                    Shift Start Time
                  </label>
                  <input
                    type="time"
                    required
                    value={shiftForm.startTime}
                    onChange={(e) => setShiftForm({ ...shiftForm, startTime: e.target.value })}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 font-mono text-on-surface focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-on-surface text-xs mb-1">
                    Shift End Time
                  </label>
                  <input
                    type="time"
                    required
                    value={shiftForm.endTime}
                    onChange={(e) => setShiftForm({ ...shiftForm, endTime: e.target.value })}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 font-mono text-on-surface focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Unpaid Meal Break Deduction */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-on-surface text-xs mb-1">
                    Unpaid Meal Break
                  </label>
                  <select
                    value={shiftForm.breakMinutes}
                    onChange={(e) => setShiftForm({ ...shiftForm, breakMinutes: Number(e.target.value) })}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-on-surface font-medium focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden cursor-pointer"
                  >
                    <option value={0}>0 Minutes (No break)</option>
                    <option value={30}>30 Minutes (Standard)</option>
                    <option value={45}>45 Minutes</option>
                    <option value={60}>60 Minutes (Full hour)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-on-surface text-xs mb-1">
                    Base Hourly Pay Rate ($)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={shiftForm.hourlyRate}
                    onChange={(e) => setShiftForm({ ...shiftForm, hourlyRate: Number(e.target.value) })}
                    className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 font-mono text-on-surface focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Shift Hours & Overtime Warning Indicator */}
              <div className={`p-3 rounded-xl border flex items-center justify-between ${
                isFormOvertime
                  ? 'bg-amber-500/10 border-amber-500/40 text-amber-900 dark:text-amber-200'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
              }`}>
                <div>
                  <div className="font-bold text-xs flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">
                      {isFormOvertime ? 'warning' : 'check_circle'}
                    </span>
                    <span>Net Scheduled Duration: {calculatedFormHours} Hours</span>
                  </div>
                  {isFormOvertime ? (
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                      Exceeds 8.0 daily hours. Automatically flags <strong>{(calculatedFormHours - 8).toFixed(1)}h overtime</strong> at 1.5x premium.
                    </p>
                  ) : (
                    <p className="text-[11px] text-emerald-800 dark:text-emerald-300 mt-0.5">
                      Within standard 8.0 daily work hours. No overtime premium incurred.
                    </p>
                  )}
                </div>
              </div>

              {/* Station / Location */}
              <div>
                <label className="block font-semibold text-on-surface text-xs mb-1">
                  Station or Work Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. SRE Command Hub / Terminal 4 / Remote"
                  value={shiftForm.station}
                  onChange={(e) => setShiftForm({ ...shiftForm, station: e.target.value })}
                  className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-on-surface focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-surface-container pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-surface-container px-4 py-2 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-low cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container px-5 py-2 font-title-sm text-title-sm font-bold shadow-sm cursor-pointer transition-all"
                >
                  Confirm & Schedule Shift
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: SHIFT DETAILS, SWAP & DELETE */}
      {selectedShift && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="w-full max-w-md rounded-2xl border border-surface-container bg-surface-container-lowest p-6 shadow-xl text-on-surface">
            <div className="flex items-center justify-between border-b border-surface-container pb-3">
              <div>
                <h3 className="text-base font-bold text-on-surface">
                  Shift Details & Reassignment
                </h3>
                <p className="text-xs text-on-surface-variant font-mono">{selectedShift.day} • {selectedShift.startTime} - {selectedShift.endTime}</p>
              </div>
              <button
                onClick={() => setSelectedShift(null)}
                className="rounded-lg p-1 text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs">
              <div className="flex items-center gap-3 rounded-xl bg-surface-container-low border border-surface-container p-3.5">
                <Avatar
                  src={selectedShift.avatar}
                  name={selectedShift.employeeName}
                  size="md"
                />
                <div>
                  <p className="font-bold text-sm text-on-surface">{selectedShift.employeeName}</p>
                  <p className="text-on-surface-variant text-[11px]">{selectedShift.department} • {selectedShift.role || 'Staff'}</p>
                  <p className="text-secondary font-bold font-mono mt-0.5">
                    ${selectedShift.ratePerHour || selectedShift.hourlyRate || 65}/hr • {selectedShift.hours}h Duration
                  </p>
                </div>
              </div>

              {(selectedShift.predictedOvertime || selectedShift.hours > 8) && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-amber-900 dark:text-amber-200">
                  <p className="font-semibold text-xs text-amber-900 dark:text-amber-200">Overtime Mitigation Recommended</p>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                    This shift exceeds standard 8.0 daily limits. Swapping with another team member avoids 1.5x wage premium.
                  </p>
                </div>
              )}

              <div>
                <label className="block font-semibold text-on-surface text-xs mb-1">
                  Reassign to Available Colleague
                </label>
                <select
                  value={swapTarget}
                  onChange={(e) => setSwapTarget(e.target.value)}
                  className="w-full rounded-xl border border-surface-container bg-surface-container-low px-3 py-2 text-on-surface font-medium focus:bg-surface-container-lowest focus:border-secondary focus:outline-hidden cursor-pointer"
                >
                  <option value="">Select available colleague...</option>
                  {employees
                    .filter((e) => e.name !== selectedShift.employeeName)
                    .map((emp) => (
                      <option key={emp.id} value={emp.name}>
                        {emp.name} ({emp.department} - {emp.role})
                      </option>
                    ))}
                  {employees.length === 0 && (
                    <>
                      <option value="Marcus Vance">Marcus Vance (Engineering)</option>
                      <option value="Jennifer Wu">Jennifer Wu (Product)</option>
                      <option value="Liam Gallagher">Liam Gallagher (Relief Staff)</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-surface-container pt-3">
              <button
                type="button"
                onClick={() => handleDeleteShift(selectedShift.id)}
                className="text-rose-600 hover:text-rose-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">delete</span>
                <span>Remove Shift</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedShift(null)}
                  className="rounded-xl border border-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-low cursor-pointer transition-colors"
                >
                  Close
                </button>
                <button
                  disabled={!swapTarget}
                  onClick={handleSwapShift}
                  className="rounded-xl bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container px-4 py-1.5 font-title-sm text-title-sm font-bold shadow-sm disabled:opacity-40 cursor-pointer transition-all"
                >
                  Reassign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
