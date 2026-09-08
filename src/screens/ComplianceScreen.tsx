import React, { useState } from 'react';
import { StateTaxRule } from '../types';

interface ComplianceScreenProps {
  stateRules: StateTaxRule[];
  onUpdateStateStatus?: (stateCode: string, newStatus: StateTaxRule['status']) => void;
}

export const ComplianceScreen: React.FC<ComplianceScreenProps> = ({ stateRules }) => {
  const [selectedStateCode, setSelectedStateCode] = useState<string>('CA');
  const [simSalary, setSimSalary] = useState<number>(145000);
  const [simState, setSimState] = useState<string>('CA');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const activeRule = stateRules.find((r) => r.stateCode === selectedStateCode) || stateRules[0];

  // Tax Simulator Calculations
  const calculateSimTaxes = () => {
    const gross = simSalary;
    let sitRate = 0.05; // default estimate
    let localRate = 0.0;
    let suiBase = 7000;
    let suiRate = 0.034;

    if (simState === 'CA') {
      sitRate = 0.082; // average progressive CA
      suiBase = 7000;
      suiRate = 0.034;
      localRate = 0.009; // SF / SDI
    } else if (simState === 'NY') {
      sitRate = 0.063;
      suiBase = 12500;
      suiRate = 0.041;
      localRate = 0.038; // NYC local tax
    } else if (simState === 'TX' || simState === 'FL') {
      sitRate = 0.0;
      suiBase = 9000;
      suiRate = 0.018;
      localRate = 0.0;
    } else if (simState === 'WA') {
      sitRate = 0.0;
      suiBase = 67600;
      suiRate = 0.0185;
      localRate = 0.0058; // WA Cares & PFML
    } else if (simState === 'IL') {
      sitRate = 0.0495;
      suiBase = 13590;
      suiRate = 0.0395;
      localRate = 0.0;
    } else if (simState === 'MA') {
      sitRate = 0.05;
      suiBase = 15000;
      suiRate = 0.0312;
      localRate = 0.0068; // PFML
    } else if (simState === 'CO') {
      sitRate = 0.044;
      suiBase = 20400;
      suiRate = 0.024;
      localRate = 0.0045; // FAMLI
    }

    const annualSIT = gross * sitRate;
    const annualLocal = gross * localRate;
    const annualSUI = Math.min(gross, suiBase) * suiRate;
    const federalFICA = gross * 0.0765;
    const estimatedNetAnnual = gross - (annualSIT + annualLocal + federalFICA);

    return {
      annualSIT,
      annualLocal,
      annualSUI,
      federalFICA,
      estimatedNetAnnual,
      monthlyWithholding: (annualSIT + annualLocal + federalFICA) / 12,
    };
  };

  const simResult = calculateSimTaxes();

  const handleExportPacket = (type: string) => {
    setExportNotice(`Generated signed ${type} for jurisdiction ${selectedStateCode}. Ready for IRS/State Department of Revenue e-file.`);
    setTimeout(() => setExportNotice(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner Notice */}
      {exportNotice && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800 shadow-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-emerald-600">verified</span>
            <span className="font-semibold">{exportNotice}</span>
          </div>
          <button onClick={() => setExportNotice(null)} className="text-emerald-600 hover:text-emerald-900 cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Multi-State Compliance & Tax Engine</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Autonomous nexus tracking, reciprocity management, and withholding rules across 38 jurisdictions.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExportPacket('Consolidated Form 941/940 Tax Package')}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-slate-500">file_download</span>
            <span>Download Form 941 Archive</span>
          </button>
          <button
            onClick={() => handleExportPacket(`Quarterly ${activeRule.stateCode} Filing Packet`)}
            className="flex items-center gap-2 rounded-lg bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container px-4 py-2 font-title-sm text-title-sm shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>Export {activeRule.stateCode} Quarterly Packet</span>
          </button>
        </div>
      </div>

      {/* State Selector Quick Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {stateRules.map((rule) => {
          const isSelected = rule.stateCode === selectedStateCode;
          return (
            <button
              key={rule.stateCode}
              id={`state-card-${rule.stateCode}`}
              onClick={() => {
                setSelectedStateCode(rule.stateCode);
                setSimState(rule.stateCode);
              }}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/80 text-blue-950 shadow-xs ring-1 ring-blue-600/30'
                  : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-base font-bold font-mono ${isSelected ? 'text-blue-900' : 'text-slate-900'}`}>{rule.stateCode}</span>
                <span
                  className={`h-2 w-2 rounded-full ${
                    rule.status === 'Compliant'
                      ? 'bg-emerald-500'
                      : rule.status === 'Review Required'
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                />
              </div>
              <p className={`text-[11px] font-medium mt-1 truncate ${isSelected ? 'text-blue-900 font-semibold' : 'text-slate-600'}`}>
                {rule.stateName}
              </p>
              <p className={`text-[10px] mt-0.5 font-mono ${isSelected ? 'text-blue-700' : 'text-slate-400'}`}>
                {rule.employeeCount} team
              </p>
            </button>
          );
        })}
      </div>

      {/* Main State Details & Live Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Active State Deep Dive */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Jurisdiction Overview */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 pb-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 font-bold font-mono text-white text-lg shadow-xs">
                  {activeRule.stateCode}
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg font-bold text-slate-900">{activeRule.stateName}</h3>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                        activeRule.status === 'Compliant'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {activeRule.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Nexus Type: <span className="font-semibold text-slate-800">{activeRule.nexusType}</span> • {activeRule.employeeCount} active team members
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Est. Monthly State Liability</p>
                <p className="text-2xl font-bold text-slate-900 font-mono mt-0.5">
                  ${activeRule.totalLiabilityMonth.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            {/* Rule Matrices */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-5 border-b border-slate-200 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                  <span className="material-symbols-outlined text-[16px] text-blue-600">price_change</span>
                  <span>State Income Tax (SIT) Withholding</span>
                </div>
                <p className="text-slate-900 font-mono text-xs bg-white p-2.5 rounded-lg border border-slate-200">
                  {activeRule.withholdingRate}
                </p>
                <p className="text-[11px] text-slate-500">
                  Calculated against state-specific W-4 withholding allowances and brackets.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-bold text-xs">
                  <span className="material-symbols-outlined text-[16px] text-blue-600">account_tree</span>
                  <span>State Unemployment Insurance (SUI)</span>
                </div>
                <p className="text-slate-900 font-mono text-xs bg-white p-2.5 rounded-lg border border-slate-200">
                  {activeRule.suiRate}
                </p>
                <p className="text-[11px] text-slate-500">
                  Employer non-withholding tax liability, capped once per employee annual threshold.
                </p>
              </div>
            </div>

            {/* Reciprocity & Local Rules */}
            <div className="pt-5 space-y-3.5 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-700 text-[11px]">Reciprocity Agreements</p>
                  <p className="text-slate-600 text-xs mt-0.5">
                    {activeRule.reciprocityWith.join(', ')}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-semibold text-slate-700 text-[11px]">Upcoming Regulatory Deadline</p>
                  <p className="text-emerald-600 font-bold font-mono text-xs mt-0.5">{activeRule.nextFilingDate}</p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-start gap-3">
                <span className="material-symbols-outlined text-blue-600 text-[18px]">info</span>
                <div>
                  <p className="font-bold text-slate-900 text-xs">Nexus Maintenance Note</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {activeRule.localTaxesActive
                      ? 'Local municipal taxes (city earned income / transit / PFML) are actively deducted and remitted directly.'
                      : 'No mandatory municipal local earned income surtaxes in this jurisdiction.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Reciprocity Quick Overview Grid */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-0.5">
              Reciprocal State Withholding Matrix
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Automated credit for resident vs. non-resident workplace assignments.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px]">
                    <th className="pb-3">Primary State</th>
                    <th className="pb-3">Reciprocal Partners</th>
                    <th className="pb-3">Certificate Required</th>
                    <th className="pb-3 text-right">Tax Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50/60">
                    <td className="py-3 font-semibold text-slate-900">Illinois (IL)</td>
                    <td className="py-3 text-slate-600">Iowa, Kentucky, Michigan, Wisconsin</td>
                    <td className="py-3 text-blue-700 font-mono">Form IL-W-5-NR</td>
                    <td className="py-3 text-right font-semibold text-emerald-600 text-[10px]">Exempt at source</td>
                  </tr>
                  <tr className="hover:bg-slate-50/60">
                    <td className="py-3 font-semibold text-slate-900">New York (NY)</td>
                    <td className="py-3 text-slate-600">NJ, CT (Convenience of Employer)</td>
                    <td className="py-3 text-blue-700 font-mono">IT-2104.1</td>
                    <td className="py-3 text-right font-semibold text-amber-600 text-[10px]">NY source unless bona fide</td>
                  </tr>
                  <tr className="hover:bg-slate-50/60">
                    <td className="py-3 font-semibold text-slate-900">California (CA)</td>
                    <td className="py-3 text-slate-600">No reciprocity (Credit system)</td>
                    <td className="py-3 text-blue-700 font-mono">DE 4</td>
                    <td className="py-3 text-right font-semibold text-slate-500 text-[10px]">Schedule S credit</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Col: Interactive Multi-State Tax Simulator */}
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined text-blue-600 text-[20px]">calculate</span>
              <h3 className="text-base font-bold text-slate-900">Live Tax Simulator</h3>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Simulate real-time employee withholding and employer SUI burden across any registered state.
            </p>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 text-[11px] mb-1.5">State Jurisdiction</label>
                <select
                  value={simState}
                  onChange={(e) => setSimState(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-slate-900 font-medium focus:bg-white focus:border-blue-600 focus:outline-hidden cursor-pointer"
                >
                  <option value="CA">California (CA)</option>
                  <option value="NY">New York (NY - NYC)</option>
                  <option value="TX">Texas (TX - No SIT)</option>
                  <option value="WA">Washington (WA - PFML/Cares)</option>
                  <option value="IL">Illinois (IL - 4.95%)</option>
                  <option value="FL">Florida (FL - No SIT)</option>
                  <option value="MA">Massachusetts (MA - PFML)</option>
                  <option value="CO">Colorado (CO - FAMLI)</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-700 text-[11px]">Annual Gross Compensation</label>
                  <span className="font-mono font-bold text-slate-900 text-sm">
                    ${simSalary.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min="40000"
                  max="350000"
                  step="5000"
                  value={simSalary}
                  onChange={(e) => setSimSalary(Number(e.target.value))}
                  className="w-full cursor-pointer accent-blue-600"
                />
              </div>

              {/* Simulation Result Box */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <p className="font-bold text-slate-900 text-xs border-b border-slate-200 pb-2">
                  Calculated Annual Deductions
                </p>

                <div className="flex justify-between">
                  <span className="text-slate-500">Federal FICA (6.2% + 1.45%):</span>
                  <span className="font-mono font-bold text-slate-900">
                    ${simResult.federalFICA.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">State Income Tax (SIT):</span>
                  <span className="font-mono font-bold text-rose-600">
                    -${simResult.annualSIT.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-500">Municipal / Paid Family Leave:</span>
                  <span className="font-mono font-bold text-rose-600">
                    -${simResult.annualLocal.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>

                <div className="flex justify-between border-t border-slate-200 pt-2.5 font-bold">
                  <span className="text-slate-900 text-xs">Estimated Annual Take-Home:</span>
                  <span className="font-mono text-emerald-600 text-base">
                    ${simResult.estimatedNetAnnual.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                  <span>Semi-Monthly Net Deposit:</span>
                  <span className="font-mono font-bold text-slate-900">
                    ${(simResult.estimatedNetAnnual / 24).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
