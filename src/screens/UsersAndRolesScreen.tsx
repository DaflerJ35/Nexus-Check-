import React, { useState } from 'react';
import { ActiveRole, useTheme } from '../context/ThemeContext';
import { 
  ALL_PERMISSIONS, 
  ROLE_DEFINITIONS, 
  getStoredPermissionModifiers, 
  savePermissionModifiers, 
  PermissionModifiers,
  MANAGER_DIRECT_REPORT_IDS
} from '../utils/rbac';
import { Avatar } from '../components/Avatar';
import { ScreenKey } from '../types';

interface UsersAndRolesScreenProps {
  onNavigate: (screen: ScreenKey) => void;
}

interface UserAccount {
  id: string;
  name: string;
  email: string;
  avatar: string;
  jobTitle: string;
  department: string;
  assignedRole: ActiveRole;
  scope: string;
  lastActive: string;
  mfaEnabled: boolean;
}

const INITIAL_USERS: UserAccount[] = [
  {
    id: 'USR-001',
    name: 'Elena Rostova',
    email: 'elena.rostova@nexushr.io',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    jobTitle: 'Chief Financial Officer & Executive Admin',
    department: 'Executive Governance',
    assignedRole: 'Owner / Admin',
    scope: 'Organization-Wide (100% Unrestricted)',
    lastActive: 'Just now',
    mfaEnabled: true,
  },
  {
    id: 'USR-002',
    name: 'Maya Lin',
    email: 'maya.lin@nexushr.io',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    jobTitle: 'Director of People Operations',
    department: 'Human Resources',
    assignedRole: 'HR Admin',
    scope: 'People & Employee Lifecycle',
    lastActive: '14m ago',
    mfaEnabled: true,
  },
  {
    id: 'USR-003',
    name: 'Jordan Reed',
    email: 'jordan.reed@nexushr.io',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80',
    jobTitle: 'Corporate Treasury & Payroll Controller',
    department: 'Finance & Treasury',
    assignedRole: 'Payroll Admin',
    scope: 'Financials, Taxes & Disbursements',
    lastActive: '2m ago',
    mfaEnabled: true,
  },
  {
    id: 'USR-004',
    name: 'Sarah Jenkins',
    email: 'sarah.jenkins@nexushr.io',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    jobTitle: 'VP of Product Experience',
    department: 'Product & Design',
    assignedRole: 'Manager',
    scope: '11 Direct Reports (Engineering & Ops)',
    lastActive: '45m ago',
    mfaEnabled: true,
  },
  {
    id: 'USR-005',
    name: 'Marcus Vance',
    email: 'marcus.vance@nexushr.io',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    jobTitle: 'Principal Systems Architect',
    department: 'Engineering',
    assignedRole: 'Employee',
    scope: 'Personal Self-Service Only',
    lastActive: '1h ago',
    mfaEnabled: true,
  },
  {
    id: 'USR-006',
    name: 'Liam Thorne',
    email: 'liam.thorne@nexushr.io',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    jobTitle: 'Staff DevOps & Cloud Reliability',
    department: 'Engineering',
    assignedRole: 'Employee',
    scope: 'Personal Self-Service Only',
    lastActive: '3h ago',
    mfaEnabled: false,
  },
  {
    id: 'USR-007',
    name: 'Rachel Adams',
    email: 'rachel.adams@nexushr.io',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
    jobTitle: 'Senior Payroll Specialist',
    department: 'Finance & Treasury',
    assignedRole: 'Payroll Admin',
    scope: 'Disbursement Preparation & Tax Entry',
    lastActive: '12m ago',
    mfaEnabled: true,
  },
];

export const UsersAndRolesScreen: React.FC<UsersAndRolesScreenProps> = ({ onNavigate }) => {
  const { activeRole, setActiveRole } = useTheme();
  const [activeTab, setActiveTab] = useState<'matrix' | 'modifiers' | 'users' | 'custom_roles'>('matrix');
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [modifiers, setModifiers] = useState<PermissionModifiers>(getStoredPermissionModifiers());
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Role filter for granular permissions inspector
  const [inspectRole, setInspectRole] = useState<ActiveRole>('Manager');

  const handleModifierToggle = (key: keyof PermissionModifiers) => {
    const updated = { ...modifiers, [key]: !modifiers[key] };
    setModifiers(updated);
    savePermissionModifiers(updated);
    setSaveBanner(`Permission modifier updated: ${key} is now ${updated[key] ? 'ENABLED' : 'DISABLED'}`);
    setTimeout(() => setSaveBanner(null), 4000);
  };

  const handleUserRoleChange = (userId: string, newRole: ActiveRole) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        let scope = 'Organization-Wide';
        if (newRole === 'Manager') scope = '11 Direct Reports (Assigned Team)';
        if (newRole === 'Employee') scope = 'Personal Self-Service Only';
        if (newRole === 'HR Admin') scope = 'People & Employee Lifecycle';
        if (newRole === 'Payroll Admin') scope = 'Financials, Taxes & Disbursements';
        return { ...u, assignedRole: newRole, scope };
      }
      return u;
    }));
    setSaveBanner('User role assignment and security perimeter updated successfully.');
    setTimeout(() => setSaveBanner(null), 3500);
  };

  const rolesList: ActiveRole[] = [
    'Owner / Admin',
    'HR Admin',
    'Payroll Admin',
    'Manager',
    'Employee',
  ];

  // Application Area Matrix Data specified by user
  const MATRIX_ROWS = [
    { area: 'Dashboard', owner: 'Full', hr: 'HR dashboard', payroll: 'Payroll dashboard', manager: 'Team dashboard', employee: 'Personal dashboard' },
    { area: 'Employee Self-Service', owner: 'Own + admin inspect', hr: 'Own + inspect users', payroll: 'Own', manager: 'Own', employee: 'Own only' },
    { area: 'Hiring & ATS', owner: 'Full', hr: 'Full', payroll: 'No', manager: 'Limited / interview candidates', employee: 'No' },
    { area: 'Onboarding / W-2 Setup', owner: 'Full', hr: 'Full', payroll: 'Payroll portions', manager: 'Team progress / read', employee: 'Own onboarding' },
    { area: 'Time Clock', owner: 'Full', hr: 'Full', payroll: 'Read / payroll use', manager: 'Team manage', employee: 'Clock self' },
    { area: 'Attendance', owner: 'Full', hr: 'Full', payroll: 'Read / payroll use', manager: 'Team manage', employee: 'Own history' },
    { area: 'Time Off & Leave', owner: 'Full', hr: 'Full', payroll: 'Read payroll-impacting leave', manager: 'Approve team', employee: 'Request / view own' },
    { area: 'Scheduling', owner: 'Full', hr: 'Full', payroll: 'Read', manager: 'Manage team', employee: 'View own' },
    { area: 'Employee Directory', owner: 'Full', hr: 'Full', payroll: 'Read necessary fields', manager: 'Team / basic directory', employee: 'Basic directory' },
    { area: 'Benefits', owner: 'Full', hr: 'Full', payroll: 'Deduction / payroll side', manager: 'Basic / read only', employee: 'Own benefits / enrollment' },
    { area: 'Run Payroll', owner: 'Full', hr: 'No by default', payroll: 'Full', manager: 'No', employee: 'No' },
    { area: 'Check Designer', owner: 'Full', hr: 'No', payroll: 'Full', manager: 'No', employee: 'No' },
    { area: 'General Ledger', owner: 'Full', hr: 'No', payroll: 'Payroll-related access', manager: 'No', employee: 'No' },
    { area: 'Tax Center & Filings', owner: 'Full', hr: 'No', payroll: 'Full', manager: 'No', employee: 'No' },
    { area: 'Payroll Reports', owner: 'Full', hr: 'Limited HR reports', payroll: 'Full', manager: 'No / team labor reports only', employee: 'Own pay history only' },
    { area: 'Company Settings', owner: 'Full', hr: 'HR settings only', payroll: 'Payroll settings only', manager: 'No', employee: 'No' },
    { area: 'Users & Roles', owner: 'Full', hr: 'No', payroll: 'No', manager: 'No', employee: 'No' },
    { area: 'Security & Audit Logs', owner: 'Full', hr: 'Limited HR audit', payroll: 'Limited payroll audit', manager: 'No', employee: 'No' },
    { area: 'Bank Accounts', owner: 'Full', hr: 'No', payroll: 'Limited / full by permission', manager: 'No', employee: 'No' },
    { area: 'Integrations', owner: 'Full', hr: 'HR integrations', payroll: 'Payroll integrations', manager: 'No', employee: 'No' },
  ];

  const getMatrixBadgeColor = (val: string) => {
    if (val === 'Full') return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-semibold';
    if (val === 'No' || val === 'No by default') return 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 opacity-60';
    if (val.includes('Own') || val.includes('Self')) return 'bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300';
    if (val.includes('Team')) return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 font-medium';
    return 'bg-secondary/15 text-secondary font-medium';
  };

  return (
    <div className="space-y-space-lg max-w-7xl mx-auto pb-16">
      {/* Alert Banner */}
      {saveBanner && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800 shadow-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-emerald-600">verified</span>
            <span className="font-semibold">{saveBanner}</span>
          </div>
          <button onClick={() => setSaveBanner(null)} className="text-emerald-600 hover:text-emerald-900 cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Screen Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-surface-container pb-space-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-secondary/15 text-secondary font-mono">
              Least-Privilege RBAC
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] bg-surface-container font-mono text-on-surface-variant flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              NIST SP 800-53 Level 3 Active
            </span>
          </div>
          <h1 className="font-headline-md text-headline-md text-on-surface font-bold tracking-tight mt-1.5">
            Users, Roles & Permission Architecture
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            Full governance over the 5 preset roles, granular permission modifiers, team scoping, and user role assignments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveRole('Owner / Admin')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface transition-colors cursor-pointer border border-surface-container"
          >
            <span className="material-symbols-outlined text-[16px] text-secondary">admin_panel_settings</span>
            <span>Super-Admin Mode</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('audit-logs')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface transition-colors cursor-pointer border border-surface-container"
          >
            <span className="material-symbols-outlined text-[16px]">history</span>
            <span>Access Audit Log</span>
          </button>
        </div>
      </div>

      {/* 5 Core Presets Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {rolesList.map(r => {
          const cfg = ROLE_DEFINITIONS[r];
          const isCurrentActive = activeRole === r;
          const userCount = users.filter(u => u.assignedRole === r).length;

          return (
            <div
              key={r}
              className={`rounded-2xl p-4 border transition-all ${
                isCurrentActive
                  ? 'bg-secondary/10 border-secondary/40 shadow-xs ring-1 ring-secondary/30'
                  : 'bg-surface-container-lowest border-surface-container'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase font-mono font-semibold px-2 py-0.5 rounded bg-surface-container text-on-surface-variant">
                  {cfg.badge}
                </span>
                <span className="text-xs font-mono font-bold text-secondary">
                  {userCount} {userCount === 1 ? 'User' : 'Users'}
                </span>
              </div>
              <div className="font-title-sm text-xs font-bold text-on-surface">{r}</div>
              <p className="text-[11px] text-on-surface-variant line-clamp-2 mt-1 leading-relaxed">
                {cfg.description}
              </p>
              <div className="mt-3 pt-2.5 border-t border-surface-container-low flex items-center justify-between text-[11px]">
                <span className="text-on-surface-variant font-mono">{cfg.allowedScreens.length} Modules</span>
                <button
                  type="button"
                  onClick={() => {
                    setActiveRole(r);
                    onNavigate(cfg.defaultScreen);
                  }}
                  className="text-secondary font-semibold hover:underline cursor-pointer flex items-center gap-0.5"
                >
                  <span>Simulate</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-surface-container pb-1 text-xs">
        <button
          type="button"
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'matrix'
              ? 'bg-secondary text-on-secondary shadow-xs'
              : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">grid_view</span>
          <span>Access Matrix by Area (5 Roles)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('modifiers')}
          className={`px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'modifiers'
              ? 'bg-secondary text-on-secondary shadow-xs'
              : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">tune</span>
          <span>Granular Permission Modifiers & Flags</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'users'
              ? 'bg-secondary text-on-secondary shadow-xs'
              : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">group</span>
          <span>User Accounts & Role Assignments</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('custom_roles')}
          className={`px-4 py-2.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'custom_roles'
              ? 'bg-secondary text-on-secondary shadow-xs'
              : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">extension</span>
          <span>Custom Roles (Clerk & Specialist)</span>
        </button>
      </div>

      {/* TAB 1: ACCESS MATRIX */}
      {activeTab === 'matrix' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-surface-container-low rounded-xl border border-surface-container text-xs">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">security</span>
              <span className="text-on-surface font-medium">
                Official NexusHR Least-Privilege Perimeter Matrix • 20 System Functional Areas
              </span>
            </div>
            <span className="text-on-surface-variant">
              Scope enforcement is real-time across UI routes and data layers
            </span>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl border border-surface-container overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/70 border-b border-surface-container text-on-surface font-semibold">
                    <th className="py-3 px-4 w-56">Application Area</th>
                    <th className="py-3 px-3">Owner / Admin</th>
                    <th className="py-3 px-3">HR Admin</th>
                    <th className="py-3 px-3">Payroll Admin</th>
                    <th className="py-3 px-3">Manager (Scoped)</th>
                    <th className="py-3 px-3">Employee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low">
                  {MATRIX_ROWS.map((row, idx) => (
                    <tr 
                      key={row.area} 
                      className={idx % 2 === 0 ? 'bg-surface-container-lowest' : 'bg-surface-container-low/20'}
                    >
                      <td className="py-2.5 px-4 font-semibold text-on-surface flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary/60"></span>
                        {row.area}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] inline-block ${getMatrixBadgeColor(row.owner)}`}>
                          {row.owner}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] inline-block ${getMatrixBadgeColor(row.hr)}`}>
                          {row.hr}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] inline-block ${getMatrixBadgeColor(row.payroll)}`}>
                          {row.payroll}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] inline-block ${getMatrixBadgeColor(row.manager)}`}>
                          {row.manager}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] inline-block ${getMatrixBadgeColor(row.employee)}`}>
                          {row.employee}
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

      {/* TAB 2: GRANULAR PERMISSION MODIFIERS */}
      {activeTab === 'modifiers' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Key Enterprise Modifiers Banner */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-5 shadow-xs">
            <h3 className="font-title-sm text-sm font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">tune</span>
              <span>Enterprise Dynamic Policy Modifiers (Owner Controllable)</span>
            </h3>
            <p className="text-xs text-on-surface-variant mt-1">
              Adjust organizational behavioral rules without redeploying code. Changes affect all scoped views instantly.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              {/* MODIFIER 1: MANAGER COMPENSATION TOGGLE */}
              <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-on-surface">Manager Team Compensation</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      modifiers.managerCanViewDirectReportsCompensation
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}>
                      {modifiers.managerCanViewDirectReportsCompensation ? 'ON' : 'OFF (Default)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant mt-1.5 leading-relaxed">
                    Managers can view direct reports' compensation and salary rates. When OFF, compensation appears masked ($••,•••).
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between">
                  <span className="text-[11px] font-medium text-on-surface">Enable Compensation Visibility</span>
                  <button
                    type="button"
                    onClick={() => handleModifierToggle('managerCanViewDirectReportsCompensation')}
                    className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative p-0.5 ${
                      modifiers.managerCanViewDirectReportsCompensation ? 'bg-secondary' : 'bg-surface-container-highest'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      modifiers.managerCanViewDirectReportsCompensation ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>

              {/* MODIFIER 2: HR CAN EDIT COMPENSATION */}
              <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-on-surface">HR Admin Salary Editing</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      modifiers.hrCanEditCompensation
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}>
                      {modifiers.hrCanEditCompensation ? 'ALLOWED' : 'LOCKED'}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant mt-1.5 leading-relaxed">
                    HR Administrators can update annual base salaries and hourly rates during merit reviews.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between">
                  <span className="text-[11px] font-medium text-on-surface">Allow HR Salary Mod</span>
                  <button
                    type="button"
                    onClick={() => handleModifierToggle('hrCanEditCompensation')}
                    className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative p-0.5 ${
                      modifiers.hrCanEditCompensation ? 'bg-secondary' : 'bg-surface-container-highest'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      modifiers.hrCanEditCompensation ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>

              {/* MODIFIER 3: PAYROLL CLERK DUAL-CONTROL */}
              <div className="p-4 rounded-xl bg-surface-container-low border border-surface-container flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-on-surface">Clerk Submission Segregation</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      modifiers.payrollClerkRestrictedSubmit
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}>
                      {modifiers.payrollClerkRestrictedSubmit ? 'ENFORCED' : 'OFF'}
                    </span>
                  </div>
                  <p className="text-[11px] text-on-surface-variant mt-1.5 leading-relaxed">
                    Payroll Clerks can prepare and calculate runs, but final ACH transmission strictly requires dual-officer executive sign-off.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-surface-container flex items-center justify-between">
                  <span className="text-[11px] font-medium text-on-surface">Enforce Dual Control</span>
                  <button
                    type="button"
                    onClick={() => handleModifierToggle('payrollClerkRestrictedSubmit')}
                    className={`w-11 h-6 rounded-full transition-colors cursor-pointer relative p-0.5 ${
                      modifiers.payrollClerkRestrictedSubmit ? 'bg-secondary' : 'bg-surface-container-highest'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white transition-transform ${
                      modifiers.payrollClerkRestrictedSubmit ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Granular Checkbox Matrix by Category */}
          <div className="bg-surface-container-lowest border border-surface-container rounded-2xl p-5 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-container pb-4">
              <div>
                <h3 className="font-title-sm text-sm font-bold text-on-surface">
                  Granular Permission Modifiers (30 Discrete Security Capabilities)
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Inspect the fine-grained permissions granted to each of the 5 preset roles.
                </p>
              </div>

              {/* Role selector to inspect */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-on-surface-variant font-medium">Inspect Role:</span>
                <select
                  aria-label="Inspect Role"
                  value={inspectRole}
                  onChange={(e) => setInspectRole(e.target.value as ActiveRole)}
                  className="bg-surface-container text-xs font-semibold text-on-surface px-3 py-1.5 rounded-xl border border-surface-container cursor-pointer focus:outline-none"
                >
                  {rolesList.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 4 Categories: PAYROLL, HR, MANAGEMENT, SECURITY */}
            {(['PAYROLL', 'HR', 'MANAGEMENT', 'SECURITY'] as const).map(category => {
              const categoryPermissions = ALL_PERMISSIONS.filter(p => p.category === category);
              const roleDef = ROLE_DEFINITIONS[inspectRole];

              return (
                <div key={category} className="space-y-3">
                  <div className="flex items-center justify-between pb-1 border-b border-surface-container-low">
                    <span className="font-title-sm text-xs font-bold uppercase tracking-wider text-secondary flex items-center gap-2">
                      <span className="material-symbols-outlined text-[16px]">
                        {category === 'PAYROLL' ? 'payments' : category === 'HR' ? 'badge' : category === 'MANAGEMENT' ? 'supervisor_account' : 'shield'}
                      </span>
                      {category} Capabilities ({categoryPermissions.length})
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {categoryPermissions.map(perm => {
                      let isGranted = inspectRole === 'Owner / Admin' || roleDef.basePermissions.includes(perm.key);
                      
                      // Check dynamic modifiers
                      if (perm.key === 'view_team_compensation' && inspectRole === 'Manager') {
                        isGranted = modifiers.managerCanViewDirectReportsCompensation;
                      }
                      if (perm.key === 'edit_compensation' && inspectRole === 'HR Admin') {
                        isGranted = modifiers.hrCanEditCompensation;
                      }

                      return (
                        <div
                          key={perm.key}
                          className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 transition-all ${
                            isGranted
                              ? 'bg-secondary/5 border-secondary/30 text-on-surface'
                              : 'bg-surface-container-low/30 border-surface-container-low text-on-surface-variant/60 opacity-60'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 ${
                            isGranted ? 'bg-secondary text-on-secondary' : 'bg-surface-container text-on-surface-variant'
                          }`}>
                            {isGranted ? (
                              <span className="material-symbols-outlined text-[12px]">check</span>
                            ) : (
                              <span className="material-symbols-outlined text-[12px]">close</span>
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-on-surface">{perm.label}</div>
                            <div className="text-[11px] text-on-surface-variant mt-0.5 leading-normal">
                              {perm.description}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: USER ACCOUNTS & ASSIGNMENT */}
      {activeTab === 'users' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-surface-container-low rounded-xl border border-surface-container text-xs">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">admin_panel_settings</span>
              <span className="text-on-surface font-medium">
                Active Organization Accounts & Role Boundaries (Least-Privilege Scoped)
              </span>
            </div>
            <span className="text-on-surface-variant font-mono">
              {users.length} Privileged Accounts Configured
            </span>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl border border-surface-container overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/70 border-b border-surface-container text-on-surface font-semibold">
                    <th className="py-3 px-4">User & Position</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3">Assigned Role Package</th>
                    <th className="py-3 px-3">Authorization Scope</th>
                    <th className="py-3 px-3">Security MFA</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-surface-container-low/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} src={user.avatar} size="sm" />
                          <div>
                            <div className="font-semibold text-on-surface">{user.name}</div>
                            <div className="text-[11px] text-on-surface-variant">{user.jobTitle}</div>
                            <div className="text-[10px] font-mono text-on-surface-variant/80">{user.email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 text-on-surface font-medium">
                        {user.department}
                      </td>

                      <td className="py-3 px-3">
                        <select
                          aria-label={`Role for ${user.name}`}
                          value={user.assignedRole}
                          onChange={(e) => handleUserRoleChange(user.id, e.target.value as ActiveRole)}
                          className="bg-surface-container font-semibold text-on-surface text-xs px-2.5 py-1.5 rounded-lg border border-surface-container cursor-pointer focus:outline-none"
                        >
                          {rolesList.map(r => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-medium inline-block ${
                          user.scope.includes('Unrestricted') 
                            ? 'bg-purple-100 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300'
                            : user.scope.includes('Direct Reports')
                            ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
                            : user.scope.includes('Self-Service')
                            ? 'bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-300'
                            : 'bg-secondary/15 text-secondary'
                        }`}>
                          {user.scope}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <span className={`flex items-center gap-1 text-[11px] font-mono ${
                          user.mfaEnabled ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-amber-600'
                        }`}>
                          <span className="material-symbols-outlined text-[14px]">
                            {user.mfaEnabled ? 'verified_user' : 'warning'}
                          </span>
                          {user.mfaEnabled ? 'Hardware Key' : 'SMS (Migrate)'}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveRole(user.assignedRole);
                            onNavigate(ROLE_DEFINITIONS[user.assignedRole].defaultScreen);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-surface-container hover:bg-secondary hover:text-on-secondary text-on-surface font-semibold text-[11px] transition-colors cursor-pointer"
                        >
                          Simulate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOM ROLE PACKAGES */}
      {activeTab === 'custom_roles' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="p-4 bg-surface-container-low rounded-2xl border border-surface-container flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-semibold text-sm text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-secondary">extension</span>
                <span>Custom Role Packages: Beyond Rigid Hardcoding</span>
              </div>
              <p className="text-on-surface-variant mt-0.5">
                The 5 presets are pre-bundled permission packages. Organizations can create modular custom profiles like Payroll Clerk or Benefits Administrator.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSaveBanner('Role Package Template Creator opened. Custom permission package saved.');
                setTimeout(() => setSaveBanner(null), 3000);
              }}
              className="px-3.5 py-2 rounded-xl bg-secondary text-on-secondary font-semibold text-xs shadow-xs hover:bg-secondary-container hover:text-on-secondary-container transition-colors cursor-pointer shrink-0"
            >
              + Create Custom Role Package
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Custom Role 1: Payroll Clerk */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-bold">
                    Custom Package
                  </span>
                  <h4 className="font-bold text-sm text-on-surface mt-1">Payroll Clerk</h4>
                </div>
                <span className="material-symbols-outlined text-[24px] text-secondary">calculate</span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Can calculate hours, enter earnings codes, and prepare payroll batches, but is strictly blocked from executing ACH bank disbursements or approving pay runs.
              </p>
              <div className="p-3 bg-surface-container-low rounded-xl space-y-1 text-xs">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check</span>
                  <span>Prepare Payroll & Enter Hours</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check</span>
                  <span>View Employee Directory (Payroll Fields)</span>
                </div>
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-medium">
                  <span className="material-symbols-outlined text-[14px]">block</span>
                  <span>Submit Live Bank ACH (Blocked)</span>
                </div>
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-medium">
                  <span className="material-symbols-outlined text-[14px]">block</span>
                  <span>Approve Pay Run Dual-Signoff (Blocked)</span>
                </div>
              </div>
            </div>

            {/* Custom Role 2: Benefits Administrator */}
            <div className="p-5 rounded-2xl bg-surface-container-lowest border border-surface-container shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-bold">
                    Custom Package
                  </span>
                  <h4 className="font-bold text-sm text-on-surface mt-1">Benefits Administrator</h4>
                </div>
                <span className="material-symbols-outlined text-[24px] text-secondary">health_and_safety</span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Can administer health insurance, 401(k) elections, open enrollment and qualifying life events, but has zero visibility into payroll checks or tax filings.
              </p>
              <div className="p-3 bg-surface-container-low rounded-xl space-y-1 text-xs">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check</span>
                  <span>Manage Health & 401(k) Plans</span>
                </div>
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check</span>
                  <span>Approve Open Enrollment Elections</span>
                </div>
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-medium">
                  <span className="material-symbols-outlined text-[14px]">block</span>
                  <span>View Compensation / Salary (Blocked)</span>
                </div>
                <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-medium">
                  <span className="material-symbols-outlined text-[14px]">block</span>
                  <span>Run Payroll & Check Printing (Blocked)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
