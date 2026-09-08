import React, { useState, useEffect } from 'react';
import { ScreenKey } from '../types';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  currentScreen: ScreenKey;
  onNavigate: (screen: ScreenKey) => void;
}

type NavCategory = 'overview' | 'talent' | 'workforce' | 'core_hr' | 'financials';

const STORAGE_KEY = 'nexushr-sidebar-collapsed-groups';

export const Sidebar: React.FC<SidebarProps> = ({ currentScreen, onNavigate }) => {
  const isNavActive = (path: ScreenKey) => currentScreen === path;

  // Track collapsed state of categories
  const [collapsed, setCollapsed] = useState<Record<NavCategory, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore
    }
    // Default: all expanded
    return {
      overview: false,
      talent: false,
      workforce: false,
      core_hr: false,
      financials: false,
    };
  });

  const toggleCategory = (cat: NavCategory) => {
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

  // Group membership checks for indicator dot
  const talentScreens: ScreenKey[] = ['talent-hiring', 'talent-onboarding'];
  const workforceScreens: ScreenKey[] = ['time-clock', 'attendance', 'time-off-leave', 'pto-requests', 'scheduling'];
  const coreHrScreens: ScreenKey[] = ['employee-directory', 'benefits'];
  const financialScreens: ScreenKey[] = ['run-payroll', 'check-designer', 'general-ledger', 'tax-center', 'payroll-reports'];

  return (
    <aside className="fixed left-0 top-0 h-screen w-72 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between overflow-y-auto border-r border-surface-container-low select-none">
      <div className="flex flex-col">
        {/* Brand Header with Vector SVG Logo */}
        <div className="h-16 px-space-lg flex items-center justify-between border-b border-surface-container-low/60">
          <div 
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-space-sm cursor-pointer"
          >
            <BrandLogo size="md" />
          </div>
        </div>

        {/* Navigation Categories */}
        <nav className="flex flex-col gap-1 px-space-md py-space-sm">
          
          {/* 1. OVERVIEW */}
          <div>
            <button
              type="button"
              onClick={() => toggleCategory('overview')}
              className="w-full flex items-center justify-between px-space-sm pt-space-xs pb-1 font-label-sm text-[11px] uppercase tracking-wider text-on-surface-variant/80 hover:text-on-surface cursor-pointer group"
            >
              <span>Overview</span>
              <span className="material-symbols-outlined text-[14px] text-on-surface-variant transition-transform">
                {collapsed.overview ? 'chevron_right' : 'expand_more'}
              </span>
            </button>
            {!collapsed.overview && (
              <div className="mt-1 space-y-0.5">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 transition-colors rounded-xl font-title-sm text-sm text-left cursor-pointer ${
                    isNavActive('dashboard')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">grid_view</span>
                  <span>Dashboard</span>
                </button>
              </div>
            )}
          </div>

          {/* 2. TALENT & ATS */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => toggleCategory('talent')}
              className="w-full flex items-center justify-between px-space-sm pt-space-xs pb-1 font-label-sm text-[11px] uppercase tracking-wider text-on-surface-variant/80 hover:text-on-surface cursor-pointer group"
            >
              <div className="flex items-center gap-1.5">
                <span>Talent & ATS</span>
                {collapsed.talent && talentScreens.includes(currentScreen) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary" title="Active page inside" />
                )}
              </div>
              <span className="material-symbols-outlined text-[14px] text-on-surface-variant transition-transform">
                {collapsed.talent ? 'chevron_right' : 'expand_more'}
              </span>
            </button>
            {!collapsed.talent && (
              <div className="mt-1 space-y-0.5">
                <button
                  onClick={() => onNavigate('talent-hiring')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('talent-hiring')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">person_search</span>
                  <span>Hiring & ATS</span>
                </button>
                <button
                  onClick={() => onNavigate('talent-onboarding')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('talent-onboarding')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">assignment_ind</span>
                  <span>Onboarding / W-2</span>
                </button>
              </div>
            )}
          </div>

          {/* 3. WORKFORCE & TIME */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => toggleCategory('workforce')}
              className="w-full flex items-center justify-between px-space-sm pt-space-xs pb-1 font-label-sm text-[11px] uppercase tracking-wider text-on-surface-variant/80 hover:text-on-surface cursor-pointer group"
            >
              <div className="flex items-center gap-1.5">
                <span>Workforce & Time</span>
                {collapsed.workforce && workforceScreens.includes(currentScreen) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary" title="Active page inside" />
                )}
              </div>
              <span className="material-symbols-outlined text-[14px] text-on-surface-variant transition-transform">
                {collapsed.workforce ? 'chevron_right' : 'expand_more'}
              </span>
            </button>
            {!collapsed.workforce && (
              <div className="mt-1 space-y-0.5">
                <button
                  onClick={() => onNavigate('time-clock')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('time-clock')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">schedule</span>
                  <span>Time Clock</span>
                </button>
                <button
                  onClick={() => onNavigate('attendance')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('attendance')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">timelapse</span>
                  <span>Attendance</span>
                </button>
                <button
                  onClick={() => onNavigate('time-off-leave')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('time-off-leave') || isNavActive('pto-requests')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">event_available</span>
                  <span>Time Off & Leave</span>
                </button>
                <button
                  onClick={() => onNavigate('scheduling')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('scheduling')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">calendar_month</span>
                  <span>Scheduling</span>
                </button>
              </div>
            )}
          </div>

          {/* 4. CORE HR (Org Chart Removed from UI) */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => toggleCategory('core_hr')}
              className="w-full flex items-center justify-between px-space-sm pt-space-xs pb-1 font-label-sm text-[11px] uppercase tracking-wider text-on-surface-variant/80 hover:text-on-surface cursor-pointer group"
            >
              <div className="flex items-center gap-1.5">
                <span>Core HR</span>
                {collapsed.core_hr && coreHrScreens.includes(currentScreen) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary" title="Active page inside" />
                )}
              </div>
              <span className="material-symbols-outlined text-[14px] text-on-surface-variant transition-transform">
                {collapsed.core_hr ? 'chevron_right' : 'expand_more'}
              </span>
            </button>
            {!collapsed.core_hr && (
              <div className="mt-1 space-y-0.5">
                <button
                  onClick={() => onNavigate('employee-directory')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('employee-directory')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">badge</span>
                  <span>Employee Directory</span>
                </button>
                <button
                  onClick={() => onNavigate('benefits')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('benefits')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">health_and_safety</span>
                  <span>Benefits</span>
                </button>
              </div>
            )}
          </div>

          {/* 5. FINANCIALS & PAYROLL */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => toggleCategory('financials')}
              className="w-full flex items-center justify-between px-space-sm pt-space-xs pb-1 font-label-sm text-[11px] uppercase tracking-wider text-on-surface-variant/80 hover:text-on-surface cursor-pointer group"
            >
              <div className="flex items-center gap-1.5">
                <span>Financials & Payroll</span>
                {collapsed.financials && financialScreens.includes(currentScreen) && (
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary" title="Active page inside" />
                )}
              </div>
              <span className="material-symbols-outlined text-[14px] text-on-surface-variant transition-transform">
                {collapsed.financials ? 'chevron_right' : 'expand_more'}
              </span>
            </button>
            {!collapsed.financials && (
              <div className="mt-1 space-y-0.5">
                <button
                  onClick={() => onNavigate('run-payroll')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('run-payroll')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">payments</span>
                  <span>Run Payroll</span>
                </button>
                <button
                  onClick={() => onNavigate('check-designer')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('check-designer')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                  <span>Check Designer</span>
                </button>
                <button
                  onClick={() => onNavigate('general-ledger')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('general-ledger')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">account_balance_wallet</span>
                  <span>General Ledger</span>
                </button>
                <button
                  onClick={() => onNavigate('tax-center')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('tax-center')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">account_balance</span>
                  <span>Tax Center & Filings</span>
                </button>
                <button
                  onClick={() => onNavigate('payroll-reports')}
                  className={`w-full flex items-center gap-space-sm px-space-md py-2 rounded-xl font-title-sm text-sm text-left transition-colors cursor-pointer ${
                    isNavActive('payroll-reports')
                      ? 'bg-secondary text-on-secondary font-semibold shadow-2xs'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">analytics</span>
                  <span>Payroll Reports</span>
                </button>
              </div>
            )}
          </div>

        </nav>
      </div>

      {/* Vault Security Footer */}
      <div className="p-space-md bg-surface-container-low/60 m-space-md rounded-2xl flex items-center justify-between border border-surface-container">
        <div className="flex flex-col">
          <span className="font-label-sm text-[11px] text-on-surface-variant">Vault Security</span>
          <span className="font-mono text-xs text-secondary font-semibold">SOC2 Type II Active</span>
        </div>
        <span className="material-symbols-outlined text-secondary text-[20px]">verified_user</span>
      </div>
    </aside>
  );
};
