import React, { useState } from 'react';
import { GlobalContractor } from '../types';

interface ContractorsScreenProps {
  contractors: GlobalContractor[];
  onUpdateStatus?: (contractorId: string, status: GlobalContractor['paymentStatus']) => void;
}

export const ContractorsScreen: React.FC<ContractorsScreenProps> = ({ contractors: initialContractors }) => {
  const [contractors, setContractors] = useState<GlobalContractor[]>(initialContractors);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('All');
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [isExecutingBatch, setIsExecutingBatch] = useState<boolean>(false);
  const [batchSuccessMessage, setBatchSuccessMessage] = useState<string | null>(null);

  const fxRates: Record<string, number> = {
    EUR: 1.0912,
    GBP: 1.3024,
    JPY: 0.0068,
    BRL: 0.1850,
    CAD: 0.7300,
    SGD: 0.7600,
  };

  const filteredContractors = contractors.filter((c) => {
    return selectedCurrency === 'All' || c.currency === selectedCurrency;
  });

  const totalUSDBatch = contractors
    .filter((c) => c.paymentStatus === 'Approved')
    .reduce((sum, c) => sum + c.usdEquivalent, 0);

  const handleToggleStatus = (id: string) => {
    setContractors((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const nextStatus = c.paymentStatus === 'Approved' ? 'Hold' : 'Approved';
          return { ...c, paymentStatus: nextStatus };
        }
        return c;
      })
    );
  };

  const handleExecuteBatch = () => {
    setIsExecutingBatch(true);
    setTimeout(() => {
      setIsExecutingBatch(false);
      setShowBatchModal(false);
      setContractors((prev) =>
        prev.map((c) => (c.paymentStatus === 'Approved' ? { ...c, paymentStatus: 'Paid' } : c))
      );
      setBatchSuccessMessage(`Executed global FX batch payout of $${totalUSDBatch.toLocaleString('en-US', { minimumFractionDigits: 2 })} across international local rails.`);
      setTimeout(() => setBatchSuccessMessage(null), 6000);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Success Notification */}
      {batchSuccessMessage && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800 shadow-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-emerald-600">verified</span>
            <span className="font-semibold">{batchSuccessMessage}</span>
          </div>
          <button onClick={() => setBatchSuccessMessage(null)} className="text-emerald-600 hover:text-emerald-900 cursor-pointer">
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Global Contractor Payments & FX Execution</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time multi-currency settlement rails, local PIX/SEPA dispatch, and IRS W-8BEN compliance tracking.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            id="btn-execute-fx-batch"
            onClick={() => setShowBatchModal(true)}
            className="flex items-center gap-2 rounded-lg bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container px-4 py-2 font-title-sm text-title-sm shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">send_money</span>
            <span>Execute FX Batch Payout (${totalUSDBatch.toLocaleString('en-US', { maximumFractionDigits: 0 })})</span>
          </button>
        </div>
      </div>

      {/* Live FX Rates Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {Object.entries(fxRates).map(([currency, rate]) => (
          <div key={currency} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-[11px] font-semibold">
              <span className="text-slate-900 font-bold">{currency}/USD</span>
              <span className="material-symbols-outlined text-[14px] text-emerald-600">lock</span>
            </div>
            <p className="font-bold text-slate-900 font-mono text-lg mt-1">
              {rate.toFixed(4)}
            </p>
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium mt-1">
              <span>Locked Forward</span>
              <span className="text-emerald-600 font-semibold">Active</span>
            </div>
          </div>
        ))}
      </div>

      {/* Contractors Table Section */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">International Contractor Roster</h3>
            <p className="text-xs text-slate-500">Verified offshore contractors, foreign tax withholding treaties, and banking rails</p>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-medium text-slate-500">Filter Currency:</label>
            <select
              value={selectedCurrency}
              onChange={(e) => setSelectedCurrency(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-hidden cursor-pointer"
            >
              <option value="All">All Currencies</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="JPY">JPY (¥)</option>
              <option value="BRL">BRL (R$)</option>
              <option value="CAD">CAD (C$)</option>
              <option value="SGD">SGD (S$)</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px]">
                <th className="pb-3 pl-2">Contractor & Role</th>
                <th className="pb-3">Country & Rail</th>
                <th className="pb-3">Invoice Amount</th>
                <th className="pb-3">USD Equivalent</th>
                <th className="pb-3">IRS Tax Status</th>
                <th className="pb-3">Payout State</th>
                <th className="pb-3 pr-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredContractors.map((contractor) => (
                <tr key={contractor.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 pl-2">
                    <p className="font-semibold text-slate-900">{contractor.name}</p>
                    <p className="text-[11px] text-slate-500">{contractor.role}</p>
                  </td>
                  <td className="py-3.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{contractor.flag}</span>
                      <span className="font-medium text-slate-800">{contractor.country}</span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">{contractor.bankRail}</p>
                  </td>
                  <td className="py-3.5 font-semibold text-slate-900 font-mono">
                    {contractor.currency} {contractor.invoiceAmount.toLocaleString()}
                  </td>
                  <td className="py-3.5 font-bold text-emerald-700 font-mono">
                    ${contractor.usdEquivalent.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        contractor.taxForm === 'W-8BEN Verified'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : contractor.taxForm === 'W-8BEN Expiring'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {contractor.taxForm}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                        contractor.paymentStatus === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : contractor.paymentStatus === 'Paid'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : contractor.paymentStatus === 'Queued'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {contractor.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 pr-2 text-right">
                    {contractor.paymentStatus !== 'Paid' && (
                      <button
                        onClick={() => handleToggleStatus(contractor.id)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          contractor.paymentStatus === 'Approved'
                            ? 'border border-rose-200 text-rose-700 hover:bg-rose-50'
                            : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        {contractor.paymentStatus === 'Approved' ? 'Hold' : 'Approve'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Batch Payout Confirmation Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl animate-fadeIn text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Execute Global FX Batch Payout
                </h3>
                <p className="text-xs text-slate-500">Multi-currency settlement via Wise & SEPA instant gateways</p>
              </div>
              <button
                onClick={() => setShowBatchModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Approved Contractors:</span>
                  <span className="font-semibold text-slate-900">
                    {contractors.filter((c) => c.paymentStatus === 'Approved').length} contractors
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total USD Debited:</span>
                  <span className="font-bold text-emerald-700 font-mono text-sm">
                    ${totalUSDBatch.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">FX Slippage Protection:</span>
                  <span className="font-semibold text-slate-900">Guaranteed 0.00% (Forward Window)</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-start gap-3">
                <span className="material-symbols-outlined text-emerald-600 text-[18px]">verified_user</span>
                <div>
                  <p className="font-bold text-slate-900 text-xs">IRS Form W-8BEN Validation Sealed</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    All recipients possess active non-resident alien certification for 0% US backup withholding.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-3">
              <button
                onClick={() => setShowBatchModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={isExecutingBatch}
                onClick={handleExecuteBatch}
                className="rounded-lg bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container px-4 py-2 font-title-sm text-title-sm shadow-sm cursor-pointer flex items-center gap-2 transition-all active:scale-95"
              >
                {isExecutingBatch ? (
                  <>
                    <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    <span>Dispatching Rails...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">lock_clock</span>
                    <span>Confirm & Release Wire</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
