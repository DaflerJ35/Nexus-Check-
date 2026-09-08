import { ScreenKey } from '../types';
import { ActiveRole } from '../context/ThemeContext';

export type PayrollPermission =
  | 'view_payroll'
  | 'prepare_payroll'
  | 'approve_payroll'
  | 'submit_payroll'
  | 'void_checks'
  | 'reissue_checks'
  | 'manage_direct_deposit'
  | 'manage_check_designer'
  | 'manage_bank_accounts'
  | 'submit_tax_filings';

export type HrPermission =
  | 'view_employees'
  | 'edit_employees'
  | 'view_compensation'
  | 'edit_compensation'
  | 'hire_employees'
  | 'terminate_employees'
  | 'manage_benefits'
  | 'manage_leave'
  | 'view_sensitive_hr_docs';

export type ManagementPermission =
  | 'view_direct_reports'
  | 'edit_schedules'
  | 'approve_time'
  | 'approve_pto'
  | 'view_team_compensation';

export type SecurityPermission =
  | 'manage_users'
  | 'assign_roles'
  | 'view_audit_log'
  | 'manage_integrations'
  | 'manage_credentials'
  | 'simulate_roles';

export type AppPermission =
  | PayrollPermission
  | HrPermission
  | ManagementPermission
  | SecurityPermission;

export interface PermissionDefinition {
  key: AppPermission;
  label: string;
  category: 'PAYROLL' | 'HR' | 'MANAGEMENT' | 'SECURITY';
  description: string;
}

export const ALL_PERMISSIONS: PermissionDefinition[] = [
  // PAYROLL
  { key: 'view_payroll', label: 'View payroll', category: 'PAYROLL', description: 'Inspect compensation registers and payroll histories' },
  { key: 'prepare_payroll', label: 'Prepare payroll', category: 'PAYROLL', description: 'Enter hours, calculate gross-to-net and preview disbursements' },
  { key: 'approve_payroll', label: 'Approve payroll', category: 'PAYROLL', description: 'Perform dual-officer executive sign-off on pay runs' },
  { key: 'submit_payroll', label: 'Submit payroll', category: 'PAYROLL', description: 'Transmit live ACH NACHA files to banking settlement network' },
  { key: 'void_checks', label: 'Void checks', category: 'PAYROLL', description: 'Cancel disbursed payroll checks and trigger stop-payments' },
  { key: 'reissue_checks', label: 'Reissue checks', category: 'PAYROLL', description: 'Re-generate physical checks with updated sequencing' },
  { key: 'manage_direct_deposit', label: 'Manage direct deposit', category: 'PAYROLL', description: 'Configure corporate ACH and approve employee bank accounts' },
  { key: 'manage_check_designer', label: 'Manage Check Designer', category: 'PAYROLL', description: 'Calibrate MICR E-13B fonts and check template dimensions' },
  { key: 'manage_bank_accounts', label: 'Manage bank accounts', category: 'PAYROLL', description: 'View and update company treasury routing and bank balances' },
  { key: 'submit_tax_filings', label: 'Submit tax filings', category: 'PAYROLL', description: 'File quarterly 941, state DE-9C, and transmit annual W-2/W-3' },

  // HR
  { key: 'view_employees', label: 'View employees', category: 'HR', description: 'Access employee directory and personnel files' },
  { key: 'edit_employees', label: 'Edit employees', category: 'HR', description: 'Update titles, departments, work locations and status' },
  { key: 'view_compensation', label: 'View compensation', category: 'HR', description: 'View employee salaries, hourly rates, and bonus records' },
  { key: 'edit_compensation', label: 'Edit compensation', category: 'HR', description: 'Modify wage rates, adjust salaries, and schedule pay changes' },
  { key: 'hire_employees', label: 'Hire employees', category: 'HR', description: 'Manage recruiting requisitions, interview stages and offer letters' },
  { key: 'terminate_employees', label: 'Terminate employees', category: 'HR', description: 'Execute offboarding, final check calculation and COBRA notices' },
  { key: 'manage_benefits', label: 'Manage benefits', category: 'HR', description: 'Administer health, 401(k), HSA plans and open enrollment' },
  { key: 'manage_leave', label: 'Manage leave', category: 'HR', description: 'Configure PTO policies, FMLA tracks, and holiday calendars' },
  { key: 'view_sensitive_hr_docs', label: 'View sensitive HR documents', category: 'HR', description: 'Access I-9 verifications, disciplinary notes and medical notes' },

  // MANAGEMENT
  { key: 'view_direct_reports', label: 'View direct reports', category: 'MANAGEMENT', description: 'Access assigned team personnel and contact details' },
  { key: 'edit_schedules', label: 'Edit schedules', category: 'MANAGEMENT', description: 'Create and reassign team shift rotations' },
  { key: 'approve_time', label: 'Approve time', category: 'MANAGEMENT', description: 'Review and approve timecard punches and overtime' },
  { key: 'approve_pto', label: 'Approve PTO', category: 'MANAGEMENT', description: 'Approve or decline team vacation and sick leave requests' },
  { key: 'view_team_compensation', label: 'View team compensation', category: 'MANAGEMENT', description: 'Inspect compensation data for direct reports only (default OFF)' },

  // SECURITY
  { key: 'manage_users', label: 'Manage users', category: 'SECURITY', description: 'Create platform accounts and invite staff members' },
  { key: 'assign_roles', label: 'Assign roles', category: 'SECURITY', description: 'Grant role packages and configure permission scopes' },
  { key: 'view_audit_log', label: 'View audit log', category: 'SECURITY', description: 'Inspect immutable system event logs and security telemetry' },
  { key: 'manage_integrations', label: 'Manage integrations', category: 'SECURITY', description: 'Connect accounting ERP, identity SSO, and applicant boards' },
  { key: 'manage_credentials', label: 'Manage credentials', category: 'SECURITY', description: 'Configure MFA policies, API keys, and bank certificates' },
  { key: 'simulate_roles', label: 'Simulate roles', category: 'SECURITY', description: 'Impersonate lower-privilege roles to test permissions (Owner only)' },
];

export interface RoleDefinition {
  role: ActiveRole;
  title: string;
  badge: string;
  scopeDescription: string;
  description: string;
  defaultScreen: ScreenKey;
  allowedScreens: ScreenKey[];
  basePermissions: AppPermission[];
}

export const ROLE_DEFINITIONS: Record<ActiveRole, RoleDefinition> = {
  'Owner / Admin': {
    role: 'Owner / Admin',
    title: 'Owner & Executive Admin',
    badge: 'Super-Admin',
    scopeDescription: 'Organization-Wide (100% Unrestricted Authority)',
    description: 'Full executive authority across all workforce, payroll, treasury, and security governance.',
    defaultScreen: 'dashboard',
    allowedScreens: [
      'dashboard',
      'run-payroll',
      'check-designer',
      'talent-hiring',
      'talent-onboarding',
      'time-clock',
      'attendance',
      'time-off-leave',
      'pto-requests',
      'scheduling',
      'employee-directory',
      'benefits',
      'general-ledger',
      'tax-center',
      'compliance',
      'contractors',
      'payroll-reports',
      'employee-portal',
      'audit-logs',
      'users-roles',
    ],
    basePermissions: [
      'view_payroll',
      'prepare_payroll',
      'approve_payroll',
      'submit_payroll',
      'void_checks',
      'reissue_checks',
      'manage_direct_deposit',
      'manage_check_designer',
      'manage_bank_accounts',
      'submit_tax_filings',
      'view_employees',
      'edit_employees',
      'view_compensation',
      'edit_compensation',
      'hire_employees',
      'terminate_employees',
      'manage_benefits',
      'manage_leave',
      'view_sensitive_hr_docs',
      'view_direct_reports',
      'edit_schedules',
      'approve_time',
      'approve_pto',
      'view_team_compensation',
      'manage_users',
      'assign_roles',
      'view_audit_log',
      'manage_integrations',
      'manage_credentials',
      'simulate_roles',
    ],
  },
  'HR Admin': {
    role: 'HR Admin',
    title: 'HR Administrator',
    badge: 'Talent & People',
    scopeDescription: 'Organization-Wide (People & Employee Lifecycle)',
    description: 'Controls hiring, onboarding, employee records, benefits, leave, and attendance. No live payroll or bank execution.',
    defaultScreen: 'dashboard',
    allowedScreens: [
      'dashboard',
      'talent-hiring',
      'talent-onboarding',
      'time-clock',
      'attendance',
      'time-off-leave',
      'pto-requests',
      'scheduling',
      'employee-directory',
      'benefits',
      'employee-portal',
      'audit-logs',
    ],
    basePermissions: [
      'view_employees',
      'edit_employees',
      'view_compensation',
      'edit_compensation',
      'hire_employees',
      'terminate_employees',
      'manage_benefits',
      'manage_leave',
      'view_sensitive_hr_docs',
      'view_direct_reports',
      'edit_schedules',
      'approve_time',
      'approve_pto',
      'view_audit_log',
    ],
  },
  'Payroll Admin': {
    role: 'Payroll Admin',
    title: 'Payroll & Treasury Administrator',
    badge: 'Treasury & Money',
    scopeDescription: 'Organization-Wide (Financials, Taxes & Disbursements)',
    description: 'Controls payroll runs, tax filings, checks, direct deposit, and GL. Resticted from HR notes & applicant records.',
    defaultScreen: 'dashboard',
    allowedScreens: [
      'dashboard',
      'run-payroll',
      'check-designer',
      'time-clock',
      'attendance',
      'general-ledger',
      'tax-center',
      'compliance',
      'contractors',
      'payroll-reports',
      'employee-directory',
      'employee-portal',
      'audit-logs',
    ],
    basePermissions: [
      'view_payroll',
      'prepare_payroll',
      'approve_payroll',
      'submit_payroll',
      'void_checks',
      'reissue_checks',
      'manage_direct_deposit',
      'manage_check_designer',
      'manage_bank_accounts',
      'submit_tax_filings',
      'view_employees',
      'view_compensation',
      'manage_benefits',
      'approve_time',
      'view_audit_log',
    ],
  },
  'Manager': {
    role: 'Manager',
    title: 'Team Manager / Supervisor',
    badge: 'Team Scoped',
    scopeDescription: 'Assigned Team (11 Direct Reports • Sarah Jenkins Team)',
    description: 'Controls assigned team scheduling, timecard punches, attendance, and PTO approvals. Zero company financial access.',
    defaultScreen: 'dashboard',
    allowedScreens: [
      'dashboard',
      'time-clock',
      'attendance',
      'time-off-leave',
      'pto-requests',
      'scheduling',
      'employee-directory',
      'talent-onboarding',
      'talent-hiring',
      'employee-portal',
    ],
    basePermissions: [
      'view_direct_reports',
      'edit_schedules',
      'approve_time',
      'approve_pto',
      'view_employees',
    ],
  },
  'Employee': {
    role: 'Employee',
    title: 'Associate / Employee',
    badge: 'Self-Service',
    scopeDescription: 'Personal Account Only (Elena Rostova / Marcus Vance)',
    description: 'Self-service portal: time clock, schedule, timesheet, paystubs, W-2 tax documents, benefits, and PTO requests.',
    defaultScreen: 'employee-portal',
    allowedScreens: [
      'employee-portal',
      'time-clock',
      'scheduling',
      'time-off-leave',
      'pto-requests',
      'benefits',
      'employee-directory',
    ],
    basePermissions: [],
  },
};

// Enterprise Permission Modifiers Storage
const MODIFIERS_STORAGE_KEY = 'nexushr-permission-modifiers';

export interface PermissionModifiers {
  managerCanViewDirectReportsCompensation: boolean;
  hrCanViewCompensation: boolean;
  hrCanEditCompensation: boolean;
  payrollClerkRestrictedSubmit: boolean;
}

export const DEFAULT_PERMISSION_MODIFIERS: PermissionModifiers = {
  managerCanViewDirectReportsCompensation: false, // User specified Default: OFF
  hrCanViewCompensation: true,
  hrCanEditCompensation: true,
  payrollClerkRestrictedSubmit: true,
};

export function getStoredPermissionModifiers(): PermissionModifiers {
  try {
    const saved = localStorage.getItem(MODIFIERS_STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_PERMISSION_MODIFIERS, ...JSON.parse(saved) };
    }
  } catch {
    // fallback
  }
  return DEFAULT_PERMISSION_MODIFIERS;
}

export function savePermissionModifiers(modifiers: PermissionModifiers): void {
  try {
    localStorage.setItem(MODIFIERS_STORAGE_KEY, JSON.stringify(modifiers));
  } catch {
    // ignore
  }
}

export function isScreenAllowed(role: ActiveRole, screen: ScreenKey): boolean {
  const config = ROLE_DEFINITIONS[role];
  if (!config) return true;
  return config.allowedScreens.includes(screen);
}

export function hasPermission(role: ActiveRole, permission: AppPermission): boolean {
  if (role === 'Owner / Admin') return true;

  const modifiers = getStoredPermissionModifiers();

  if (role === 'Manager') {
    if (permission === 'view_team_compensation') {
      return modifiers.managerCanViewDirectReportsCompensation;
    }
  }

  if (role === 'HR Admin') {
    if (permission === 'view_compensation') return modifiers.hrCanViewCompensation;
    if (permission === 'edit_compensation') return modifiers.hrCanEditCompensation;
  }

  const config = ROLE_DEFINITIONS[role];
  if (!config) return false;
  return config.basePermissions.includes(permission);
}

export function getRequiredRoleForScreen(screen: ScreenKey): string {
  if (['run-payroll', 'check-designer', 'general-ledger', 'tax-center', 'compliance', 'contractors', 'payroll-reports'].includes(screen)) {
    return 'Owner or Payroll Admin';
  }
  if (['talent-hiring', 'talent-onboarding'].includes(screen)) {
    return 'Owner or HR Admin';
  }
  if (screen === 'users-roles') {
    return 'Owner / Admin';
  }
  if (screen === 'audit-logs') {
    return 'Owner, HR Admin, or Payroll Admin';
  }
  if (screen === 'attendance') {
    return 'Manager, HR, or Payroll Admin';
  }
  return 'Authorized Role';
}

// Scoped Team Members for Manager persona (Sarah Jenkins / Team Lead)
export const MANAGER_DIRECT_REPORT_IDS: string[] = [
  'EMP-1048', // Marcus Vance
  'EMP-1144', // Liam Thorne
  'EMP-1289', // Alex Rivera
  'EMP-1330', // Dev Patel
  'EMP-1412', // Maya Lin
  'EMP-1455', // Jordan Reed
  'EMP-1490', // Elena Rostova
  'EMP-1520', // Tyler Cruz
  'EMP-1560', // Olivia Zhao
  'EMP-1610', // Kai Sorenson
  'EMP-1640', // Nina Washington
];
