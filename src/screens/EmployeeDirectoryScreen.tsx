import React, { useState, useMemo } from 'react';
import { Employee } from '../types';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { EmptyState } from '../components/EmptyState';
import { useTheme } from '../context/ThemeContext';
import { hasPermission, MANAGER_DIRECT_REPORT_IDS } from '../utils/rbac';

interface EmployeeDirectoryScreenProps {
  employees: Employee[];
  onAddEmployee: (emp: Omit<Employee, 'id'>) => void;
  onUpdateEmployee: (emp: Employee) => void;
  onDeleteEmployee: (id: string) => void;
  onNavigateToPayroll?: () => void;
}

export const EmployeeDirectoryScreen: React.FC<EmployeeDirectoryScreenProps> = ({
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee,
  onNavigateToPayroll,
}) => {
  const { activeRole } = useTheme();

  // Scoped employees based on RBAC role (Managers see their 11 direct reports only)
  const scopedEmployees = useMemo(() => {
    if (activeRole === 'Manager') {
      const team = employees.filter(e => MANAGER_DIRECT_REPORT_IDS.includes(e.id));
      return team.length > 0 ? team : employees.slice(0, 11);
    }
    return employees;
  }, [employees, activeRole]);

  // Fine-grained permission checks
  const canViewComp = hasPermission(activeRole, 'view_compensation') || (activeRole === 'Manager' && hasPermission(activeRole, 'view_team_compensation'));
  const canEditComp = hasPermission(activeRole, 'edit_compensation');
  const canAddEmp = hasPermission(activeRole, 'hire_employees');
  const canEditEmp = hasPermission(activeRole, 'edit_employees');
  const canDeleteEmp = hasPermission(activeRole, 'terminate_employees');
  const canViewBanking = hasPermission(activeRole, 'manage_direct_deposit') || activeRole === 'Owner / Admin';
  const canViewTax = hasPermission(activeRole, 'submit_tax_filings') || activeRole === 'Owner / Admin' || activeRole === 'HR Admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'compensation' | 'tax' | 'banking'>('profile');
  const [notification, setNotification] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '',
    email: '',
    phone: '',
    role: '',
    department: 'Engineering',
    type: 'Salary',
    salaryAnnual: 120000,
    hourlyRate: 60,
    status: 'Active',
    location: 'San Francisco, CA (HQ)',
    startDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'Direct Deposit',
    bankName: 'Chase Bank',
    accountLast4: '1234',
    routingLast4: '0248',
    taxFilingStatus: 'Single',
    withholdingState: 'CA',
    dependentsCount: 0,
    notes: '',
  });

  const departments = useMemo(() => {
    const deps = new Set(scopedEmployees.map(e => e.department));
    return ['All', ...Array.from(deps)];
  }, [scopedEmployees]);

  const filteredEmployees = useMemo(() => {
    return scopedEmployees.filter(emp => {
      const matchesSearch = 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDept = departmentFilter === 'All' || emp.department === departmentFilter;
      const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [scopedEmployees, searchTerm, departmentFilter, statusFilter]);

  const handleOpenAdd = () => {
    setEditingEmployee(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      role: '',
      department: 'Engineering',
      type: 'Salary',
      salaryAnnual: 120000,
      hourlyRate: 60,
      status: 'Active',
      location: 'San Francisco, CA (HQ)',
      startDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'Direct Deposit',
      bankName: 'Chase Bank',
      accountLast4: '1234',
      routingLast4: '0248',
      taxFilingStatus: 'Single',
      withholdingState: 'CA',
      dependentsCount: 0,
      notes: '',
    });
    setActiveTab('profile');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormData({ ...emp });
    setActiveTab('profile');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim() || !formData.email?.trim() || !formData.role?.trim()) {
      alert('Please fill out all required fields (Name, Email, Job Title).');
      return;
    }

    const salaryAnnual = Number(formData.salaryAnnual) || 0;
    const hourlyRate = Number(formData.hourlyRate) || 0;
    const salaryBiweekly = formData.type === 'Salary' 
      ? Math.round((salaryAnnual / 26) * 100) / 100 
      : Math.round((hourlyRate * 80) * 100) / 100;
    const grossPay = salaryBiweekly;
    const taxes = Math.round(grossPay * 0.26 * 100) / 100;
    const deductions = Math.round(grossPay * 0.08 * 100) / 100;
    const netPay = Math.round((grossPay - taxes - deductions) * 100) / 100;

    if (editingEmployee) {
      const updated: Employee = {
        ...editingEmployee,
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role.trim(),
        salaryAnnual,
        hourlyRate,
        salaryBiweekly,
        grossPay,
        taxes,
        deductions,
        netPay,
      } as Employee;

      onUpdateEmployee(updated);
      setNotification(`Employee record for ${updated.name} updated successfully.`);
    } else {
      const newEmp: Omit<Employee, 'id'> = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone || '',
        role: formData.role.trim(),
        department: formData.department || 'Engineering',
        type: formData.type || 'Salary',
        salaryAnnual,
        salaryBiweekly,
        hourlyRate,
        regularHours: 80,
        overtimeHours: 0,
        bonus: 0,
        grossPay,
        taxes,
        deductions,
        netPay,
        status: (formData.status as any) || 'Active',
        location: formData.location || 'Remote',
        startDate: formData.startDate || new Date().toISOString().split('T')[0],
        paymentMethod: (formData.paymentMethod as any) || 'Direct Deposit',
        bankName: formData.bankName || 'Chase Bank',
        accountLast4: formData.accountLast4 || '0000',
        routingLast4: formData.routingLast4 || '0000',
        taxFilingStatus: (formData.taxFilingStatus as any) || 'Single',
        withholdingState: formData.withholdingState || 'CA',
        dependentsCount: Number(formData.dependentsCount) || 0,
        notes: formData.notes || '',
        avatar: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 500)}?w=150&auto=format&fit=crop&q=80`,
      };

      onAddEmployee(newEmp);
      setNotification(`New employee ${newEmp.name} added to roster and payroll.`);
    }

    setIsModalOpen(false);
    setTimeout(() => setNotification(null), 4000);
  };

  const activeCount = employees.filter(e => e.status === 'Active').length;
  const totalPayrollEstimate = employees.reduce((sum, e) => sum + (e.grossPay || e.salaryBiweekly || 0), 0);

  return (
    <div className="space-y-space-lg">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 right-8 z-50 flex items-center gap-space-sm bg-secondary text-on-secondary px-space-lg py-space-md rounded-xl shadow-lg animate-fadeIn border border-secondary-container">
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          <span className="font-title-sm text-title-sm font-medium">{notification}</span>
          <button 
            onClick={() => setNotification(null)}
            className="ml-2 hover:opacity-70 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* Screen Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-md">
        <div>
          <div className="flex items-center gap-space-xs text-secondary font-label-md text-label-md uppercase tracking-wider mb-1">
            <span className="material-symbols-outlined text-[16px]">badge</span>
            <span>Core Workforce Roster</span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">
            Employee Directory
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Manage employee profiles, role assignments, salary & hourly wage tiers, tax withholding elections, and payment rails.
          </p>
        </div>

        <div className="flex items-center gap-space-sm">
          {onNavigateToPayroll && (activeRole === 'Owner / Admin' || activeRole === 'Payroll Admin') && (
            <button
              onClick={onNavigateToPayroll}
              className="flex items-center gap-space-xs px-space-md py-2.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface rounded-xl font-title-sm text-title-sm transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">payments</span>
              <span>Run Payroll</span>
            </button>
          )}

          {canAddEmp && (
            <button
              onClick={handleOpenAdd}
              className="flex items-center gap-space-xs px-space-lg py-2.5 bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-xl font-title-sm text-title-sm shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-[20px]">person_add</span>
              <span className="font-semibold">+ Add New Employee</span>
            </button>
          )}
        </div>
      </div>

      {/* Manager Scope Enforced Notice */}
      {activeRole === 'Manager' && (
        <div className="bg-secondary/10 border border-secondary/20 rounded-2xl p-space-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-secondary/20 flex items-center justify-center text-secondary shrink-0">
              <span className="material-symbols-outlined text-[20px]">groups</span>
            </div>
            <div>
              <div className="text-xs font-bold text-on-surface flex items-center gap-2">
                <span>Team Scope Enforced: Sarah Jenkins (11 Direct Reports)</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-secondary text-on-secondary font-mono">
                  Least-Privilege Active
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant mt-0.5">
                Restricted from company-wide directory (142 employees). Scoped strictly to your assigned team members.
                {!canViewComp ? ' Compensation figures are masked per company policy.' : ' Compensation visibility enabled via owner modifier.'}
              </p>
            </div>
          </div>
          {!canViewComp && (
            <span className="shrink-0 text-[11px] font-mono text-on-surface-variant bg-surface-container-low px-2.5 py-1 rounded-lg flex items-center gap-1 border border-surface-container">
              <span className="material-symbols-outlined text-[14px]">lock</span>
              <span>Comp Masked</span>
            </span>
          )}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-space-md">
        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
              {activeRole === 'Manager' ? 'Assigned Team' : 'Total Headcount'}
            </span>
            <span className="material-symbols-outlined text-secondary text-[20px]">groups</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {scopedEmployees.length}
          </div>
          <div className="font-body-sm text-body-sm text-secondary flex items-center gap-1 mt-1">
            <span className="material-symbols-outlined text-[14px]">check</span>
            <span>{scopedEmployees.filter(e => e.status === 'Active').length} active in workforce</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Bi-weekly Gross</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">attach_money</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {canViewComp ? (
              `$${(scopedEmployees.reduce((sum, e) => sum + (e.type === 'Salary' ? (e.salaryAnnual || 0) / 26 : (e.hourlyRate || 0) * 80), 0)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            ) : (
              <span className="text-on-surface-variant text-lg font-mono font-normal">Restricted</span>
            )}
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            {canViewComp ? `Avg $${(scopedEmployees.reduce((sum, e) => sum + (e.type === 'Salary' ? (e.salaryAnnual || 0) / 26 : (e.hourlyRate || 0) * 80), 0) / (scopedEmployees.length || 1)).toFixed(0)} / employee` : 'Hidden by Owner Policy'}
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Direct Deposit ACH</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">account_balance</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {Math.round((scopedEmployees.filter(e => e.paymentMethod === 'Direct Deposit').length / (scopedEmployees.length || 1)) * 100)}%
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Automated bank settlement
          </div>
        </div>

        <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">Tax Nexus States</span>
            <span className="material-symbols-outlined text-secondary text-[20px]">map</span>
          </div>
          <div className="font-headline-md text-headline-md font-bold text-on-surface mt-1">
            {new Set(scopedEmployees.map(e => e.withholdingState || 'CA')).size} Jurisdictions
          </div>
          <div className="font-body-sm text-body-sm text-on-surface-variant mt-1">
            Multi-state compliant
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-surface-container-lowest border border-surface-container-low p-space-md rounded-2xl shadow-2xs flex flex-col md:flex-row items-center justify-between gap-space-md">
        <div className="flex items-center gap-space-sm w-full md:w-auto flex-1 max-w-md">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-on-surface-variant text-[18px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search by name, role, email, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-surface rounded-xl border border-surface-container font-body-sm text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-secondary transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm w-full md:w-auto justify-end">
          {/* Department Filter */}
          <div className="flex items-center gap-1 text-on-surface-variant text-xs font-medium">
            <span>Dept:</span>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="bg-surface border border-surface-container rounded-lg px-2.5 py-1.5 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1 text-on-surface-variant text-xs font-medium">
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-surface border border-surface-container rounded-lg px-2.5 py-1.5 font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Pending Onboarding">Pending Onboarding</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-surface-container-low rounded-lg p-0.5 border border-surface-container">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md text-[18px] transition-colors cursor-pointer ${
                viewMode === 'table' 
                  ? 'bg-surface-container-lowest text-on-surface shadow-2xs' 
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
              title="Table View"
            >
              <span className="material-symbols-outlined text-[18px]">table_rows</span>
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-md text-[18px] transition-colors cursor-pointer ${
                viewMode === 'cards' 
                  ? 'bg-surface-container-lowest text-on-surface shadow-2xs' 
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
              title="Card Grid View"
            >
              <span className="material-symbols-outlined text-[18px]">grid_view</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Employee List / Content */}
      {filteredEmployees.length === 0 ? (
        <EmptyState
          icon="person_search"
          title="No Employee Records Found"
          description="No employee records match your active search or filter criteria. Try resetting filters or adding a new employee to the directory."
          action={{
            label: "+ Add New Employee",
            onClick: handleOpenAdd,
          }}
        />
      ) : viewMode === 'table' ? (
        <div className="bg-surface-container-lowest border border-surface-container-low rounded-2xl shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-body-sm text-body-sm">
              <thead>
                <tr className="border-b border-surface-container-low bg-surface-container-low/50 text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider">
                  <th className="py-3.5 px-4">Employee</th>
                  <th className="py-3.5 px-4">Role & Dept</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Compensation</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Payment Rail</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low">
                {filteredEmployees.map((emp) => (
                  <tr 
                    key={emp.id}
                    className="hover:bg-surface transition-colors group"
                  >
                    {/* Employee Info */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          src={emp.avatar}
                          name={emp.name}
                          size="md"
                        />
                        <div>
                          <div className="font-semibold text-on-surface text-sm flex items-center gap-1.5">
                            {emp.name}
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-normal">
                              {emp.id}
                            </span>
                          </div>
                          <div className="text-xs text-on-surface-variant flex items-center gap-2">
                            <span>{emp.email}</span>
                            {emp.phone && <span className="text-on-surface-variant/70">• {emp.phone}</span>}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Role & Dept */}
                    <td className="py-3 px-4">
                      <div className="font-medium text-on-surface text-sm">{emp.role}</div>
                      <div className="text-xs text-on-surface-variant">{emp.department}</div>
                    </td>

                    {/* Location */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-xs text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-md">
                        <span className="material-symbols-outlined text-[12px] text-secondary">location_on</span>
                        {emp.location}
                      </span>
                    </td>

                    {/* Compensation */}
                    <td className="py-3 px-4">
                      {canViewComp ? (
                        <>
                          <div className="font-semibold font-mono text-on-surface text-sm">
                            {emp.type === 'Salary' ? (
                              `$${(emp.salaryAnnual || 0).toLocaleString()}/yr`
                            ) : (
                              `$${(emp.hourlyRate || 0).toFixed(2)}/hr`
                            )}
                          </div>
                          <div className="text-[11px] text-on-surface-variant">
                            {emp.type === 'Salary' ? 'Salaried (Semi-Monthly)' : 'Hourly (Timesheet)'}
                          </div>
                        </>
                      ) : (
                        <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-mono" title="Masked by Least-Privilege Owner Policy">
                          <span className="material-symbols-outlined text-[14px]">lock</span>
                          <span className="font-medium">$••••••</span>
                          <span className="text-[10px] bg-surface-container px-1.5 py-0.5 rounded text-on-surface-variant font-normal">Masked</span>
                        </div>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <StatusBadge status={emp.status} />
                    </td>

                    {/* Payment Rail */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 text-xs text-on-surface">
                        <span className="material-symbols-outlined text-[16px] text-secondary">
                          {emp.paymentMethod === 'Direct Deposit' ? 'account_balance' : emp.paymentMethod === 'Paper Check' ? 'receipt' : 'bolt'}
                        </span>
                        <span>{emp.paymentMethod}</span>
                      </div>
                      {canViewBanking && emp.accountLast4 ? (
                        <div className="text-[10px] text-on-surface-variant font-mono">
                          •••• {emp.accountLast4} ({emp.bankName || 'Bank'})
                        </div>
                      ) : (
                        <div className="text-[10px] text-on-surface-variant/70 font-mono">
                          •••••••• (Vault Encrypted)
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(emp)}
                          className="px-2.5 py-1 bg-surface-container hover:bg-surface-container-high text-on-surface text-xs font-medium rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                          title={canEditEmp ? "Edit employee details" : "Inspect profile"}
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {canEditEmp ? 'edit' : 'visibility'}
                          </span>
                          <span>{canEditEmp ? 'Edit' : 'View'}</span>
                        </button>
                        {canDeleteEmp && (
                          <button
                            onClick={() => {
                              if (window.confirm(`Are you sure you want to remove ${emp.name} from the active directory?`)) {
                                onDeleteEmployee(emp.id);
                                setNotification(`${emp.name} has been removed from directory.`);
                                setTimeout(() => setNotification(null), 3000);
                              }
                            }}
                            className="p-1 text-on-surface-variant hover:text-error hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Remove employee"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Card Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md">
          {filteredEmployees.map((emp) => (
            <div
              key={emp.id}
              className="bg-surface-container-lowest border border-surface-container-low rounded-2xl p-5 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={emp.avatar}
                      name={emp.name}
                      size="lg"
                    />
                    <div>
                      <h4 className="font-title-sm text-title-sm font-bold text-on-surface leading-snug">
                        {emp.name}
                      </h4>
                      <p className="text-xs text-on-surface-variant">{emp.role}</p>
                      <span className="text-[10px] font-mono text-secondary bg-surface-container px-1.5 py-0.2 rounded">
                        {emp.id}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={emp.status} />
                </div>

                <div className="mt-4 pt-3 border-t border-surface-container-low space-y-2 text-xs">
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">corporate_fare</span>
                      Department:
                    </span>
                    <span className="font-semibold text-on-surface">{emp.department}</span>
                  </div>

                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">attach_money</span>
                      Compensation:
                    </span>
                    <span className="font-mono font-bold text-on-surface">
                      {canViewComp ? (
                        emp.type === 'Salary' ? `$${(emp.salaryAnnual || 0).toLocaleString()}/yr` : `$${(emp.hourlyRate || 0).toFixed(2)}/hr`
                      ) : (
                        <span className="text-on-surface-variant font-normal flex items-center gap-1">
                          <span className="material-symbols-outlined text-[13px]">lock</span>
                          $•••••• (Masked)
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">location_on</span>
                      Location:
                    </span>
                    <span className="text-on-surface truncate max-w-[150px]">{emp.location}</span>
                  </div>

                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">mail</span>
                      Email:
                    </span>
                    <span className="text-on-surface truncate max-w-[150px]">{emp.email}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-surface-container-low flex items-center justify-between gap-2">
                <span className="text-[11px] text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-secondary">verified_user</span>
                  {emp.withholdingState || 'CA'} Tax Nexus
                </span>

                <button
                  onClick={() => handleOpenEdit(emp)}
                  className="px-3 py-1.5 bg-secondary text-on-secondary hover:bg-secondary-container hover:text-on-secondary-container rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">edit</span>
                  <span>Edit Details</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="bg-surface-container-lowest w-full max-w-3xl rounded-2xl shadow-2xl border border-surface-container flex flex-col max-h-[90vh] overflow-hidden text-on-surface">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-space-lg py-space-md border-b border-surface-container-low bg-surface">
              <div className="flex items-center gap-space-sm">
                <span className="w-9 h-9 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <span className="material-symbols-outlined text-[20px]">
                    {editingEmployee ? 'manage_accounts' : 'person_add'}
                  </span>
                </span>
                <div>
                  <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface">
                    {editingEmployee ? `Edit Employee: ${editingEmployee.name}` : 'Add New Employee to Workforce'}
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {editingEmployee ? 'Update role, compensation, tax exemptions, and banking information' : 'Complete employment onboarding details to sync with live payroll'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            {/* Step / Section Tabs */}
            <div className="flex border-b border-surface-container-low px-space-lg bg-surface-container-lowest text-xs font-semibold overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className={`py-3 px-4 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
                  activeTab === 'profile'
                    ? 'border-secondary text-secondary'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">badge</span>
                <span>Personal & Role</span>
              </button>

              {canViewComp && (
                <button
                  type="button"
                  onClick={() => setActiveTab('compensation')}
                  className={`py-3 px-4 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    activeTab === 'compensation'
                      ? 'border-secondary text-secondary'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">attach_money</span>
                  <span>Wage & Compensation</span>
                </button>
              )}

              {canViewTax && (
                <button
                  type="button"
                  onClick={() => setActiveTab('tax')}
                  className={`py-3 px-4 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    activeTab === 'tax'
                      ? 'border-secondary text-secondary'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">receipt_long</span>
                  <span>Tax & W-4 Withholding</span>
                </button>
              )}

              {canViewBanking && (
                <button
                  type="button"
                  onClick={() => setActiveTab('banking')}
                  className={`py-3 px-4 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    activeTab === 'banking'
                      ? 'border-secondary text-secondary'
                      : 'border-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">account_balance</span>
                  <span>Payment & Direct Deposit</span>
                </button>
              )}
            </div>

            {/* Form Content */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-space-lg space-y-space-md">
              {activeTab === 'profile' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Full Name <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Eleanor Vance"
                        value={formData.name || ''}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Work Email <span className="text-error">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. eleanor.vance@nexushr.io"
                        value={formData.email || ''}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Job Title / Position <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Staff Security Architect"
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
                        <option value="Operations & Legal">Operations & Legal</option>
                        <option value="Finance">Finance</option>
                        <option value="Customer Experience">Customer Experience</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. (415) 555-0199"
                        value={formData.phone || ''}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Primary Work Location
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. San Francisco, CA (HQ) or Remote - TX"
                        value={formData.location || ''}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Employment Status
                      </label>
                      <select
                        value={formData.status || 'Active'}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                      >
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Pending Onboarding">Pending Onboarding</option>
                        <option value="Terminated">Terminated</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={formData.startDate || ''}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'compensation' && (
                <div className="space-y-4">
                  <div className="p-4 bg-surface rounded-xl border border-surface-container">
                    <label className="block text-xs font-semibold text-on-surface mb-2">
                      Compensation Classification
                    </label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          value="Salary"
                          checked={formData.type === 'Salary'}
                          onChange={() => setFormData({ ...formData, type: 'Salary' })}
                          className="text-secondary focus:ring-secondary"
                        />
                        <span>Annual Salary (Exempt / Semi-Monthly)</span>
                      </label>

                      <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="type"
                          value="Hourly"
                          checked={formData.type === 'Hourly'}
                          onChange={() => setFormData({ ...formData, type: 'Hourly' })}
                          className="text-secondary focus:ring-secondary"
                        />
                        <span>Hourly Rate (Non-Exempt / Timesheet)</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {formData.type === 'Salary' ? (
                      <div>
                        <label className="block text-xs font-semibold text-on-surface mb-1">
                          Annual Gross Salary ($)
                        </label>
                        <input
                          type="number"
                          step="1000"
                          value={formData.salaryAnnual || 0}
                          onChange={(e) => setFormData({ ...formData, salaryAnnual: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container font-mono text-xs text-on-surface focus:outline-none focus:border-secondary"
                        />
                        <span className="text-[11px] text-on-surface-variant mt-1 block">
                          Bi-weekly equivalent: ${(Number(formData.salaryAnnual || 0) / 26).toFixed(2)}
                        </span>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs font-semibold text-on-surface mb-1">
                          Hourly Pay Rate ($ / hour)
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          value={formData.hourlyRate || 0}
                          onChange={(e) => setFormData({ ...formData, hourlyRate: Number(e.target.value) })}
                          className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container font-mono text-xs text-on-surface focus:outline-none focus:border-secondary"
                        />
                        <span className="text-[11px] text-on-surface-variant mt-1 block">
                          Standard 80hr pay period: ${(Number(formData.hourlyRate || 0) * 80).toFixed(2)}
                        </span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Regular Period Base Hours
                      </label>
                      <input
                        type="number"
                        value={formData.regularHours || 80}
                        onChange={(e) => setFormData({ ...formData, regularHours: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container font-mono text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'tax' && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-surface rounded-xl border border-surface-container text-xs text-on-surface-variant flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-secondary">info</span>
                    <span>IRS Form W-4 elections drive automated federal and state withholding calculations.</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Federal Filing Status (Form W-4)
                      </label>
                      <select
                        value={formData.taxFilingStatus || 'Single'}
                        onChange={(e) => setFormData({ ...formData, taxFilingStatus: e.target.value as any })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                      >
                        <option value="Single">Single or Married Filing Separately</option>
                        <option value="Married Filing Jointly">Married Filing Jointly</option>
                        <option value="Head of Household">Head of Household</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Withholding State Nexus
                      </label>
                      <select
                        value={formData.withholdingState || 'CA'}
                        onChange={(e) => setFormData({ ...formData, withholdingState: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                      >
                        <option value="CA">California (DE-4)</option>
                        <option value="NY">New York (NYS-45 / IT-2104)</option>
                        <option value="TX">Texas (No State Income Tax)</option>
                        <option value="WA">Washington (WA Cares / PFML)</option>
                        <option value="IL">Illinois (IL-941)</option>
                        <option value="MA">Massachusetts (WR-1 / PFML)</option>
                        <option value="CO">Colorado (DR 0004 / FAMLI)</option>
                        <option value="FL">Florida (No SIT)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Claimed Dependents (Step 3)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={formData.dependentsCount || 0}
                        onChange={(e) => setFormData({ ...formData, dependentsCount: Number(e.target.value) })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container font-mono text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                      <span className="text-[11px] text-on-surface-variant mt-1 block">
                        $2,000 credit per qualifying child
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Internal Notes / Memo
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Remote worker in WA, economic nexus approved"
                        value={formData.notes || ''}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'banking' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Disbursement Payment Rail
                      </label>
                      <select
                        value={formData.paymentMethod || 'Direct Deposit'}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary cursor-pointer"
                      >
                        <option value="Direct Deposit">Direct Deposit (ACH NACHA)</option>
                        <option value="FedNow Instant">FedNow Real-Time Instant Rails</option>
                        <option value="Paper Check">Physical MICR Printed Check</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Financial Depository Institution
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. JPMorgan Chase, Wells Fargo"
                        value={formData.bankName || ''}
                        onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Account Number (Last 4 digits)
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="4819"
                        value={formData.accountLast4 || ''}
                        onChange={(e) => setFormData({ ...formData, accountLast4: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container font-mono text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-on-surface mb-1">
                        Routing Transit Number (Last 4 digits)
                      </label>
                      <input
                        type="text"
                        maxLength={4}
                        placeholder="0248"
                        value={formData.routingLast4 || ''}
                        onChange={(e) => setFormData({ ...formData, routingLast4: e.target.value })}
                        className="w-full px-3 py-2 bg-surface rounded-xl border border-surface-container font-mono text-xs text-on-surface focus:outline-none focus:border-secondary"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-surface-container-low flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {activeTab !== 'profile' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeTab === 'banking') setActiveTab('tax');
                        else if (activeTab === 'tax') setActiveTab('compensation');
                        else if (activeTab === 'compensation') setActiveTab('profile');
                      }}
                      className="px-3 py-1.5 bg-surface-container text-on-surface hover:bg-surface-container-high rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Back
                    </button>
                  )}
                  {activeTab !== 'banking' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (activeTab === 'profile') setActiveTab('compensation');
                        else if (activeTab === 'compensation') setActiveTab('tax');
                        else if (activeTab === 'tax') setActiveTab('banking');
                      }}
                      className="px-3 py-1.5 bg-surface-container-high text-on-surface hover:bg-surface-container-highest rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Next Step →
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-xl font-title-sm text-title-sm transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>

                  {(!editingEmployee || canEditEmp) && (
                    <button
                      type="submit"
                      className="px-5 py-2 bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container rounded-xl font-title-sm text-title-sm shadow-sm transition-all cursor-pointer font-semibold"
                    >
                      {editingEmployee ? 'Save Changes' : 'Confirm & Add Employee'}
                    </button>
                  )}
                  {editingEmployee && !canEditEmp && (
                    <span className="text-xs text-on-surface-variant font-mono bg-surface-container px-3 py-1.5 rounded-lg flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">lock</span>
                      Read-Only Mode
                    </span>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
