import React, { useState, useMemo } from 'react';
import { 
  BenefitPlan, 
  EmployeeBenefitEnrollment, 
  BenefitDependent, 
  BenefitPlanType 
} from '../types';
import { 
  INITIAL_BENEFIT_PLANS, 
  INITIAL_EMPLOYEE_ENROLLMENTS, 
  INITIAL_DEPENDENTS 
} from '../data/benefitsData';

export const BenefitsScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    | 'overview' 
    | 'plans' 
    | 'enrollment' 
    | 'eligibility' 
    | 'dependents' 
    | 'deductions' 
    | 'documents' 
    | 'events'
  >('overview');

  const [roleView, setRoleView] = useState<'admin' | 'employee'>('admin');
  const [plans, setPlans] = useState<BenefitPlan[]>(INITIAL_BENEFIT_PLANS);
  const [enrollments, setEnrollments] = useState<EmployeeBenefitEnrollment[]>(INITIAL_EMPLOYEE_ENROLLMENTS);
  const [dependents, setDependents] = useState<BenefitDependent[]>(INITIAL_DEPENDENTS);

  // Modals
  const [showAddPlanModal, setShowAddPlanModal] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [showAddDependentModal, setShowAddDependentModal] = useState(false);
  const [selectedPlanDetails, setSelectedPlanDetails] = useState<BenefitPlan | null>(null);

  // Alerts
  const [alert, setAlert] = useState<{ msg: string; type: 'success' | 'info' | 'error' } | null>(null);
  const triggerAlert = (msg: string, type: 'success' | 'info' | 'error' = 'success') => {
    setAlert({ msg, type });
    setTimeout(() => setAlert(null), 4000);
  };

  // Add Plan Form State
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanProvider, setNewPlanProvider] = useState('');
  const [newPlanType, setNewPlanType] = useState<BenefitPlanType>('Medical');
  const [newPlanEmployeeCost, setNewPlanEmployeeCost] = useState(120);
  const [newPlanEmployerCost, setNewPlanEmployerCost] = useState(400);
  const [newPlanTax, setNewPlanTax] = useState<'Pre-Tax' | 'Post-Tax'>('Pre-Tax');
  const [newPlanNotes, setNewPlanNotes] = useState('');

  // Enroll Employee Form State
  const [enrollEmployeeName, setEnrollEmployeeName] = useState('');
  const [enrollDepartment, setEnrollDepartment] = useState('Engineering');
  const [enrollPlanId, setEnrollPlanId] = useState(plans[0]?.id || '');
  const [enrollTier, setEnrollTier] = useState<EmployeeBenefitEnrollment['coverageTier']>('Employee Only');
  const [enrollBeneficiary, setEnrollBeneficiary] = useState('');

  // Add Dependent Form State
  const [depName, setDepName] = useState('');
  const [depRel, setDepRel] = useState<BenefitDependent['relationship']>('Spouse');
  const [depDob, setDepDob] = useState('1992-05-18');
  const [depEmployeeName, setDepEmployeeName] = useState('Marcus Vance');

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(val);
  };

  // Aggregated calculations
  const totalEligible = 138;
  const totalEnrolled = 126;
  const totalAwaiting = 12;
  const employerMonthlyContrib = 42850.00;
  const employeeMonthlyContrib = 18420.00;

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    const newPlan: BenefitPlan = {
      id: `plan-${Date.now()}`,
      planName: newPlanName,
      provider: newPlanProvider,
      planType: newPlanType,
      planYear: '2026',
      coverageStart: '2026-01-01',
      coverageEnd: '2026-12-31',
      employeeCost: Number(newPlanEmployeeCost),
      employerContribution: Number(newPlanEmployerCost),
      payrollDeductionFrequency: 'Semi-Monthly',
      taxDesignation: newPlanTax,
      eligibilityRules: 'Full-time employees (30+ hrs/wk)',
      waitingPeriod: 'First of month following hire',
      dependentCoverage: true,
      enrollmentStatus: 'Open',
      documents: [{ title: 'Plan Benefit Guide (PDF)', url: '#', size: '1.2 MB' }],
      providerContact: `${newPlanProvider} Group Support`,
      notes: newPlanNotes,
      enrolledCount: 0,
    };

    setPlans([...plans, newPlan]);
    setShowAddPlanModal(false);
    setNewPlanName('');
    setNewPlanProvider('');
    setNewPlanNotes('');
    triggerAlert(`Created new benefit plan "${newPlan.planName}".`, 'success');
  };

  const handleEnrollEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    const plan = plans.find(p => p.id === enrollPlanId);
    if (!plan) return;

    const newEnrollment: EmployeeBenefitEnrollment = {
      id: `ENR-${Date.now()}`,
      employeeId: `EMP-${Math.floor(100 + Math.random() * 900)}`,
      employeeName: enrollEmployeeName,
      department: enrollDepartment,
      planId: plan.id,
      planName: plan.planName,
      planType: plan.planType,
      coverageTier: enrollTier,
      employeeCostPerPaycheck: plan.employeeCost,
      employerCostPerPaycheck: plan.employerContribution,
      effectiveDate: '2026-11-01',
      enrollmentStatus: 'Enrolled',
      beneficiaries: enrollBeneficiary || 'Spouse / Family',
      coveredDependentsCount: enrollTier === 'Family' ? 2 : enrollTier.includes('+') ? 1 : 0,
    };

    setEnrollments([...enrollments, newEnrollment]);
    setShowEnrollModal(false);
    setEnrollEmployeeName('');
    setEnrollBeneficiary('');
    triggerAlert(`Enrolled ${enrollEmployeeName} in ${plan.planName}. Connected to upcoming payroll deductions automatically.`, 'success');
  };

  const handleAddDependent = (e: React.FormEvent) => {
    e.preventDefault();
    const newDep: BenefitDependent = {
      id: `DEP-${Date.now()}`,
      employeeId: 'EMP-001',
      employeeName: depEmployeeName,
      name: depName,
      relationship: depRel,
      dob: depDob,
      ssnMasked: '•••-••-9921',
      coveredPlans: ['Anthem Blue Cross Gold Premier PPO 500'],
      documentVerified: true,
    };

    setDependents([...dependents, newDep]);
    setShowAddDependentModal(false);
    setDepName('');
    triggerAlert(`Added dependent ${depName} for ${depEmployeeName}. Verification marked active.`, 'success');
  };

  return (
    <div className="space-y-6 pb-20 select-none">
      {/* Top Notification */}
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
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Benefits Command Center</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold border border-blue-200">
              Plan Year 2026 Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Group healthcare policies, voluntary insurance, pre-tax retirement matching, and automated payroll deduction synchronization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Role Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setRoleView('admin')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                roleView === 'admin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Admin View
            </button>
            <button
              type="button"
              onClick={() => setRoleView('employee')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                roleView === 'employee' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Employee View (Self-Service)
            </button>
          </div>

          {roleView === 'admin' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEnrollModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">how_to_reg</span>
                <span>Enroll Member</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAddPlanModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
                <span>Add Benefit Plan</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Top Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-slate-400">Total Personnel</div>
          <div className="text-xl font-bold text-slate-900 mt-1">142</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Active workforce</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-blue-600">Benefits Eligible</div>
          <div className="text-xl font-bold text-slate-900 mt-1">{totalEligible}</div>
          <div className="text-[11px] text-blue-600 mt-0.5">30+ hours/week</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-emerald-700">Enrolled</div>
          <div className="text-xl font-bold text-emerald-700 mt-1">{totalEnrolled}</div>
          <div className="text-[11px] text-emerald-600 mt-0.5">91.3% participation</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-amber-700">Awaiting Action</div>
          <div className="text-xl font-bold text-amber-700 mt-1">{totalAwaiting}</div>
          <div className="text-[11px] text-amber-600 mt-0.5">In onboarding period</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-slate-500">Employer Monthly</div>
          <div className="text-xl font-bold text-slate-900 mt-1 font-mono">{formatMoney(employerMonthlyContrib)}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Company sponsored</div>
        </div>

        <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <div className="text-[10px] uppercase font-bold text-slate-500">Employee Monthly</div>
          <div className="text-xl font-bold text-slate-900 mt-1 font-mono">{formatMoney(employeeMonthlyContrib)}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Pre/Post-tax payroll</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
        {[
          { key: 'overview', label: 'Overview & Insights', icon: 'dashboard' },
          { key: 'plans', label: `Benefit Plans (${plans.length})`, icon: 'view_list' },
          { key: 'enrollment', label: `Employee Enrollment (${enrollments.length})`, icon: 'badge' },
          { key: 'eligibility', label: 'Eligibility & Rules', icon: 'rule' },
          { key: 'dependents', label: `Dependents (${dependents.length})`, icon: 'family_restroom' },
          { key: 'deductions', label: 'Deductions & Contributions', icon: 'payments' },
          { key: 'documents', label: 'Plan Documents', icon: 'description' },
          { key: 'events', label: 'Enrollment Events', icon: 'event' },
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

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Employee Self-Service Banner if in Employee View */}
          {roleView === 'employee' && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-wider text-slate-300 font-semibold">Self-Service Profile</div>
                  <h2 className="text-lg font-bold mt-0.5">Marcus Vance — Active Coverage Overview</h2>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                  Coverage Active
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 text-xs border-t border-slate-700/60">
                <div>
                  <span className="text-slate-400 block">Total Paycheck Deduction:</span>
                  <strong className="text-white text-sm font-mono">$668.00 / check</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Company Contribution:</span>
                  <strong className="text-emerald-400 text-sm font-mono">$1,016.00 / check</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Covered Dependents:</span>
                  <strong className="text-white">Sarah Vance (Spouse)</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Primary Care Plan:</span>
                  <strong className="text-white">Anthem Blue Cross Gold PPO</strong>
                </div>
              </div>
            </div>
          )}

          {/* Quick Plan Catalog Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Active Company Plan Offerings</h3>
              <button
                type="button"
                onClick={() => setActiveTab('plans')}
                className="text-xs text-blue-600 font-semibold hover:underline cursor-pointer"
              >
                View all {plans.length} plans →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.slice(0, 6).map(p => (
                <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-slate-300 transition-all">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] uppercase">
                      {p.planType}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      {p.taxDesignation}
                    </span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm mt-2 line-clamp-1">{p.planName}</h4>
                  <div className="text-[11px] text-slate-500">{p.provider}</div>

                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Employee Cost</span>
                      <strong className="text-slate-900 font-mono">{formatMoney(p.employeeCost)}</strong>
                      <span className="text-[10px] text-slate-500 block">per check</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase block">Company Pays</span>
                      <strong className="text-emerald-700 font-mono">{formatMoney(p.employerContribution)}</strong>
                      <span className="text-[10px] text-slate-500 block">per check</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-100">
                    <span>{p.enrolledCount} team members enrolled</span>
                    <button
                      type="button"
                      onClick={() => setSelectedPlanDetails(p)}
                      className="text-blue-600 font-semibold hover:underline cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payroll Deduction Frequency & Tax Treatment Note */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3 text-xs text-slate-600">
            <span className="material-symbols-outlined text-blue-600 text-[20px] shrink-0 mt-0.5">verified</span>
            <div>
              <strong className="text-slate-900 font-semibold block mb-0.5">
                Direct Payroll Engine Synchronization (Section 125 Cafeteria Compliance)
              </strong>
              Pre-tax deductions (Medical, Dental, Vision, HSA, 401k) automatically reduce taxable wages for Federal Income Tax (FIT), Social Security, and Medicare on semi-monthly pay runs. Post-tax benefits (STD/LTD, Voluntary Life) are withheld post-net pay without disturbing tax bases.
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PLANS LIST */}
      {activeTab === 'plans' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-600 text-[18px]">view_list</span>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Corporate Benefit Plan Inventory ({plans.length})
              </span>
            </div>
            {roleView === 'admin' && (
              <button
                type="button"
                onClick={() => setShowAddPlanModal(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                + New Plan
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                  <th className="py-2.5 px-4">Plan Name & Carrier</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Tax Status</th>
                  <th className="py-2.5 px-3 text-right">Employee / Check</th>
                  <th className="py-2.5 px-3 text-right">Employer / Check</th>
                  <th className="py-2.5 px-3">Enrolled</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {plans.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{p.planName}</div>
                      <div className="text-[11px] text-slate-500">{p.provider} • {p.planYear} Plan Year</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {p.planType}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded font-semibold text-[10px] ${
                        p.taxDesignation === 'Pre-Tax' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {p.taxDesignation}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-slate-800">
                      {formatMoney(p.employeeCost)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-700">
                      {formatMoney(p.employerContribution)}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">
                      {p.enrolledCount} enrolled
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {p.enrollmentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedPlanDetails(p)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: EMPLOYEE ENROLLMENT */}
      {activeTab === 'enrollment' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-600 text-[18px]">badge</span>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Active Employee Benefit Enrollments ({enrollments.length})
              </span>
            </div>
            {roleView === 'admin' && (
              <button
                type="button"
                onClick={() => setShowEnrollModal(true)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
              >
                + Enroll Employee
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                  <th className="py-2.5 px-4">Employee</th>
                  <th className="py-2.5 px-3">Plan Name</th>
                  <th className="py-2.5 px-3">Tier</th>
                  <th className="py-2.5 px-3 text-right">Cost / Paycheck</th>
                  <th className="py-2.5 px-3 text-right">Employer Match</th>
                  <th className="py-2.5 px-3">Effective Date</th>
                  <th className="py-2.5 px-3">Beneficiary</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enrollments.map(enr => (
                  <tr key={enr.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {enr.employeeName}
                      <span className="text-[11px] text-slate-500 font-normal block">{enr.department} • {enr.employeeId}</span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-800">{enr.planName}</div>
                      <span className="text-[10px] text-slate-500">{enr.planType}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {enr.coverageTier}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                      {formatMoney(enr.employeeCostPerPaycheck)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-700">
                      {formatMoney(enr.employerCostPerPaycheck)}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-600">{enr.effectiveDate}</td>
                    <td className="py-3 px-3 text-slate-600 truncate max-w-[150px]">{enr.beneficiaries || 'None recorded'}</td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {enr.enrollmentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: DEPENDENTS */}
      {activeTab === 'dependents' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-600 text-[18px]">family_restroom</span>
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Covered Dependents & Beneficiaries ({dependents.length})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAddDependentModal(true)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              + Add Dependent
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                  <th className="py-2.5 px-4">Dependent Name</th>
                  <th className="py-2.5 px-3">Relationship</th>
                  <th className="py-2.5 px-3">Primary Employee</th>
                  <th className="py-2.5 px-3">Date of Birth</th>
                  <th className="py-2.5 px-3">SSN</th>
                  <th className="py-2.5 px-4">Covered Plans</th>
                  <th className="py-2.5 px-3 text-center">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dependents.map(d => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{d.name}</td>
                    <td className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                        {d.relationship}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-700 font-semibold">{d.employeeName}</td>
                    <td className="py-3 px-3 font-mono text-slate-600">{d.dob}</td>
                    <td className="py-3 px-3 font-mono text-slate-500">{d.ssnMasked}</td>
                    <td className="py-3 px-4 text-slate-700">
                      {d.coveredPlans.join(', ')}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        ✓ Verified
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: DEDUCTIONS & CONTRIBUTIONS */}
      {activeTab === 'deductions' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Total Monthly Benefits Cost Breakdown</h3>
            <p className="text-xs text-slate-500">
              Analysis of company vs employee cost share across health, retirement, and supplemental benefits.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] uppercase font-bold text-slate-400">Total Premium Spend</div>
                <div className="text-2xl font-bold text-slate-900 font-mono mt-1">$61,270.00</div>
                <div className="text-xs text-slate-500 mt-1">100% of all plan lines</div>
              </div>
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200">
                <div className="text-[11px] uppercase font-bold text-emerald-700">Company Contribution (69.9%)</div>
                <div className="text-2xl font-bold text-emerald-800 font-mono mt-1">{formatMoney(employerMonthlyContrib)}</div>
                <div className="text-xs text-emerald-700 mt-1">Budgeted employer benefit load</div>
              </div>
              <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200">
                <div className="text-[11px] uppercase font-bold text-blue-700">Employee Payroll Withholding (30.1%)</div>
                <div className="text-2xl font-bold text-blue-800 font-mono mt-1">{formatMoney(employeeMonthlyContrib)}</div>
                <div className="text-xs text-blue-700 mt-1">Direct from semi-monthly stubs</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: ELIGIBILITY, DOCUMENTS, EVENTS */}
      {(activeTab === 'eligibility' || activeTab === 'documents' || activeTab === 'events') && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-700">
              {activeTab === 'eligibility' ? 'rule' : activeTab === 'documents' ? 'description' : 'event'}
            </span>
            <h3 className="font-bold text-base text-slate-900 capitalize">{activeTab} Center</h3>
          </div>
          <p className="text-xs text-slate-500">
            {activeTab === 'eligibility' && 'Federal ACA affordability, 30+ hour look-back measurement, and qualifying event waiting period thresholds.'}
            {activeTab === 'documents' && 'Summary of Benefits and Coverage (SBC), carrier contracts, and annual ERISA notices.'}
            {activeTab === 'events' && 'Open enrollment calendar, new hire 30-day windows, and qualifying life event (QLE) change audits.'}
          </p>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2">
            <div className="font-semibold text-slate-900">Current System Status:</div>
            <div>• Open Enrollment: <strong>Closed (Next: Nov 1 - Nov 30, 2026 for 2027 plan year)</strong></div>
            <div>• Active Special Enrollment Windows: <strong>2 Qualifying Life Events pending documentation review</strong></div>
            <div>• ACA Minimum Value & Affordability Test: <strong>Pass (Employee contribution = 7.1% of lowest wage)</strong></div>
          </div>
        </div>
      )}

      {/* MODAL: ADD BENEFIT PLAN */}
      {showAddPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-700">medical_services</span>
                <h3 className="font-bold text-base text-slate-900">Create Benefit Plan Offering</h3>
              </div>
              <button onClick={() => setShowAddPlanModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Plan Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Guardian Dental Platinum PPO"
                  value={newPlanName}
                  onChange={(e) => setNewPlanName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Provider / Insurance Carrier *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Guardian Life"
                    value={newPlanProvider}
                    onChange={(e) => setNewPlanProvider(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Plan Type *</label>
                  <select
                    value={newPlanType}
                    onChange={(e) => setNewPlanType(e.target.value as BenefitPlanType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                  >
                    <option value="Medical">Medical</option>
                    <option value="Dental">Dental</option>
                    <option value="Vision">Vision</option>
                    <option value="Life Insurance">Life Insurance</option>
                    <option value="Disability">Disability</option>
                    <option value="Retirement / 401(k)">Retirement / 401(k)</option>
                    <option value="HSA">HSA</option>
                    <option value="FSA">FSA</option>
                    <option value="Employee Assistance Program">Employee Assistance Program</option>
                    <option value="Supplemental Benefits">Supplemental Benefits</option>
                    <option value="Custom Benefit">Custom Benefit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Employee Cost / Check ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newPlanEmployeeCost}
                    onChange={(e) => setNewPlanEmployeeCost(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-slate-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Employer Contrib / Check ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newPlanEmployerCost}
                    onChange={(e) => setNewPlanEmployerCost(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tax Designation *</label>
                <select
                  value={newPlanTax}
                  onChange={(e) => setNewPlanTax(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                >
                  <option value="Pre-Tax">Pre-Tax (Section 125 Exempt from FIT/FICA)</option>
                  <option value="Post-Tax">Post-Tax (Taxed earnings deduction)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Coverage Notes & Co-pays</label>
                <textarea
                  rows={2}
                  placeholder="Deductible, co-insurance, out-of-pocket max details..."
                  value={newPlanNotes}
                  onChange={(e) => setNewPlanNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddPlanModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Create Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ENROLL EMPLOYEE */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-700">how_to_reg</span>
                <h3 className="font-bold text-base text-slate-900">Enroll Employee in Plan</h3>
              </div>
              <button onClick={() => setShowEnrollModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleEnrollEmployee} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Employee Legal Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jordan Miller"
                  value={enrollEmployeeName}
                  onChange={(e) => setEnrollEmployeeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Benefit Plan *</label>
                <select
                  value={enrollPlanId}
                  onChange={(e) => setEnrollPlanId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                >
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>{p.planName} ({formatMoney(p.employeeCost)}/chk)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Coverage Tier *</label>
                <select
                  value={enrollTier}
                  onChange={(e) => setEnrollTier(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                >
                  <option value="Employee Only">Employee Only</option>
                  <option value="Employee + Spouse">Employee + Spouse</option>
                  <option value="Employee + Child(ren)">Employee + Child(ren)</option>
                  <option value="Family">Family (Spouse + Dependents)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Designated Beneficiary</label>
                <input
                  type="text"
                  placeholder="e.g. Sarah Miller (Spouse - 100%)"
                  value={enrollBeneficiary}
                  onChange={(e) => setEnrollBeneficiary(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Confirm Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD DEPENDENT */}
      {showAddDependentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-700">family_restroom</span>
                <h3 className="font-bold text-base text-slate-900">Add Dependent</h3>
              </div>
              <button onClick={() => setShowAddDependentModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleAddDependent} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Primary Employee</label>
                <input
                  type="text"
                  required
                  value={depEmployeeName}
                  onChange={(e) => setDepEmployeeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dependent Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Emma Vance"
                  value={depName}
                  onChange={(e) => setDepName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Relationship *</label>
                  <select
                    value={depRel}
                    onChange={(e) => setDepRel(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none"
                  >
                    <option value="Spouse">Spouse</option>
                    <option value="Child">Child</option>
                    <option value="Domestic Partner">Domestic Partner</option>
                    <option value="Other">Other Legal Dependent</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={depDob}
                    onChange={(e) => setDepDob(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddDependentModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Save Dependent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PLAN DETAIL DIALOG */}
      {selectedPlanDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">{selectedPlanDetails.planName}</h3>
                <span className="text-xs text-slate-500">{selectedPlanDetails.provider} • {selectedPlanDetails.planType}</span>
              </div>
              <button onClick={() => setSelectedPlanDetails(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Employee Cost</span>
                  <strong className="text-base font-mono text-slate-900">{formatMoney(selectedPlanDetails.employeeCost)}</strong>
                  <span className="text-[10px] text-slate-500 block">per pay period</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Employer Contribution</span>
                  <strong className="text-base font-mono text-emerald-700">{formatMoney(selectedPlanDetails.employerContribution)}</strong>
                  <span className="text-[10px] text-slate-500 block">per pay period</span>
                </div>
              </div>

              <div className="p-3 border rounded-lg space-y-1.5">
                <div className="text-[11px] text-slate-500">Tax Treatment: <strong className="text-slate-800">{selectedPlanDetails.taxDesignation}</strong></div>
                <div className="text-[11px] text-slate-500">Waiting Period: <strong className="text-slate-800">{selectedPlanDetails.waitingPeriod}</strong></div>
                <div className="text-[11px] text-slate-500">Eligibility: <strong className="text-slate-800">{selectedPlanDetails.eligibilityRules}</strong></div>
                <div className="text-[11px] text-slate-500">Carrier Contact: <strong className="text-slate-800">{selectedPlanDetails.providerContact}</strong></div>
                {selectedPlanDetails.notes && (
                  <div className="pt-2 border-t text-slate-700 italic">
                    {selectedPlanDetails.notes}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedPlanDetails(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer hover:bg-black"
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
