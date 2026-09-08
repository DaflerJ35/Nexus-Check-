import React, { useState } from 'react';
import { Employee, PtoRequest, ShiftSwapRequest, PtoBalance, ShiftEntry } from '../types';

interface PtoRequestsScreenProps {
  employees: Employee[];
  ptoRequests: PtoRequest[];
  shiftSwaps: ShiftSwapRequest[];
  ptoBalances: Record<string, PtoBalance>;
  shifts: ShiftEntry[];
  onRequestPto: (req: Omit<PtoRequest, 'id' | 'requestedAt'>) => void;
  onReviewPto: (requestId: string, status: 'Approved' | 'Denied', reviewNote?: string) => void;
  onRequestSwap: (swap: Omit<ShiftSwapRequest, 'id' | 'requestedAt'>) => void;
  onReviewSwap: (swapId: string, status: 'Approved' | 'Declined') => void;
}

export const PtoRequestsScreen: React.FC<PtoRequestsScreenProps> = ({
  employees,
  ptoRequests,
  shiftSwaps,
  ptoBalances,
  shifts,
  onRequestPto,
  onReviewPto,
  onRequestSwap,
  onReviewSwap,
}) => {
  const [activeTab, setActiveTab] = useState<'pto' | 'swaps'>('pto');
  const [showPtoModal, setShowPtoModal] = useState(false);
  const [showSwapModal, setShowSwapModal] = useState(false);

  // PTO Form State
  const [selectedEmpId, setSelectedEmpId] = useState(employees[0]?.id || '');
  const [leaveCategory, setLeaveCategory] = useState<'Paid' | 'Unpaid'>('Paid');
  const [leaveType, setLeaveType] = useState<PtoRequest['type']>('Vacation');
  const [startDate, setStartDate] = useState('2026-09-21');
  const [endDate, setEndDate] = useState('2026-09-25');
  const [hoursRequested, setHoursRequested] = useState(40);
  const [ptoReason, setPtoReason] = useState('');

  // Swap Form State
  const [swapRequestorId, setSwapRequestorId] = useState(employees[0]?.id || '');
  const [swapType, setSwapType] = useState<'Direct Peer Swap' | 'Open Shift Drop'>('Direct Peer Swap');
  const [swapTargetPeerId, setSwapTargetPeerId] = useState(employees[1]?.id || '');
  const [swapOriginalShift, setSwapOriginalShift] = useState('Thu Sep 17 • 09:00 AM - 05:30 PM');
  const [swapTargetShift, setSwapTargetShift] = useState('Sat Sep 19 • 09:00 AM - 05:30 PM');
  const [swapReason, setSwapReason] = useState('');

  const currentEmp = employees.find(e => e.id === selectedEmpId) || employees[0];
  const currentBalance = ptoBalances[selectedEmpId] || {
    employeeId: selectedEmpId,
    vacationAvailable: 80,
    vacationAccruedYtd: 100,
    vacationUsedYtd: 20,
    sickAvailable: 40,
    sickUsedYtd: 8,
    floatingHolidayAvailable: 16,
    unpaidUsedYtd: 0,
  };

  const handlePtoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmp) return;

    onRequestPto({
      employeeId: currentEmp.id,
      employeeName: `${currentEmp.firstName} ${currentEmp.lastName}`,
      avatar: currentEmp.avatar,
      department: currentEmp.department,
      leaveCategory,
      type: leaveType,
      startDate,
      endDate,
      hoursRequested,
      reason: ptoReason || 'Personal / Family leave',
      status: 'Pending',
    });

    setShowPtoModal(false);
    setPtoReason('');
  };

  const handleSwapSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const reqEmp = employees.find(e => e.id === swapRequestorId) || employees[0];
    const peerEmp = employees.find(e => e.id === swapTargetPeerId);

    onRequestSwap({
      requestorId: reqEmp.id,
      requestorName: `${reqEmp.firstName} ${reqEmp.lastName}`,
      requestorAvatar: reqEmp.avatar,
      originalShiftId: `SH-${Date.now()}`,
      originalShiftDetails: swapOriginalShift,
      originalShiftDate: '2026-09-17',
      swapType,
      targetPeerId: swapType === 'Direct Peer Swap' ? peerEmp?.id : undefined,
      targetPeerName: swapType === 'Direct Peer Swap' && peerEmp ? `${peerEmp.firstName} ${peerEmp.lastName}` : undefined,
      targetPeerAvatar: peerEmp?.avatar,
      targetShiftId: swapType === 'Direct Peer Swap' ? `SH-T-${Date.now()}` : undefined,
      targetShiftDetails: swapType === 'Direct Peer Swap' ? swapTargetShift : undefined,
      reason: swapReason || 'Shift schedule conflict resolved with peer.',
      status: swapType === 'Direct Peer Swap' ? 'Peer Accepted - Pending Supervisor' : 'Pending Peer Acceptance',
    });

    setShowSwapModal(false);
    setSwapReason('');
    setActiveTab('swaps');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest p-6 rounded-2xl border border-surface-container shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-secondary text-[22px]">event_available</span>
            <span className="font-label-caps text-label-caps uppercase tracking-wider text-secondary">
              Time Off Governance & Shift Marketplace
            </span>
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface">
            PTO Requests & Shift Swaps
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-0.5">
            Submit paid and unpaid time off requests with live balance validation, or propose peer shift trades.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowSwapModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-body-md transition-all cursor-pointer border border-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">swap_horiz</span>
            <span>Trade / Swap Shift</span>
          </button>
          <button
            onClick={() => setShowPtoModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary font-title-sm text-body-md hover:bg-primary/90 transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">add_circle</span>
            <span>Request Time Off</span>
          </button>
        </div>
      </div>

      {/* Employee PTO Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs">
          <div className="flex items-center justify-between text-secondary mb-1">
            <span className="font-label-caps text-label-caps uppercase">Paid Vacation</span>
            <span className="material-symbols-outlined text-[18px]">beach_access</span>
          </div>
          <div className="text-3xl font-bold font-data-mono-lg text-on-surface">
            {currentBalance.vacationAvailable}h <span className="text-sm font-normal text-on-surface-variant">avail</span>
          </div>
          <div className="mt-2 text-xs text-on-surface-variant flex justify-between">
            <span>Accrued YTD: {currentBalance.vacationAccruedYtd}h</span>
            <span>Used: {currentBalance.vacationUsedYtd}h</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs">
          <div className="flex items-center justify-between text-secondary mb-1">
            <span className="font-label-caps text-label-caps uppercase">Paid Sick Leave</span>
            <span className="material-symbols-outlined text-[18px]">health_and_safety</span>
          </div>
          <div className="text-3xl font-bold font-data-mono-lg text-on-surface">
            {currentBalance.sickAvailable}h <span className="text-sm font-normal text-on-surface-variant">avail</span>
          </div>
          <div className="mt-2 text-xs text-on-surface-variant flex justify-between">
            <span>Healthy Workplace Act</span>
            <span>Used: {currentBalance.sickUsedYtd}h</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs">
          <div className="flex items-center justify-between text-secondary mb-1">
            <span className="font-label-caps text-label-caps uppercase">Floating Holiday</span>
            <span className="material-symbols-outlined text-[18px]">celebration</span>
          </div>
          <div className="text-3xl font-bold font-data-mono-lg text-on-surface">
            {currentBalance.floatingHolidayAvailable}h <span className="text-sm font-normal text-on-surface-variant">avail</span>
          </div>
          <div className="mt-2 text-xs text-on-surface-variant">
            <span>Resets on calendar year rollover</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-2xl border border-surface-container shadow-2xs">
          <div className="flex items-center justify-between text-on-surface-variant mb-1">
            <span className="font-label-caps text-label-caps uppercase">Unpaid Leave (FMLA/Personal)</span>
            <span className="material-symbols-outlined text-[18px]">event_busy</span>
          </div>
          <div className="text-3xl font-bold font-data-mono-lg text-on-surface">
            {currentBalance.unpaidUsedYtd}h <span className="text-sm font-normal text-on-surface-variant">taken YTD</span>
          </div>
          <div className="mt-2 text-xs text-on-surface-variant">
            <span>Requires manager & HR authorization</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-surface-container gap-2">
        <button
          onClick={() => setActiveTab('pto')}
          className={`px-4 py-2.5 font-title-sm text-body-md border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'pto'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">date_range</span>
          <span>Time Off Requests ({ptoRequests.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('swaps')}
          className={`px-4 py-2.5 font-title-sm text-body-md border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'swaps'
              ? 'border-primary text-primary font-bold'
              : 'border-transparent text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">swap_calls</span>
          <span>Shift Swaps & Trades ({shiftSwaps.length})</span>
        </button>
      </div>

      {/* TAB 1: PTO REQUESTS LIST */}
      {activeTab === 'pto' && (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-surface-container flex items-center justify-between bg-surface-container-low/40">
            <span className="font-title-sm text-body-md text-on-surface font-semibold">Active & Historic Time Off Requests</span>
            <span className="font-label-caps text-label-caps uppercase text-secondary">
              {ptoRequests.filter(r => r.status === 'Pending').length} Action Required
            </span>
          </div>

          <div className="divide-y divide-surface-container">
            {ptoRequests.map((req) => (
              <div key={req.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-container-low/40 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center shrink-0 font-bold text-on-surface">
                    <span className="material-symbols-outlined text-[20px]">
                      {req.leaveCategory === 'Paid' ? 'paid' : 'event_busy'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-title-sm text-body-md text-on-surface font-semibold">{req.employeeName}</span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">• {req.department}</span>
                      <span className={`px-2 py-0.5 rounded font-label-caps text-[10px] uppercase font-semibold ${
                        req.leaveCategory === 'Paid' ? 'bg-secondary-container text-on-secondary-fixed-variant' : 'bg-surface-container text-on-surface'
                      }`}>
                        {req.leaveCategory} — {req.type}
                      </span>
                    </div>

                    <div className="mt-1 font-body-sm text-body-sm text-on-surface flex items-center gap-3">
                      <span className="font-medium">
                        {req.startDate} {req.startDate !== req.endDate ? `→ ${req.endDate}` : ''}
                      </span>
                      <span className="font-data-mono-md text-body-sm font-bold text-primary">
                        {req.hoursRequested} hours ({Math.round(req.hoursRequested / 8)} days)
                      </span>
                    </div>

                    <p className="mt-1 font-body-sm text-body-sm text-on-surface-variant italic">
                      "{req.reason}"
                    </p>

                    {req.reviewedBy && (
                      <span className="block mt-1 font-body-sm text-[11px] text-secondary">
                        Reviewed by {req.reviewedBy}: {req.reviewNote || 'Approved'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-3 py-1 rounded-full font-label-caps text-[10px] uppercase font-bold ${
                    req.status === 'Approved' ? 'bg-emerald-100 text-emerald-900' :
                    req.status === 'Denied' ? 'bg-rose-100 text-rose-900' :
                    'bg-amber-100 text-amber-900'
                  }`}>
                    {req.status}
                  </span>

                  {req.status === 'Pending' && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onReviewPto(req.id, 'Approved', 'Manager approved without conflicts.')}
                        className="px-3 py-1.5 rounded-lg bg-secondary text-on-secondary font-title-sm text-body-sm hover:bg-secondary/90 transition-all cursor-pointer shadow-2xs"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onReviewPto(req.id, 'Denied', 'Coverage conflict for scheduled dates.')}
                        className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-error font-title-sm text-body-sm transition-all cursor-pointer"
                      >
                        Deny
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: SHIFT SWAPS LIST */}
      {activeTab === 'swaps' && (
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-container shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-surface-container flex items-center justify-between bg-surface-container-low/40">
            <span className="font-title-sm text-body-md text-on-surface font-semibold">Peer Shift Trades & Open Drops</span>
            <span className="font-label-caps text-label-caps uppercase text-secondary">
              Direct Peer Trades
            </span>
          </div>

          <div className="divide-y divide-surface-container">
            {shiftSwaps.map((swap) => (
              <div key={swap.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-container-low/40 transition-colors">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="font-title-sm text-body-md text-on-surface font-semibold">{swap.requestorName}</span>
                    <span className="px-2 py-0.5 rounded font-label-caps text-[10px] uppercase font-semibold bg-surface-container text-on-surface">
                      {swap.swapType}
                    </span>
                    <span className="font-body-sm text-[11px] text-on-surface-variant">
                      Requested {swap.requestedAt}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-surface-container-low p-3 rounded-xl font-body-sm text-body-sm">
                    <div>
                      <span className="font-label-caps text-[9px] text-on-surface-variant uppercase block">Giving Up Shift</span>
                      <span className="font-medium text-on-surface">{swap.originalShiftDetails}</span>
                    </div>

                    {swap.targetPeerName ? (
                      <div>
                        <span className="font-label-caps text-[9px] text-on-surface-variant uppercase block">Taking Peer's Shift ({swap.targetPeerName})</span>
                        <span className="font-medium text-on-surface">{swap.targetShiftDetails}</span>
                      </div>
                    ) : (
                      <div>
                        <span className="font-label-caps text-[9px] text-on-surface-variant uppercase block">Open Pool Claim</span>
                        <span className="text-secondary italic">Shift open for any certified peer</span>
                      </div>
                    )}
                  </div>

                  <p className="font-body-sm text-body-sm text-on-surface-variant italic">
                    Note: "{swap.reason}"
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-3 py-1 rounded-full font-label-caps text-[10px] uppercase font-bold ${
                    swap.status === 'Approved' ? 'bg-emerald-100 text-emerald-900' :
                    swap.status === 'Declined' ? 'bg-rose-100 text-rose-900' :
                    'bg-amber-100 text-amber-900'
                  }`}>
                    {swap.status}
                  </span>

                  {swap.status.includes('Pending') && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onReviewSwap(swap.id, 'Approved')}
                        className="px-3 py-1.5 rounded-lg bg-secondary text-on-secondary font-title-sm text-body-sm hover:bg-secondary/90 transition-all cursor-pointer shadow-2xs"
                      >
                        Approve Trade
                      </button>
                      <button
                        onClick={() => onReviewSwap(swap.id, 'Declined')}
                        className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-error font-title-sm text-body-sm transition-all cursor-pointer"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REQUEST PTO MODAL */}
      {showPtoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-surface-container-lowest rounded-2xl p-6 max-w-lg w-full border border-surface-container shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-surface-container pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[24px]">event_available</span>
                <h3 className="font-headline-md text-title-sm text-on-surface">Request Time Off (PTO / Leave)</h3>
              </div>
              <button
                onClick={() => setShowPtoModal(false)}
                className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handlePtoSubmit} className="space-y-4">
              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                  Employee
                </label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface outline-none"
                >
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                    Leave Category
                  </label>
                  <select
                    value={leaveCategory}
                    onChange={(e) => setLeaveCategory(e.target.value as 'Paid' | 'Unpaid')}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                  >
                    <option value="Paid">Paid Time Off</option>
                    <option value="Unpaid">Unpaid Leave</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                    Leave Type
                  </label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value as PtoRequest['type'])}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                  >
                    {leaveCategory === 'Paid' ? (
                      <>
                        <option value="Vacation">Vacation</option>
                        <option value="Sick Leave">Sick Leave</option>
                        <option value="Personal Day">Personal Day</option>
                        <option value="Floating Holiday">Floating Holiday</option>
                        <option value="Bereavement">Bereavement</option>
                        <option value="Jury Duty">Jury Duty</option>
                      </>
                    ) : (
                      <>
                        <option value="Unpaid Personal">Unpaid Personal</option>
                        <option value="Unpaid Medical / FMLA">Unpaid Medical / FMLA</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                  />
                </div>
                <div>
                  <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                    Total Hours
                  </label>
                  <input
                    type="number"
                    min={4}
                    step={4}
                    value={hoursRequested}
                    onChange={(e) => setHoursRequested(parseInt(e.target.value) || 0)}
                    className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                  />
                </div>
              </div>

              {/* Balance Validation Card */}
              <div className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between text-body-sm">
                <div>
                  <span className="font-medium text-on-surface block">Available {leaveType} Balance:</span>
                  <span className="font-body-sm text-xs text-on-surface-variant">
                    {leaveType === 'Vacation' ? `${currentBalance.vacationAvailable}h` :
                     leaveType === 'Sick Leave' ? `${currentBalance.sickAvailable}h` :
                     leaveType === 'Floating Holiday' ? `${currentBalance.floatingHolidayAvailable}h` :
                     'Unmetered / Policy Approval'}
                  </span>
                </div>
                {leaveCategory === 'Paid' && leaveType === 'Vacation' && hoursRequested > currentBalance.vacationAvailable && (
                  <span className="text-error font-bold text-xs bg-error-container px-2 py-1 rounded">
                    Exceeds Available Balance!
                  </span>
                )}
              </div>

              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                  Reason & Coverage Plan
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="State the reason and any shift coverage or project handover details..."
                  value={ptoReason}
                  onChange={(e) => setPtoReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setShowPtoModal(false)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-body-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary font-title-sm text-body-md font-semibold hover:bg-primary/90 shadow-sm"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SHIFT SWAP MODAL */}
      {showSwapModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-surface-container-lowest rounded-2xl p-6 max-w-lg w-full border border-surface-container shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-surface-container pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[24px]">swap_horiz</span>
                <h3 className="font-headline-md text-title-sm text-on-surface">Propose Shift Trade / Swap</h3>
              </div>
              <button
                onClick={() => setShowSwapModal(false)}
                className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleSwapSubmit} className="space-y-4">
              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                  Requestor
                </label>
                <select
                  value={swapRequestorId}
                  onChange={(e) => setSwapRequestorId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                >
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.firstName} {emp.lastName} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                  Trade Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSwapType('Direct Peer Swap')}
                    className={`p-2.5 rounded-xl font-title-sm text-body-sm border transition-all ${
                      swapType === 'Direct Peer Swap'
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-on-surface border-surface-container'
                    }`}
                  >
                    Direct Peer Swap
                  </button>
                  <button
                    type="button"
                    onClick={() => setSwapType('Open Shift Drop')}
                    className={`p-2.5 rounded-xl font-title-sm text-body-sm border transition-all ${
                      swapType === 'Open Shift Drop'
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low text-on-surface border-surface-container'
                    }`}
                  >
                    Open Shift Drop
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                  Shift To Trade / Give Up
                </label>
                <input
                  type="text"
                  value={swapOriginalShift}
                  onChange={(e) => setSwapOriginalShift(e.target.value)}
                  className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                />
              </div>

              {swapType === 'Direct Peer Swap' && (
                <>
                  <div>
                    <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                      Swap Partner (Peer)
                    </label>
                    <select
                      value={swapTargetPeerId}
                      onChange={(e) => setSwapTargetPeerId(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                    >
                      {employees.filter(e => e.id !== swapRequestorId).map(emp => (
                        <option key={emp.id} value={emp.id}>
                          {emp.firstName} {emp.lastName} ({emp.role})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                      Peer's Shift You Will Work
                    </label>
                    <input
                      type="text"
                      value={swapTargetShift}
                      onChange={(e) => setSwapTargetShift(e.target.value)}
                      className="w-full p-2 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block font-label-caps text-label-caps text-on-surface-variant uppercase mb-1">
                  Reason for Swap
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Reason for swapping shifts..."
                  value={swapReason}
                  onChange={(e) => setSwapReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-surface-container-low border border-surface-container font-body-md text-body-md text-on-surface outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-surface-container">
                <button
                  type="button"
                  onClick={() => setShowSwapModal(false)}
                  className="px-4 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-title-sm text-body-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-on-primary font-title-sm text-body-md font-semibold hover:bg-primary/90 shadow-sm"
                >
                  Post Trade Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
