import React, { useState, useMemo } from 'react';
import { ReportCategory, ReportItemMeta } from '../types';
import { ALL_REPORTS_CATALOG } from '../data/reportsData';
import { INITIAL_EMPLOYEES } from '../data/mockData';

export const PayrollReportsScreen: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReport, setSelectedReport] = useState<ReportItemMeta>(ALL_REPORTS_CATALOG[0]);
  const [dateRangePreset, setDateRangePreset] = useState('Current Payroll');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [viewMode, setViewMode] = useState<'catalog' | 'preview'>('preview');

  // Favorites tracking
  const [favoriteIds, setFavoriteIds] = useState<string[]>(
    ALL_REPORTS_CATALOG.filter(r => r.isFavorite).map(r => r.id)
  );

  const toggleFavorite = (id: string) => {
    setFavoriteIds(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const filteredCatalog = useMemo(() => {
    return ALL_REPORTS_CATALOG.filter(r => {
      if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches = 
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.tags.some(t => t.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  // Generate dynamic preview rows based on selected report
  const previewData = useMemo(() => {
    return INITIAL_EMPLOYEES.filter(emp => {
      if (departmentFilter !== 'All' && emp.department !== departmentFilter) return false;
      return true;
    }).map(emp => {
      const gross = emp.grossPay || (emp.salaryAnnual ? emp.salaryAnnual / 26 : 3500);
      const fit = emp.taxes ? emp.taxes * 0.65 : gross * 0.16;
      const ss = gross * 0.062;
      const med = gross * 0.0145;
      const benefits = emp.deductions || 145.00;
      const totalTaxes = fit + ss + med;
      const net = emp.netPay || (gross - totalTaxes - benefits);

      return {
        id: emp.id,
        name: emp.name,
        department: emp.department,
        jobTitle: emp.role,
        payType: emp.type,
        hoursWorked: emp.regularHours || 80,
        grossPay: gross,
        fedTax: fit,
        socialSecurity: ss,
        medicare: med,
        benefitDeductions: benefits,
        netPay: net,
        checkNumber: emp.paymentMethod === 'Paper Check' || emp.id === 'EMP-4091' ? '004829' : 'Direct Deposit',
        ptoBalanceHours: 112,
      };
    });
  }, [departmentFilter]);

  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(val);
  };

  const handleDownloadCsv = () => {
    const headers = ['Employee ID', 'Name', 'Department', 'Job Title', 'Pay Type', 'Hours', 'Gross Pay', 'Fed Tax', 'SS Tax', 'Medicare', 'Benefits', 'Net Pay', 'Payment Method'];
    const rows = previewData.map(r => [
      r.id,
      `"${r.name}"`,
      `"${r.department}"`,
      `"${r.jobTitle}"`,
      r.payType,
      r.hoursWorked,
      r.grossPay.toFixed(2),
      r.fedTax.toFixed(2),
      r.socialSecurity.toFixed(2),
      r.medicare.toFixed(2),
      r.benefitDeductions.toFixed(2),
      r.netPay.toFixed(2),
      `"${r.checkNumber}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${selectedReport.id}-${dateRangePreset.replace(/\s+/g, '-').toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-20 select-none">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Payroll Reports Command Center</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold border border-slate-200">
              24 Business Reports
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Plain-English executive summaries, compliance registers, general ledger journals, and printable audit sheets.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Report Preview
            </button>
            <button
              type="button"
              onClick={() => setViewMode('catalog')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'catalog' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Full Catalog ({ALL_REPORTS_CATALOG.length})
            </button>
          </div>
          <button
            type="button"
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">download</span>
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">print</span>
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Date Range & Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-slate-700">Period:</span>
          {[
            'Current Payroll',
            'Last Payroll',
            'This Month',
            'Last Month',
            'This Quarter',
            'Last Quarter',
            'Year to Date',
            'Last Year',
          ].map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setDateRangePreset(p)}
              className={`px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                dateRangePreset === p
                  ? 'border-slate-900 bg-slate-900 text-white font-semibold'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium cursor-pointer"
          >
            <option value="All">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Product">Product</option>
            <option value="Operations">Operations</option>
            <option value="Sales">Sales</option>
            <option value="Mechanical Tooling">Mechanical Tooling</option>
          </select>
        </div>
      </div>

      {/* Report Categories Strip */}
      <div className="border-b border-slate-200 flex items-center gap-2 overflow-x-auto text-xs font-semibold">
        {[
          'All',
          'Payroll',
          'Employees',
          'Taxes',
          'Deductions',
          'Time & Leave',
          'Accounting',
          'Year-End',
        ].map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat as any)}
            className={`px-3.5 py-2.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              selectedCategory === cat
                ? 'border-slate-900 text-slate-900 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* VIEW MODE: CATALOG CARDS */}
      {viewMode === 'catalog' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-slate-400">search</span>
            <input
              type="text"
              placeholder="Search reports by title, keywords, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white rounded-xl border border-slate-200 focus:outline-none focus:border-slate-400 shadow-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredCatalog.map(rep => {
              const isFav = favoriteIds.includes(rep.id);
              return (
                <div
                  key={rep.id}
                  onClick={() => {
                    setSelectedReport(rep);
                    setViewMode('preview');
                  }}
                  className={`p-4 rounded-xl border bg-white shadow-xs hover:border-slate-400 transition-all cursor-pointer flex flex-col justify-between ${
                    selectedReport.id === rep.id ? 'ring-2 ring-slate-900 border-transparent' : 'border-slate-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px] uppercase">
                        {rep.category}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(rep.id);
                        }}
                        className={`cursor-pointer ${isFav ? 'text-amber-500' : 'text-slate-300 hover:text-slate-500'}`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {isFav ? 'star' : 'star_border'}
                        </span>
                      </button>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm mt-2">{rep.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-3">
                      {rep.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <div className="flex items-center gap-1">
                      {rep.tags.map(t => (
                        <span key={t} className="px-1.5 py-0.5 bg-slate-50 rounded text-[10px] text-slate-500 font-mono">
                          {t}
                        </span>
                      ))}
                    </div>
                    <span className="text-blue-600 font-semibold hover:underline">Launch →</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW MODE: REPORT PREVIEW & DATA TABLE */}
      {viewMode === 'preview' && (
        <div className="space-y-4">
          {/* Active Report Header Card */}
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px] uppercase">
                    {selectedReport.category}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">{selectedReport.title}</h2>
                </div>
                <p className="text-xs text-slate-600 mt-1 max-w-3xl leading-relaxed">
                  {selectedReport.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={selectedReport.id}
                  onChange={(e) => {
                    const found = ALL_REPORTS_CATALOG.find(r => r.id === e.target.value);
                    if (found) setSelectedReport(found);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  {ALL_REPORTS_CATALOG.map(r => (
                    <option key={r.id} value={r.id}>{r.title} ({r.category})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Summary Metrics for this report */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Gross Earnings</span>
                <strong className="text-base font-mono text-slate-900">
                  {formatMoney(previewData.reduce((s, r) => s + r.grossPay, 0))}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Federal & FICA Tax</span>
                <strong className="text-base font-mono text-slate-900">
                  {formatMoney(previewData.reduce((s, r) => s + r.fedTax + r.socialSecurity + r.medicare, 0))}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Benefits Withheld</span>
                <strong className="text-base font-mono text-slate-900">
                  {formatMoney(previewData.reduce((s, r) => s + r.benefitDeductions, 0))}
                </strong>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Net Pay Disbursed</span>
                <strong className="text-base font-mono text-emerald-700">
                  {formatMoney(previewData.reduce((s, r) => s + r.netPay, 0))}
                </strong>
              </div>
            </div>
          </div>

          {/* Interactive Data Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 uppercase tracking-wider">
                Records ({previewData.length} Personnel) — Period: {dateRangePreset}
              </span>
              <span className="text-slate-500 font-mono">Format: Double-Audited Ledger</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                    <th className="py-2.5 px-4">Employee</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3 text-right">Hours</th>
                    <th className="py-2.5 px-3 text-right">Gross Pay</th>
                    <th className="py-2.5 px-3 text-right">Fed Tax (FIT)</th>
                    <th className="py-2.5 px-3 text-right">Social Security</th>
                    <th className="py-2.5 px-3 text-right">Medicare</th>
                    <th className="py-2.5 px-3 text-right">Benefits</th>
                    <th className="py-2.5 px-4 text-right">Net Pay</th>
                    <th className="py-2.5 px-3">Disbursement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewData.map(row => (
                    <tr key={row.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {row.name}
                        <span className="text-[10px] text-slate-400 font-normal font-mono block">{row.id}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{row.department}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">{row.hoursWorked}</td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{formatMoney(row.grossPay)}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">{formatMoney(row.fedTax)}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">{formatMoney(row.socialSecurity)}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">{formatMoney(row.medicare)}</td>
                      <td className="py-3 px-3 text-right font-mono text-slate-700">{formatMoney(row.benefitDeductions)}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">{formatMoney(row.netPay)}</td>
                      <td className="py-3 px-3 font-mono text-slate-600 text-[11px] whitespace-nowrap">
                        {row.checkNumber.startsWith('00') ? (
                          <span className="text-indigo-700 font-semibold">Check #{row.checkNumber}</span>
                        ) : (
                          <span>ACH Direct Deposit</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
