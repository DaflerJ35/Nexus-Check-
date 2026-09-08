import React, { useState, useRef, useEffect } from 'react';
import { ScreenKey } from '../types';
import { useTheme, ThemeMode, ActiveRole } from '../context/ThemeContext';
import { Avatar } from './Avatar';
import { isScreenAllowed, ROLE_DEFINITIONS } from '../utils/rbac';

interface NavbarProps {
  currentScreen: ScreenKey;
  onNavigate: (screen: ScreenKey) => void;
  unreadNotifications?: number;
  onOpenNotifications?: () => void;
  onOpenQuickRun?: () => void;
  onOpenSearch?: () => void;
  onOpenAddEmployee?: () => void;
  companyName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentScreen,
  onNavigate,
  unreadNotifications = 1,
  onOpenNotifications,
  onOpenQuickRun,
  onOpenSearch,
  onOpenAddEmployee,
  companyName = 'Apex Global Technologies LLC',
}) => {
  const { theme, setTheme, activeRole, setActiveRole } = useTheme();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const quickActionRef = useRef<HTMLDivElement>(null);
  const companyMenuRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      if (quickActionRef.current && !quickActionRef.current.contains(e.target as Node)) {
        setIsQuickActionOpen(false);
      }
      if (companyMenuRef.current && !companyMenuRef.current.contains(e.target as Node)) {
        setIsCompanyDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Context-specific primary action
  const getContextualAction = () => {
    switch (currentScreen) {
      case 'employee-directory':
        return {
          label: 'Add Employee',
          icon: 'person_add',
          action: () => {
            if (onOpenAddEmployee) onOpenAddEmployee();
            else onNavigate('employee-directory');
          },
        };
      case 'scheduling':
        return {
          label: 'Add Shift Slot',
          icon: 'calendar_add_on',
          action: () => onNavigate('scheduling'),
        };
      case 'time-off-leave':
      case 'pto-requests':
        return {
          label: 'Request Time Off',
          icon: 'event_busy',
          action: () => onNavigate('time-off-leave'),
        };
      case 'general-ledger':
        return {
          label: 'Post Journal Entry',
          icon: 'post_add',
          action: () => onNavigate('general-ledger'),
        };
      case 'check-designer':
        return {
          label: 'Print Test Check',
          icon: 'print',
          action: () => onNavigate('check-designer'),
        };
      case 'payroll-reports':
        return {
          label: 'Generate Report',
          icon: 'analytics',
          action: () => onNavigate('payroll-reports'),
        };
      case 'time-clock':
        return {
          label: 'Record Punch',
          icon: 'schedule',
          action: () => onNavigate('time-clock'),
        };
      default:
        return {
          label: 'Run Payroll',
          icon: 'payments',
          action: () => {
            if (onOpenQuickRun) onOpenQuickRun();
            else onNavigate('run-payroll');
          },
        };
    }
  };

  const primaryAction = getContextualAction();

  const handleSearchClick = () => {
    if (onOpenSearch) onOpenSearch();
  };

  const roles: ActiveRole[] = [
    'Owner / Admin',
    'HR Admin',
    'Payroll Admin',
    'Manager',
    'Employee',
  ];

  const USER_PERSONAS: Record<ActiveRole, { name: string; title: string; email: string; avatar: string }> = {
    'Owner / Admin': {
      name: 'Elena Rostova',
      title: 'Chief Financial Officer & Owner',
      email: 'elena.rostova@nexushr.io',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    },
    'HR Admin': {
      name: 'Maya Lin',
      title: 'Director of People Operations',
      email: 'maya.lin@nexushr.io',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    },
    'Payroll Admin': {
      name: 'Jordan Reed',
      title: 'Corporate Treasury & Payroll Controller',
      email: 'jordan.reed@nexushr.io',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80',
    },
    'Manager': {
      name: 'Sarah Jenkins',
      title: 'VP of Product Experience (11 Direct Reports)',
      email: 'sarah.jenkins@nexushr.io',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    },
    'Employee': {
      name: 'Marcus Vance',
      title: 'Principal Systems Architect',
      email: 'marcus.vance@nexushr.io',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    },
  };

  const currentPersona = USER_PERSONAS[activeRole] || USER_PERSONAS['Owner / Admin'];

  return (
    <header className="fixed top-0 left-72 right-0 h-16 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-space-xl border-b border-surface-container-low select-none">
      {/* Left: Company Tenant Selector & Search */}
      <div className="flex items-center gap-space-lg flex-1 max-w-2xl">
        {/* Tenant Selector Dropdown */}
        <div className="relative" ref={companyMenuRef}>
          <button 
            type="button"
            onClick={() => setIsCompanyDropdownOpen(!isCompanyDropdownOpen)}
            className="flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface-container-low text-on-surface cursor-pointer hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px] text-on-surface-variant">domain</span>
            <span className="font-title-sm text-title-sm truncate max-w-[180px]">{companyName}</span>
            <span className="material-symbols-outlined text-[16px] text-on-surface-variant">expand_more</span>
          </button>

          {isCompanyDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-72 bg-surface-container-lowest border border-surface-container rounded-xl shadow-xl p-3 z-50 animate-fadeIn">
              <div className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant px-2 py-1">
                Active Tenant Profile
              </div>
              <div className="p-2 rounded-lg bg-surface-container-low/50 mt-1 space-y-1">
                <div className="font-semibold text-sm text-on-surface">{companyName}</div>
                <div className="text-xs text-on-surface-variant flex items-center justify-between">
                  <span>EIN: 94-8219042</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">Active</span>
                </div>
                <div className="text-xs text-on-surface-variant">San Francisco, CA • 1,420 Personnel</div>
              </div>
              <div className="mt-2 pt-2 border-t border-surface-container-low text-[11px] text-on-surface-variant px-2">
                Multi-entity switching available in Enterprise Tier.
              </div>
            </div>
          )}
        </div>

        {/* Global Search Bar */}
        <div 
          onClick={handleSearchClick}
          className="relative flex items-center flex-1 cursor-pointer group"
        >
          <span className="material-symbols-outlined absolute left-space-md text-[18px] text-on-surface-variant pointer-events-none group-hover:text-on-surface transition-colors">
            search
          </span>
          <input
            readOnly
            className="w-full h-10 pl-10 pr-space-md bg-surface rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant cursor-pointer group-hover:bg-surface-container-low shadow-[0_1px_4px_rgba(0,0,0,0.02)] transition-colors border border-transparent focus:border-surface-container"
            placeholder="Search employees, payroll runs, tax forms, or Cmd+K..."
            type="text"
          />
          <kbd className="absolute right-space-md px-1.5 py-0.5 rounded bg-surface-container font-label-sm text-label-sm text-on-surface-variant border border-outline-variant">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right: Operational Status, Role Switcher, Quick Action, Notifications, User Menu */}
      <div className="flex items-center gap-space-sm sm:gap-space-md">
        {/* Operational Badge */}
        <div className="hidden 2xl:flex items-center gap-space-xs px-space-sm py-1 rounded-full bg-surface-container">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-label-sm text-label-sm text-on-surface font-medium">Operational</span>
        </div>

        {/* Role Switcher: Simulation selector for Owner/Admin only; Simulation status pill for other roles */}
        {activeRole === 'Owner / Admin' ? (
          <div className="flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1.5 rounded-xl border border-surface-container shadow-2xs">
            <span className="material-symbols-outlined text-[16px] text-secondary">admin_panel_settings</span>
            <span className="font-label-sm text-[11px] text-on-surface-variant font-medium hidden lg:inline">Simulate Role:</span>
            <select
              aria-label="Select User Role to Simulate"
              value={activeRole}
              onChange={(e) => {
                const newRole = e.target.value as ActiveRole;
                setActiveRole(newRole);
                if (!isScreenAllowed(newRole, currentScreen)) {
                  onNavigate(ROLE_DEFINITIONS[newRole].defaultScreen);
                }
              }}
              className="bg-transparent border-0 font-title-sm text-xs text-on-surface font-semibold cursor-pointer focus:outline-none"
            >
              {roles.map(r => (
                <option key={r} value={r} className="bg-surface-container-lowest text-on-surface">
                  {r}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1.5 rounded-xl text-amber-800 dark:text-amber-300 text-xs">
            <span className="material-symbols-outlined text-[16px]">visibility</span>
            <span className="font-semibold font-mono text-[11px] hidden sm:inline">
              Simulating: {activeRole}
            </span>
            <button
              type="button"
              onClick={() => {
                setActiveRole('Owner / Admin');
                onNavigate('dashboard');
              }}
              className="ml-1 px-2 py-0.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-[10px] transition-colors cursor-pointer shadow-2xs"
            >
              Exit Simulation
            </button>
          </div>
        )}

        {/* Context-Aware Quick Action Menu */}
        <div className="relative" ref={quickActionRef}>
          <button
            onClick={() => setIsQuickActionOpen(!isQuickActionOpen)}
            className="flex items-center gap-space-xs h-10 px-space-md bg-secondary text-on-secondary rounded-lg font-title-sm text-title-sm hover:bg-secondary-container hover:text-on-secondary-container transition-all cursor-pointer shadow-xs active:scale-95"
            type="button"
            aria-expanded={isQuickActionOpen}
          >
            <span className="material-symbols-outlined text-[18px]">bolt</span>
            <span>Quick Action</span>
            <span className="material-symbols-outlined text-[16px]">expand_more</span>
          </button>

          {isQuickActionOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-surface-container-lowest border border-surface-container rounded-2xl shadow-xl p-2 z-50 animate-fadeIn">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-3 py-1.5">
                Suggested Context Action
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsQuickActionOpen(false);
                  primaryAction.action();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left bg-secondary/10 text-secondary hover:bg-secondary/20 transition-colors font-semibold text-xs cursor-pointer mb-2"
              >
                <span className="material-symbols-outlined text-[18px]">{primaryAction.icon}</span>
                <span>{primaryAction.label}</span>
              </button>

              <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant px-3 py-1 border-t border-surface-container-low pt-2">
                Common Workflows
              </div>

              <div className="space-y-1">
                {(activeRole === 'Owner / Admin' || activeRole === 'Payroll Admin') && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsQuickActionOpen(false);
                      if (onOpenQuickRun) onOpenQuickRun();
                      else onNavigate('run-payroll');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-on-surface hover:bg-surface-container transition-colors text-xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">payments</span>
                    <span>Start New Pay Run</span>
                  </button>
                )}

                {(activeRole === 'Owner / Admin' || activeRole === 'HR Admin') && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsQuickActionOpen(false);
                      if (onOpenAddEmployee) onOpenAddEmployee();
                      else onNavigate('employee-directory');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-on-surface hover:bg-surface-container transition-colors text-xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">person_add</span>
                    <span>Add New Employee</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsQuickActionOpen(false);
                    onNavigate('time-off-leave');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-on-surface hover:bg-surface-container transition-colors text-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">event_available</span>
                  <span>Submit Time Off Request</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsQuickActionOpen(false);
                    onNavigate('time-clock');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-on-surface hover:bg-surface-container transition-colors text-xs cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">alarm</span>
                  <span>Time Clock Punch</span>
                </button>

                {(activeRole === 'Owner / Admin' || activeRole === 'Payroll Admin') && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsQuickActionOpen(false);
                      onNavigate('payroll-reports');
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-on-surface hover:bg-surface-container transition-colors text-xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">analytics</span>
                    <span>Generate Payroll Report</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Button */}
        <button
          aria-label="Notifications"
          onClick={onOpenNotifications}
          className="relative w-10 h-10 flex items-center justify-center rounded-lg bg-surface hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
          type="button"
        >
          <span className="material-symbols-outlined text-[20px]">notifications</span>
          {unreadNotifications > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-surface-container-lowest"></span>
          )}
        </button>

        {/* User Profile & Preferences Dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            className="flex items-center gap-space-sm pl-space-xs py-1 px-2 rounded-xl hover:bg-surface-container transition-colors cursor-pointer"
          >
            <Avatar
              name={currentPersona.name}
              size="sm"
              src={currentPersona.avatar}
            />
            <div className="hidden xl:flex flex-col text-left leading-tight">
              <span className="font-title-sm text-title-sm text-on-surface leading-tight flex items-center gap-1">
                {currentPersona.name}
                <span className="material-symbols-outlined text-[14px] text-on-surface-variant">expand_more</span>
              </span>
              <span className="font-label-sm text-[11px] text-on-surface-variant">{activeRole}</span>
            </div>
          </button>

          {isProfileMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-surface-container-lowest border border-surface-container rounded-2xl shadow-xl p-3 z-50 animate-fadeIn">
              {/* Profile Card Header */}
              <div className="flex items-center gap-3 p-2 rounded-xl bg-surface-container-low/50 mb-3">
                <Avatar
                  name={currentPersona.name}
                  size="md"
                  src={currentPersona.avatar}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm text-on-surface truncate">{currentPersona.name}</div>
                  <div className="text-xs text-on-surface-variant truncate">{currentPersona.email}</div>
                  <div className="text-[10px] text-on-surface-variant/80 truncate mt-0.5">{currentPersona.title}</div>
                  <span className="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-secondary/15 text-secondary font-mono">
                    {activeRole}
                  </span>
                </div>
              </div>

              {/* Theme Switcher */}
              <div className="mb-3 px-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant mb-2">
                  Appearance Mode
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-surface-container rounded-xl">
                  {(['light', 'dark', 'system'] as ThemeMode[]).map(mode => {
                    const isActive = theme === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTheme(mode)}
                        className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-all cursor-pointer ${
                          isActive
                            ? 'bg-surface-container-lowest text-on-surface shadow-xs font-semibold'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {mode === 'light' ? 'light_mode' : mode === 'dark' ? 'dark_mode' : 'settings_brightness'}
                        </span>
                        <span>{mode}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Role Simulation / Switcher: Owner/Admin only */}
              {activeRole === 'Owner / Admin' ? (
                <div className="mb-3 px-1 border-t border-surface-container-low pt-2.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant mb-2 flex items-center justify-between">
                    <span>Simulate Role</span>
                    <span className="text-[10px] text-secondary font-semibold">Testing Sandbox</span>
                  </div>
                  <div className="space-y-1">
                    {roles.map(r => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setActiveRole(r);
                          if (!isScreenAllowed(r, currentScreen)) {
                            onNavigate(ROLE_DEFINITIONS[r].defaultScreen);
                          }
                          setIsProfileMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          activeRole === r
                            ? 'bg-secondary/10 text-secondary font-semibold'
                            : 'text-on-surface-variant hover:bg-surface-container'
                        }`}
                      >
                        <span>{r}</span>
                        {activeRole === r && (
                          <span className="material-symbols-outlined text-[14px]">check</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mb-3 px-1 border-t border-surface-container-low pt-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRole('Owner / Admin');
                      onNavigate('dashboard');
                      setIsProfileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">logout</span>
                    <span>Exit Role Simulation</span>
                  </button>
                </div>
              )}

              {/* Quick Links */}
              <div className="border-t border-surface-container-low pt-2 space-y-1">
                {activeRole === 'Owner / Admin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      onNavigate('users-roles');
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-secondary">admin_panel_settings</span>
                    <span className="font-semibold text-secondary">Users, Roles & RBAC Matrix</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsProfileMenuOpen(false);
                    onNavigate('employee-portal');
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant">person</span>
                  <span>My Employee Self-Service</span>
                </button>

                {(activeRole === 'Owner / Admin' || activeRole === 'HR Admin' || activeRole === 'Payroll Admin') && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileMenuOpen(false);
                      onNavigate('audit-logs');
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">security</span>
                    <span>Security & Audit Logs</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
