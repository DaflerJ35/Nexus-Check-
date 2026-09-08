import React, { useState } from 'react';
import { 
  PtoRequest, 
  LeavePolicyConfig, 
  FmlaCaseRecord, 
  ExtendedLeaveCategory 
} from '../types';
import { 
  INITIAL_LEAVE_POLICIES, 
  INITIAL_FMLA_CASES, 
  LEAVE_DOCUMENTS, 
  OFFICIAL_STATE_LEAVE_RESOURCES, 
  FEDERAL_FMLA_OFFICIAL_URL 
} from '../data/timeOffData';
import { INITIAL_PTO_REQUESTS } from '../data/mockData';

export const TimeOffLeaveScreen: React.FC = () => {
  // Roles: Employee, Manager, HR Admin, Payroll Admin
  const [currentRole, setCurrentRole] = useState<'Employee' | 'Manager' | 'HR/Admin' | 'Payroll Admin'>('HR/Admin');

  // Active Sub-Tab
  const [activeTab, setActiveTab] = useState<
    | 'balances' 
    | 'my_requests' 
    | 'approval_queue' 
    | 'fmla_protected' 
    | 'doc_center' 
    | 'policy_config'
  >('balances');

  // State
  const [requests, setRequests] = useState<PtoRequest[]>(INITIAL_PTO_REQUESTS);
  const [policies, setPolicies] = useState<LeavePolicyConfig[]>(INITIAL_LEAVE_POLICIES);
  const [fmlaCases, setFmlaCases] = useState<FmlaCaseRecord[]>(INITIAL_FMLA_CASES);

  // Balances for Active Employee (Marcus Vance)
  const [myBalances, setMyBalances] = useState({
    vacation: { available: 96, accruedYtd: 120, usedYtd: 24, pending: 8, scheduled: 16, carryover: 40, rate: '5.0h / pay period', nextAccrual: '2026-11-01', expires: 'Dec 31, 2026' },
    sick: { available: 48, accruedYtd: 48, usedYtd: 0, pending: 0, scheduled: 0, carryover: 40, rate: '1h per 30h worked', nextAccrual: 'Per pay run', expires: 'Carries over indefinitely' },
    personal: { available: 16, accruedYtd: 16, usedYtd: 0, pending: 0, scheduled: 0, carryover: 0, rate: 'Annual frontload', nextAccrual: 'Jan 01, 2027', expires: 'Dec 31, 2026' },
    otherPaid: { available: 40, accruedYtd: 40, usedYtd: 0, pending: 0, scheduled: 0, carryover: 0, rate: 'As qualified', nextAccrual: 'N/A', expires: 'Per event' }
  });

  // Modals & Drawers
  const [showRequestWizard, setShowRequestWizard] = useState(false);
  const [selectedBalanceDrawer, setSelectedBalanceDrawer] = useState<'vacation' | 'sick' | 'personal' | 'other' | null>(null);
  const [showDenyModal, setShowDenyModal] = useState<PtoRequest | null>(null);
  const [denyComment, setDenyComment] = useState('');

  // Request Wizard Form State
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [reqCategory, setReqCategory] = useState<ExtendedLeaveCategory>('Vacation / Personal Time');
  const [reqPolicyId, setReqPolicyId] = useState(policies[0]?.id || '');
  const [reqStartDate, setReqStartDate] = useState('2026-11-10');
  const [reqEndDate, setReqEndDate] = useState('2026-11-12');
  const [reqIsPartial, setReqIsPartial] = useState(false);
  const [reqHours, setReqHours] = useState(24);
  const [reqReason, setReqReason] = useState('');
  const [selectedStateCode, setSelectedStateCode] = useState('CA');

  // Alerts
  const [alert, setAlert] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);
  const triggerAlert = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 4500);
  };

  // Submit Request
  const handleCompleteRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const policy = policies.find(p => p.id === reqPolicyId);

    const newReq: PtoRequest = {
      id: `PTO-${Date.now()}`,
      employeeId: 'EMP-001',
      employeeName: 'Marcus Vance',
      department: 'Engineering',
      leaveCategory: policy?.isPaid ? 'Paid' : 'Unpaid',
      type: 'Vacation',
      startDate: reqStartDate,
      endDate: reqEndDate,
      hoursRequested: Number(reqHours),
      reason: reqReason,
      status: 'Pending',
      requestedAt: new Date().toISOString().split('T')[0],
    };

    setRequests([newReq, ...requests]);
    setShowRequestWizard(false);
    setWizardStep(1);
    setReqReason('');
    triggerAlert(`Time off request submitted for ${reqHours} hours. Sent to supervisor approval queue.`, 'success');
  };

  // Approval Handlers
  const handleApproveRequest = (reqId: string) => {
    setRequests(requests.map(r => {
      if (r.id === reqId) {
        return {
          ...r,
          status: 'Approved',
          reviewedBy: 'Elena Rostova (HR Admin)',
          reviewedAt: new Date().toISOString(),
        };
      }
      return r;
    }));
    triggerAlert('Request Approved. Time off hours automatically synced to upcoming payroll run and employee timecard.', 'success');
  };

  const handleConfirmDeny = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showDenyModal) return;

    setRequests(requests.map(r => {
      if (r.id === showDenyModal.id) {
        return {
          ...r,
          status: 'Denied',
          reviewedBy: 'Elena Rostova (HR Admin)',
          reviewedAt: new Date().toISOString(),
          decisionReason: denyComment || 'Operational coverage constraint.',
        };
      }
      return r;
    }));

    setShowDenyModal(null);
    setDenyComment('');
    triggerAlert('Request Denied. Notification and rationale delivered to employee.', 'info');
  };

  const handleCancelRequest = (reqId: string) => {
    setRequests(requests.filter(r => r.id !== reqId));
    triggerAlert('Time off request retracted.', 'info');
  };

  const pendingQueue = requests.filter(r => r.status === 'Pending');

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

      {/* Header & Role Switcher */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Time Off & Leave Command Center</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
              Payroll Auto-Sync Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Vacation, statutory sick leave, official Federal FMLA, state PFML portals, and automated timecard synchronization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Role-Based Experience Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            {(['Employee', 'Manager', 'HR/Admin', 'Payroll Admin'] as const).map(role => (
              <button
                key={role}
                type="button"
                onClick={() => setCurrentRole(role)}
                className={`px-2.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  currentRole === role ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setWizardStep(1);
              setShowRequestWizard(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>Request Time Off</span>
          </button>
        </div>
      </div>

      {/* 4 Primary Leave Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Vacation / PTO */}
        <div
          onClick={() => setSelectedBalanceDrawer('vacation')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">Vacation / PTO</span>
            <span className="material-symbols-outlined text-blue-600 text-[18px]">beach_access</span>
          </div>
          <div className="text-2xl font-bold text-slate-900 font-mono">{myBalances.vacation.available} hrs</div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between">
            <span>Used YTD: {myBalances.vacation.usedYtd}h</span>
            <span className="text-blue-600 font-semibold">Details →</span>
          </div>
        </div>

        {/* Statutory Paid Sick Leave */}
        <div
          onClick={() => setSelectedBalanceDrawer('sick')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-emerald-700 uppercase tracking-wider text-[11px]">Paid Sick Leave</span>
            <span className="material-symbols-outlined text-emerald-600 text-[18px]">healing</span>
          </div>
          <div className="text-2xl font-bold text-emerald-800 font-mono">{myBalances.sick.available} hrs</div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between">
            <span>Protected Statutory</span>
            <span className="text-emerald-700 font-semibold">Details →</span>
          </div>
        </div>

        {/* Personal Leave */}
        <div
          onClick={() => setSelectedBalanceDrawer('personal')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-indigo-700 uppercase tracking-wider text-[11px]">Personal Floating</span>
            <span className="material-symbols-outlined text-indigo-600 text-[18px]">event_available</span>
          </div>
          <div className="text-2xl font-bold text-indigo-900 font-mono">{myBalances.personal.available} hrs</div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between">
            <span>Expires Dec 31</span>
            <span className="text-indigo-600 font-semibold">Details →</span>
          </div>
        </div>

        {/* Other Paid Leave (Bereavement, Jury) */}
        <div
          onClick={() => setSelectedBalanceDrawer('other')}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all cursor-pointer space-y-2"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-600 uppercase tracking-wider text-[11px]">Other Paid Leave</span>
            <span className="material-symbols-outlined text-slate-500 text-[18px]">gavel</span>
          </div>
          <div className="text-2xl font-bold text-slate-800 font-mono">{myBalances.otherPaid.available} hrs</div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between">
            <span>Bereavement & Jury</span>
            <span className="text-slate-600 font-semibold">Details →</span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
        {[
          { key: 'balances', label: 'My Leave Dashboard', icon: 'dashboard' },
          { key: 'my_requests', label: `My Requests (${requests.length})`, icon: 'receipt_long' },
          { key: 'approval_queue', label: `Manager Approval Queue (${pendingQueue.length})`, icon: 'rule' },
          { key: 'fmla_protected', label: 'FMLA & Official State Leave', icon: 'verified_user' },
          { key: 'doc_center', label: 'Leave Document Center', icon: 'description' },
          { key: 'policy_config', label: 'Company Leave Policies', icon: 'tune' },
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

      {/* TAB 1: MY LEAVE DASHBOARD */}
      {activeTab === 'balances' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Upcoming Scheduled & Approved Leave</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-700 block">Nov 26 - Nov 27, 2026</span>
                <div className="font-bold text-slate-900">Thanksgiving Holiday Bridge (16h PTO)</div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Approved</span>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs space-y-1">
                <span className="text-[10px] uppercase font-bold text-purple-700 block">Dec 24 - Dec 28, 2026</span>
                <div className="font-bold text-slate-900">Winter Family Recess (24h PTO)</div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">Approved</span>
              </div>
              <div className="p-3 rounded-lg border border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500 hover:bg-slate-50 cursor-pointer"
                onClick={() => {
                  setWizardStep(1);
                  setShowRequestWizard(true);
                }}
              >
                + Schedule Upcoming Time Off
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 flex items-start gap-3 text-xs text-blue-900">
            <span className="material-symbols-outlined text-[20px] text-blue-600 shrink-0">info</span>
            <div>
              <strong className="block mb-0.5 font-bold">Payroll & Timekeeping Integration:</strong>
              Approved paid time off automatically feeds directly into your semi-monthly paystub under &ldquo;Vacation / PTO Taken&rdquo; without requiring duplicate entries on your timecard.
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MY REQUESTS */}
      {activeTab === 'my_requests' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 uppercase tracking-wider">
              My Time Off Submissions ({requests.length})
            </span>
            <span className="text-slate-500">Live Status Tracking</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                  <th className="py-2.5 px-4">Leave Type</th>
                  <th className="py-2.5 px-3">Date Range</th>
                  <th className="py-2.5 px-3 text-right">Hours</th>
                  <th className="py-2.5 px-4">Reason / Notes</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3">Reviewed By</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map(req => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{req.type}</td>
                    <td className="py-3 px-3 font-mono text-slate-700 whitespace-nowrap">
                      {req.startDate} {req.endDate !== req.startDate && `→ ${req.endDate}`}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{req.hoursRequested}h</td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{req.reason || 'Personal time off'}</td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        req.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                        req.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-[11px]">{req.reviewedBy || 'Pending Review'}</td>
                    <td className="py-3 px-3 text-center">
                      {req.status === 'Pending' ? (
                        <button
                          type="button"
                          onClick={() => handleCancelRequest(req.id)}
                          className="text-rose-600 hover:text-rose-800 font-semibold cursor-pointer text-[11px]"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[11px]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MANAGER APPROVAL QUEUE */}
      {activeTab === 'approval_queue' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-600 text-[18px]">pending_actions</span>
              <span className="font-bold text-slate-900 uppercase tracking-wider">
                Pending Supervisor Review Queue ({pendingQueue.length})
              </span>
            </div>
            <span className="text-slate-500">Automated payroll impact validation</span>
          </div>

          {pendingQueue.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              <span className="material-symbols-outlined text-[32px] text-slate-300 block mb-1">done_all</span>
              All time off requests have been reviewed and approved!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {pendingQueue.map(req => (
                <div key={req.id} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 hover:bg-slate-50">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-sm font-bold text-slate-900">{req.employeeName}</strong>
                      <span className="text-slate-400">•</span>
                      <span className="font-semibold text-blue-700">{req.type}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                        {req.hoursRequested} Hours Requested
                      </span>
                    </div>
                    <div className="text-slate-500 text-[11px] mt-1 font-mono">
                      Dates: {req.startDate} to {req.endDate}
                    </div>
                    <div className="text-slate-600 text-xs mt-1 italic">
                      &ldquo;{req.reason || 'Personal time off requested.'}&rdquo;
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowDenyModal(req)}
                      className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold cursor-pointer"
                    >
                      Deny
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveRequest(req.id)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer shadow-xs"
                    >
                      Approve & Post to Payroll
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: OFFICIAL FMLA & STATE LEAVE */}
      {activeTab === 'fmla_protected' && (
        <div className="space-y-6">
          {/* Official Federal FMLA Guidance */}
          <div className="p-5 rounded-xl bg-slate-900 text-white space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-400 text-[22px]">verified</span>
                <h3 className="font-bold text-base">Federal Family & Medical Leave Act (FMLA)</h3>
              </div>
              <a
                href={FEDERAL_FMLA_OFFICIAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
              >
                <span>Official U.S. Department of Labor Portal</span>
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
              </a>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
              Under federal law, eligible employees are entitled to up to 12 workweeks of unpaid, job-protected leave per year with continuation of group health insurance coverage under the same terms. Eligible personnel must have 12 months of service and 1,250 hours worked in the previous 12-month period.
            </p>
          </div>

          {/* State-by-State Official Government Resources */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Official State Paid Family & Medical Leave (PFML) Portals</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Direct links to official state government websites for state-mandated paid wage replacement benefits.
                </p>
              </div>

              <select
                value={selectedStateCode}
                onChange={(e) => setSelectedStateCode(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
              >
                {Object.keys(OFFICIAL_STATE_LEAVE_RESOURCES).map(code => (
                  <option key={code} value={code}>
                    {OFFICIAL_STATE_LEAVE_RESOURCES[code].stateName} ({code})
                  </option>
                ))}
              </select>
            </div>

            {OFFICIAL_STATE_LEAVE_RESOURCES[selectedStateCode] && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">
                    {OFFICIAL_STATE_LEAVE_RESOURCES[selectedStateCode].programName}
                  </span>
                  <a
                    href={OFFICIAL_STATE_LEAVE_RESOURCES[selectedStateCode].officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-blue-600 font-bold hover:underline"
                  >
                    <span>{OFFICIAL_STATE_LEAVE_RESOURCES[selectedStateCode].officialUrl}</span>
                    <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                  </a>
                </div>
                <div className="text-slate-600">
                  Administering Agency: <strong>{OFFICIAL_STATE_LEAVE_RESOURCES[selectedStateCode].agencyName}</strong>
                </div>
                <p className="text-slate-500 leading-relaxed pt-1">
                  {OFFICIAL_STATE_LEAVE_RESOURCES[selectedStateCode].description}
                </p>
              </div>
            )}
          </div>

          {/* Active Protected FMLA Cases (HR Admin View) */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 uppercase tracking-wider">
                Protected Leave Cases & DOL Statutory Notice Tracking ({fmlaCases.length})
              </span>
              <span className="text-slate-500 font-mono">DOL Forms WH-381 / WH-380 / WH-382</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                    <th className="py-2.5 px-4">Case # & Employee</th>
                    <th className="py-2.5 px-3">State</th>
                    <th className="py-2.5 px-3">Reason Category</th>
                    <th className="py-2.5 px-3">Schedule</th>
                    <th className="py-2.5 px-3">Notice WH-381</th>
                    <th className="py-2.5 px-3">Med Cert WH-380</th>
                    <th className="py-2.5 px-3">Designation WH-382</th>
                    <th className="py-2.5 px-3 text-right">Protected Balance</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fmlaCases.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {c.employeeName}
                        <span className="text-[10px] text-slate-400 font-normal font-mono block">{c.caseNumber}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{c.workState}</td>
                      <td className="py-3 px-3 text-slate-800">{c.reasonCategory}</td>
                      <td className="py-3 px-3 text-slate-600">{c.scheduleType}</td>
                      <td className="py-3 px-3 text-emerald-700 font-semibold">{c.noticeNoticeWh381Sent ? '✓ Sent' : 'Pending'}</td>
                      <td className="py-3 px-3 text-emerald-700 font-semibold">{c.certificationReceived ? '✓ Received' : 'Awaiting'}</td>
                      <td className="py-3 px-3 text-emerald-700 font-semibold">{c.designationNoticeWh382Sent ? '✓ Issued' : 'Pending'}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                        {c.remainingProtectedHours}h / 480h
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {c.status}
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

      {/* TAB 5: LEAVE DOCUMENT CENTER */}
      {activeTab === 'doc_center' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">Official Leave Documents & Forms</h3>
            <button
              type="button"
              onClick={() => triggerAlert('Document uploaded to encrypted HR repository.', 'success')}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              + Upload Form
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {LEAVE_DOCUMENTS.map(doc => (
              <div key={doc.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-slate-400 text-[22px]">description</span>
                  <div>
                    <div className="font-bold text-slate-900">{doc.title}</div>
                    <div className="text-[11px] text-slate-500">{doc.category} • {doc.size} • Updated {doc.updatedDate}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {doc.restricted && (
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-bold">
                      HR Restricted (Medical)
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => triggerAlert(`Downloading ${doc.title}...`, 'info')}
                    className="px-2.5 py-1 rounded border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
                  >
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: COMPANY LEAVE POLICIES (ADMIN) */}
      {activeTab === 'policy_config' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="font-bold text-slate-900 uppercase tracking-wider">
              Company Leave Policy Rules & Accrual Parameters ({policies.length})
            </span>
            <span className="text-slate-500">Admin Configuration</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                  <th className="py-2.5 px-4">Policy Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Paid / Unpaid</th>
                  <th className="py-2.5 px-3">Accrual Method</th>
                  <th className="py-2.5 px-3 text-right">Max Balance</th>
                  <th className="py-2.5 px-3 text-right">Carryover Cap</th>
                  <th className="py-2.5 px-3">Negative Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {policies.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{p.name}</td>
                    <td className="py-3 px-3 text-slate-600">{p.category}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        p.isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {p.isPaid ? 'Paid' : 'Unpaid (Job Protected)'}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{p.accrualMethod}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{p.maxBalance}h</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">{p.carryoverLimit}h</td>
                    <td className="py-3 px-3 text-slate-600">
                      {p.allowNegativeBalance ? `Allowed (up to -${p.negativeLimitHours}h)` : 'Forbidden'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WIZARD MODAL: REQUEST TIME OFF */}
      {showRequestWizard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Request Time Off</h3>
                <span className="text-xs text-slate-500">Step {wizardStep} of 2</span>
              </div>
              <button onClick={() => setShowRequestWizard(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {wizardStep === 1 && (
              <div className="space-y-3 text-xs">
                <label className="font-bold text-slate-700 block">Select Leave Category:</label>
                {[
                  { cat: 'Vacation / Personal Time', icon: 'beach_access', desc: 'Planned rest, personal appointments, family events, or holiday bridges.' },
                  { cat: 'Sick Time', icon: 'healing', desc: 'Illness, preventive doctor visits, injury, or caring for an ailing dependent.' },
                  { cat: 'Family or Medical Leave', icon: 'verified_user', desc: 'Extended medical condition, childbirth bonding, or serious family care (FMLA / State PFML).' },
                  { cat: 'Other Leave', icon: 'gavel', desc: 'Bereavement, court jury duty service, or military obligations.' },
                ].map(item => (
                  <div
                    key={item.cat}
                    onClick={() => {
                      setReqCategory(item.cat as any);
                      const matchingPolicy = policies.find(p => p.category === item.cat);
                      if (matchingPolicy) setReqPolicyId(matchingPolicy.id);
                      setWizardStep(2);
                    }}
                    className={`p-3.5 rounded-xl border flex items-center gap-3 cursor-pointer hover:border-slate-400 transition-all ${
                      reqCategory === item.cat ? 'border-slate-900 bg-slate-50/70 ring-1 ring-slate-900' : 'border-slate-200'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[24px] text-slate-700">{item.icon}</span>
                    <div>
                      <div className="font-bold text-slate-900">{item.cat}</div>
                      <div className="text-[11px] text-slate-500">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {wizardStep === 2 && (
              <form onSubmit={handleCompleteRequest} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Specific Policy Plan</label>
                  <select
                    value={reqPolicyId}
                    onChange={(e) => setReqPolicyId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none"
                  >
                    {policies.filter(p => p.category === reqCategory).map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.isPaid ? 'Paid' : 'Unpaid'})</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Start Date *</label>
                    <input
                      type="date"
                      required
                      value={reqStartDate}
                      onChange={(e) => setReqStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">End Date *</label>
                    <input
                      type="date"
                      required
                      value={reqEndDate}
                      onChange={(e) => setReqEndDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Requested Hours *</label>
                  <input
                    type="number"
                    step="1"
                    min="1"
                    max="160"
                    required
                    value={reqHours}
                    onChange={(e) => setReqHours(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-bold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Reason / Notes for Supervisor</label>
                  <textarea
                    rows={2}
                    placeholder="Provide brief context for coverage planning..."
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white font-semibold cursor-pointer shadow-xs"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL: DENY REASON */}
      {showDenyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <h3 className="font-bold text-base text-slate-900">Deny Time Off Request</h3>
            <p className="text-xs text-slate-500">
              Please state the business reason for denying {showDenyModal.employeeName}&rsquo;s request for {showDenyModal.hours} hours.
            </p>

            <form onSubmit={handleConfirmDeny} className="space-y-3 text-xs">
              <textarea
                rows={3}
                required
                placeholder="e.g. Critical deployment milestone during these requested dates; please reschedule for following week."
                value={denyComment}
                onChange={(e) => setDenyComment(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none"
              />

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowDenyModal(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold cursor-pointer"
                >
                  Confirm Denial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DRAWER: BALANCE DETAILS */}
      {selectedBalanceDrawer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900 capitalize">{selectedBalanceDrawer} Balance Ledger</h3>
              <button onClick={() => setSelectedBalanceDrawer(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Available Balance</span>
                  <strong className="text-xl font-mono text-slate-900">
                    {selectedBalanceDrawer === 'vacation' ? myBalances.vacation.available :
                     selectedBalanceDrawer === 'sick' ? myBalances.sick.available :
                     selectedBalanceDrawer === 'personal' ? myBalances.personal.available :
                     myBalances.otherPaid.available} hrs
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Accrual Rate</span>
                  <span className="font-semibold text-slate-700">
                    {selectedBalanceDrawer === 'vacation' ? myBalances.vacation.rate :
                     selectedBalanceDrawer === 'sick' ? myBalances.sick.rate :
                     selectedBalanceDrawer === 'personal' ? myBalances.personal.rate :
                     myBalances.otherPaid.rate}
                  </span>
                </div>
              </div>

              <div className="p-3 border rounded-lg space-y-1.5 text-slate-700">
                <div>Next Accrual Grant: <strong>{myBalances.vacation.nextAccrual}</strong></div>
                <div>Carryover Cap: <strong>{myBalances.vacation.carryover} hours</strong></div>
                <div>Expiration Policy: <strong>{myBalances.vacation.expires}</strong></div>
                <div>Pending Approval: <strong>{myBalances.vacation.pending} hours</strong></div>
                <div>Scheduled Future Leave: <strong>{myBalances.vacation.scheduled} hours</strong></div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedBalanceDrawer(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold cursor-pointer hover:bg-black"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
