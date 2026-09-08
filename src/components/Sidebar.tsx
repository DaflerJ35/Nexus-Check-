import React, { useState } from 'react';
import { ScreenKey } from '../types';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../context/ThemeContext';
import { ROLE_DEFINITIONS } from '../utils/rbac';

interface SidebarProps {
  currentScreen: ScreenKey;
  onNavigate: (screen: ScreenKey, subTab?: string) => void;
  employeePortalTab?: string;
}

const STORAGE_KEY = 'nexushr-sidebar-collapsed-groups';

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentScreen, 
  onNavigate,
  employeePortalTab = 'dashboard'
}) => {
  const { activeRole } = useTheme();

  // Collapsible category state
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  const toggleCategory = (cat: string) => {
    setCollapsed(prev => {
      const next = { ...prev, [cat]: !prev[cat] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Dedicated NavButton that hides restricted items completely
  const NavButton: React.FC<{
    screen: ScreenKey;
    subTab?: string;
    icon: string;
    label: string;
    badge?: string;
    isActiveOverride?: boolean;
  }> = ({ screen, subTab, icon, label, badge, isActiveOverride }) => {
    const isActive = isActiveOverride !== undefined 
      ? isActiveOverride 
      : (currentScreen === screen && (!subTab || employeePortalTab === subTab));

    return (
      <button
        type="button"
        onClick={() => onNavigate(screen, subTab)}
        className={`w-full flex items-center justify-between px-space-md py-2 rounded-xl font-title-sm text-xs text-left transition-colors cursor-pointer ${
          isActive
            ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
        }`}
      >
        <div className="flex items-center gap-space-sm min-w-0">
          <span className="material-symbols-outlined text-[18px] shrink-0">{icon}</span>
          <span className="truncate">{label}</span>
        </div>
        {badge && (
          <span className="px-1.5 py-0.5 rounded text-[10px] bg-surface-container-high text-on-surface font-mono shrink-0">
            {badge}
          </span>
        )}
      </button>
    );
  };

  // Section Header Component
  const SectionHeader: React.FC<{ id: string; title: string }> = ({ id, title }) => (
    <button
      type="button"
      onClick={() => toggleCategory(id)}
      className="w-full flex items-center justify-between px-space-sm pt-3 pb-1 font-label-sm text-[10px] uppercase tracking-wider text-on-surface-variant/80 hover:text-on-surface cursor-pointer group"
    >
      <span className="font-bold">{title}</span>
      <span className="material-symbols-outlined text-[14px] text-on-surface-variant transition-transform">
        {collapsed[id] ? 'chevron_right' : 'expand_more'}
      </span>
    </button>
  );

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between overflow-y-auto border-r border-surface-container-low select-none">
      <div className="flex flex-col">
        {/* Brand Header */}
        <div className="h-16 px-space-lg flex items-center justify-between border-b border-surface-container-low/60">
          <div 
            onClick={() => onNavigate(activeRole === 'Employee' ? 'employee-portal' : 'dashboard')}
            className="flex items-center gap-space-sm cursor-pointer"
          >
            <BrandLogo size="md" />
          </div>
        </div>

        {/* Dynamic Role-Based Navigation */}
        <nav className="flex flex-col gap-1 px-space-md py-space-sm">

          {/* ========================================================================= */}
          {/* 1. EMPLOYEE SELF-SERVICE SIDEBAR (Dedicated Clean Experience)            */}
          {/* ========================================================================= */}
          {activeRole === 'Employee' && (
            <>
              {/* HOME */}
              <div>
                <SectionHeader id="emp_home" title="HOME" />
                {!collapsed.emp_home && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton
                      screen="employee-portal"
                      subTab="dashboard"
                      icon="dashboard"
                      label="My Dashboard"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'dashboard'}
                    />
                    <NavButton
                      screen="employee-portal"
                      subTab="profile"
                      icon="person"
                      label="My Profile"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'profile'}
                    />
                  </div>
                )}
              </div>

              {/* TIME */}
              <div>
                <SectionHeader id="emp_time" title="TIME" />
                {!collapsed.emp_time && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="time-clock" icon="alarm" label="Time Clock" />
                    <NavButton
                      screen="employee-portal"
                      subTab="timesheet"
                      icon="timelapse"
                      label="My Timesheet"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'timesheet'}
                    />
                    <NavButton screen="scheduling" icon="calendar_today" label="My Schedule" />
                    <NavButton screen="time-off-leave" icon="event_available" label="Time Off & Leave" />
                  </div>
                )}
              </div>

              {/* PAY */}
              <div>
                <SectionHeader id="emp_pay" title="PAY" />
                {!collapsed.emp_pay && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton
                      screen="employee-portal"
                      subTab="paystubs"
                      icon="payments"
                      label="Pay Stubs"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'paystubs'}
                    />
                    <NavButton
                      screen="employee-portal"
                      subTab="tax-docs"
                      icon="description"
                      label="Tax Documents (W-2)"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'tax-docs'}
                    />
                    <NavButton
                      screen="employee-portal"
                      subTab="direct-deposit"
                      icon="account_balance"
                      label="Direct Deposit"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'direct-deposit'}
                    />
                  </div>
                )}
              </div>

              {/* BENEFITS */}
              <div>
                <SectionHeader id="emp_benefits" title="BENEFITS" />
                {!collapsed.emp_benefits && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="benefits" icon="health_and_safety" label="My Benefits" />
                    <NavButton
                      screen="employee-portal"
                      subTab="benefits"
                      icon="family_restroom"
                      label="Dependents"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'benefits'}
                    />
                    <NavButton screen="benefits" icon="how_to_reg" label="Enrollment" />
                  </div>
                )}
              </div>

              {/* DOCUMENTS */}
              <div>
                <SectionHeader id="emp_docs" title="DOCUMENTS" />
                {!collapsed.emp_docs && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton
                      screen="employee-portal"
                      subTab="documents"
                      icon="folder_shared"
                      label="My Documents"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'documents'}
                    />
                  </div>
                )}
              </div>

              {/* ACCOUNT */}
              <div>
                <SectionHeader id="emp_account" title="ACCOUNT" />
                {!collapsed.emp_account && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton
                      screen="employee-portal"
                      subTab="security"
                      icon="security"
                      label="Security"
                      isActiveOverride={currentScreen === 'employee-portal' && employeePortalTab === 'security'}
                    />
                    <NavButton
                      screen="employee-portal"
                      subTab="profile"
                      icon="settings"
                      label="Settings"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {/* ========================================================================= */}
          {/* 2. MANAGER SIDEBAR (Scoped to 11 Direct Reports)                          */}
          {/* ========================================================================= */}
          {activeRole === 'Manager' && (
            <>
              <div>
                <SectionHeader id="mgr_overview" title="OVERVIEW" />
                {!collapsed.mgr_overview && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="dashboard" icon="grid_view" label="Team Dashboard" />
                    <NavButton screen="employee-portal" icon="badge" label="My Self-Service" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="mgr_workforce" title="TEAM WORKFORCE" />
                {!collapsed.mgr_workforce && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="time-clock" icon="alarm" label="Team Timecards" />
                    <NavButton screen="attendance" icon="fact_check" label="Team Attendance" />
                    <NavButton screen="time-off-leave" icon="event_available" label="Team Time Off & Leave" badge="2" />
                    <NavButton screen="scheduling" icon="calendar_today" label="Team Scheduling" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="mgr_team" title="TEAM MEMBERS" />
                {!collapsed.mgr_team && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton 
                      screen="employee-directory" 
                      icon="group" 
                      label="Direct Reports (11)" 
                      badge="Team"
                    />
                    <NavButton screen="talent-onboarding" icon="how_to_reg" label="Team Onboarding" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="mgr_candidates" title="CANDIDATES" />
                {!collapsed.mgr_candidates && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="talent-hiring" icon="person_search" label="Interview Pipeline" />
                  </div>
                )}
              </div>
            </>
          )}

          {/* ========================================================================= */}
          {/* 3. HR ADMIN SIDEBAR (Talent, People, Lifecycle & Leave)                    */}
          {/* ========================================================================= */}
          {activeRole === 'HR Admin' && (
            <>
              <div>
                <SectionHeader id="hr_overview" title="OVERVIEW" />
                {!collapsed.hr_overview && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="dashboard" icon="grid_view" label="HR Operations Dashboard" />
                    <NavButton screen="employee-portal" icon="badge" label="My Self-Service" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="hr_talent" title="TALENT & ATS" />
                {!collapsed.hr_talent && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="talent-hiring" icon="person_search" label="Hiring & ATS" />
                    <NavButton screen="talent-onboarding" icon="how_to_reg" label="Onboarding / W-2" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="hr_workforce" title="WORKFORCE & TIME" />
                {!collapsed.hr_workforce && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="time-clock" icon="alarm" label="Time Clock" />
                    <NavButton screen="attendance" icon="fact_check" label="Attendance Records" />
                    <NavButton screen="time-off-leave" icon="event_available" label="Time Off & Leave" />
                    <NavButton screen="scheduling" icon="calendar_today" label="Scheduling" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="hr_core" title="CORE HR & BENEFITS" />
                {!collapsed.hr_core && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="employee-directory" icon="badge" label="Employee Directory" />
                    <NavButton screen="benefits" icon="health_and_safety" label="Benefits Administration" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="hr_audit" title="COMPLIANCE & AUDIT" />
                {!collapsed.hr_audit && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="audit-logs" icon="history" label="HR Activity Logs" />
                  </div>
                )}
              </div>
            </>
          )}

          {/* ========================================================================= */}
          {/* 4. PAYROLL ADMIN SIDEBAR (Treasury, Filings, GL, Checks)                   */}
          {/* ========================================================================= */}
          {activeRole === 'Payroll Admin' && (
            <>
              <div>
                <SectionHeader id="pay_overview" title="OVERVIEW" />
                {!collapsed.pay_overview && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="dashboard" icon="grid_view" label="Payroll Dashboard" />
                    <NavButton screen="employee-portal" icon="badge" label="My Self-Service" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="pay_ops" title="PAYROLL OPERATIONS" />
                {!collapsed.pay_ops && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="run-payroll" icon="payments" label="Run Payroll" badge="Cutoff" />
                    <NavButton screen="check-designer" icon="receipt_long" label="Check Designer" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="pay_tax" title="TAX & COMPLIANCE" />
                {!collapsed.pay_tax && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="tax-center" icon="account_balance" label="Tax Center & Filings" />
                    <NavButton screen="compliance" icon="gavel" label="Multi-State Compliance" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="pay_ledger" title="ACCOUNTING & LEDGER" />
                {!collapsed.pay_ledger && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="general-ledger" icon="account_balance_wallet" label="General Ledger" />
                    <NavButton screen="payroll-reports" icon="analytics" label="Payroll Reports" />
                    <NavButton screen="contractors" icon="group_work" label="Global Contractors" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="pay_time" title="TIME & PUNCHES" />
                {!collapsed.pay_time && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="time-clock" icon="alarm" label="Time Clock (Payroll Sync)" />
                    <NavButton screen="attendance" icon="fact_check" label="Attendance Hours" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="pay_personnel" title="PERSONNEL & AUDIT" />
                {!collapsed.pay_personnel && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="employee-directory" icon="badge" label="Employee Directory (Payroll)" />
                    <NavButton screen="audit-logs" icon="history" label="Security & Audit Logs" />
                  </div>
                )}
              </div>
            </>
          )}

          {/* ========================================================================= */}
          {/* 5. OWNER / ADMIN SIDEBAR (Full Unrestricted Executive Suite)               */}
          {/* ========================================================================= */}
          {activeRole === 'Owner / Admin' && (
            <>
              <div>
                <SectionHeader id="adm_overview" title="OVERVIEW" />
                {!collapsed.adm_overview && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="dashboard" icon="grid_view" label="Executive Dashboard" />
                    <NavButton screen="employee-portal" icon="badge" label="Employee Self-Service" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="adm_talent" title="TALENT & ATS" />
                {!collapsed.adm_talent && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="talent-hiring" icon="person_search" label="Hiring & ATS" />
                    <NavButton screen="talent-onboarding" icon="how_to_reg" label="Onboarding / W-2" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="adm_workforce" title="WORKFORCE & TIME" />
                {!collapsed.adm_workforce && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="time-clock" icon="alarm" label="Time Clock" />
                    <NavButton screen="attendance" icon="fact_check" label="Attendance" />
                    <NavButton screen="time-off-leave" icon="event_available" label="Time Off & Leave" />
                    <NavButton screen="scheduling" icon="calendar_today" label="Scheduling" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="adm_core_hr" title="CORE HR & BENEFITS" />
                {!collapsed.adm_core_hr && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="employee-directory" icon="badge" label="Employee Directory" />
                    <NavButton screen="benefits" icon="health_and_safety" label="Benefits Administration" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="adm_financials" title="FINANCIALS & PAYROLL" />
                {!collapsed.adm_financials && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="run-payroll" icon="payments" label="Run Payroll" badge="Cutoff" />
                    <NavButton screen="check-designer" icon="receipt_long" label="Check Designer" />
                    <NavButton screen="general-ledger" icon="account_balance_wallet" label="General Ledger" />
                    <NavButton screen="tax-center" icon="account_balance" label="Tax Center & Filings" />
                    <NavButton screen="compliance" icon="gavel" label="Multi-State Compliance" />
                    <NavButton screen="contractors" icon="group_work" label="Global Contractors" />
                    <NavButton screen="payroll-reports" icon="analytics" label="Payroll Reports" />
                  </div>
                )}
              </div>

              <div>
                <SectionHeader id="adm_governance" title="GOVERNANCE & SECURITY" />
                {!collapsed.adm_governance && (
                  <div className="mt-1 space-y-0.5">
                    <NavButton screen="users-roles" icon="admin_panel_settings" label="Users, Roles & RBAC" badge="Matrix" />
                    <NavButton screen="audit-logs" icon="history" label="Security & Audit Logs" />
                  </div>
                )}
              </div>
            </>
          )}

        </nav>
      </div>

      {/* Role State & Vault Security Footer */}
      <div className="m-space-md space-y-2">
        {/* Active Role Indicator */}
        <div className="p-space-sm bg-surface-container-low rounded-xl border border-surface-container flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-secondary shrink-0"></span>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-on-surface truncate">{activeRole}</div>
              <div className="text-[10px] text-on-surface-variant uppercase font-mono truncate">
                {ROLE_DEFINITIONS[activeRole]?.badge || 'Role'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('users-roles')}
            title="Inspect RBAC Matrix"
            className="p-1 hover:bg-surface-container rounded-lg text-on-surface-variant hover:text-secondary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
          </button>
        </div>

        {/* Vault Security Footer */}
        <div className="p-space-sm bg-surface-container-low/60 rounded-xl flex items-center justify-between border border-surface-container/60">
          <div className="flex flex-col">
            <span className="font-label-sm text-[10px] text-on-surface-variant">Least-Privilege Perimeter</span>
            <span className="font-mono text-[11px] text-secondary font-semibold">Strict Enforcement</span>
          </div>
          <span className="material-symbols-outlined text-secondary text-[18px]">verified_user</span>
        </div>
      </div>
    </aside>
  );
};
