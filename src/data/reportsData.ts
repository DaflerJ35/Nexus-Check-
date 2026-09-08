import { ReportItemMeta } from '../types';

export const ALL_REPORTS_CATALOG: ReportItemMeta[] = [
  // 1. PAYROLL
  {
    id: 'rep-payroll-summary',
    title: 'Payroll Summary',
    category: 'Payroll',
    description: 'High-level totals of gross pay, federal/state tax withholdings, employer taxes, benefit deductions, and net disbursements for any selected period.',
    isFavorite: true,
    lastGenerated: '2026-10-20',
    tags: ['Gross-to-Net', 'Executive', 'Cycle Total'],
  },
  {
    id: 'rep-payroll-register',
    title: 'Payroll Register',
    category: 'Payroll',
    description: 'Detailed payroll results for every employee included in the selected payroll period, showing regular/overtime hours, all deduction line items, and payment method.',
    isFavorite: true,
    lastGenerated: '2026-10-20',
    tags: ['Audit', 'Line Items', 'Per-Employee'],
  },
  {
    id: 'rep-employee-earnings',
    title: 'Employee Earnings',
    category: 'Payroll',
    description: 'Comprehensive earnings breakdown showing base salary, hourly compensation, commissions, overtime, stipends, and bonuses.',
    tags: ['Compensation', 'Wages'],
  },
  {
    id: 'rep-employee-pay-history',
    title: 'Employee Pay History',
    category: 'Payroll',
    description: 'Historical longitudinal pay statement ledger for individual or grouped personnel across quarters and fiscal years.',
    tags: ['Historical', 'Paystubs'],
  },
  {
    id: 'rep-gross-to-net',
    title: 'Gross-to-Net',
    category: 'Payroll',
    description: 'Step-by-step mathematical reconciliation from gross earnings through pre-tax deductions, statutory taxes, post-tax deductions, to final net pay.',
    isFavorite: true,
    tags: ['Reconciliation', 'Net Pay'],
  },
  {
    id: 'rep-department-payroll',
    title: 'Department Payroll',
    category: 'Payroll',
    description: 'Workforce cost allocation subtotaled by corporate business unit, department, and cost center code for budgetary tracking.',
    tags: ['Cost Centers', 'Finance'],
  },
  {
    id: 'rep-overtime-report',
    title: 'Overtime Report',
    category: 'Payroll',
    description: 'Detailed analysis of regular 1.5x overtime and 2.0x double-time hours incurred, flagged outliers, and associated financial premium expenses.',
    tags: ['Overtime', 'FLSA Compliance'],
  },
  {
    id: 'rep-hours-worked',
    title: 'Hours Worked',
    category: 'Payroll',
    description: 'Total regular, non-worked paid leave, and overtime hours tabulated across employee classifications and job stations.',
    tags: ['Timekeeping', 'Hours'],
  },
  {
    id: 'rep-payroll-journal',
    title: 'Payroll Journal',
    category: 'Payroll',
    description: 'Standard double-entry accounting journal vouchers formatting debits and credits ready for general ledger export.',
    isFavorite: true,
    tags: ['General Ledger', 'Accounting Entry'],
  },
  {
    id: 'rep-direct-deposit-summary',
    title: 'Direct Deposit Summary',
    category: 'Payroll',
    description: 'NACHA ACH origination batch summary detailing employee account numbers, bank routing transit numbers, and cleared direct deposit amounts.',
    tags: ['Banking', 'ACH Rails'],
  },
  {
    id: 'rep-check-register',
    title: 'Check Register',
    category: 'Payroll',
    description: 'Numerical log of all physical MICR paper checks disbursed, including check numbers, payee legal names, issue dates, clearing statuses, and re-issue logs.',
    isFavorite: true,
    tags: ['Physical Checks', 'MICR'],
  },
  {
    id: 'rep-employer-payroll-cost',
    title: 'Employer Payroll Cost',
    category: 'Payroll',
    description: 'Total cost of employment beyond employee net pay, incorporating employer FICA, FUTA, state unemployment, workers comp, and 401(k) matching.',
    tags: ['True Cost', 'Overhead'],
  },

  // 2. EMPLOYEES
  {
    id: 'rep-employee-master',
    title: 'Employee Master List',
    category: 'Employees',
    description: 'Complete census roster of all active, on-leave, and terminated personnel with hire dates, job titles, departments, work states, and salary rates.',
    tags: ['Census', 'HR Master'],
  },
  {
    id: 'rep-headcount',
    title: 'Headcount & Turnover Analysis',
    category: 'Employees',
    description: 'Workforce composition trends, monthly new additions, voluntary/involuntary departures, and annualized retention percentages.',
    tags: ['Headcount', 'Retention'],
  },

  // 3. TAXES
  {
    id: 'rep-tax-liability',
    title: 'Tax Liability',
    category: 'Taxes',
    description: 'Summary of accumulated federal, state, and local employer and employee payroll tax obligations for the current remittance period.',
    isFavorite: true,
    tags: ['EFTPS', 'Escrow', 'Liabilities'],
  },
  {
    id: 'rep-tax-payment-history',
    title: 'Tax Payment History',
    category: 'Taxes',
    description: 'Chronological record of all EFTPS, state treasury, and local tax agency electronic payments with bank trace confirmation codes.',
    tags: ['Deposits', 'Trace Codes'],
  },
  {
    id: 'rep-federal-tax-summary',
    title: 'Federal Tax Summary',
    category: 'Taxes',
    description: 'Itemized Form 941 worksheet displaying employee federal income tax withholding, employer/employee OASDI, Medicare, and FUTA amounts.',
    tags: ['Form 941', 'IRS'],
  },
  {
    id: 'rep-state-tax-summary',
    title: 'State Tax Summary',
    category: 'Taxes',
    description: 'Multistate payroll tax report detailing state income tax withholding (SIT), state unemployment (SUI), and mandatory disability/paid leave funds.',
    tags: ['Multistate', 'SIT', 'SUI'],
  },

  // 4. DEDUCTIONS
  {
    id: 'rep-deduction-summary',
    title: 'Deduction Summary',
    category: 'Deductions',
    description: 'Comprehensive listing of all voluntary and involuntary deductions taken from employee gross pay during the selected period.',
    tags: ['Deductions', 'Withholdings'],
  },
  {
    id: 'rep-benefit-deduction-summary',
    title: 'Benefit Deduction Summary',
    category: 'Deductions',
    description: 'Breakdown of employee pre-tax and post-tax contributions for medical, dental, vision, HSA, FSA, disability, and group life plans.',
    tags: ['Benefits', 'Pre-Tax'],
  },
  {
    id: 'rep-garnishment-summary',
    title: 'Garnishment Summary',
    category: 'Deductions',
    description: 'Court-ordered child support, tax levies, and creditor garnishment withholdings with agency remit addresses and case identification numbers.',
    tags: ['Garnishments', 'Court Orders'],
  },

  // 5. TIME & LEAVE
  {
    id: 'rep-pto-leave-balances',
    title: 'PTO / Leave Balances',
    category: 'Time & Leave',
    description: 'Accrual status report displaying available, accrued YTD, used YTD, and scheduled PTO, vacation, and sick hours for all eligible personnel.',
    isFavorite: true,
    tags: ['PTO', 'Sick Leave', 'Balances'],
  },
  {
    id: 'rep-pto-liability',
    title: 'PTO Liability',
    category: 'Time & Leave',
    description: 'Financial liability calculation representing the cash value of accrued, unused paid time off owed to employees based on their current hourly pay rates.',
    tags: ['Accrued Liability', 'Balance Sheet'],
  },

  // 6. ACCOUNTING
  {
    id: 'rep-general-ledger-journal',
    title: 'Payroll Journal Entry',
    category: 'Accounting',
    description: 'Formatted debit and credit journal vouchers showing wage expense, tax liability accruals, and cash disbursements ready for QuickBooks, NetSuite, or Xero.',
    isFavorite: true,
    tags: ['General Ledger', 'Vouchers'],
  },

  // 7. YEAR-END
  {
    id: 'rep-workers-comp',
    title: "Workers' Compensation Wage Report",
    category: 'Year-End',
    description: 'Gross payroll classified by workers compensation code and risk hazard categories for annual insurance carrier policy audits.',
    tags: ['Insurance Audit', 'Classification'],
  },
  {
    id: 'rep-w2-summary',
    title: 'W-2 Summary',
    category: 'Year-End',
    description: 'Annual transmittal audit comparing Box 1 taxable wages, Box 2 federal withholding, Box 3 Social Security wages, Box 5 Medicare, and state boxes.',
    isFavorite: true,
    tags: ['W-2 Box Reconciliation', 'SSA'],
  },
  {
    id: 'rep-year-end-payroll-summary',
    title: 'Year-End Payroll Summary',
    category: 'Year-End',
    description: 'Full fiscal year cumulative summary of all payroll runs, total gross disbursements, benefits contributions, and tax distributions across all jurisdictions.',
    tags: ['Fiscal Year', 'Annual Totals'],
  }
];
