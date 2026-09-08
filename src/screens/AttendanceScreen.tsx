import React, { useState, useMemo } from 'react';
import { Employee, AttendanceSummary, AbsenceReport } from '../types';
import { Avatar } from '../components/Avatar';
import { useTheme } from '../context/ThemeContext';
import { MANAGER_DIRECT_REPORT_IDS } from '../utils/rbac';

interface AttendanceScreenProps {
  employees: Employee[];
  attendanceSummaries: AttendanceSummary[];
  absenceReports: AbsenceReport[];
  onReportAbsence: (report: Omit<AbsenceReport, 'id' | 'reportedAt'>) => void;
  onUpdateAbsenceStatus: (reportId: string, status: AbsenceReport['status'], acknowledgedBy?: string) => void;
}

export const AttendanceScreen: React.FC<AttendanceScreenProps> = ({
  employees,
  attendanceSummaries,
  absenceReports,
  onReportAbsence,
  onUpdateAbsenceStatus,
}) => {
  const { activeRole } = useTheme();

  // Scoped datasets for Manager role
  const scopedEmployees = useMemo(() => {
    if (activeRole === 'Manager') {
      const team = employees.filter(e => MANAGER_DIRECT_REPORT_IDS.includes(e.id));
      return team.length > 0 ? team : employees.slice(0, 11);
    }
    return employees;
  }, [employees, activeRole]);

  const scopedSummaries = useMemo(() => {
    if (activeRole === 'Manager') {
      const teamIds = scopedEmployees.map(e => e.id);
      return attendanceSummaries.filter(s => teamIds.includes(s.employeeId));
    }
    return attendanceSummaries;
  }, [attendanceSummaries, scopedEmployees, activeRole]);

  const scopedAbsences = useMemo(() => {
    if (activeRole === 'Manager') {
      const teamIds = scopedEmployees.map(e => e.id);
      return absenceReports.filter(r => teamIds.includes(r.employeeId));
    }
    return absenceReports;
  }, [absenceReports, scopedEmployees, activeRole]);

  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<'adherence' | 'absences'>('adherence');
  const [showReportModal, setShowReportModal] = useState(false);

  // New Absence Form State
  const [selectedEmpId, setSelectedEmpId] = useState(scopedEmployees[0]?.id || '');
  const [absenceDate, setAbsenceDate] = useState(new Date().toISOString().split('T')[0]);
  const [absenceType, setAbsenceType] = useState<AbsenceReport['type']>('Illness / Sick');
  const [absenceImpact, setAbsenceImpact] = useState<AbsenceReport['impact']>('Full Shift');
  const [tardyMinutes, setTardyMinutes] = useState(30);
  const [absenceReason, setAbsenceReason] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [coverageNeeded, setCoverageNeeded] = useState(true);

  const selectedEmp = scopedEmployees.find(e => e.id === selectedEmpId) || scopedEmployees[0];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;

    onReportAbsence({
      employeeId: selectedEmp.id,
      employeeName: `${selectedEmp.firstName} ${selectedEmp.lastName}`,
      avatar: selectedEmp.avatar,
      department: selectedEmp.department,
      date: absenceDate,
      shiftTime: '09:00 AM - 05:30 PM',
      type: absenceType,
      impact: absenceImpact,
      tardyMinutes: absenceImpact === 'Partial / Tardy' ? tardyMinutes : undefined,
      reason: absenceReason || 'No detailed reason provided.',
      contactNumber: contactNumber || '(415) 555-0100',
      coverageNeeded,
      status: 'Reported',
    });

    setShowReportModal(false);
    setAbsenceReason('');
    setActiveTab('absences');
  };

  const filteredSummaries = scopedSummaries.filter(item => {
    const matchesSearch = item.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = departmentFilter === 'All' || item.department === departmentFilter;
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesDept && matchesStatus;
  });

  const totalScheduledPeriod = scopedSummaries.reduce((acc, s) => acc + s.scheduledHoursPeriod, 0);
  const totalWorkedPeriod = scopedSummaries.reduce((acc, s) => acc + s.workedHoursPeriod, 0);
  const avgAdherence = scopedSummaries.length > 0
    ? (scopedSummaries.reduce((acc, s) => acc + s.adherencePercent, 0) / scopedSummaries.length).toFixed(1)
    : '100.0';

  const departments = ['All', ...Array.from(new Set(scopedSummaries.map(s => s.department)))];

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-2xl border border-surface-container shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-secondary text-[22px]">timelapse</span>
            <span className="font-label-caps text-label-caps uppercase tracking-wider text-secondary">
              Schedule Adherence & Absence Control
            </span>
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            Attendance & Schedule Adherence
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-0.5">
            Monitor scheduled vs. actual hours for the active pay period and YTD, and process employee absence call-ins.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowReportModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-error text-on-error font-title-sm text-body-md hover:bg-error/90 transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">notification_important</span>
            <span>Report Absence / Tardy</span>
          </button>
        </div>
      </div>

      {/* Manager Scope Enforced Notice */}
      {activeRole === 'Manager' && (
        <div className="bg-secondary/10 border border-secondary/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-secondary/20 flex items-center justify-center text-secondary shrink-0">
              <span className="material-symbols-outlined text-[18px]">groups</span>
            </div>
            <div>
              <div className="text-xs font-bold text-on-surface flex items-center gap-2">
                <span>Manager Scope: Sarah Jenkins (11 Team Members)</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-secondary text-on-secondary font-mono">
                  Direct Reports Only
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant mt-0.5">
                Attendance timesheets and call-in reports are scoped strictly to your direct subordinates.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* High-Level Adherence Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs flex flex-col justify-between">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Period Scheduled Hours</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-data-mono-lg text-data-mono-lg font-bold text-on-surface">{totalScheduledPeriod.toFixed(1)} hrs</span>
            <span className="font-body-sm text-body-sm text-secondary">Pay Period</span>
          </div>
          <div className="mt-2 w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
            <div className="bg-primary h-full rounded-full" style={{ width: '100%' }}></div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs flex flex-col justify-between">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Period Actual Hours Worked</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-data-mono-lg text-data-mono-lg font-bold text-on-surface">{totalWorkedPeriod.toFixed(1)} hrs</span>
            <span className={`font-data-mono-md text-body-sm font-semibold ${totalWorkedPeriod >= totalScheduledPeriod ? 'text-secondary' : 'text-error'}`}>
              {totalWorkedPeriod >= totalScheduledPeriod ? `+${(totalWorkedPeriod - totalScheduledPeriod).toFixed(1)}h OT` : `-${(totalScheduledPeriod - totalWorkedPeriod).toFixed(1)}h Deficit`}
            </span>
          </div>
          <div className="mt-2 w-full bg-surface-container h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${totalWorkedPeriod >= totalScheduledPeriod ? 'bg-secondary' : 'bg-error'}`}
              style={{ width: `${Math.min(100, (totalWorkedPeriod / totalScheduledPeriod) * 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs flex flex-col justify-between">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Adherence Rate</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-data-mono-lg text-data-mono-lg font-bold text-on-surface">{avgAdherence}%</span>
            <span className="inline-flex items-center gap-1 font-label-caps text-label-caps text-secondary uppercase bg-surface-container px-2 py-0.5 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary"></span> FLSA Spec
            </span>
          </div>
          <span className="mt-2 font-body-sm text-body-sm text-on-surface-variant">Standard threshold: ≥ 95.0%</span>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs flex flex-col justify-between">
          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Absences & Tardy Today</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-data-mono-lg text-data-mono-lg font-bold text-error">{absenceReports.filter(a => a.status === 'Reported').length} Pending</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{absenceReports.length} Total</span>
          </div>
          <span className="mt-2 font-body-sm text-body-sm text-on-surface-variant">Coverage dispatch active</span>
        </div>
      </div>

      {/* Main Tab Bar */}
      <div className="flex border-b border-surface-container gap-2">
        <button
          onClick={() => setActiveTab('adherence')}
          className={`px-4 py-2.5 font-title-sm text-body-md border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'adherence'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">rule</span>
          <span>Schedule Adherence (Period & YTD Hours)</span>
        </button>
        <button
          onClick={() => setActiveTab('absences')}
          className={`px-4 py-2.5 font-title-sm text-body-md border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'absences'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">report_problem</span>
          <span>Absence & Late Notice Feed</span>
          <span className="px-1.5 py-0.5 rounded-full bg-error text-on-error font-label-caps text-[10px]">
            {absenceReports.filter(a => a.status === 'Reported').length}
          </span>
        </button>
      </div>

      {/* TAB 1: SCHEDULE ADHERENCE TABLE */}
      {activeTab === 'adherence' && (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container shadow-2xs overflow-hidden">
          {/* Controls Bar */}
          <div className="p-4 border-b border-surface-container flex flex-col md:flex-row md:items-center justify-between gap-3 bg-surface-container-low/40">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <div className="relative w-full">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant">search</span>
                <input
                  type="text"
                  placeholder="Search associate by name, role, or department..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-container font-body-md text-body-md text-on-surface outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-container font-body-md text-body-sm text-on-surface outline-none cursor-pointer"
              >
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept === 'All' ? 'All Departments' : dept}</option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-surface-container font-body-md text-body-sm text-on-surface outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="On Track">On Track</option>
                <option value="Under Hours">Under Hours</option>
                <option value="Absence Flagged">Absence Flagged</option>
                <option value="Tardy Flagged">Tardy Flagged</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-surface-container bg-surface-container-low/60 font-label-caps text-label-caps text-on-surface-variant uppercase">
                  <th className="py-3 px-4">Employee / Role</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4 text-right">Period Sched.</th>
                  <th className="py-3 px-4 text-right">Period Worked</th>
                  <th className="py-3 px-4 text-right">YTD Sched.</th>
                  <th className="py-3 px-4 text-right">YTD Worked</th>
                  <th className="py-3 px-4 text-center">Adherence</th>
                  <th className="py-3 px-4 text-center">Flags</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {filteredSummaries.map((item) => {
                  const periodDelta = item.workedHoursPeriod - item.scheduledHoursPeriod;
                  const ytdDelta = item.workedHoursYtd - item.scheduledHoursYtd;

                  return (
                    <tr key={item.id} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={item.avatar}
                            name={item.employeeName}
                            size="sm"
                          />
                          <div>
                            <span className="font-title-sm text-body-md text-on-surface block">{item.employeeName}</span>
                            <span className="font-body-sm text-body-sm text-on-surface-variant">{item.role}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-body-sm text-body-md text-on-surface-variant">
                        {item.department}
                      </td>

                      <td className="py-3 px-4 text-right font-data-mono-md text-body-md text-on-surface">
                        {item.scheduledHoursPeriod.toFixed(1)}h
                      </td>

                      <td className="py-3 px-4 text-right font-data-mono-md text-body-md font-semibold text-on-surface">
                        <div>{item.workedHoursPeriod.toFixed(1)}h</div>
                        <span className={`text-[10px] ${periodDelta >= 0 ? 'text-secondary' : 'text-error'}`}>
                          {periodDelta >= 0 ? `+${periodDelta.toFixed(1)}h` : `${periodDelta.toFixed(1)}h`}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right font-data-mono-md text-body-md text-on-surface-variant">
                        {item.scheduledHoursYtd.toFixed(1)}h
                      </td>

                      <td className="py-3 px-4 text-right font-data-mono-md text-body-md font-medium text-on-surface">
                        <div>{item.workedHoursYtd.toFixed(1)}h</div>
                        <span className={`text-[10px] ${ytdDelta >= 0 ? 'text-secondary' : 'text-error'}`}>
                          {ytdDelta >= 0 ? `+${ytdDelta.toFixed(1)}h` : `${ytdDelta.toFixed(1)}h`}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className={`font-data-mono-md text-body-md font-bold ${
                          item.adherencePercent >= 98 ? 'text-secondary' :
                          item.adherencePercent >= 92 ? 'text-on-surface' : 'text-error'
                        }`}>
                          {item.adherencePercent.toFixed(1)}%
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5 font-label-caps text-[10px]">
                          {item.tardyCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                              {item.tardyCount} Tardy
                            </span>
                          )}
                          {item.absenceCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-900 border border-rose-300">
                              {item.absenceCount} Abs.
                            </span>
                          )}
                          {item.tardyCount === 0 && item.absenceCount === 0 && (
                            <span className="text-secondary font-semibold">Clean</span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full font-label-caps text-[10px] uppercase font-semibold ${
                          item.status === 'On Track'
                            ? 'bg-secondary-container text-on-secondary-fixed-variant'
                            : item.status === 'Under Hours'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-error-container text-on-error-container'
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ABSENCE & NOTICE FEED */}
      {activeTab === 'absences' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {scopedAbsences.map((report) => (
              <div
                key={report.id}
                className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-error/10 text-error flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[18px]">
                          {report.impact === 'Partial / Tardy' ? 'schedule' : 'sick'}
                        </span>
                      </div>
                      <div>
                        <span className="font-title-sm text-body-md text-on-surface block">{report.employeeName}</span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">{report.department}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-label-caps text-[10px] uppercase font-semibold ${
                      report.status === 'Reported' ? 'bg-amber-100 text-amber-900' :
                      report.status === 'Acknowledged' ? 'bg-blue-100 text-blue-900' :
                      report.status === 'Covered' ? 'bg-emerald-100 text-emerald-900' :
                      'bg-surface-container text-on-surface'
                    }`}>
                      {report.status}
                    </span>
                  </div>

                  <div className="mt-4 p-3 bg-surface-container-low rounded-xl space-y-1.5 font-body-sm text-body-sm">
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant font-medium">Type:</span>
                      <span className="font-semibold text-on-surface">{report.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant font-medium">Shift Date:</span>
                      <span className="text-on-surface">{report.date} ({report.shiftTime})</span>
                    </div>
                    {report.tardyMinutes && (
                      <div className="flex justify-between text-amber-900 font-medium">
                        <span>Expected Delay:</span>
                        <span>+{report.tardyMinutes} minutes</span>
                      </div>
                    )}
                    <div className="pt-1 text-on-surface italic">
                      "{report.reason}"
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between">
                  <span className="font-label-caps text-[10px] text-on-surface-variant">
                    Reported {report.reportedAt}
                  </span>

                  <div className="flex items-center gap-1">
                    {report.status === 'Reported' && (
                      <button
                        onClick={() => onUpdateAbsenceStatus(report.id, 'Acknowledged', 'Supervisor On Duty')}
                        className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-body-sm transition-colors cursor-pointer"
                      >
                        Acknowledge
                      </button>
                    )}
                    {report.coverageNeeded && report.status !== 'Covered' && (
                      <button
                        onClick={() => onUpdateAbsenceStatus(report.id, 'Covered', 'Supervisor On Duty')}
                        className="px-2.5 py-1 rounded-lg bg-secondary text-on-secondary font-title-sm text-body-sm hover:bg-secondary/90 transition-colors cursor-pointer"
                      >
                        Mark Covered
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REPORT ABSENCE MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-surface-container-lowest rounded-2xl p-6 max-w-lg w-full border border-surface-container shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-surface-container pb-3">
              <div className="flex items-center gap-2 text-error">
                <span className="material-symbols-outlined text-[24px]">notification_important</span>
                <h3 className="font-headline-md text-title-sm text-on-surface">Report Absence or Tardy</h3>
              </div>
              <button
                onClick={() => setShowReportModal(false)}
                className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                  Associate Calling In
                </label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface outline-none"
                >
                  {scopedEmployees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName} ({emp.department} — {emp.role})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                    Date of Shift
                  </label>
                  <input
                    type="date"
                    value={absenceDate}
                    onChange={(e) => setAbsenceDate(e.target.value)}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                    Absence Reason Category
                  </label>
                  <select
                    value={absenceType}
                    onChange={(e) => setAbsenceType(e.target.value as AbsenceReport['type'])}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                  >
                    <option value="Illness / Sick">Illness / Sick</option>
                    <option value="Tardy / Running Late">Tardy / Running Late</option>
                    <option value="Family Emergency">Family Emergency</option>
                    <option value="Transportation Delay">Transportation Delay</option>
                    <option value="Personal Emergency">Personal Emergency</option>
                    <option value="Bereavement">Bereavement</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                    Impact on Shift
                  </label>
                  <select
                    value={absenceImpact}
                    onChange={(e) => setAbsenceImpact(e.target.value as AbsenceReport['impact'])}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                  >
                    <option value="Full Shift">Full Shift Absence</option>
                    <option value="Partial / Tardy">Late Arrival (Tardy)</option>
                    <option value="Early Departure">Early Departure</option>
                  </select>
                </div>

                {absenceImpact === 'Partial / Tardy' && (
                  <div>
                    <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                      Expected Minutes Tardy
                    </label>
                    <input
                      type="number"
                      min={5}
                      step={5}
                      value={tardyMinutes}
                      onChange={(e) => setTardyMinutes(parseInt(e.target.value) || 0)}
                      className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                  Reason & Context
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide specific details regarding the missed shift or late arrival..."
                  value={absenceReason}
                  onChange={(e) => setAbsenceReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface outline-none"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl">
                <div>
                  <span className="font-title-sm text-body-md text-on-surface block">Dispatch Coverage Needed</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Alert available peers for shift replacement</span>
                </div>
                <input
                  type="checkbox"
                  checked={coverageNeeded}
                  onChange={(e) => setCoverageNeeded(e.target.checked)}
                  className="w-5 h-5 rounded cursor-pointer accent-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-body-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-error text-on-error font-title-sm text-body-md font-semibold hover:bg-error/90 shadow-sm"
                >
                  Submit Notice & Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
