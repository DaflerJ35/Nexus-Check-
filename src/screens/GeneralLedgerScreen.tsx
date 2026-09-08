import React, { useState, useMemo } from 'react';
import { 
  FinancialAccount, 
  LedgerTransaction, 
  FinancialAccountType, 
  LedgerTransactionCategory 
} from '../types';
import { INITIAL_FINANCIAL_ACCOUNTS, INITIAL_LEDGER_TRANSACTIONS } from '../data/generalLedgerData';

export const GeneralLedgerScreen: React.FC = () => {
  const [accounts, setAccounts] = useState<FinancialAccount[]>(INITIAL_FINANCIAL_ACCOUNTS);
  const [transactions, setTransactions] = useState<LedgerTransaction[]>(INITIAL_LEDGER_TRANSACTIONS);
  
  // Filters
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateRange, setDateRange] = useState<string>('all');

  // Modals
  const [showAddAccountModal, setShowAddAccountModal] = useState<boolean>(false);
  const [showAddTxnModal, setShowAddTxnModal] = useState<boolean>(false);
  const [showTransferModal, setShowTransferModal] = useState<boolean>(false);
  const [showReconcileModal, setShowReconcileModal] = useState<boolean>(false);
  const [selectedTxnDetails, setSelectedTxnDetails] = useState<LedgerTransaction | null>(null);

  // Notifications / Alerts
  const [alertMessage, setAlertMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // New Account Form State
  const [newAccName, setNewAccName] = useState('');
  const [newAccType, setNewAccType] = useState<FinancialAccountType>('Checking');
  const [newAccInstitution, setNewAccInstitution] = useState('');
  const [newAccLast4, setNewAccLast4] = useState('');
  const [newAccOpeningBal, setNewAccOpeningBal] = useState<number>(0);
  const [newAccDesc, setNewAccDesc] = useState('');

  // New Transaction Form State
  const [txnDate, setTxnDate] = useState('2026-10-24');
  const [txnAccountId, setTxnAccountId] = useState(accounts[0]?.id || '');
  const [txnDesc, setTxnDesc] = useState('');
  const [txnPayee, setTxnPayee] = useState('');
  const [txnCategory, setTxnCategory] = useState<LedgerTransactionCategory>('Vendor Operating Expense');
  const [txnType, setTxnType] = useState<'debit' | 'credit'>('debit');
  const [txnAmount, setTxnAmount] = useState<number>(0);
  const [txnMethod, setTxnMethod] = useState<LedgerTransaction['paymentMethod']>('ACH');
  const [txnCheckNum, setTxnCheckNum] = useState('');
  const [txnNotes, setTxnNotes] = useState('');

  // Transfer Form State
  const [transferFromId, setTransferFromId] = useState(accounts[0]?.id || '');
  const [transferToId, setTransferToId] = useState(accounts[1]?.id || '');
  const [transferAmount, setTransferAmount] = useState<number>(0);
  const [transferDesc, setTransferDesc] = useState('Internal Operational Liquidity Sweep');

  const triggerAlert = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setAlertMessage({ text, type });
    setTimeout(() => setAlertMessage(null), 5000);
  };

  // Helper formatting
  const formatMoney = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(val);
  };

  // Max 5 accounts enforcement
  const handleOpenAddAccount = () => {
    if (accounts.length >= 5) {
      triggerAlert('You can maintain up to 5 financial accounts.', 'error');
      return;
    }
    setShowAddAccountModal(true);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (accounts.length >= 5) {
      triggerAlert('You can maintain up to 5 financial accounts.', 'error');
      setShowAddAccountModal(false);
      return;
    }

    const newAcc: FinancialAccount = {
      id: `acc-${Date.now()}`,
      accountName: newAccName,
      accountType: newAccType,
      financialInstitution: newAccInstitution,
      last4: newAccLast4 || '0000',
      openingBalance: Number(newAccOpeningBal),
      currentBalance: Number(newAccOpeningBal),
      isActive: true,
      description: newAccDesc,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setAccounts([...accounts, newAcc]);
    setShowAddAccountModal(false);
    setNewAccName('');
    setNewAccInstitution('');
    setNewAccLast4('');
    setNewAccOpeningBal(0);
    setNewAccDesc('');
    triggerAlert(`Created financial account "${newAcc.accountName}".`, 'success');
  };

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const acc = accounts.find(a => a.id === txnAccountId);
    if (!acc) return;

    const debitAmt = txnType === 'debit' ? Number(txnAmount) : 0;
    const creditAmt = txnType === 'credit' ? Number(txnAmount) : 0;
    const balanceChange = creditAmt - debitAmt;
    const newBal = acc.currentBalance + balanceChange;

    const newTxn: LedgerTransaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      date: txnDate,
      transactionId: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      accountId: acc.id,
      accountName: `${acc.accountName} (•••• ${acc.last4})`,
      description: txnDesc,
      payeePayer: txnPayee,
      category: txnCategory,
      debit: debitAmt,
      credit: creditAmt,
      runningBalance: newBal,
      paymentMethod: txnMethod,
      checkNumber: txnCheckNum || undefined,
      notes: txnNotes,
      createdBy: 'Finance Administrator',
      createdDate: new Date().toISOString(),
      reconciliationStatus: 'Unreconciled',
    };

    // Update account balance
    setAccounts(accounts.map(a => a.id === acc.id ? { ...a, currentBalance: newBal } : a));
    setTransactions([newTxn, ...transactions]);
    setShowAddTxnModal(false);
    setTxnDesc('');
    setTxnPayee('');
    setTxnAmount(0);
    setTxnCheckNum('');
    setTxnNotes('');
    triggerAlert(`Recorded transaction ${newTxn.transactionId} for ${formatMoney(txnAmount)}.`, 'success');
  };

  const handleExecuteTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (transferFromId === transferToId) {
      triggerAlert('Source and Destination accounts must be different.', 'error');
      return;
    }
    const fromAcc = accounts.find(a => a.id === transferFromId);
    const toAcc = accounts.find(a => a.id === transferToId);
    if (!fromAcc || !toAcc || transferAmount <= 0) return;

    const fromBal = fromAcc.currentBalance - transferAmount;
    const toBal = toAcc.currentBalance + transferAmount;
    const dateStr = new Date().toISOString().split('T')[0];
    const txnCode = `XFER-${Math.floor(1000 + Math.random() * 9000)}`;

    const debitTxn: LedgerTransaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      date: dateStr,
      transactionId: `${txnCode}-OUT`,
      accountId: fromAcc.id,
      accountName: `${fromAcc.accountName} (•••• ${fromAcc.last4})`,
      description: `Transfer out to ${toAcc.accountName}: ${transferDesc}`,
      payeePayer: toAcc.accountName,
      category: 'Internal Transfer',
      debit: transferAmount,
      credit: 0,
      runningBalance: fromBal,
      paymentMethod: 'Electronic Debit',
      createdBy: 'Finance Administrator',
      createdDate: new Date().toISOString(),
      reconciliationStatus: 'Reconciled',
    };

    const creditTxn: LedgerTransaction = {
      id: `TXN-${Math.floor(1000 + Math.random() * 9000)}`,
      date: dateStr,
      transactionId: `${txnCode}-IN`,
      accountId: toAcc.id,
      accountName: `${toAcc.accountName} (•••• ${toAcc.last4})`,
      description: `Transfer in from ${fromAcc.accountName}: ${transferDesc}`,
      payeePayer: fromAcc.accountName,
      category: 'Internal Transfer',
      debit: 0,
      credit: transferAmount,
      runningBalance: toBal,
      paymentMethod: 'Electronic Debit',
      createdBy: 'Finance Administrator',
      createdDate: new Date().toISOString(),
      reconciliationStatus: 'Reconciled',
    };

    setAccounts(accounts.map(a => {
      if (a.id === fromAcc.id) return { ...a, currentBalance: fromBal };
      if (a.id === toAcc.id) return { ...a, currentBalance: toBal };
      return a;
    }));

    setTransactions([debitTxn, creditTxn, ...transactions]);
    setShowTransferModal(false);
    setTransferAmount(0);
    triggerAlert(`Successfully transferred ${formatMoney(transferAmount)} from ${fromAcc.accountName} to ${toAcc.accountName}. Both ledger legs posted automatically.`, 'success');
  };

  const handleToggleReconciled = (txnId: string) => {
    setTransactions(transactions.map(t => {
      if (t.id === txnId) {
        const nextStatus = t.reconciliationStatus === 'Reconciled' ? 'Unreconciled' : 'Reconciled';
        return { ...t, reconciliationStatus: nextStatus };
      }
      return t;
    }));
  };

  const handleExportCsv = () => {
    const headers = ['Date', 'Transaction ID', 'Account', 'Description', 'Payee / Payer', 'Category', 'Debit', 'Credit', 'Running Balance', 'Method', 'Check #', 'Reconciled'];
    const rows = filteredTransactions.map(t => [
      t.date,
      t.transactionId,
      `"${t.accountName}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      `"${t.payeePayer.replace(/"/g, '""')}"`,
      `"${t.category}"`,
      t.debit.toFixed(2),
      t.credit.toFixed(2),
      t.runningBalance.toFixed(2),
      t.paymentMethod,
      t.checkNumber || '',
      t.reconciliationStatus
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `general-ledger-export-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerAlert('Ledger exported as CSV successfully.', 'info');
  };

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (selectedAccountId !== 'all' && t.accountId !== selectedAccountId) return false;
      if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
      if (selectedStatus !== 'all' && t.reconciliationStatus !== selectedStatus) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matches = 
          t.description.toLowerCase().includes(q) ||
          t.payeePayer.toLowerCase().includes(q) ||
          t.transactionId.toLowerCase().includes(q) ||
          (t.checkNumber && t.checkNumber.toLowerCase().includes(q)) ||
          (t.payrollRef && t.payrollRef.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [transactions, selectedAccountId, selectedCategory, selectedStatus, searchQuery]);

  // Financial summary metrics
  const totalBalance = useMemo(() => accounts.reduce((sum, a) => sum + (a.isActive ? a.currentBalance : 0), 0), [accounts]);
  const totalMoneyIn = useMemo(() => transactions.reduce((sum, t) => sum + t.credit, 0), [transactions]);
  const totalMoneyOut = useMemo(() => transactions.reduce((sum, t) => sum + t.debit, 0), [transactions]);
  const unreconciledCount = useMemo(() => transactions.filter(t => t.reconciliationStatus === 'Unreconciled').length, [transactions]);
  const unreconciledSum = useMemo(() => transactions.filter(t => t.reconciliationStatus === 'Unreconciled').reduce((sum, t) => sum + t.debit + t.credit, 0), [transactions]);

  return (
    <div className="space-y-6 pb-20 select-none">
      {/* Alert Notification */}
      {alertMessage && (
        <div className={`flex items-center justify-between p-4 rounded-xl text-sm font-medium border animate-fadeIn shadow-sm ${
          alertMessage.type === 'error' 
            ? 'bg-rose-50 text-rose-800 border-rose-200' 
            : alertMessage.type === 'info'
            ? 'bg-blue-50 text-blue-800 border-blue-200'
            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">
              {alertMessage.type === 'error' ? 'error' : alertMessage.type === 'info' ? 'info' : 'check_circle'}
            </span>
            <span>{alertMessage.text}</span>
          </div>
          <button onClick={() => setAlertMessage(null)} className="cursor-pointer hover:opacity-70">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">General Ledger & Accounting</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
              Double-Entry Active
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time balance sheet ledger, automated payroll expense postings, bank clearing, and reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleOpenAddAccount}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-slate-500">account_balance</span>
            <span>Add Account ({accounts.length}/5)</span>
          </button>
          <button
            type="button"
            onClick={() => setShowTransferModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-slate-500">swap_horiz</span>
            <span>Transfer Funds</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddTxnModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Add Transaction</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 shadow-xs cursor-pointer"
            title="Export to CSV"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="uppercase tracking-wider font-semibold">Account Balance</span>
            <span className="material-symbols-outlined text-blue-600 text-[18px]">account_balance_wallet</span>
          </div>
          <div className="text-xl font-bold text-slate-900">{formatMoney(totalBalance)}</div>
          <div className="text-[11px] text-slate-500 mt-1">{accounts.length} of 5 active accounts</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="uppercase tracking-wider font-semibold text-emerald-700">Money In</span>
            <span className="material-symbols-outlined text-emerald-600 text-[18px]">trending_up</span>
          </div>
          <div className="text-xl font-bold text-emerald-700">{formatMoney(totalMoneyIn)}</div>
          <div className="text-[11px] text-slate-500 mt-1">Credits & capital funding</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="uppercase tracking-wider font-semibold text-slate-700">Money Out</span>
            <span className="material-symbols-outlined text-slate-600 text-[18px]">trending_down</span>
          </div>
          <div className="text-xl font-bold text-slate-900">{formatMoney(totalMoneyOut)}</div>
          <div className="text-[11px] text-slate-500 mt-1">Payroll & operating debits</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="uppercase tracking-wider font-semibold text-amber-700">Unreconciled</span>
            <span className="material-symbols-outlined text-amber-600 text-[18px]">pending</span>
          </div>
          <div className="text-xl font-bold text-amber-700">{unreconciledCount} items</div>
          <div className="text-[11px] text-amber-600 mt-1">{formatMoney(unreconciledSum)} pending clearing</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="uppercase tracking-wider font-semibold text-purple-700">Current Period</span>
            <span className="material-symbols-outlined text-purple-600 text-[18px]">receipt_long</span>
          </div>
          <div className="text-xl font-bold text-slate-900">{transactions.length} entries</div>
          <div className="text-[11px] text-purple-600 mt-1">Cycle #24 auto-synchronized</div>
        </div>
      </div>

      {/* Up to 5 Financial Accounts Carousel / Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-slate-600">account_balance</span>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Connected Financial Accounts ({accounts.length} of 5 Maximum)
            </span>
          </div>
          <span className="text-[11px] text-slate-500">
            {5 - accounts.length} slots available
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {accounts.map(acc => (
            <div
              key={acc.id}
              onClick={() => setSelectedAccountId(selectedAccountId === acc.id ? 'all' : acc.id)}
              className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                selectedAccountId === acc.id
                  ? 'border-slate-900 bg-slate-50/80 ring-1 ring-slate-900 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-semibold uppercase tracking-wider truncate max-w-[110px]">{acc.accountType}</span>
                <span className="font-mono text-slate-600">•••• {acc.last4}</span>
              </div>
              <div className="font-bold text-slate-900 text-sm truncate mt-0.5">{acc.accountName}</div>
              <div className="text-[10px] text-slate-500 truncate">{acc.financialInstitution}</div>
              <div className="text-sm font-bold text-slate-900 font-mono mt-2">{formatMoney(acc.currentBalance)}</div>
            </div>
          ))}

          {accounts.length < 5 && (
            <button
              type="button"
              onClick={handleOpenAddAccount}
              className="p-3 rounded-lg border-2 border-dashed border-slate-200 hover:border-slate-300 hover:bg-slate-50/50 flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">add_circle</span>
              <span className="text-xs font-semibold">New Account</span>
              <span className="text-[10px] text-slate-400">Up to 5 total</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-2.5 text-[18px] text-slate-400">search</span>
            <input
              type="text"
              placeholder="Search description, payee, check #, payroll ref..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:bg-white focus:border-slate-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          <select
            value={selectedAccountId}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium cursor-pointer"
          >
            <option value="all">All Accounts ({accounts.length})</option>
            {accounts.map(a => (
              <option key={a.id} value={a.id}>{a.accountName} (•••• {a.last4})</option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="Gross Payroll">Gross Payroll</option>
            <option value="Net Pay Disbursement">Net Pay Disbursement</option>
            <option value="Employee Tax Withholding">Employee Tax Withholding</option>
            <option value="Employer Payroll Taxes">Employer Payroll Taxes</option>
            <option value="Employer Benefits Match">Employer Benefits Match</option>
            <option value="Internal Transfer">Internal Transfer</option>
            <option value="Tax Holding Remittance">Tax Holding Remittance</option>
            <option value="Vendor Operating Expense">Vendor Operating Expense</option>
            <option value="Client Fee / Income">Client Fee / Income</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="Reconciled">Reconciled</option>
            <option value="Unreconciled">Unreconciled</option>
          </select>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-slate-600">receipt_long</span>
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Ledger Transactions ({filteredTransactions.length})
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            Standard GAAP Debit / Credit Balance
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-200 font-mono text-[11px]">
                <th className="py-2.5 px-4">Date</th>
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3">Account</th>
                <th className="py-2.5 px-4">Description & Notes</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Debit (Out)</th>
                <th className="py-2.5 px-3 text-right">Credit (In)</th>
                <th className="py-2.5 px-4 text-right">Running Balance</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-500">
                    <span className="material-symbols-outlined text-[32px] text-slate-300 block mb-2">find_in_page</span>
                    <p className="font-semibold text-sm">No ledger transactions found matching filters.</p>
                    <p className="text-xs text-slate-400 mt-1">Try broadening your search criteria or add a new transaction.</p>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(txn => (
                  <tr key={txn.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-700 whitespace-nowrap">{txn.date}</td>
                    <td className="py-3 px-3 font-mono text-slate-800 font-semibold whitespace-nowrap">
                      {txn.transactionId}
                      {txn.isAutoPayrollPosted && (
                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-sans" title="Generated automatically by Payroll">
                          Payroll Auto
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-600 whitespace-nowrap truncate max-w-[140px]" title={txn.accountName}>
                      {txn.accountName}
                    </td>
                    <td className="py-3 px-4 max-w-[280px]">
                      <div className="font-semibold text-slate-900 truncate">{txn.description}</div>
                      <div className="text-[11px] text-slate-500 truncate">
                        Payee: <span className="text-slate-700">{txn.payeePayer}</span>
                        {txn.checkNumber && <span className="ml-2 font-mono text-indigo-700">Check #{txn.checkNumber}</span>}
                        {txn.payrollRef && <span className="ml-2 font-mono text-blue-700">Ref: {txn.payrollRef}</span>}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                        {txn.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold whitespace-nowrap text-slate-900">
                      {txn.debit > 0 ? formatMoney(txn.debit) : '—'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold whitespace-nowrap text-emerald-700">
                      {txn.credit > 0 ? formatMoney(txn.credit) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold whitespace-nowrap text-slate-800">
                      {formatMoney(txn.runningBalance)}
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleReconciled(txn.id)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
                          txn.reconciliationStatus === 'Reconciled'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                        title="Click to toggle reconciliation"
                      >
                        {txn.reconciliationStatus === 'Reconciled' ? '✓ Reconciled' : '○ Pending'}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedTxnDetails(txn)}
                        className="p-1 rounded hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                        title="View Full Ledger Voucher"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: ADD ACCOUNT (MAX 5 ENFORCED) */}
      {showAddAccountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-700">account_balance</span>
                <h3 className="font-bold text-base text-slate-900">Add Financial Account</h3>
              </div>
              <button onClick={() => setShowAddAccountModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-800">
              You can maintain up to 5 financial accounts. Active accounts: <strong>{accounts.length} of 5</strong>.
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Account Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tax Escrow Holding"
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Account Type *</label>
                  <select
                    value={newAccType}
                    onChange={(e) => setNewAccType(e.target.value as FinancialAccountType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                  >
                    <option value="Checking">Checking</option>
                    <option value="Savings">Savings</option>
                    <option value="Cash">Cash</option>
                    <option value="Payroll">Payroll</option>
                    <option value="Tax Holding">Tax Holding</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Last 4 Digits / Identifier *</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="e.g. 9812 or CASH"
                    value={newAccLast4}
                    onChange={(e) => setNewAccLast4(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Financial Institution *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wells Fargo Commercial Bank"
                  value={newAccInstitution}
                  onChange={(e) => setNewAccInstitution(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Opening Balance (USD) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newAccOpeningBal}
                  onChange={(e) => setNewAccOpeningBal(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-slate-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description / Purpose</label>
                <textarea
                  rows={2}
                  placeholder="Notes on usage rules or target minimum balance..."
                  value={newAccDesc}
                  onChange={(e) => setNewAccDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddAccountModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD TRANSACTION */}
      {showAddTxnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-700">post_add</span>
                <h3 className="font-bold text-base text-slate-900">Post General Ledger Entry</h3>
              </div>
              <button onClick={() => setShowAddTxnModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateTransaction} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Account *</label>
                  <select
                    value={txnAccountId}
                    onChange={(e) => setTxnAccountId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                  >
                    {accounts.map(a => (
                      <option key={a.id} value={a.id}>{a.accountName} (•••• {a.last4})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Posting Date *</label>
                  <input
                    type="date"
                    required
                    value={txnDate}
                    onChange={(e) => setTxnDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-slate-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Transaction Type *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTxnType('debit')}
                      className={`py-1.5 rounded-lg border text-center font-semibold cursor-pointer ${
                        txnType === 'debit' ? 'bg-slate-900 text-white border-slate-900' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Debit (Out)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTxnType('credit')}
                      className={`py-1.5 rounded-lg border text-center font-semibold cursor-pointer ${
                        txnType === 'credit' ? 'bg-emerald-700 text-white border-emerald-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Credit (In)
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Amount ($ USD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={txnAmount}
                    onChange={(e) => setTxnAmount(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-bold focus:outline-none focus:border-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q3 Health Insurance Carrier Payment"
                  value={txnDesc}
                  onChange={(e) => setTxnDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payee / Payer *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Anthem Blue Cross"
                    value={txnPayee}
                    onChange={(e) => setTxnPayee(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={txnCategory}
                    onChange={(e) => setTxnCategory(e.target.value as LedgerTransactionCategory)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                  >
                    <option value="Vendor Operating Expense">Vendor Operating Expense</option>
                    <option value="Gross Payroll">Gross Payroll</option>
                    <option value="Net Pay Disbursement">Net Pay Disbursement</option>
                    <option value="Employee Tax Withholding">Employee Tax Withholding</option>
                    <option value="Employer Payroll Taxes">Employer Payroll Taxes</option>
                    <option value="Employer Benefits Match">Employer Benefits Match</option>
                    <option value="Internal Transfer">Internal Transfer</option>
                    <option value="Tax Holding Remittance">Tax Holding Remittance</option>
                    <option value="Client Fee / Income">Client Fee / Income</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Payment Method</label>
                  <select
                    value={txnMethod}
                    onChange={(e) => setTxnMethod(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                  >
                    <option value="ACH">ACH Direct</option>
                    <option value="Wire">Wire Transfer</option>
                    <option value="Paper Check">Paper Check</option>
                    <option value="Electronic Debit">Electronic Debit</option>
                    <option value="Journal Entry">Journal Entry</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Check Number (if applicable)</label>
                  <input
                    type="text"
                    placeholder="e.g. 004830"
                    value={txnCheckNum}
                    onChange={(e) => setTxnCheckNum(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono focus:outline-none focus:border-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Audit Notes / Receipt Reference</label>
                <textarea
                  rows={2}
                  placeholder="Invoice # or approval authorization code..."
                  value={txnNotes}
                  onChange={(e) => setTxnNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddTxnModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Post Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TRANSFER BETWEEN ACCOUNTS (CREATES MATCHING LEGS) */}
      {showTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-700">swap_horiz</span>
                <h3 className="font-bold text-base text-slate-900">Transfer Funds Between Accounts</h3>
              </div>
              <button onClick={() => setShowTransferModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-[11px] text-slate-600">
              This automated workflow generates dual synchronized accounting entries (one debit, one credit) to maintain general ledger equilibrium.
            </div>

            <form onSubmit={handleExecuteTransfer} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">From Source Account *</label>
                <select
                  value={transferFromId}
                  onChange={(e) => setTransferFromId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.accountName} (Avail: {formatMoney(a.currentBalance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">To Destination Account *</label>
                <select
                  value={transferToId}
                  onChange={(e) => setTransferToId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.accountName} (Current: {formatMoney(a.currentBalance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Transfer Amount ($ USD) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono font-bold focus:outline-none focus:border-slate-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Transfer Memo / Purpose</label>
                <input
                  type="text"
                  value={transferDesc}
                  onChange={(e) => setTransferDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:border-slate-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowTransferModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  Execute Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TRANSACTION DETAIL VOUCHER */}
      {selectedTxnDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Accounting Voucher Details</h3>
                <span className="font-mono text-xs text-slate-500">{selectedTxnDetails.transactionId}</span>
              </div>
              <button onClick={() => setSelectedTxnDetails(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Date</span>
                  <span className="font-mono font-bold text-slate-800">{selectedTxnDetails.date}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Status</span>
                  <span className="font-bold text-emerald-700">{selectedTxnDetails.reconciliationStatus}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Debit (Out)</span>
                  <span className="font-mono font-bold text-slate-900">{formatMoney(selectedTxnDetails.debit)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Credit (In)</span>
                  <span className="font-mono font-bold text-emerald-700">{formatMoney(selectedTxnDetails.credit)}</span>
                </div>
              </div>

              <div className="p-3 border rounded-lg space-y-1.5">
                <div className="text-[11px] text-slate-500">Account: <strong className="text-slate-800">{selectedTxnDetails.accountName}</strong></div>
                <div className="text-[11px] text-slate-500">Category: <strong className="text-slate-800">{selectedTxnDetails.category}</strong></div>
                <div className="text-[11px] text-slate-500">Payee/Payer: <strong className="text-slate-800">{selectedTxnDetails.payeePayer}</strong></div>
                <div className="text-[11px] text-slate-500">Payment Rail: <strong className="text-slate-800">{selectedTxnDetails.paymentMethod}</strong></div>
                {selectedTxnDetails.checkNumber && (
                  <div className="text-[11px] text-slate-500">Check Number: <strong className="text-indigo-700 font-mono">#{selectedTxnDetails.checkNumber}</strong></div>
                )}
                {selectedTxnDetails.payrollRef && (
                  <div className="text-[11px] text-slate-500">Payroll Run: <strong className="text-blue-700 font-mono">{selectedTxnDetails.payrollRef}</strong></div>
                )}
                <div className="text-[11px] text-slate-500 pt-1 border-t">Description:</div>
                <p className="text-slate-700 text-xs italic bg-slate-50 p-2 rounded">{selectedTxnDetails.description}</p>
                {selectedTxnDetails.notes && (
                  <div className="text-[11px] text-slate-500 pt-1">
                    Notes: <span className="text-slate-600">{selectedTxnDetails.notes}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedTxnDetails(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer hover:bg-black"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
