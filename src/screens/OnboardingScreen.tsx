import React, { useState } from 'react';
import { OnboardingRecord, Employee } from '../types';

interface OnboardingScreenProps {
  onboardingRecords: OnboardingRecord[];
  onActivateEmployee: (record: OnboardingRecord) => void;
  onUpdateTaskStatus: (recordId: string, taskId: string, newStatus: 'Completed' | 'In Review' | 'Pending Signature' | 'Not Started') => void;
  onInitiateOnboarding: (record: Omit<OnboardingRecord, 'id'>) => void;
  onNavigateToDirectory?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onboardingRecords,
  onActivateEmployee,
  onUpdateTaskStatus,
  onInitiateOnboarding,
  onNavigateToDirectory,
}) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'w2hub'>('pipeline');
  const [selectedRecord, setSelectedRecord] = useState<OnboardingRecord | null>(null);
  const [previewW2Record, setPreviewW2Record] = useState<OnboardingRecord | null>(null);
  const [isInitiateOpen, setIsInitiateOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initiate Onboarding Form State
  const [formData, setFormData] = useState<Partial<OnboardingRecord>>({
    name: '',
    email: '',
    role: '',
    department: 'Engineering',
    startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    manager: 'Chloe Bennett',
    location: 'San Francisco, CA (HQ)',
    type: 'Salary',
    compensation: '$150,000 / yr',
    w2ElectronicConsent: true,
  });

  const handleInitiateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim() || !formData.email?.trim() || !formData.role?.trim()) {
      alert('Please fill out all required fields (Name, Email, Job Title).');
      return;
    }

    const defaultTasks = [
      {
        id: `TSK-${Date.now()}-1`,
        title: 'Form W-4 Federal Tax Withholding',
        description: 'Electronic W-4 withholding election and filing status.',
        category: 'Tax & Payroll' as const,
        status: 'Pending Signature' as const,
        requiredForPayroll: true,
      },
      {
        id: `TSK-${Date.now()}-2`,
        title: 'Form I-9 & E-Verify Verification',
        description: 'Section 1 employee information and Section 2 document inspection.',
        category: 'Compliance' as const,
        status: 'Pending Signature' as const,
        requiredForPayroll: true,
      },
      {
        id: `TSK-${Date.now()}-3`,
        title: 'Direct Deposit Banking Setup',
        description: 'Bank account number and routing verification for payroll deposits.',
        category: 'Tax & Payroll' as const,
        status: 'Not Started' as const,
        requiredForPayroll: true,
      },
      {
        id: `TSK-${Date.now()}-4`,
        title: 'State Tax Withholding Certificate',
        description: 'State nexus tax certificate (e.g. CA DE-4 or NY IT-2104).',
        category: 'Tax & Payroll' as const,
        status: 'Not Started' as const,
        requiredForPayroll: true,
      },
      {
        id: `TSK-${Date.now()}-5`,
        title: 'Employee Handbook & Acceptable Use Policy',
        description: 'Electronic digital acknowledgment of company policies.',
        category: 'Compliance' as const,
        status: 'Not Started' as const,
        requiredForPayroll: false,
      },
      {
        id: `TSK-${Date.now()}-6`,
        title: 'Hardware & Workstation Provisioning',
        description: 'Order company laptop and configure single sign-on access.',
        category: 'IT & Hardware' as const,
        status: 'Not Started' as const,
        requiredForPayroll: false,
      },
    ];

    onInitiateOnboarding({
      name: formData.name.trim(),
      email: formData.email.trim(),
      role: formData.role.trim(),
      department: formData.department || 'Engineering',
      startDate: formData.startDate || new Date().toISOString().split('T')[0],
      manager: formData.manager || 'Chloe Bennett',
      location: formData.location || 'San Francisco, CA (HQ)',
      type: (formData.type as any) || 'Salary',
      compensation: formData.compensation || '$140,000 / yr',
      progressPercent: 10,
      status: 'In Progress',
      w4Status: 'Pending',
      i9Status: 'Pending Documents',
      directDepositStatus: 'Pending Setup',
      w2ElectronicConsent: Boolean(formData.w2ElectronicConsent),
      tasks: defaultTasks,
    });

    setIsInitiateOpen(false);
    setToastMessage(`Onboarding package dispatched to ${formData.name}.`);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleActivate = (record: OnboardingRecord) => {
    onActivateEmployee(record);
    setToastMessage(`${record.name} has been verified and activated in Core Payroll & Directory!`);
    setSelectedRecord(null);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const readyToActivateCount = onboardingRecords.filter(r => r.status === 'Ready to Activate').length;
  const inProgressCount = onboardingRecords.filter(r => r.status === 'In Progress').length;
  const totalTasks = onboardingRecords.reduce((sum, r) => sum + r.tasks.length, 0);
  const completedTasks = onboardingRecords.reduce(
    (sum, r) => sum + r.tasks.filter(t => t.status === 'Completed').length,
    0
  );
  const overallTaskProgress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-space-lg">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 flex items-center gap-space-sm bg-secondary text-on-secondary px-space-lg py-space-md rounded-xl shadow-lg animate-fadeIn border border-secondary-container">
          <span className="material-symbols-outlined text-[20px]">verified</span>
          <span className="font-title-sm text-title-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Screen Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-space-xs text-secondary font-label-md text-label-md uppercase tracking-wider mb-1">
            <span className="material-symbols-outlined text-[16px]">assignment_turned_in</span>
            <span>New Hire Lifecycle & Tax Compliance</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
            Onboarding & Form W-2 Hub
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Form W-4 withholding elections, Form I-9 & E-Verify compliance, direct deposit ACH setup, and year-end Form W-2 batch generation.
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          {onNavigateToDirectory && (
            <button
              onClick={onNavigateToDirectory}
              className="flex items-center gap-space-xs px-space-md py-2.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-xl font-title-sm text-title-sm transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">badge</span>
              <span>Employee Directory</span>
            </button>
          )}

          <button
            onClick={() => setIsInitiateOpen(true)}
            className="flex items-center gap-space-xs px-space-lg py-2.5 bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-xl font-title-sm text-title-sm shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">send</span>
            <span className="font-semibold">+ Initiate Onboarding</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">In-Flight Onboardees</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">person_pin</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {onboardingRecords.length}
          </div>
          <div className="font-body-sm text-body-sm text-secondary mt-1">
            {inProgressCount} currently in paperwork verification
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Ready to Activate</span>
            <span className="material-symbols-outlined text-emerald-600 text-[20px]">check_circle</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-emerald-700 mt-1">
            {readyToActivateCount} Hires
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            W-4, I-9, and ACH bank verified
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Tasks Verification</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">fact_check</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {overallTaskProgress}%
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {completedTasks} of {totalTasks} checklist items completed
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">W-2 Electronic Consent</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">mark_email_read</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            100%
          </div>
          <div className="font-body-sm text-body-sm text-secondary mt-1">
            IRS Rev. Proc. 2001-20 compliant
          </div>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-surface-container-low bg-surface-container-lowest rounded-2xl p-1.5 shadow-2xs">
        <button
          onClick={() => setActiveTab('pipeline')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'pipeline'
              ? 'bg-surface text-secondary shadow-2xs border border-surface-container'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">how_to_reg</span>
          <span>Active New Hire Onboarding Workflow ({onboardingRecords.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('w2hub')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'w2hub'
              ? 'bg-surface text-secondary shadow-2xs border border-surface-container'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">description</span>
          <span>Year-End Form W-2 & Tax Statement Operations</span>
        </button>
      </div>

      {/* Tab 1: Active New Hire Onboarding Pipeline */}
      {activeTab === 'pipeline' && (
        <div className="space-y-space-md">
          {onboardingRecords.map(record => (
            <div
              key={record.id}
              className="bg-surface-container-lowest border border-surface-container-low rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-all space-y-4"
            >
              {/* Header Details */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center font-bold text-lg font-headline-sm">
                    {record.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-title-md text-title-md font-bold text-on-surface">
                        {record.name}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                        {record.id}
                      </span>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        record.status === 'Ready to Activate'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {record.status}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      {record.role} • {record.department} • Manager: {record.manager} • Start Date: <span className="font-semibold text-on-surface">{record.startDate}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {record.status === 'Ready to Activate' && (
                    <button
                      onClick={() => handleActivate(record)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[16px]">verified_user</span>
                      <span>Activate to Active Payroll</span>
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedRecord(record)}
                    className="px-3.5 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">fact_check</span>
                    <span>Review Checklist ({record.tasks.filter(t => t.status === 'Completed').length}/{record.tasks.length})</span>
                  </button>

                  <button
                    onClick={() => setPreviewW2Record(record)}
                    className="px-3 py-2 bg-surface-container hover:bg-surface-container-high text-secondary rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                    title="Preview Draft W-2 Profile"
                  >
                    <span className="material-symbols-outlined text-[16px]">visibility</span>
                    <span>W-2 Profile</span>
                  </button>
                </div>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="flex items-center justify-between text-xs text-on-surface-variant mb-1">
                  <span>Onboarding Completion</span>
                  <span className="font-bold text-on-surface">{record.progressPercent}% Complete</span>
                </div>
                <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      record.progressPercent >= 80 ? 'bg-emerald-600' : 'bg-secondary'
                    }`}
                    style={{ width: `${record.progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Fast Compliance Status Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-surface-container-low text-xs">
                <div className="flex items-center gap-2 bg-surface p-2.5 rounded-xl border border-surface-container">
                  <span className={`material-symbols-outlined text-[18px] ${
                    record.w4Status === 'Verified' ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {record.w4Status === 'Verified' ? 'check_circle' : 'pending'}
                  </span>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase font-medium block">Form W-4 Federal</span>
                    <span className="font-semibold text-on-surface">{record.w4Status}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-surface p-2.5 rounded-xl border border-surface-container">
                  <span className={`material-symbols-outlined text-[18px] ${
                    record.i9Status === 'Section 2 Verified' ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {record.i9Status === 'Section 2 Verified' ? 'check_circle' : 'pending'}
                  </span>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase font-medium block">Form I-9 & E-Verify</span>
                    <span className="font-semibold text-on-surface">{record.i9Status}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 bg-surface p-2.5 rounded-xl border border-surface-container">
                  <span className={`material-symbols-outlined text-[18px] ${
                    record.directDepositStatus === 'ACH Configured' ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {record.directDepositStatus === 'ACH Configured' ? 'check_circle' : 'pending'}
                  </span>
                  <div>
                    <span className="text-[10px] text-on-surface-variant uppercase font-medium block">Direct Deposit Rail</span>
                    <span className="font-semibold text-on-surface">{record.directDepositStatus}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Year-End Form W-2 & Tax Operations Hub */}
      {activeTab === 'w2hub' && (
        <div className="space-y-space-md">
          {/* Top Banner */}
          <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px]">article</span>
                </span>
                <div>
                  <h3 className="font-title-lg text-title-lg font-bold text-on-surface">
                    IRS Form W-2 Wage and Tax Statement Management
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Tax Year 2026 Batch Electronic Filing (IRS FIRE System & Social Security Administration BSO Portal)
                  </p>
                </div>
              </div>

              <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">cloud_done</span>
                SSA Electronic Filing Ready
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-surface-container-low">
              <div className="bg-surface p-4 rounded-xl border border-surface-container">
                <div className="text-xs text-on-surface-variant uppercase font-semibold">Total Year-to-Date Forms</div>
                <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
                  {onboardingRecords.length + 8} Active W-2 Records
                </div>
                <p className="text-[11px] text-secondary mt-1">100% electronic delivery consented</p>
              </div>

              <div className="bg-surface p-4 rounded-xl border border-surface-container">
                <div className="text-xs text-on-surface-variant uppercase font-semibold">IRS FIRE Batch Status</div>
                <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
                  Validated (0 Errors)
                </div>
                <p className="text-[11px] text-on-surface-variant mt-1">EFW2 Schema Specification compliant</p>
              </div>

              <div className="bg-surface p-4 rounded-xl border border-surface-container">
                <div className="text-xs text-on-surface-variant uppercase font-semibold">Statutory Delivery Deadline</div>
                <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
                  January 31, 2027
                </div>
                <p className="text-[11px] text-on-surface-variant mt-1">Copy B & Copy C distribution</p>
              </div>
            </div>
          </div>

          {/* Individual W-2 Quick Previews */}
          <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl shadow-2xs overflow-hidden">
            <div className="px-5 py-3 border-b border-surface-container-low bg-surface font-title-sm text-title-sm font-bold text-on-surface flex items-center justify-between">
              <span>Employee W-2 Electronic Statement Records</span>
              <span className="text-xs font-normal text-on-surface-variant">Click "Preview Form W-2" to inspect standard IRS Copy B</span>
            </div>

            <table className="w-full text-left border-collapse font-body-sm text-body-sm">
              <thead>
                <tr className="border-b border-surface-container-low bg-surface-container-low/50 text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <th className="py-3 px-4">Employee</th>
                  <th className="py-3 px-4">SSN / EIN Identifier</th>
                  <th className="py-3 px-4">Filing Jurisdiction</th>
                  <th className="py-3 px-4">Delivery Preference</th>
                  <th className="py-3 px-4">Validation Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low">
                {onboardingRecords.map(rec => (
                  <tr key={rec.id} className="hover:bg-surface transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-on-surface text-sm">{rec.name}</div>
                      <div className="text-xs text-on-surface-variant">{rec.email}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-on-surface">
                      XXX-XX-8491
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="bg-surface-container px-2 py-0.5 rounded font-mono font-medium text-on-surface">
                        {rec.location.includes('MA') ? 'MA (M-4)' : rec.location.includes('CO') ? 'CO (DR-0004)' : 'CA (DE-4)'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="text-emerald-700 font-semibold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Electronic (Portal + PDF)
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        E-File Compliant
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setPreviewW2Record(rec)}
                        className="px-3 py-1 bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                      >
                        Preview Form W-2
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Task Checklist Drawer / Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-surface-container-lowest w-full max-w-2xl rounded-2xl shadow-2xl border border-surface-container flex flex-col max-h-[90vh] overflow-hidden text-on-surface">
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-surface-container-low bg-surface">
              <div>
                <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                  Onboarding Checklist: {selectedRecord.name}
                </h3>
                <p className="text-xs text-on-surface-variant">
                  {selectedRecord.role} • Start Date: {selectedRecord.startDate}
                </p>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="p-space-lg space-y-3 overflow-y-auto">
              {selectedRecord.tasks.map(task => (
                <div
                  key={task.id}
                  className="bg-surface border border-surface-container rounded-xl p-3.5 flex items-start justify-between gap-3 shadow-2xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-xs text-on-surface">{task.title}</h4>
                      {task.requiredForPayroll && (
                        <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.2 rounded font-semibold">
                          Required for Payroll
                        </span>
                      )}
                      <span className="text-[10px] bg-surface-container text-on-surface-variant px-1.5 py-0.2 rounded">
                        {task.category}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant">{task.description}</p>
                    {task.completedDate && (
                      <span className="text-[10px] text-emerald-700 font-medium block">
                        Completed on {task.completedDate} • Verified by {task.verifiedBy || 'HR'}
                      </span>
                    )}
                  </div>

                  <select
                    value={task.status}
                    onChange={(e) => {
                      onUpdateTaskStatus(selectedRecord.id, task.id, e.target.value as any);
                      // Local update in modal view
                      setSelectedRecord({
                        ...selectedRecord,
                        tasks: selectedRecord.tasks.map(t =>
                          t.id === task.id ? { ...t, status: e.target.value as any } : t
                        ),
                      });
                    }}
                    className={`text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer focus:outline-none ${
                      task.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : task.status === 'In Review'
                        ? 'bg-amber-50 text-amber-800 border-amber-300'
                        : 'bg-surface-container text-on-surface border-surface-container-high'
                    }`}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="Pending Signature">Pending Signature</option>
                    <option value="In Review">In Review</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              ))}
            </div>

            <div className="p-space-md border-t border-surface-container-low bg-surface flex items-center justify-between">
              <span className="text-xs text-on-surface-variant">
                {selectedRecord.tasks.filter(t => t.status === 'Completed').length} of {selectedRecord.tasks.length} tasks completed
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleActivate(selectedRecord)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">check_circle</span>
                  <span>Activate to Active Payroll</span>
                </button>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official IRS Form W-2 Copy B Statement Preview Modal */}
      {previewW2Record && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-surface-container-lowest w-full max-w-3xl rounded-2xl shadow-2xl border border-surface-container flex flex-col max-h-[95vh] overflow-hidden text-on-surface">
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-surface-container-low bg-surface">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">receipt_long</span>
                <div>
                  <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                    Form W-2 Wage and Tax Statement (Copy B)
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    Internal Revenue Service (IRS) & Social Security Administration • Tax Year 2026
                  </p>
                </div>
              </div>

              <button
                onClick={() => setPreviewW2Record(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* W-2 Official Form Style Grid */}
            <div className="p-space-lg overflow-y-auto space-y-4">
              <div className="border-2 border-slate-700 rounded-xl p-4 bg-white text-slate-900 font-sans text-xs">
                {/* Header Row */}
                <div className="flex justify-between items-start border-b-2 border-slate-700 pb-3 mb-3">
                  <div>
                    <div className="font-mono text-xs font-bold">OMB No. 1545-0008</div>
                    <h2 className="text-xl font-black tracking-tight">22222</h2>
                  </div>
                  <div className="text-center">
                    <h1 className="text-2xl font-black tracking-wide">Form W-2</h1>
                    <div className="text-xs font-bold text-slate-600">Wage and Tax Statement</div>
                  </div>
                  <div className="text-right font-bold text-lg">2026</div>
                </div>

                {/* Form Boxes Grid */}
                <div className="grid grid-cols-12 gap-px bg-slate-300 border border-slate-400">
                  {/* Box a */}
                  <div className="col-span-6 bg-white p-2 border-r border-slate-300">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">a Employee's social security number</span>
                    <span className="font-mono font-bold text-sm">XXX-XX-8491</span>
                  </div>

                  {/* Box 1 */}
                  <div className="col-span-3 bg-white p-2 border-r border-slate-300">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">1 Wages, tips, other comp.</span>
                    <span className="font-mono font-bold text-sm">$128,500.00</span>
                  </div>

                  {/* Box 2 */}
                  <div className="col-span-3 bg-white p-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">2 Federal income tax withheld</span>
                    <span className="font-mono font-bold text-sm">$24,415.00</span>
                  </div>

                  {/* Box b Employer identification number */}
                  <div className="col-span-6 bg-white p-2 border-r border-slate-300">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">b Employer identification number (EIN)</span>
                    <span className="font-mono font-bold text-sm">84-3918291</span>
                  </div>

                  {/* Box 3 */}
                  <div className="col-span-3 bg-white p-2 border-r border-slate-300">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">3 Social security wages</span>
                    <span className="font-mono font-bold text-sm">$128,500.00</span>
                  </div>

                  {/* Box 4 */}
                  <div className="col-span-3 bg-white p-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">4 Social security tax withheld</span>
                    <span className="font-mono font-bold text-sm">$7,967.00</span>
                  </div>

                  {/* Box c Employer's name and address */}
                  <div className="col-span-6 bg-white p-2 border-r border-slate-300 row-span-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">c Employer's name, address, and ZIP code</span>
                    <div className="font-semibold text-xs mt-1">
                      NEXUSPAY TECHNOLOGIES INC.<br />
                      555 MISSION STREET, SUITE 2400<br />
                      SAN FRANCISCO, CA 94105
                    </div>
                  </div>

                  {/* Box 5 */}
                  <div className="col-span-3 bg-white p-2 border-r border-slate-300">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">5 Medicare wages and tips</span>
                    <span className="font-mono font-bold text-sm">$128,500.00</span>
                  </div>

                  {/* Box 6 */}
                  <div className="col-span-3 bg-white p-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">6 Medicare tax withheld</span>
                    <span className="font-mono font-bold text-sm">$1,863.25</span>
                  </div>

                  {/* Box e Employee name and address */}
                  <div className="col-span-6 bg-white p-2 border-r border-slate-300">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">e Employee's first name and initial, Last name</span>
                    <div className="font-bold text-sm text-slate-900 mt-0.5">
                      {previewW2Record.name}
                    </div>
                    <div className="text-xs text-slate-600">
                      {previewW2Record.location}
                    </div>
                  </div>

                  {/* Box 15 State */}
                  <div className="col-span-3 bg-white p-2 border-r border-slate-300">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">15 State / Employer state ID</span>
                    <span className="font-mono font-semibold text-xs">CA 994-1829-1</span>
                  </div>

                  {/* Box 16 State wages */}
                  <div className="col-span-3 bg-white p-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase block">16 State wages, tips, etc.</span>
                    <span className="font-mono font-bold text-sm">$128,500.00</span>
                  </div>
                </div>

                <div className="mt-3 text-[10px] text-slate-500 flex justify-between">
                  <span>Copy B—To Be Filed With Employee's FEDERAL Tax Return.</span>
                  <span>Department of the Treasury—Internal Revenue Service</span>
                </div>
              </div>
            </div>

            <div className="p-space-md border-t border-surface-container-low bg-surface flex items-center justify-between">
              <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                Digital Consent Acknowledged on File
              </span>

              <button
                onClick={() => setPreviewW2Record(null)}
                className="px-4 py-2 bg-secondary text-on-secondary rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Initiate Onboarding */}
      {isInitiateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-surface-container-lowest w-full max-w-xl rounded-2xl shadow-2xl border border-surface-container flex flex-col overflow-hidden text-on-surface">
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-surface-container-low bg-surface">
              <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                Initiate New Hire Onboarding Package
              </h3>
              <button
                onClick={() => setIsInitiateOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <form onSubmit={handleInitiateSubmit} className="p-space-lg space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    New Hire Full Name <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rachel Wei"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Personal / Onboarding Email <span className="text-error">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="rachel.wei@example.com"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Designated Role / Position <span className="text-error">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Security Engineer"
                    value={formData.role || ''}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Department
                  </label>
                  <select
                    value={formData.department || 'Engineering'}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Product & Design">Product & Design</option>
                    <option value="Sales & Growth">Sales & Growth</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations & Legal">Operations & Legal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Target Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate || ''}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Reporting Manager
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Chloe Bennett"
                    value={formData.manager || ''}
                    onChange={(e) => setFormData({ ...formData, manager: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Work Location
                  </label>
                  <input
                    type="text"
                    placeholder="San Francisco, CA (HQ)"
                    value={formData.location || ''}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface mb-1">
                    Offered Compensation
                  </label>
                  <input
                    type="text"
                    placeholder="$160,000 / yr"
                    value={formData.compensation || ''}
                    onChange={(e) => setFormData({ ...formData, compensation: e.target.value })}
                    className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                  />
                </div>
              </div>

              <div className="p-3 bg-surface rounded-xl border border-surface-container text-xs text-on-surface-variant flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[18px]">verified</span>
                <span>Includes automated Form W-4, Form I-9, Direct Deposit ACH, and Electronic W-2 Consent packages.</span>
              </div>

              <div className="pt-3 border-t border-surface-container-low flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsInitiateOpen(false)}
                  className="px-4 py-2 bg-surface-container hover:bg-surface-container-high text-on-surface rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm"
                >
                  Dispatch Onboarding Portal Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
