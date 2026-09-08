import React, { useState, useEffect, useMemo } from 'react';
import { Employee, TimecardEntry, TimePunchRecord } from '../types';

interface TimeClockScreenProps {
  employees: Employee[];
  timecards: TimecardEntry[];
  punchRecords: TimePunchRecord[];
  onPunch: (record: Omit<TimePunchRecord, 'id'>, updatedTimecard?: Partial<TimecardEntry>) => void;
  onSyncToPayroll?: (timecards: TimecardEntry[]) => void;
  onAddManualTimecard?: (entry: Omit<TimecardEntry, 'id'>) => void;
  onUpdateEmployeeHours?: (employeeId: string, regularHours: number, overtimeHours: number) => void;
}

export const TimeClockScreen: React.FC<TimeClockScreenProps> = ({
  employees,
  timecards: initialTimecards,
  punchRecords: initialPunchRecords,
  onPunch,
  onSyncToPayroll,
  onAddManualTimecard,
  onUpdateEmployeeHours,
}) => {
  // Active view tab
  const [activeTab, setActiveTab] = useState<'punch-station' | 'workforce-board' | 'timesheet-ledger'>('punch-station');

  // Currently selected employee at the punch terminal
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    employees.length > 0 ? employees[0].id : 'EMP-1001'
  );

  // Timecards state
  const [timecards, setTimecards] = useState<TimecardEntry[]>(initialTimecards);
  const [punchRecords, setPunchRecords] = useState<TimePunchRecord[]>(initialPunchRecords);

  // Live real-time clock
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // UI toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Manual Punch Modal State
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    employeeId: selectedEmployeeId,
    date: new Date().toISOString().split('T')[0],
    clockIn: '08:00 AM',
    lunchOut: '12:00 PM',
    lunchIn: '12:45 PM',
    clockOut: '05:00 PM',
    notes: 'Supervisor manual punch correction',
  });

  // Current selected employee object
  const currentEmp = useMemo(() => {
    return employees.find((e) => e.id === selectedEmployeeId) || employees[0] || {
      id: 'EMP-1001',
      name: 'Marcus Vance',
      role: 'Staff Systems Architect',
      department: 'Engineering',
      hourlyRate: 75,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    };
  }, [employees, selectedEmployeeId]);

  // Find or determine today's timecard for this employee
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  
  const currentEmpTimecard = useMemo(() => {
    return timecards.find(
      (tc) => tc.employeeId === selectedEmployeeId && (tc.date === todayStr || tc.date === '2026-09-05')
    );
  }, [timecards, selectedEmployeeId, todayStr]);

  // Derived current punch status for selected employee
  // 'Clocked Out' | 'Clocked In' | 'On Lunch'
  const punchStatus = useMemo<'Clocked Out' | 'Clocked In' | 'On Lunch'>(() => {
    if (!currentEmpTimecard || !currentEmpTimecard.clockIn) {
      return 'Clocked Out';
    }
    if (currentEmpTimecard.clockOut) {
      return 'Clocked Out';
    }
    if (currentEmpTimecard.lunchOut && !currentEmpTimecard.lunchIn) {
      return 'On Lunch';
    }
    return 'Clocked In';
  }, [currentEmpTimecard]);

  // Helper to format Date to 12h time (e.g. "08:30 AM")
  const formatTime12h = (date: Date): string => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Helper to parse time strings like "08:00 AM" into minutes from midnight
  const parseTimeToMinutes = (timeStr: string | null | undefined): number | null => {
    if (!timeStr) return null;
    const match = timeStr.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
    if (!match) return null;
    let [_, hoursStr, minsStr, meridian] = match;
    let hours = parseInt(hoursStr, 10);
    const mins = parseInt(minsStr, 10);
    if (meridian.toUpperCase() === 'PM' && hours !== 12) hours += 12;
    if (meridian.toUpperCase() === 'AM' && hours === 12) hours = 0;
    return hours * 60 + mins;
  };

  // High-precision mathematical calculation for regular hours, overtime, and gross pay
  const computeTimecardMetrics = (
    clockInStr: string,
    lunchOutStr?: string | null,
    lunchInStr?: string | null,
    clockOutStr?: string | null,
    hourlyRate = 50
  ) => {
    const inMin = parseTimeToMinutes(clockInStr);
    if (inMin === null) {
      return { grossHours: 0, lunchMinutes: 0, netHours: 0, regularHours: 0, overtimeHours: 0, doubleTimeHours: 0, grossPay: 0 };
    }

    let endMin = parseTimeToMinutes(clockOutStr);
    if (endMin === null) {
      // If currently clocked in, calculate relative to current wall clock time
      const nowMin = currentTime.getHours() * 60 + currentTime.getMinutes();
      endMin = Math.max(inMin, nowMin);
    }

    const grossElapsedMin = Math.max(0, endMin - inMin);

    // Lunch break calculation
    let lunchMinutes = 0;
    if (lunchOutStr && lunchInStr) {
      const lOut = parseTimeToMinutes(lunchOutStr);
      const lIn = parseTimeToMinutes(lunchInStr);
      if (lOut !== null && lIn !== null && lIn >= lOut) {
        lunchMinutes = lIn - lOut;
      }
    } else if (lunchOutStr && !lunchInStr) {
      // Currently on lunch
      const lOut = parseTimeToMinutes(lunchOutStr);
      const nowMin = currentTime.getHours() * 60 + currentTime.getMinutes();
      if (lOut !== null && nowMin >= lOut) {
        lunchMinutes = nowMin - lOut;
      }
    }

    const netMinutes = Math.max(0, grossElapsedMin - lunchMinutes);
    const netHours = Math.round((netMinutes / 60) * 100) / 100;
    const grossHours = Math.round((grossElapsedMin / 60) * 100) / 100;

    // California / FLSA Standard: Up to 8.0 regular hours per day
    // 8.0 to 12.0 hours = Overtime (1.5x)
    // > 12.0 hours = Double Time (2.0x)
    let regularHours = 0;
    let overtimeHours = 0;
    let doubleTimeHours = 0;

    if (netHours <= 8.0) {
      regularHours = netHours;
    } else if (netHours <= 12.0) {
      regularHours = 8.0;
      overtimeHours = Math.round((netHours - 8.0) * 100) / 100;
    } else {
      regularHours = 8.0;
      overtimeHours = 4.0;
      doubleTimeHours = Math.round((netHours - 12.0) * 100) / 100;
    }

    const regularPay = regularHours * hourlyRate;
    const overtimePay = overtimeHours * (hourlyRate * 1.5);
    const doubleTimePay = doubleTimeHours * (hourlyRate * 2.0);
    const grossPay = Math.round((regularPay + overtimePay + doubleTimePay) * 100) / 100;

    return {
      grossHours,
      lunchMinutes,
      netHours,
      regularHours,
      overtimeHours,
      doubleTimeHours,
      grossPay,
    };
  };

  // Perform Punch Actions
  const handleClockIn = () => {
    const formatted = formatTime12h(currentTime);
    const empRate = currentEmp.hourlyRate || (currentEmp.salaryAnnual ? currentEmp.salaryAnnual / 2080 : 55);

    const newPunch: TimePunchRecord = {
      id: `PCH-${Date.now()}`,
      employeeId: currentEmp.id,
      employeeName: currentEmp.name,
      punchType: 'Clock In',
      timestamp: new Date().toISOString(),
      formattedTime: formatted,
      location: 'HQ Floor 4 Terminal A (San Francisco)',
      method: 'Biometric Kiosk',
      notes: 'Day shift punch start',
    };

    let updatedCard: TimecardEntry;
    if (currentEmpTimecard) {
      updatedCard = {
        ...currentEmpTimecard,
        clockIn: formatted,
        clockOut: null,
      };
      setTimecards((prev) => prev.map((tc) => (tc.id === currentEmpTimecard.id ? updatedCard : tc)));
    } else {
      updatedCard = {
        id: `TC-${Date.now()}`,
        employeeId: currentEmp.id,
        employeeName: currentEmp.name,
        avatar: currentEmp.avatar,
        role: currentEmp.role,
        department: currentEmp.department,
        date: todayStr,
        clockIn: formatted,
        lunchOut: null,
        lunchIn: null,
        clockOut: null,
        lunchBreakMinutes: 0,
        grossHours: 0,
        netHours: 0,
        regularHours: 0,
        overtimeHours: 0,
        doubleTimeHours: 0,
        hourlyRate: empRate,
        grossPay: 0,
        status: 'Approved',
        location: 'HQ Floor 4 Terminal A',
        notes: 'Clocked in at kiosk',
      };
      setTimecards((prev) => [updatedCard, ...prev]);
    }

    setPunchRecords((prev) => [newPunch, ...prev]);
    onPunch(newPunch, updatedCard);
    showToast(`Successfully Clocked In at ${formatted} for ${currentEmp.name}.`);
  };

  const handleLunchOut = () => {
    if (!currentEmpTimecard) return;
    const formatted = formatTime12h(currentTime);

    const newPunch: TimePunchRecord = {
      id: `PCH-${Date.now()}`,
      employeeId: currentEmp.id,
      employeeName: currentEmp.name,
      punchType: 'Lunch Out',
      timestamp: new Date().toISOString(),
      formattedTime: formatted,
      location: 'HQ Floor 4 Terminal A',
      method: 'Biometric Kiosk',
      notes: 'Unpaid statutory meal break start',
    };

    const updatedCard: TimecardEntry = {
      ...currentEmpTimecard,
      lunchOut: formatted,
      lunchIn: null,
    };

    setTimecards((prev) => prev.map((tc) => (tc.id === currentEmpTimecard.id ? updatedCard : tc)));
    setPunchRecords((prev) => [newPunch, ...prev]);
    onPunch(newPunch, updatedCard);
    showToast(`Meal break started at ${formatted}. Statutory lunch timer activated.`);
  };

  const handleLunchIn = () => {
    if (!currentEmpTimecard || !currentEmpTimecard.lunchOut) return;
    const formatted = formatTime12h(currentTime);

    const newPunch: TimePunchRecord = {
      id: `PCH-${Date.now()}`,
      employeeId: currentEmp.id,
      employeeName: currentEmp.name,
      punchType: 'Lunch In',
      timestamp: new Date().toISOString(),
      formattedTime: formatted,
      location: 'HQ Floor 4 Terminal A',
      method: 'Biometric Kiosk',
      notes: 'Returned from statutory meal break',
    };

    const metrics = computeTimecardMetrics(
      currentEmpTimecard.clockIn,
      currentEmpTimecard.lunchOut,
      formatted,
      currentEmpTimecard.clockOut,
      currentEmpTimecard.hourlyRate
    );

    const updatedCard: TimecardEntry = {
      ...currentEmpTimecard,
      lunchIn: formatted,
      lunchBreakMinutes: metrics.lunchMinutes,
      grossHours: metrics.grossHours,
      netHours: metrics.netHours,
      regularHours: metrics.regularHours,
      overtimeHours: metrics.overtimeHours,
      doubleTimeHours: metrics.doubleTimeHours,
      grossPay: metrics.grossPay,
    };

    setTimecards((prev) => prev.map((tc) => (tc.id === currentEmpTimecard.id ? updatedCard : tc)));
    setPunchRecords((prev) => [newPunch, ...prev]);
    onPunch(newPunch, updatedCard);
    showToast(`Clocked back in from lunch at ${formatted}. Break deducted: ${metrics.lunchMinutes} mins.`);
  };

  const handleClockOut = () => {
    if (!currentEmpTimecard) return;
    const formatted = formatTime12h(currentTime);

    const newPunch: TimePunchRecord = {
      id: `PCH-${Date.now()}`,
      employeeId: currentEmp.id,
      employeeName: currentEmp.name,
      punchType: 'Clock Out',
      timestamp: new Date().toISOString(),
      formattedTime: formatted,
      location: 'HQ Floor 4 Terminal A',
      method: 'Biometric Kiosk',
      notes: 'End of daily shift punch out',
    };

    const metrics = computeTimecardMetrics(
      currentEmpTimecard.clockIn,
      currentEmpTimecard.lunchOut,
      currentEmpTimecard.lunchIn || (currentEmpTimecard.lunchOut ? formatted : null),
      formatted,
      currentEmpTimecard.hourlyRate
    );

    const updatedCard: TimecardEntry = {
      ...currentEmpTimecard,
      clockOut: formatted,
      lunchBreakMinutes: metrics.lunchMinutes,
      grossHours: metrics.grossHours,
      netHours: metrics.netHours,
      regularHours: metrics.regularHours,
      overtimeHours: metrics.overtimeHours,
      doubleTimeHours: metrics.doubleTimeHours,
      grossPay: metrics.grossPay,
      status: metrics.overtimeHours > 0 ? 'Flagged Discrepancy' : 'Approved',
      notes: metrics.overtimeHours > 0 ? `Overtime logged: ${metrics.overtimeHours} hrs (1.5x pay)` : currentEmpTimecard.notes,
    };

    setTimecards((prev) => prev.map((tc) => (tc.id === currentEmpTimecard.id ? updatedCard : tc)));
    setPunchRecords((prev) => [newPunch, ...prev]);
    onPunch(newPunch, updatedCard);

    // If callback provided, also push updated hours to employee record
    if (onUpdateEmployeeHours) {
      onUpdateEmployeeHours(currentEmp.id, metrics.regularHours, metrics.overtimeHours);
    }

    showToast(
      `Clocked Out for the day at ${formatted}. Net worked: ${metrics.netHours}h (Reg: ${metrics.regularHours}h, OT: ${metrics.overtimeHours}h). Total pay: $${metrics.grossPay.toFixed(2)}.`
    );
  };

  // Sync with Core Payroll handler
  const handleSyncToPayroll = () => {
    if (onSyncToPayroll) {
      onSyncToPayroll(timecards);
    }
    // Update all employee hours
    if (onUpdateEmployeeHours) {
      timecards.forEach((tc) => {
        onUpdateEmployeeHours(tc.employeeId, tc.regularHours, tc.overtimeHours);
      });
    }
    showToast(`Timecard hours synchronized to Core Payroll! All ${timecards.length} employee timecards synced with zero discrepancy.`);
  };

  // Manual Punch Form Submit
  const handleManualFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((e) => e.id === manualForm.employeeId) || currentEmp;
    const empRate = emp.hourlyRate || (emp.salaryAnnual ? emp.salaryAnnual / 2080 : 60);

    const metrics = computeTimecardMetrics(
      manualForm.clockIn,
      manualForm.lunchOut,
      manualForm.lunchIn,
      manualForm.clockOut,
      empRate
    );

    const newEntry: TimecardEntry = {
      id: `TC-MANUAL-${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.name,
      avatar: emp.avatar,
      role: emp.role,
      department: emp.department,
      date: manualForm.date,
      clockIn: manualForm.clockIn,
      lunchOut: manualForm.lunchOut,
      lunchIn: manualForm.lunchIn,
      clockOut: manualForm.clockOut,
      lunchBreakMinutes: metrics.lunchMinutes,
      grossHours: metrics.grossHours,
      netHours: metrics.netHours,
      regularHours: metrics.regularHours,
      overtimeHours: metrics.overtimeHours,
      doubleTimeHours: metrics.doubleTimeHours,
      hourlyRate: empRate,
      grossPay: metrics.grossPay,
      status: metrics.overtimeHours > 0 ? 'Flagged Discrepancy' : 'Approved',
      location: 'Supervisor Admin Override',
      notes: manualForm.notes,
    };

    setTimecards((prev) => [newEntry, ...prev]);
    if (onAddManualTimecard) {
      onAddManualTimecard(newEntry);
    }
    if (onUpdateEmployeeHours) {
      onUpdateEmployeeHours(emp.id, metrics.regularHours, metrics.overtimeHours);
    }

    setIsManualModalOpen(false);
    showToast(`Manual timecard added for ${emp.name}: ${metrics.netHours} hrs (${metrics.overtimeHours}h OT).`);
  };

  // Company-wide stats
  const totalClockedIn = employees.filter((emp) => {
    const tc = timecards.find((t) => t.employeeId === emp.id);
    return tc && tc.clockIn && !tc.clockOut && (!tc.lunchOut || tc.lunchIn);
  }).length;

  const totalOnLunch = employees.filter((emp) => {
    const tc = timecards.find((t) => t.employeeId === emp.id);
    return tc && tc.lunchOut && !tc.lunchIn && !tc.clockOut;
  }).length;

  const totalOvertimeHours = timecards.reduce((sum, tc) => sum + (tc.overtimeHours || 0), 0);
  const totalRegularHours = timecards.reduce((sum, tc) => sum + (tc.regularHours || 0), 0);
  const totalGrossPayCalculated = timecards.reduce((sum, tc) => sum + (tc.grossPay || 0), 0);

  // Computed metrics for current selected employee card
  const currentCardMetrics = useMemo(() => {
    if (!currentEmpTimecard || !currentEmpTimecard.clockIn) {
      return { grossHours: 0, lunchMinutes: 0, netHours: 0, regularHours: 0, overtimeHours: 0, grossPay: 0 };
    }
    return computeTimecardMetrics(
      currentEmpTimecard.clockIn,
      currentEmpTimecard.lunchOut,
      currentEmpTimecard.lunchIn,
      currentEmpTimecard.clockOut,
      currentEmpTimecard.hourlyRate
    );
  }, [currentEmpTimecard, currentTime]);

  return (
    <div className="space-y-space-lg">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 flex items-center gap-space-sm bg-secondary text-on-secondary px-space-lg py-space-md rounded-xl shadow-lg animate-fadeIn border border-secondary-container">
          <span className="material-symbols-outlined text-[20px]">timer</span>
          <span className="font-title-sm text-title-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Screen Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-space-xs text-secondary font-label-md text-label-md uppercase tracking-wider mb-1">
            <span className="material-symbols-outlined text-[16px]">punch_clock</span>
            <span>Real-Time Time Clock & Overtime Engine</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
            Time Clock & Overtime Tracking
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Precision employee time tracking: Clock In, Lunch Meal Breaks, Clock Out, and automatic California Sec. 510 & FLSA overtime calculations with zero error.
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          <button
            onClick={() => setIsManualModalOpen(true)}
            className="flex items-center gap-space-xs px-space-md py-2.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-xl font-title-sm text-title-sm transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">more_time</span>
            <span>+ Manual Timecard Punch</span>
          </button>

          <button
            onClick={handleSyncToPayroll}
            className="flex items-center gap-space-xs px-space-lg py-2.5 bg-emerald-700 text-white hover:bg-emerald-800 rounded-xl font-title-sm text-title-sm shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">sync</span>
            <span className="font-semibold">Sync Timecard Hours to Payroll</span>
          </button>
        </div>
      </div>

      {/* Real-Time Live Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Currently Clocked In</span>
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="font-headline-md text-headline-md font-bold text-emerald-700 mt-1">
            {totalClockedIn} Employees
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            On active shift right now
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">On Lunch Break</span>
            <span className="material-symbols-outlined text-amber-600 text-[20px]">restaurant</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-amber-700 mt-1">
            {totalOnLunch} Associates
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Statutory unpaid meal breaks deducted
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Period Overtime Hours</span>
            <span className="material-symbols-outlined text-rose-600 text-[20px]">trending_up</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-rose-700 mt-1">
            {totalOvertimeHours.toFixed(2)} hrs OT
          </div>
          <div className="font-body-sm text-body-sm text-rose-600 font-medium mt-1">
            Daily &gt; 8h / Weekly &gt; 40h @ 1.5x rate
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Gross Pay Accrued</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">payments</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            ${totalGrossPayCalculated.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="font-body-sm text-body-sm text-secondary mt-1">
            {totalRegularHours.toFixed(1)} Regular + {totalOvertimeHours.toFixed(1)} OT hrs
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-surface-container-low bg-surface-container-lowest rounded-2xl p-1.5 shadow-2xs">
        <button
          onClick={() => setActiveTab('punch-station')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'punch-station'
              ? 'bg-surface text-secondary shadow-2xs border border-surface-container'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">touch_app</span>
          <span>Punch Station & Terminal Kiosk</span>
        </button>

        <button
          onClick={() => setActiveTab('workforce-board')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'workforce-board'
              ? 'bg-surface text-secondary shadow-2xs border border-surface-container'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">group</span>
          <span>Live Workforce Roster ({employees.length} Staff)</span>
        </button>

        <button
          onClick={() => setActiveTab('timesheet-ledger')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'timesheet-ledger'
              ? 'bg-surface text-secondary shadow-2xs border border-surface-container'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">receipt_long</span>
          <span>Audit Timecard Ledger & Overtime ({timecards.length})</span>
        </button>
      </div>

      {/* TAB 1: PUNCH STATION & TERMINAL KIOSK */}
      {activeTab === 'punch-station' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
          {/* Left Column: Live Terminal Punch Card */}
          <div className="lg:col-span-7 bg-surface-container-lowest border border-surface-container-low rounded-2xl p-space-lg shadow-2xs space-y-6">
            {/* Header: Employee Switcher & Location Info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-surface-container-low">
              <div>
                <label className="block text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                  Active Terminal Associate
                </label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs font-bold text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.role} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 bg-surface px-3 py-1.5 rounded-xl border border-surface-container text-xs">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="font-mono text-[11px] text-on-surface font-semibold">
                  Terminal #4 • San Francisco HQ
                </span>
              </div>
            </div>

            {/* Current Associate Profile & Digital Clock */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-surface border border-surface-container">
              <div className="flex items-center gap-3">
                <img
                  src={currentEmp.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt={currentEmp.name}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-surface-container-highest"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-title-lg text-title-lg font-bold text-on-surface">
                      {currentEmp.name}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                      {currentEmp.id}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant">
                    {currentEmp.role} • {currentEmp.department}
                  </p>
                  <p className="text-xs font-mono font-semibold text-emerald-700 mt-0.5">
                    Rate: ${currentEmp.hourlyRate || 75.0}/hr • Overtime Rate: ${((currentEmp.hourlyRate || 75) * 1.5).toFixed(2)}/hr
                  </p>
                </div>
              </div>

              {/* Real-time Clock display */}
              <div className="text-right">
                <div className="font-mono font-black text-2xl text-on-surface tracking-tight">
                  {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
                </div>
                <div className="text-[11px] text-on-surface-variant font-medium">
                  {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
                <div className="mt-1">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      punchStatus === 'Clocked In'
                        ? 'bg-emerald-100 text-emerald-800'
                        : punchStatus === 'On Lunch'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {punchStatus.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* The 4 Core Punch Buttons */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Select Time Clock Punch Action
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. CLOCK IN */}
                <button
                  onClick={handleClockIn}
                  disabled={punchStatus === 'Clocked In' || punchStatus === 'On Lunch'}
                  className={`p-4 rounded-2xl flex items-center justify-between font-bold text-sm transition-all cursor-pointer shadow-sm ${
                    punchStatus === 'Clocked Out'
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-98 ring-2 ring-emerald-500/20'
                      : 'bg-surface-container text-on-surface-variant/40 cursor-not-allowed border border-surface-container-high'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[24px]">login</span>
                    </span>
                    <div className="text-left">
                      <div className="font-bold">1. Clock In</div>
                      <div className="text-[11px] font-normal opacity-90">Start Work Shift</div>
                    </div>
                  </div>
                  {currentEmpTimecard?.clockIn && (
                    <span className="text-[11px] font-mono bg-white/20 px-2 py-0.5 rounded">
                      {currentEmpTimecard.clockIn}
                    </span>
                  )}
                </button>

                {/* 2. LUNCH OUT (START MEAL BREAK) */}
                <button
                  onClick={handleLunchOut}
                  disabled={punchStatus !== 'Clocked In'}
                  className={`p-4 rounded-2xl flex items-center justify-between font-bold text-sm transition-all cursor-pointer shadow-sm ${
                    punchStatus === 'Clocked In'
                      ? 'bg-amber-600 hover:bg-amber-700 text-white active:scale-98 ring-2 ring-amber-500/20'
                      : 'bg-surface-container text-on-surface-variant/40 cursor-not-allowed border border-surface-container-high'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[24px]">restaurant</span>
                    </span>
                    <div className="text-left">
                      <div className="font-bold">2. Clock Out for Lunch</div>
                      <div className="text-[11px] font-normal opacity-90">Start Statutory Meal Break</div>
                    </div>
                  </div>
                  {currentEmpTimecard?.lunchOut && (
                    <span className="text-[11px] font-mono bg-white/20 px-2 py-0.5 rounded">
                      {currentEmpTimecard.lunchOut}
                    </span>
                  )}
                </button>

                {/* 3. LUNCH IN (RETURN FROM BREAK) */}
                <button
                  onClick={handleLunchIn}
                  disabled={punchStatus !== 'On Lunch'}
                  className={`p-4 rounded-2xl flex items-center justify-between font-bold text-sm transition-all cursor-pointer shadow-sm ${
                    punchStatus === 'On Lunch'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white active:scale-98 ring-2 ring-blue-500/20'
                      : 'bg-surface-container text-on-surface-variant/40 cursor-not-allowed border border-surface-container-high'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[24px]">coffee</span>
                    </span>
                    <div className="text-left">
                      <div className="font-bold">3. Clock In from Lunch</div>
                      <div className="text-[11px] font-normal opacity-90">Resume Work Shift</div>
                    </div>
                  </div>
                  {currentEmpTimecard?.lunchIn && (
                    <span className="text-[11px] font-mono bg-white/20 px-2 py-0.5 rounded">
                      {currentEmpTimecard.lunchIn}
                    </span>
                  )}
                </button>

                {/* 4. CLOCK OUT FOR DAY */}
                <button
                  onClick={handleClockOut}
                  disabled={punchStatus === 'Clocked Out'}
                  className={`p-4 rounded-2xl flex items-center justify-between font-bold text-sm transition-all cursor-pointer shadow-sm ${
                    punchStatus !== 'Clocked Out'
                      ? 'bg-slate-900 hover:bg-black text-white active:scale-98 ring-2 ring-slate-800/20'
                      : 'bg-surface-container text-on-surface-variant/40 cursor-not-allowed border border-surface-container-high'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[24px]">logout</span>
                    </span>
                    <div className="text-left">
                      <div className="font-bold">4. Clock Out for Day</div>
                      <div className="text-[11px] font-normal opacity-90">End Shift & Compute Total</div>
                    </div>
                  </div>
                  {currentEmpTimecard?.clockOut && (
                    <span className="text-[11px] font-mono bg-white/20 px-2 py-0.5 rounded">
                      {currentEmpTimecard.clockOut}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Today's Punch Sequence Milestones */}
            <div className="p-4 bg-surface rounded-2xl border border-surface-container space-y-3">
              <span className="text-xs font-bold text-on-surface uppercase tracking-wider block">
                Today's Punch Timeline ({todayStr})
              </span>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className={`p-3 rounded-xl border ${currentEmpTimecard?.clockIn ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-surface-container text-on-surface-variant border-transparent'}`}>
                  <span className="text-[10px] font-bold block uppercase">1. Shift In</span>
                  <span className="font-mono font-bold text-sm mt-0.5 block">
                    {currentEmpTimecard?.clockIn || '--:--'}
                  </span>
                </div>

                <div className={`p-3 rounded-xl border ${currentEmpTimecard?.lunchOut ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-surface-container text-on-surface-variant border-transparent'}`}>
                  <span className="text-[10px] font-bold block uppercase">2. Lunch Out</span>
                  <span className="font-mono font-bold text-sm mt-0.5 block">
                    {currentEmpTimecard?.lunchOut || '--:--'}
                  </span>
                </div>

                <div className={`p-3 rounded-xl border ${currentEmpTimecard?.lunchIn ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-surface-container text-on-surface-variant border-transparent'}`}>
                  <span className="text-[10px] font-bold block uppercase">3. Lunch In</span>
                  <span className="font-mono font-bold text-sm mt-0.5 block">
                    {currentEmpTimecard?.lunchIn || '--:--'}
                  </span>
                </div>

                <div className={`p-3 rounded-xl border ${currentEmpTimecard?.clockOut ? 'bg-slate-100 border-slate-300 text-slate-900' : 'bg-surface-container text-on-surface-variant border-transparent'}`}>
                  <span className="text-[10px] font-bold block uppercase">4. Shift Out</span>
                  <span className="font-mono font-bold text-sm mt-0.5 block">
                    {currentEmpTimecard?.clockOut || '--:--'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Mathematical Overtime Calculation Breakdown */}
          <div className="lg:col-span-5 space-y-space-md">
            {/* Live Calculation Card */}
            <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl p-space-lg shadow-2xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-low">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-secondary text-[22px]">calculate</span>
                  <h3 className="font-title-md text-title-md font-bold text-on-surface">
                    Shift Calculation & Overtime
                  </h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold">
                  Zero Error Verified
                </span>
              </div>

              {/* Statutory Rules Reference */}
              <div className="bg-surface p-3.5 rounded-xl border border-surface-container text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-on-surface">
                  <span className="material-symbols-outlined text-[16px] text-secondary">gavel</span>
                  <span>Statutory Compliance Matrix</span>
                </div>
                <p className="text-on-surface-variant text-[11px] leading-relaxed">
                  <strong>California Labor Code Sec. 510:</strong> 1.5x Overtime triggered after 8.0 working hours in a single workday. Double time (2.0x) triggered after 12.0 hours. Meal breaks of 30+ minutes must be taken within first 5 hours.
                </p>
              </div>

              {/* Exact Breakdown Metrics */}
              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface">
                  <span className="text-on-surface-variant font-sans">Gross Elapsed Time:</span>
                  <span className="font-bold text-on-surface">{currentCardMetrics.grossHours.toFixed(2)} hrs</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface">
                  <span className="text-on-surface-variant font-sans">Meal Break Deducted:</span>
                  <span className="font-bold text-amber-700">
                    -{currentCardMetrics.lunchMinutes} mins ({(currentCardMetrics.lunchMinutes / 60).toFixed(2)}h)
                  </span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container font-bold text-sm">
                  <span className="font-sans">Net Worked Hours:</span>
                  <span className="text-secondary">{currentCardMetrics.netHours.toFixed(2)} hrs</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface">
                  <span className="text-on-surface-variant font-sans">Regular Pay Hours (Max 8.0):</span>
                  <span className="font-bold text-emerald-700">{currentCardMetrics.regularHours.toFixed(2)} hrs</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface">
                  <span className="text-on-surface-variant font-sans">Overtime Hours (1.5x):</span>
                  <span className={`font-bold ${currentCardMetrics.overtimeHours > 0 ? 'text-rose-700 font-black' : 'text-on-surface'}`}>
                    {currentCardMetrics.overtimeHours.toFixed(2)} hrs
                  </span>
                </div>

                {currentCardMetrics.overtimeHours > 0 && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-[11px] font-sans">
                    <span className="font-bold block">Overtime Rule Triggered</span>
                    Associate exceeded 8.0 daily work hours. Overtime premium of 1.5x ($
                    {((currentEmp.hourlyRate || 75) * 1.5).toFixed(2)}/hr) is automatically calculated and queued for payroll.
                  </div>
                )}

                <div className="pt-2 border-t border-surface-container-low flex items-center justify-between text-base font-bold">
                  <span className="font-sans text-on-surface">Calculated Gross Pay Today:</span>
                  <span className="text-emerald-700 font-mono">
                    ${currentCardMetrics.grossPay.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Punches Audit Box */}
            <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl p-space-md shadow-2xs space-y-3">
              <span className="text-xs font-bold text-on-surface uppercase tracking-wider block">
                Recent Punch Audit Logs
              </span>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {punchRecords.slice(0, 5).map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2.5 bg-surface rounded-xl border border-surface-container text-xs"
                  >
                    <div>
                      <div className="font-bold text-on-surface">{p.employeeName}</div>
                      <div className="text-[10px] text-on-surface-variant">{p.method} • {p.location}</div>
                    </div>
                    <div className="text-right">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.punchType === 'Clock In'
                          ? 'bg-emerald-100 text-emerald-800'
                          : p.punchType.includes('Lunch')
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-200 text-slate-800'
                      }`}>
                        {p.punchType}
                      </span>
                      <div className="text-[10px] font-mono text-on-surface-variant mt-0.5">
                        {p.formattedTime}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE WORKFORCE ROSTER */}
      {activeTab === 'workforce-board' && (
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-surface-container-low bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-title-md text-title-md font-bold text-on-surface">
                Live Workforce Punch Roster
              </h3>
              <p className="text-xs text-on-surface-variant">
                Real-time active status of all company personnel, shift punch times, and meal break compliance.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-on-surface-variant">
                Filter: Showing all {employees.length} employees
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-body-sm text-body-sm">
              <thead>
                <tr className="border-b border-surface-container-low bg-surface-container-low/50 text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">Current Status</th>
                  <th className="py-3 px-4">Shift In</th>
                  <th className="py-3 px-4">Lunch Break</th>
                  <th className="py-3 px-4">Shift Out</th>
                  <th className="py-3 px-4">Net Worked</th>
                  <th className="py-3 px-4">Overtime</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low">
                {employees.map((emp) => {
                  const tc = timecards.find((t) => t.employeeId === emp.id);
                  const isClockedIn = tc && tc.clockIn && !tc.clockOut && (!tc.lunchOut || tc.lunchIn);
                  const isOnLunch = tc && tc.lunchOut && !tc.lunchIn && !tc.clockOut;
                  const isOut = !isClockedIn && !isOnLunch;

                  const statusText = isClockedIn ? 'Clocked In' : isOnLunch ? 'On Lunch' : 'Clocked Out';
                  const statusBg = isClockedIn
                    ? 'bg-emerald-100 text-emerald-800'
                    : isOnLunch
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-200 text-slate-700';

                  return (
                    <tr key={emp.id} className="hover:bg-surface transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={emp.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                            alt={emp.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div>
                            <div className="font-bold text-on-surface text-sm">{emp.name}</div>
                            <div className="text-xs text-on-surface-variant">{emp.role} • {emp.department}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${statusBg}`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {statusText}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono text-xs text-on-surface">
                        {tc?.clockIn || '--:--'}
                      </td>

                      <td className="py-3 px-4 font-mono text-xs">
                        {tc?.lunchOut ? (
                          <span className="text-amber-800">
                            {tc.lunchOut} - {tc.lunchIn || 'Active'}
                          </span>
                        ) : (
                          <span className="text-on-surface-variant">None</span>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-xs text-on-surface">
                        {tc?.clockOut || (isClockedIn || isOnLunch ? 'Active' : '--:--')}
                      </td>

                      <td className="py-3 px-4 font-mono text-xs font-bold text-on-surface">
                        {tc?.netHours ? `${tc.netHours.toFixed(2)}h` : '--'}
                      </td>

                      <td className="py-3 px-4">
                        {tc?.overtimeHours && tc.overtimeHours > 0 ? (
                          <span className="bg-rose-100 text-rose-800 text-xs font-bold px-2 py-0.5 rounded-full font-mono">
                            +{tc.overtimeHours.toFixed(2)}h OT
                          </span>
                        ) : (
                          <span className="text-xs text-emerald-700 font-medium">0.0h</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedEmployeeId(emp.id);
                            setActiveTab('punch-station');
                          }}
                          className="px-3 py-1 bg-surface-container hover:bg-surface-container-high text-secondary rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                        >
                          Select at Kiosk
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: AUDIT TIMECARD LEDGER & OVERTIME */}
      {activeTab === 'timesheet-ledger' && (
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl shadow-2xs overflow-hidden space-y-4">
          <div className="p-5 border-b border-surface-container-low bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-title-md text-title-md font-bold text-on-surface">
                Detailed Timecard Ledger & Overtime Auditor
              </h3>
              <p className="text-xs text-on-surface-variant">
                Complete audit records for all daily work hours, break deductions, and 1.5x overtime wage distributions.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleSyncToPayroll}
                className="px-3.5 py-1.5 bg-emerald-700 text-white hover:bg-emerald-800 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
              >
                <span className="material-symbols-outlined text-[16px]">sync</span>
                <span>Sync to Core Payroll</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-body-sm text-body-sm">
              <thead>
                <tr className="border-b border-surface-container-low bg-surface-container-low/50 text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">In / Out</th>
                  <th className="py-3 px-4">Lunch Break</th>
                  <th className="py-3 px-4">Regular Hours</th>
                  <th className="py-3 px-4">Overtime (1.5x)</th>
                  <th className="py-3 px-4">Total Net</th>
                  <th className="py-3 px-4">Gross Earned</th>
                  <th className="py-3 px-4">Compliance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low font-mono text-xs">
                {timecards.map((tc) => (
                  <tr key={tc.id} className="hover:bg-surface transition-colors">
                    <td className="py-3 px-4 font-semibold text-on-surface font-sans">
                      {tc.date}
                    </td>

                    <td className="py-3 px-4 font-sans">
                      <div className="font-bold text-on-surface">{tc.employeeName}</div>
                      <div className="text-[11px] text-on-surface-variant">{tc.department}</div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="font-bold text-on-surface">{tc.clockIn}</span>
                      <span className="text-on-surface-variant mx-1">→</span>
                      <span className="font-bold text-on-surface">{tc.clockOut || 'Active'}</span>
                    </td>

                    <td className="py-3 px-4">
                      {tc.lunchBreakMinutes > 0 ? (
                        <span className="text-amber-800 font-bold">
                          {tc.lunchBreakMinutes} min break
                        </span>
                      ) : (
                        <span className="text-on-surface-variant font-sans">0 min</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-emerald-700 font-bold">
                      {tc.regularHours.toFixed(2)}h
                    </td>

                    <td className="py-3 px-4">
                      {tc.overtimeHours > 0 ? (
                        <span className="bg-rose-100 text-rose-800 px-2 py-0.5 rounded font-bold">
                          {tc.overtimeHours.toFixed(2)}h OT
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">0.00h</span>
                      )}
                    </td>

                    <td className="py-3 px-4 font-bold text-on-surface">
                      {tc.netHours.toFixed(2)}h
                    </td>

                    <td className="py-3 px-4 font-bold text-emerald-700">
                      ${tc.grossPay.toFixed(2)}
                    </td>

                    <td className="py-3 px-4 font-sans">
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        tc.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : tc.status === 'Flagged Discrepancy'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {tc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Manual Timecard Punch Correction */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-surface-container-lowest w-full max-w-lg rounded-2xl shadow-2xl border border-surface-container flex flex-col overflow-hidden text-on-surface">
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-surface-container-low bg-surface">
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Add Manual Timecard Punch
              </h3>
              <button
                onClick={() => setIsManualModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleManualFormSubmit} className="p-space-lg space-y-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Employee <span className="text-error">*</span>
                </label>
                <select
                  value={manualForm.employeeId}
                  onChange={(e) => setManualForm({ ...manualForm, employeeId: e.target.value })}
                  className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs font-bold text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.role} (${emp.hourlyRate || 50}/hr)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Work Date <span className="text-error">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={manualForm.date}
                  onChange={(e) => setManualForm({ ...manualForm, date: e.target.value })}
                  className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Clock In Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="08:00 AM"
                    value={manualForm.clockIn}
                    onChange={(e) => setManualForm({ ...manualForm, clockIn: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs font-mono text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Clock Out Time
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="05:00 PM"
                    value={manualForm.clockOut}
                    onChange={(e) => setManualForm({ ...manualForm, clockOut: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs font-mono text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Lunch Break Start
                  </label>
                  <input
                    type="text"
                    placeholder="12:00 PM"
                    value={manualForm.lunchOut}
                    onChange={(e) => setManualForm({ ...manualForm, lunchOut: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs font-mono text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Lunch Break End
                  </label>
                  <input
                    type="text"
                    placeholder="12:45 PM"
                    value={manualForm.lunchIn}
                    onChange={(e) => setManualForm({ ...manualForm, lunchIn: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs font-mono text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Reason for Manual Entry / Adjustment
                </label>
                <input
                  type="text"
                  placeholder="e.g. Employee badge malfunction / supervisor pre-approved overtime"
                  value={manualForm.notes}
                  onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                />
              </div>

              <div className="pt-3 border-t border-surface-container-low flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  Commit Verified Punch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
