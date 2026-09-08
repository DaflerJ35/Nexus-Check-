import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ScreenKey, Employee, PayRun } from '../types';
import { useTheme } from '../context/ThemeContext';
import { ALL_REPORTS_CATALOG } from '../data/reportsData';
import { INITIAL_TAX_FILINGS } from '../data/taxCenterData';
import { INITIAL_FINANCIAL_ACCOUNTS } from '../data/generalLedgerData';
import { Avatar } from './Avatar';

interface CommandSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (screen: ScreenKey) => void;
  employees: Employee[];
  payRuns: PayRun[];
  onOpenAddEmployee?: () => void;
  onOpenQuickRun?: () => void;
}

interface SearchItem {
  id: string;
  category: 'Pages' | 'Employees' | 'Payroll & Tax' | 'Accounts & Reports' | 'Commands';
  title: string;
  subtitle?: string;
  icon: string;
  screen?: ScreenKey;
  action?: () => void;
  badge?: string;
}

export const CommandSearchModal: React.FC<CommandSearchModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
  employees,
  payRuns,
  onOpenAddEmployee,
  onOpenQuickRun,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { setTheme } = useTheme();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const allItems: SearchItem[] = useMemo(() => {
    const items: SearchItem[] = [];

    // 1. Navigation Pages
    const pages: { screen: ScreenKey; title: string; subtitle: string; icon: string }[] = [
      { screen: 'dashboard', title: 'Executive Dashboard', subtitle: 'Workforce KPIs, disbursements & compliance', icon: 'dashboard' },
      { screen: 'run-payroll', title: 'Run Payroll', subtitle: 'Multi-step batch wage calculations & disbursements', icon: 'payments' },
      { screen: 'check-designer', title: 'MICR Check Designer', subtitle: 'Custom check stock formatting & batch print', icon: 'print' },
      { screen: 'talent-hiring', title: 'Hiring & ATS Pipeline', subtitle: 'Candidate pipeline & stage evaluations', icon: 'work' },
      { screen: 'talent-onboarding', title: 'Onboarding & W-4 Verification', subtitle: 'I-9, Direct Deposit & document completion', icon: 'person_add' },
      { screen: 'time-clock', title: 'Time Clock Terminal', subtitle: 'Digital punch terminal, lunch tracking & badge scan', icon: 'schedule' },
      { screen: 'attendance', title: 'Attendance & Timecards', subtitle: 'Timesheet approvals, shift audits & FLSA overtime', icon: 'fact_check' },
      { screen: 'time-off-leave', title: 'Time Off & Leave Management', subtitle: 'FMLA, PTO balances, bereavement & policies', icon: 'event_busy' },
      { screen: 'scheduling', title: 'Shift Scheduling Calendar', subtitle: 'Weekly shift allocations & department coverage', icon: 'calendar_month' },
      { screen: 'employee-directory', title: 'Employee Directory', subtitle: 'Master personnel records, compensation & banking', icon: 'badge' },
      { screen: 'benefits', title: 'Benefits Administration', subtitle: 'Medical, Dental, Vision & 401(k) open enrollment', icon: 'health_and_safety' },
      { screen: 'general-ledger', title: 'General Ledger Integration', subtitle: 'Double-entry journal mapping, ACH reserves & export', icon: 'account_balance' },
      { screen: 'tax-center', title: 'Tax Center & Multi-State Filings', subtitle: 'Form 941, state SIT/SUI, W-2 validation & EFTPS', icon: 'receipt_long' },
      { screen: 'payroll-reports', title: 'Payroll Reports & Analytics', subtitle: 'Gross-to-net registers, labor distribution & exports', icon: 'assessment' },
      { screen: 'audit-logs', title: 'Immutable Audit Logs', subtitle: 'Dual-authorized cryptographic activity records', icon: 'security' },
    ];

    pages.forEach(p => {
      items.push({
        id: `page-${p.screen}`,
        category: 'Pages',
        title: p.title,
        subtitle: p.subtitle,
        icon: p.icon,
        screen: p.screen,
      });
    });

    // 2. Commands
    items.push({
      id: 'cmd-run-payroll',
      category: 'Commands',
      title: 'Run New Payroll Batch',
      subtitle: 'Initiate regular semi-monthly payroll disbursement',
      icon: 'play_arrow',
      action: () => {
        if (onOpenQuickRun) onOpenQuickRun();
        else onNavigate('run-payroll');
      },
      badge: 'Action',
    });

    items.push({
      id: 'cmd-add-employee',
      category: 'Commands',
      title: 'Add New Employee Record',
      subtitle: 'Create master employee record with compensation & tax settings',
      icon: 'person_add',
      action: () => {
        if (onOpenAddEmployee) onOpenAddEmployee();
        else onNavigate('employee-directory');
      },
      badge: 'Action',
    });

    items.push({
      id: 'cmd-theme-dark',
      category: 'Commands',
      title: 'Switch to Dark Mode',
      subtitle: 'Set system appearance to high-contrast Dark theme',
      icon: 'dark_mode',
      action: () => setTheme('dark'),
      badge: 'Theme',
    });

    items.push({
      id: 'cmd-theme-light',
      category: 'Commands',
      title: 'Switch to Light Mode',
      subtitle: 'Set system appearance to crisp Light theme',
      icon: 'light_mode',
      action: () => setTheme('light'),
      badge: 'Theme',
    });

    // 3. Employees
    employees.forEach(emp => {
      items.push({
        id: `emp-${emp.id}`,
        category: 'Employees',
        title: emp.name,
        subtitle: `${emp.role} • ${emp.department} • ${emp.id}`,
        icon: 'person',
        screen: 'employee-directory',
        badge: emp.type,
      });
    });

    // 4. Pay Runs & Tax Filings
    payRuns.forEach(run => {
      items.push({
        id: `payrun-${run.id}`,
        category: 'Payroll & Tax',
        title: `Pay Run ${run.id}`,
        subtitle: `${run.cycle} • Net: $${run.netDisbursements.toLocaleString()} • ${run.status}`,
        icon: 'payments',
        screen: 'run-payroll',
        badge: run.status,
      });
    });

    INITIAL_TAX_FILINGS.forEach(filing => {
      items.push({
        id: `tax-${filing.id}`,
        category: 'Payroll & Tax',
        title: `${filing.form} - ${filing.formTitle}`,
        subtitle: `${filing.jurisdiction} • ${filing.reportingPeriod} • $${filing.taxLiability.toLocaleString()}`,
        icon: 'receipt',
        screen: 'tax-center',
        badge: filing.status,
      });
    });

    // 5. Accounts & Reports
    INITIAL_FINANCIAL_ACCOUNTS.forEach(acc => {
      items.push({
        id: `acc-${acc.id}`,
        category: 'Accounts & Reports',
        title: `${acc.accountName} (*${acc.last4})`,
        subtitle: `${acc.financialInstitution} • Balance: $${acc.currentBalance.toLocaleString()}`,
        icon: 'account_balance',
        screen: 'general-ledger',
        badge: acc.accountType,
      });
    });

    ALL_REPORTS_CATALOG.forEach(rep => {
      items.push({
        id: `rep-${rep.id}`,
        category: 'Accounts & Reports',
        title: rep.title,
        subtitle: `${rep.category} • ${rep.description.slice(0, 75)}...`,
        icon: 'analytics',
        screen: 'payroll-reports',
        badge: rep.category,
      });
    });

    return items;
  }, [employees, payRuns, onNavigate, onOpenAddEmployee, onOpenQuickRun, setTheme]);

  // Filtered results
  const filtered = useMemo(() => {
    if (!query.trim()) {
      // Default: Top Pages & Commands
      return allItems.slice(0, 10);
    }
    const q = query.toLowerCase().trim();
    return allItems.filter(item => {
      return (
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
      );
    }).slice(0, 15);
  }, [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [filtered]);

  const handleSelect = (item: SearchItem) => {
    onClose();
    if (item.action) {
      item.action();
    } else if (item.screen) {
      onNavigate(item.screen);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (filtered.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filtered.length) % (filtered.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[selectedIndex]) {
        handleSelect(filtered[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Search Modal */}
      <div className="relative z-10 w-full max-w-2xl bg-surface-container-lowest border border-surface-container rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-scaleIn">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-surface-container-low flex items-center gap-3 bg-surface-container-lowest/80 backdrop-blur-md">
          <span className="material-symbols-outlined text-secondary text-[22px]">search</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search employees, payroll runs, tax forms, ledger accounts, or commands..."
            className="flex-1 bg-transparent border-none outline-none font-body-md text-sm sm:text-base text-on-surface placeholder:text-on-surface-variant/60"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-on-surface-variant hover:text-on-surface text-xs px-1.5 py-0.5 rounded bg-surface-container cursor-pointer"
            >
              Clear
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-surface-container text-on-surface-variant border border-outline-variant">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div ref={listRef} className="overflow-y-auto p-2 divide-y divide-surface-container-low/40">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-on-surface-variant text-sm">
              <span className="material-symbols-outlined text-3xl mb-2 text-on-surface-variant/60">search_off</span>
              <p>No results found for &ldquo;{query}&rdquo;</p>
              <p className="text-xs text-on-surface-variant/70 mt-1">Try searching for an employee name, &ldquo;payroll&rdquo;, &ldquo;tax&rdquo;, or &ldquo;ledger&rdquo;.</p>
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-colors ${
                    isSelected 
                      ? 'bg-secondary/10 text-on-surface border border-secondary/20' 
                      : 'hover:bg-surface-container-low text-on-surface-variant'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-secondary text-on-secondary' : 'bg-surface-container text-on-surface-variant'
                    }`}>
                      <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-on-surface truncate flex items-center gap-2">
                        {item.title}
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-normal">
                          {item.category}
                        </span>
                      </div>
                      {item.subtitle && (
                        <div className="text-xs text-on-surface-variant truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.badge && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant">
                        {item.badge}
                      </span>
                    )}
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant/50">
                      arrow_forward
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer Keyboard Guide */}
        <div className="px-4 py-2.5 bg-surface-container-low/50 border-t border-surface-container-low flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
          <div className="flex items-center gap-3">
            <span><kbd className="px-1 py-0.5 bg-surface-container rounded">↑</kbd> <kbd className="px-1 py-0.5 bg-surface-container rounded">↓</kbd> Navigate</span>
            <span><kbd className="px-1 py-0.5 bg-surface-container rounded">↵</kbd> Select</span>
          </div>
          <span>NexusHR Unified Global Search</span>
        </div>
      </div>
    </div>
  );
};
