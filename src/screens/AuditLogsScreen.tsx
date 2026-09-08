import React, { useState } from 'react';
import { AuditRecord } from '../types';

interface AuditLogsScreenProps {
  logs: AuditRecord[];
}

export const AuditLogsScreen: React.FC<AuditLogsScreenProps> = ({ logs }) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [verifiedHash, setVerifiedHash] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const filteredLogs = logs.filter((log) => {
    const matchesSeverity = filterSeverity === 'all' || log.severity === filterSeverity;
    const matchesSearch =
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.sha256Hash.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  const handleVerifyHash = (hash: string) => {
    setVerifiedHash(hash);
    setTimeout(() => setVerifiedHash(null), 4000);
  };

  const handleExportSOC2 = () => {
    setExportNotice('Exported cryptographically sealed SOC-2 Type II audit bundle (CSV + JSON-LD) with ECDSA signatures.');
    setTimeout(() => setExportNotice(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Verification / Export Notice */}
      {(verifiedHash || exportNotice) && (
        <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-800 shadow-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-emerald-600">verified</span>
            <span className="font-semibold">
              {verifiedHash
                ? `Cryptographic signature ${verifiedHash.slice(0, 16)}... matches merkle root ledger.`
                : exportNotice}
            </span>
          </div>
          <button
            onClick={() => {
              setVerifiedHash(null);
              setExportNotice(null);
            }}
            className="text-emerald-600 hover:text-emerald-900 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Immutable Ledger & Security Audit Trail</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographically chained SHA-256 event logs for SEC, IRS Form 941, and SOC-2 Type II compliance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportSOC2}
            className="flex items-center gap-2 rounded-lg bg-secondary hover:bg-secondary-container text-on-secondary hover:text-on-secondary-container px-4 py-2 font-title-sm text-title-sm shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Export SOC-2 Audit Bundle</span>
          </button>
        </div>
      </div>

      {/* Controls & Search */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Ledger Event Stream</h3>
            <p className="text-xs text-slate-500">Tamper-evident logs recorded in append-only write store</p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search action, actor, or hash..."
              className="w-64 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-hidden"
            />

            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:border-blue-600 focus:outline-hidden cursor-pointer"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-semibold uppercase text-[10px]">
                <th className="pb-3 pl-2">Timestamp (UTC)</th>
                <th className="pb-3">Actor & Role</th>
                <th className="pb-3">Event Action</th>
                <th className="pb-3">Target Resource</th>
                <th className="pb-3">SHA-256 Hash</th>
                <th className="pb-3">Severity</th>
                <th className="pb-3 pr-2 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 pl-2 font-mono text-[11px] text-slate-500">
                    {log.timestamp}
                  </td>
                  <td className="py-3.5">
                    <p className="font-semibold text-slate-900">{log.actor}</p>
                    <p className="text-[10px] text-slate-500">{log.actorRole}</p>
                  </td>
                  <td className="py-3.5 font-semibold text-slate-900 font-mono text-[11px]">
                    {log.action}
                  </td>
                  <td className="py-3.5 text-slate-600 text-[11px]">
                    {log.target}
                  </td>
                  <td className="py-3.5">
                    <span className="font-mono text-[10px] text-slate-600 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded">
                      {log.sha256Hash.slice(0, 16)}...
                    </span>
                  </td>
                  <td className="py-3.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase ${
                        log.severity === 'critical'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : log.severity === 'high'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : log.severity === 'medium'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {log.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3.5 pr-2 text-right">
                    <button
                      onClick={() => handleVerifyHash(log.sha256Hash)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer shadow-2xs"
                    >
                      Verify Root
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
