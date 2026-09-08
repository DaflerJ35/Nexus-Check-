import React, { useState } from 'react';
import { CHECK_CYCLE_DATA, PayrollCheckRecord } from '../data/checkPayrollData';
import { CheckDesignConfig, PrinterDevice } from '../types';
import { 
  INSTALLED_PRINTERS, 
  calculatePrintableArea, 
  inchesToMm, 
  savePrinterProfile 
} from '../data/printerProfiles';

interface CheckDesignerScreenProps {
  initialConfig?: CheckDesignConfig;
}

type SubTab = 'designer' | 'calibrate' | 'assets' | 'preview';

export const CheckDesignerScreen: React.FC<CheckDesignerScreenProps> = ({ initialConfig }) => {
  const [activeTab, setActiveTab] = useState<SubTab>('preview');
  const [currentSheetIndex, setCurrentSheetIndex] = useState<number>(0);
  const [scaleMode, setScaleMode] = useState<'fit' | '100'>('fit');
  const [isDisbursed, setIsDisbursed] = useState<boolean>(false);
  const [showBatchModal, setShowBatchModal] = useState<boolean>(false);
  const [showTestPrintModal, setShowTestPrintModal] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Desktop Printer Hardware Selection & Calibration Profiles
  const [selectedPrinterId, setSelectedPrinterId] = useState<string>('hp-laserjet-m507');
  const activePrinter: PrinterDevice = 
    INSTALLED_PRINTERS.find(p => p.id === selectedPrinterId) || INSTALLED_PRINTERS[0];
  const [selectedTray, setSelectedTray] = useState<string>(activePrinter.trays[0] || 'Auto Tray');
  const [scaleCorrectionPct, setScaleCorrectionPct] = useState<number>(100.0);
  const [calibDocType, setCalibDocType] = useState<'Check (Top Check 3.5")' | 'Paystub Voucher' | 'Tax Form (941/W-2)'>('Check (Top Check 3.5")');

  const printableArea = calculatePrintableArea(activePrinter);
  const topMarginMm = inchesToMm(activePrinter.hardwareMargins.top);
  const bottomMarginMm = inchesToMm(activePrinter.hardwareMargins.bottom);
  const leftMarginMm = inchesToMm(activePrinter.hardwareMargins.left);
  const rightMarginMm = inchesToMm(activePrinter.hardwareMargins.right);
  const printableWidthMm = inchesToMm(printableArea.printableWidthInches);
  const printableHeightMm = inchesToMm(printableArea.printableHeightInches);

  // Designer customizable settings (if user toggles to DESIGNER tab)
  const [companyName, setCompanyName] = useState<string>('Apex Global Technologies LLC');
  const [companyAddress, setCompanyAddress] = useState<string>('555 Mission St, Suite 2800\nSan Francisco, CA 94105');
  const [bankName, setBankName] = useState<string>('Silicon Commercial Depository');
  const [transitRouting, setTransitRouting] = useState<string>('121000248');
  const [startingCheckNum, setStartingCheckNum] = useState<string>('004829');
  const [showVoidWatermark, setShowVoidWatermark] = useState<boolean>(true);
  const [showMicroprint, setShowMicroprint] = useState<boolean>(true);

  // Calibration settings (if user toggles to CALIBRATE tab)
  const [hOffset, setHOffset] = useState<number>(0.0);
  const [vOffset, setVOffset] = useState<number>(0.0);
  const [micrDensity, setMicrDensity] = useState<number>(94);
  const [laserResolution, setLaserResolution] = useState<string>('600 DPI');

  // Selected payroll sheet
  const record: PayrollCheckRecord = CHECK_CYCLE_DATA[currentSheetIndex] || CHECK_CYCLE_DATA[0];

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleNextSheet = () => {
    if (currentSheetIndex < CHECK_CYCLE_DATA.length - 1) {
      setCurrentSheetIndex(prev => prev + 1);
    }
  };

  const handlePrevSheet = () => {
    if (currentSheetIndex > 0) {
      setCurrentSheetIndex(prev => prev - 1);
    }
  };

  const handlePrintTest = () => {
    setShowTestPrintModal(true);
  };

  const handleExecutePrint = () => {
    setShowTestPrintModal(false);
    triggerToast(`Sent Sheet #${record.sheetNumber} (${record.payeeName}) to Production HP LaserJet M507`);
    setTimeout(() => {
      window.print();
    }, 400);
  };

  const handleGenerateBatchPdf = () => {
    setShowBatchModal(true);
  };

  const handleDisburseRun = () => {
    setIsDisbursed(true);
    triggerToast('Payroll Cycle #24 locked & marked as DISBURSED with digital audit hash.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4 pb-20 select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0c1220] text-white px-4 py-3 rounded-lg shadow-xl border border-emerald-500/50 flex items-center gap-3 animate-fade-in text-sm font-medium">
          <span className="material-symbols-outlined text-[#00e5a3] text-[20px]">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP BAR / NAVIGATION HEADER */}
      <header className="flex items-center justify-between py-2 border-b border-slate-200">
        <div className="flex items-center gap-3">
          {/* Logo icon: Dark rounded square with cyan lines */}
          <div className="w-9 h-9 rounded-xl bg-[#09111e] flex flex-col items-center justify-center gap-1 border border-cyan-900/50 shadow-sm shrink-0">
            <span className="w-5 h-1 bg-cyan-400 rounded-full"></span>
            <span className="w-5 h-1 bg-cyan-400 rounded-full"></span>
            <span className="w-3.5 h-1 bg-cyan-400 rounded-full self-start ml-2"></span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-slate-900 text-base tracking-tight">CheqPrecision</span>
            <div className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200/80 px-2 py-1 rounded border border-slate-200 text-xs font-medium text-slate-800 transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-[15px] text-slate-600">account_balance</span>
              <span className="font-mono">Payroll #8841</span>
              <span className="material-symbols-outlined text-[13px] text-slate-500">unfold_more</span>
            </div>
            <span className="text-slate-500 text-xs font-medium">
              / {activeTab === 'preview' ? 'Print Preview' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </span>
          </div>
        </div>

        {/* User profile avatar */}
        <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white shadow-xs shrink-0 cursor-pointer">
          <span className="material-symbols-outlined text-[20px]">person</span>
        </div>
      </header>

      {/* SUB-VIEW 1: PRINT PREVIEW (Matches images exactly) */}
      {activeTab === 'preview' && (
        <div className="space-y-4">
          {/* CARD 1: PRINT VERIFICATION & PHYSICAL CHECK OUTPUT AUDIT */}
          <div className="bg-[#0c1220] text-white rounded-xl p-5 border border-slate-800 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#00e5a3] text-[18px]">verified</span>
                <span className="font-mono text-[#00e5a3] tracking-widest text-[10px] font-bold">
                  PRINT VERIFICATION & PHYSICAL CHECK OUTPUT AUDIT
                </span>
              </div>
              <span className="bg-[#032e22] text-[#00e5a3] font-mono text-[10px] px-2.5 py-0.5 rounded font-bold tracking-wider border border-[#00e5a3]/30">
                {isDisbursed ? 'DISBURSED' : 'PRE-FLIGHT STAGED'}
              </span>
            </div>

            <h2 className="text-[22px] font-bold tracking-tight text-white mt-1">
              Precision Payroll Run — Cycle #24
            </h2>
            <div className="text-sm text-slate-400 mt-1 flex items-center gap-2 font-sans">
              <span>18 Checks</span>
              <span className="text-slate-600 font-bold">|</span>
              <span className="font-mono font-bold text-white text-[18px]">$74,210.50</span>
            </div>
          </div>

          {/* CARD 2: FEDERAL RESERVE BANK COMPLIANCE CHECK */}
          <div className="bg-[#eef5fc] border border-[#d6e4f4] rounded-xl overflow-hidden shadow-2xs">
            <div className="p-3.5 flex items-center justify-between border-b border-[#d6e4f4]/80 bg-[#e7f0fa]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse"></span>
                <span className="font-bold text-[14.5px] text-[#0b1c30]">
                  Federal Reserve Bank Compliance Check
                </span>
              </div>
              <div className="flex flex-col items-center justify-center bg-[#d8e8f8] text-[#004e5c] px-3 py-1 rounded border border-[#b8d5f0] font-mono">
                <span className="text-xs font-bold leading-tight">5 / 5</span>
                <span className="text-[9px] uppercase font-sans font-bold tracking-wider">PASSED</span>
              </div>
            </div>

            {/* 2-Column Grid of Metrics */}
            <div className="grid grid-cols-2 divide-x divide-[#d6e4f4] bg-[#f2f7fc]">
              {/* Row 1, Col 1: MICR CONTRAST */}
              <div className="p-3.5 border-b border-[#d6e4f4]">
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                  MICR CONTRAST
                </div>
                <div className="text-[20px] font-mono font-bold text-slate-900 mt-0.5">
                  94%
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#00714d] mt-1 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  <span>Target &gt; 85%</span>
                </div>
              </div>

              {/* Row 1, Col 2: MARGIN BAND */}
              <div className="p-3.5 border-b border-[#d6e4f4]">
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                  MARGIN BAND
                </div>
                <div className="text-[20px] font-mono font-bold text-slate-900 mt-0.5">
                  0.28"
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#00714d] mt-1 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  <span>Min 0.25"</span>
                </div>
              </div>

              {/* Row 2, Col 1: MAGNETIC SIGNAL */}
              <div className="p-3.5 border-b border-[#d6e4f4]">
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                  MAGNETIC SIGNAL
                </div>
                <div className="text-[20px] font-mono font-bold text-slate-900 mt-0.5">
                  108 mV
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#00714d] mt-1 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  <span>ANSI Valid</span>
                </div>
              </div>

              {/* Row 2, Col 2: CHARACTER TILT */}
              <div className="p-3.5 border-b border-[#d6e4f4]">
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                  CHARACTER TILT
                </div>
                <div className="text-[20px] font-mono font-bold text-slate-900 mt-0.5">
                  0.2°
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#00714d] mt-1 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  <span>Max ±1.5°</span>
                </div>
              </div>

              {/* Row 3, Col 1: PAPER SECURITY */}
              <div className="p-3.5">
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                  PAPER SECURITY
                </div>
                <div className="text-[20px] font-mono font-bold text-slate-900 mt-0.5">
                  24# MOCR
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#00714d] mt-1 font-medium">
                  <span className="material-symbols-outlined text-[14px]">check_circle</span>
                  <span>Chemical Void OK</span>
                </div>
              </div>

              {/* Row 3, Col 2: Blank cell for perfect balanced grid */}
              <div className="p-3.5 flex items-center justify-between text-xs text-slate-400">
                <span className="text-[10px] font-mono">SPEC: ANSI X9.27-2024</span>
                <span className="text-[#00714d] text-[11px] font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">verified</span> Pre-Audited
                </span>
              </div>
            </div>
          </div>

          {/* CONTROLLER TOOLBAR: FIT SCREEN / TRUE SCALE & SHEET PAGING */}
          <div className="flex items-center justify-between text-xs py-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setScaleMode('fit')}
                className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer transition-all ${
                  scaleMode === 'fit'
                    ? 'bg-black text-white'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                FIT SCREEN
              </button>
              <button
                type="button"
                onClick={() => setScaleMode('100')}
                className={`font-mono text-[10px] tracking-wider font-semibold cursor-pointer px-2 py-0.5 rounded transition-all ${
                  scaleMode === '100'
                    ? 'bg-black text-white'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                100% TRUE SCALE
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-slate-700">
              <span className="tracking-wider uppercase">SHEET {record.sheetNumber} OF {CHECK_CYCLE_DATA.length}</span>
              <button
                type="button"
                onClick={handlePrevSheet}
                disabled={currentSheetIndex === 0}
                className="w-6 h-6 border border-slate-300 rounded flex items-center justify-center hover:bg-slate-100 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-white"
                title="Previous Sheet"
              >
                <span className="material-symbols-outlined text-[15px]">chevron_left</span>
              </button>
              <button
                type="button"
                onClick={handleNextSheet}
                disabled={currentSheetIndex === CHECK_CYCLE_DATA.length - 1}
                className="w-6 h-6 border border-slate-300 rounded flex items-center justify-center hover:bg-slate-100 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed bg-white"
                title="Next Sheet"
              >
                <span className="material-symbols-outlined text-[15px]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* THE PHYSICAL CHECK CANVAS (Exact ANSI Check Layout with Stubs!) */}
          <div
            id="printable-check-canvas"
            className={`bg-white border border-slate-300 shadow-md rounded-sm overflow-hidden transition-all duration-200 ${
              scaleMode === '100' ? 'min-w-[780px] overflow-x-auto' : 'w-full'
            }`}
          >
            {/* ========================================================================= */}
            {/* SECTION 1: TOP CHECK 3.5"                                                 */}
            {/* ========================================================================= */}
            <div className="relative p-5 bg-gradient-to-b from-blue-50/20 via-white to-blue-50/15 border-b border-dashed border-slate-400">
              {/* Authentic Guilloche Watermark Background Pattern */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="guilloche" width="64" height="64" patternUnits="userSpaceOnUse">
                    <path
                      d="M 0 32 Q 16 12 32 32 T 64 32 M 0 32 Q 16 52 32 32 T 64 32 M 32 0 Q 12 16 32 32 T 32 64 M 32 0 Q 52 16 32 32 T 32 64"
                      fill="none"
                      stroke="#89bceb"
                      strokeWidth="0.6"
                    />
                    <circle cx="32" cy="32" r="18" fill="none" stroke="#93c5fd" strokeWidth="0.4" strokeDasharray="2,2" />
                    <circle cx="32" cy="32" r="28" fill="none" stroke="#60a5fa" strokeWidth="0.3" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#guilloche)" />
              </svg>

              {/* Check Header: Company Info & Check Number */}
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-[14px] text-black tracking-tight uppercase">
                    {companyName}
                  </h3>
                  <div className="text-[10px] text-slate-600 leading-snug mt-0.5 whitespace-pre-line">
                    {companyAddress}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono font-extrabold text-[18px] text-black tracking-tight">
                    #{record.checkNumber}
                  </div>
                  <div className="font-mono text-[10px] text-slate-800 mt-0.5">
                    DATE: {record.date}
                  </div>
                  <div className="font-mono text-[9px] text-slate-500">
                    ANSI 11-24/1210
                  </div>
                </div>
              </div>

              {/* Pay To The Order Of & Check Amount Box */}
              <div className="relative z-10 mt-4 flex items-end justify-between gap-4">
                <div className="flex-1">
                  <div className="font-mono text-[8.5px] uppercase tracking-wider text-slate-500 mb-0.5 font-semibold">
                    PAY TO THE ORDER OF
                  </div>
                  <div className="text-[17px] font-bold text-black tracking-tight leading-tight">
                    {record.payeeName}
                  </div>
                  <div className="text-[10.5px] text-slate-600 mt-0.5">
                    EMP ID: {record.empId} • Dept: {record.department}
                  </div>
                </div>

                {/* Shaded Amount Box */}
                <div className="bg-[#e0effc] border border-[#bfddf7] px-4 py-2 rounded-xs text-right shrink-0 min-w-[210px]">
                  <div className="font-mono text-[8.5px] uppercase tracking-wider text-slate-600 font-semibold">
                    CHECK AMOUNT
                  </div>
                  <div className="font-mono font-black text-[20px] text-black tracking-wide leading-tight">
                    **${record.netPay.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}**
                  </div>
                </div>
              </div>

              {/* Written Amount In Words */}
              <div className="relative z-10 mt-3 border-b border-slate-300 pb-1 flex items-baseline justify-between">
                <span className="text-[12.5px] font-sans font-medium text-black">
                  {record.writtenAmount}
                </span>
                <span className="font-mono text-[11px] font-bold text-slate-800 tracking-wider">
                  ********************************** DOLLARS
                </span>
              </div>

              {/* Microprint security line */}
              <div className="relative z-10 text-[6.5px] font-mono tracking-tighter text-slate-400 overflow-hidden whitespace-nowrap mt-1">
                PACIFICPRECISIONPAYROLLSECURITYVERIFICATIONAUTHORIZEDSIGNATURESREQUIREDTOVALIDATETHISINSTRUMENT•SECURITYPAPERWATERMARKVALID•ANSIX9COMPLIANT•
              </div>

              {/* Bank & Signatures Row */}
              <div className="relative z-10 mt-3 pt-1 flex items-end justify-between gap-4">
                {/* Bank details & MP Seal */}
                <div className="space-y-0.5">
                  <div className="text-[11px] font-bold text-slate-900 leading-tight">
                    {bankName}
                  </div>
                  <div className="font-mono text-[9.5px] text-slate-600">
                    Transit RT: {record.bankTransit}
                  </div>
                  <div className="flex items-center gap-1 font-mono text-[8.5px] font-bold text-[#006c49] pt-1">
                    <span className="bg-[#d4f3e6] px-1 py-0.5 rounded border border-[#a3e5c9]">MP SECURITY SEAL</span>
                    <span>PASS</span>
                  </div>
                </div>

                {/* Treasury Signature */}
                <div className="text-center w-40">
                  <svg className="w-36 h-7 mx-auto" viewBox="0 0 160 30" fill="none" stroke="#1e293b" strokeWidth="1.6" strokeLinecap="round">
                    <path d="M 8 22 C 24 8, 35 28, 48 12 C 55 5, 65 24, 78 16 C 90 10, 105 26, 120 14 C 135 6, 142 20, 154 16" />
                  </svg>
                  <div className="border-t border-slate-400 pt-0.5 font-mono text-[8px] tracking-wider uppercase text-slate-500">
                    TREASURY AUTHORIZATION
                  </div>
                </div>

                {/* Controller Signature */}
                <div className="text-center w-40">
                  <svg className="w-36 h-7 mx-auto" viewBox="0 0 160 30" fill="none" stroke="#1e293b" strokeWidth="1.6" strokeLinecap="round">
                    <path d="M 12 18 C 30 6, 42 26, 60 14 C 75 8, 88 24, 105 16 C 118 10, 130 22, 145 12 C 150 9, 155 12, 157 15" />
                  </svg>
                  <div className="border-t border-slate-400 pt-0.5 font-mono text-[8px] tracking-wider uppercase text-slate-500">
                    CONTROLLER CO-SIGNATURE
                  </div>
                </div>
              </div>

              {/* Bottom MICR E-13B Strip */}
              <div className="relative z-10 mt-3 pt-2 border-t border-slate-200 flex items-center justify-between">
                <div className="font-mono text-[13.5px] tracking-[0.2em] font-bold text-black">
                  ⑆{record.bankTransit}⑆ {record.checkNumber}⑈ {record.accountNumber}⑈
                </div>
                <div className="flex items-center gap-1 font-mono text-[9px] font-bold text-[#006c49] bg-emerald-50 border border-emerald-300 px-1.5 py-0.5 rounded">
                  <span>E-13B VERIFIED</span>
                </div>
              </div>
            </div>

            {/* PERFORATION DIVIDER 1 */}
            <div className="bg-slate-100 py-1 px-4 flex items-center justify-between text-[8.5px] font-mono text-slate-400 border-b border-dashed border-slate-300">
              <span>FOLD OR DETACH HERE (STUB 1 - EARNINGS DETAIL)</span>
              <div className="flex items-center gap-1">
                <span>---------------------------------------------------------</span>
                <span className="material-symbols-outlined text-[13px] text-slate-500">content_cut</span>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* SECTION 2: STUB 1 - EARNINGS STATEMENT                                    */}
            {/* ========================================================================= */}
            <div className="p-4 bg-white border-b border-dashed border-slate-400 text-xs">
              {/* Stub 1 Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[13px] text-slate-900">EARNINGS STATEMENT</span>
                  <span className="text-[11px] text-slate-600">Pay Period: {record.payPeriod}</span>
                </div>
                <div className="font-medium text-[11px] text-slate-800">
                  {record.payeeName} • SSN: {record.ssnMasked}
                </div>
              </div>

              {/* 2-Column Earnings & Deductions Breakdown */}
              <div className="grid grid-cols-2 gap-8">
                {/* Column 1: Earnings Itemization */}
                <div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                    EARNINGS ITEMIZATION
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-700">Regular Hours ({record.regularHours.toFixed(1)} hrs @ ${record.regularRate.toFixed(2)})</span>
                      <span className="font-mono font-medium text-slate-900">${record.regularTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-700">Overtime Premium ({record.overtimeHours.toFixed(1)} hrs @ ${record.overtimeRate.toFixed(2)})</span>
                      <span className="font-mono font-medium text-slate-900">${record.overtimeTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-700">Stipend: Safety Equip / On-Call</span>
                      <span className="font-mono font-medium text-slate-900">${record.stipendTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="border-t border-slate-300 pt-1 mt-1 flex justify-between font-bold text-[13px]">
                      <span className="text-slate-900">GROSS PAY</span>
                      <span className="font-mono text-slate-950">${record.grossPay.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>

                {/* Column 2: Taxes & Deductions */}
                <div>
                  <div className="font-mono text-[9px] uppercase tracking-wider text-slate-500 font-bold mb-1.5">
                    TAXES & DEDUCTIONS
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-slate-700">Federal Income Tax</span>
                      <span className="font-mono text-rose-600 font-medium">-${record.federalTax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-700">FICA (Social Security & Medicare)</span>
                      <span className="font-mono text-rose-600 font-medium">-${record.ficaTax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-700">California State Tax (EDD)</span>
                      <span className="font-mono text-rose-600 font-medium">-${record.stateTax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-700">Traditional 401(k) Contribution</span>
                      <span className="font-mono text-rose-600 font-medium">-${record.retirement401k.toFixed(2)}</span>
                    </div>
                    <div className="border-t border-slate-300 pt-1 mt-1 flex items-baseline justify-between font-bold">
                      <span className="text-[#006c49] text-[12px]">NET DISBURSEMENT</span>
                      <span className="font-mono text-[16px] text-[#006c49]">
                        ${record.netPay.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* PERFORATION DIVIDER 2 */}
            <div className="bg-slate-100 py-1 px-4 flex items-center justify-between text-[8.5px] font-mono text-slate-400 border-b border-dashed border-slate-300">
              <span>FOLD OR DETACH HERE (STUB 2 - EMPLOYER & RECORD COPY)</span>
              <div className="flex items-center gap-1">
                <span>---------------------------------------------------------</span>
                <span className="material-symbols-outlined text-[13px] text-slate-500">content_cut</span>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* SECTION 3: STUB 2 - DISBURSEMENT VOUCHER & BANK ADVICE                    */}
            {/* ========================================================================= */}
            <div className="p-4 bg-white text-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold text-[12px] text-slate-900">
                    DISBURSEMENT VOUCHER & BANK ADVICE
                  </div>
                  <div className="text-[10px] text-slate-600">
                    Pacific Precision Hardware Master Payroll System #8841
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500 mr-2">CHECK NO:</span>
                  <span className="font-mono font-bold text-[14px] text-slate-900">{record.checkNumber}</span>
                </div>
              </div>

              {/* YTD Metrics Row */}
              <div className="grid grid-cols-3 gap-4 border-y border-slate-200 py-2 font-mono text-[11px]">
                <div>
                  <span className="text-slate-500 text-[9.5px] block font-sans">YTD GROSS:</span>
                  <span className="font-bold text-slate-900">${record.ytdGross.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[9.5px] block font-sans">YTD TAXES:</span>
                  <span className="font-bold text-slate-900">${record.ytdTaxes.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[9.5px] block font-sans">YTD NET:</span>
                  <span className="font-bold text-slate-900">${record.ytdNet.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Direct Deposit Backup Allocation Card */}
              <div className="bg-[#eaf3fc] border border-[#cbe1f7] p-3 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-white border border-[#bad5f2] flex items-center justify-center text-slate-700 shrink-0">
                    <svg className="w-5 h-5 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="2" y="3" width="6" height="6" rx="1" />
                      <rect x="16" y="3" width="6" height="6" rx="1" />
                      <rect x="9" y="15" width="6" height="6" rx="1" />
                      <path d="M5 9v3a2 2 0 0 0 2 2h5m7-5v3a2 2 0 0 1-2 2h-5m0 0v1" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-bold text-[11px] text-slate-900">
                      Direct Deposit Backup Allocation
                    </div>
                    <div className="text-[10px] text-slate-600">
                      Direct ACH Routing {record.bankTransit} • Wells Fargo primary account x-{record.accountLast4} verified
                    </div>
                  </div>
                </div>

                <div className="font-mono text-right text-[11.5px] font-bold text-slate-900">
                  <div>$0.00 Live ACH /</div>
                  <div>${record.netPay.toLocaleString('en-US', { minimumFractionDigits: 2 })} Paper Stock</div>
                </div>
              </div>
            </div>
          </div>

          {/* HARDWARE PRINTING OUTPUT CONFIGURATION CARD */}
          <div className="bg-[#eff5fd] border border-[#d2e2f3] rounded-xl p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-slate-800 text-[20px]">print</span>
                <h4 className="font-bold text-[14px] text-slate-900">Desktop Printer & Hardware Output</h4>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('calibrate')}
                className="flex items-center gap-1 text-[11px] font-bold text-blue-700 hover:text-blue-900 cursor-pointer bg-white px-2 py-1 rounded border border-[#bdd6f5]"
              >
                <span className="material-symbols-outlined text-[14px]">tune</span>
                <span>Calibration Wizard</span>
              </button>
            </div>

            <div className="bg-white rounded-lg p-3 border border-[#d2e2f3] space-y-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                    TARGET WINDOWS PRINTER DRIVER
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {activePrinter.defaultDpi} DPI • {activePrinter.supportsDuplex ? 'Duplex' : 'Simplex'}
                  </span>
                </div>
                <select
                  value={selectedPrinterId}
                  onChange={(e) => {
                    const newId = e.target.value;
                    setSelectedPrinterId(newId);
                    const p = INSTALLED_PRINTERS.find(item => item.id === newId);
                    if (p && p.trays.length > 0) setSelectedTray(p.trays[0]);
                  }}
                  className="w-full mt-1 bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs font-bold text-slate-900 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {INSTALLED_PRINTERS.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.manufacturer})
                    </option>
                  ))}
                </select>

                <div className="flex items-center justify-between mt-1.5 text-[11px] font-mono">
                  <div className="text-[#006c49] font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>
                    <select
                      value={selectedTray}
                      onChange={(e) => setSelectedTray(e.target.value)}
                      className="bg-transparent border-0 text-[#006c49] font-semibold cursor-pointer p-0 text-[11px]"
                    >
                      {activePrinter.trays.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <span className="text-slate-500 text-[10px]">
                    Printable: {printableWidthMm} × {printableHeightMm} mm
                  </span>
                </div>
              </div>

              {/* Hardware Non-Printable Margins Readout */}
              <div className="border-t border-slate-100 pt-2 text-xs">
                <div className="text-[9px] font-mono uppercase tracking-wider text-slate-500 font-semibold flex items-center justify-between">
                  <span>HARDWARE NON-PRINTABLE MARGINS</span>
                  <span className="text-slate-400">Top / Right / Bottom / Left</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 mt-1 text-center font-mono text-[11px]">
                  <div className="bg-slate-50 border border-slate-200 rounded py-0.5">
                    <span className="text-[9px] text-slate-400 block font-sans">Top</span>
                    <span className="font-bold text-slate-800">{topMarginMm} mm</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded py-0.5">
                    <span className="text-[9px] text-slate-400 block font-sans">Right</span>
                    <span className="font-bold text-slate-800">{rightMarginMm} mm</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded py-0.5">
                    <span className="text-[9px] text-slate-400 block font-sans">Bottom</span>
                    <span className="font-bold text-slate-800">{bottomMarginMm} mm</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded py-0.5">
                    <span className="text-[9px] text-slate-400 block font-sans">Left</span>
                    <span className="font-bold text-slate-800">{leftMarginMm} mm</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-2 flex items-center justify-between">
                <div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-slate-500 font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px] text-slate-400">water_drop</span>
                    <span>TONER / INK & DENSITY</span>
                  </div>
                  <div className="text-[12px] font-bold text-slate-900 mt-0.5">
                    ANSI X9.27 MICR (Pure K Toner)
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-slate-500 font-semibold flex items-center gap-1 justify-end">
                    <span className="material-symbols-outlined text-[13px] text-slate-400">aspect_ratio</span>
                    <span>PRINT SCALING</span>
                  </div>
                  <div className="text-[12px] font-bold text-slate-900 mt-0.5">
                    Actual Size 100% (No Scaling)
                  </div>
                </div>
              </div>
            </div>

            {/* Three Action Buttons matching screenshot */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                id="btn-print-single-test-check"
                onClick={handlePrintTest}
                className="w-full bg-[#dbe9fa] hover:bg-[#cbdef7] text-[#0b1c30] font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 border border-[#bdd6f5] cursor-pointer transition-colors active:scale-[0.99]"
              >
                <span className="material-symbols-outlined text-[17px]">print</span>
                <span>Print Single Test Check ({activePrinter.manufacturer})</span>
              </button>

              <button
                type="button"
                id="btn-generate-batch-print-pdf"
                onClick={handleGenerateBatchPdf}
                className="w-full bg-black hover:bg-slate-900 text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors active:scale-[0.99]"
              >
                <span className="material-symbols-outlined text-[17px]">picture_as_pdf</span>
                <span>Generate Batch Print PDF</span>
              </button>

              <button
                type="button"
                id="btn-lock-mark-disbursed"
                onClick={handleDisburseRun}
                className={`w-full ${
                  isDisbursed ? 'bg-slate-600' : 'bg-[#00875a] hover:bg-[#00714d]'
                } text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors active:scale-[0.99]`}
              >
                <span className="material-symbols-outlined text-[17px]">lock</span>
                <span>{isDisbursed ? 'Run Locked & Disbursed' : 'Lock & Mark Run as Disbursed'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: DESIGNER TAB */}
      {activeTab === 'designer' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Check Layout & Typography Designer</h3>
                <p className="text-xs text-slate-500">Configure ANSI X9 coordinate bands, microprint borders, and legal text.</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className="bg-black text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">visibility</span>
                <span>Back to Preview</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Company Name / Entity</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full border border-slate-300 rounded px-3 py-1.5 text-slate-900 font-mono text-xs focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Bank Depository Name</label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full border border-slate-300 rounded px-3 py-1.5 text-slate-900 text-xs focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700">Company Street & City Address</label>
                <textarea
                  rows={2}
                  value={companyAddress}
                  onChange={(e) => setCompanyAddress(e.target.value)}
                  className="w-full border border-slate-300 rounded px-3 py-1.5 text-slate-900 text-xs focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Transit Routing (9-Digit)</label>
                  <input
                    type="text"
                    value={transitRouting}
                    onChange={(e) => setTransitRouting(e.target.value)}
                    className="w-full border border-slate-300 rounded px-3 py-1.5 text-slate-900 font-mono text-xs focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Starting Check Number</label>
                  <input
                    type="text"
                    value={startingCheckNum}
                    onChange={(e) => setStartingCheckNum(e.target.value)}
                    className="w-full border border-slate-300 rounded px-3 py-1.5 text-slate-900 font-mono text-xs focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex flex-wrap gap-6 text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={showVoidWatermark}
                  onChange={(e) => setShowVoidWatermark(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-0 cursor-pointer"
                />
                <span>Enable Fine Guilloche Security Watermark</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={showMicroprint}
                  onChange={(e) => setShowMicroprint(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-0 cursor-pointer"
                />
                <span>Include Microprint Legal Fraud Border Notice</span>
              </label>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 3: CALIBRATE TAB */}
      {activeTab === 'calibrate' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-600 text-[24px]">tune</span>
                  <h3 className="font-bold text-lg text-slate-900">Desktop Printer & Alignment Calibration Engine</h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Calibrate print registration across Canon, HP, Epson, Brother, and PDF drivers for MICR check stock, payroll vouchers, and tax documents.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setHOffset(0);
                    setVOffset(0);
                    setScaleCorrectionPct(100.0);
                    triggerToast('Calibration offsets reset to factory 0.0 mm baseline');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Reset Offsets
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className="bg-black text-white text-xs font-semibold px-4 py-1.5 rounded-lg hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[15px]">visibility</span>
                  <span>Back to Live Preview</span>
                </button>
              </div>
            </div>

            {/* Target Printer & Document Profile Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-1">
                  Selected Windows Printer Driver
                </label>
                <select
                  value={selectedPrinterId}
                  onChange={(e) => {
                    const newId = e.target.value;
                    setSelectedPrinterId(newId);
                    const p = INSTALLED_PRINTERS.find(item => item.id === newId);
                    if (p && p.trays.length > 0) setSelectedTray(p.trays[0]);
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {INSTALLED_PRINTERS.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.manufacturer}: {p.name}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-500 block mt-1">
                  Driver: {activePrinter.driverName} ({activePrinter.defaultDpi} DPI)
                </span>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-1">
                  Document / Stock Layout
                </label>
                <select
                  value={calibDocType}
                  onChange={(e: any) => setCalibDocType(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value='Check (Top Check 3.5")'>Check Stock (Top Check 3.5" + 2 Vouchers)</option>
                  <option value='Paystub Voucher'>Standalone Paystub Voucher (Letter)</option>
                  <option value='Tax Form (941/W-2)'>Quarterly Tax Form 941 / W-2 4-Up</option>
                </select>
                <span className="text-[10px] text-slate-500 block mt-1">
                  ANSI X9.27 / CPA Standard Specification
                </span>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-1">
                  Paper Tray / Feed Path
                </label>
                <select
                  value={selectedTray}
                  onChange={(e) => setSelectedTray(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {activePrinter.trays.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-500 block mt-1">
                  Paper: Standard Letter (8.5" × 11.0")
                </span>
              </div>
            </div>

            {/* Visual Calibration Sheet Preview + Sliders */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Visual Calibration Canvas (8.5 x 11 aspect) */}
              <div className="lg:col-span-6 bg-slate-900 rounded-xl p-4 flex flex-col items-center shadow-inner">
                <div className="w-full flex items-center justify-between text-xs text-slate-400 mb-2 font-mono">
                  <span>Visual Alignment Sheet Preview</span>
                  <span className="text-emerald-400 font-semibold">Live Offset: X: {hOffset > 0 ? `+${hOffset}` : hOffset}mm, Y: {vOffset > 0 ? `+${vOffset}` : vOffset}mm</span>
                </div>

                {/* Scaled 8.5 x 11 Sheet (215.9mm x 279.4mm -> ratio 1 : 1.294) */}
                <div 
                  className="relative w-full max-w-[340px] bg-white rounded shadow-2xl border-2 border-slate-300 overflow-hidden select-none"
                  style={{ aspectRatio: '8.5 / 11' }}
                >
                  {/* Grid Lines (every 10%) */}
                  <div className="absolute inset-0 grid grid-cols-10 grid-rows-12 pointer-events-none opacity-15">
                    {Array.from({ length: 120 }).map((_, i) => (
                      <div key={i} className="border border-slate-400 border-dashed" />
                    ))}
                  </div>

                  {/* Hardware Non-Printable Margin Border (Red dashed) */}
                  <div 
                    className="absolute border border-rose-500 border-dashed pointer-events-none"
                    style={{
                      top: `${(topMarginMm / 279.4) * 100}%`,
                      bottom: `${(bottomMarginMm / 279.4) * 100}%`,
                      left: `${(leftMarginMm / 215.9) * 100}%`,
                      right: `${(rightMarginMm / 215.9) * 100}%`,
                    }}
                  >
                    <span className="absolute top-1 left-1 text-[7px] font-mono text-rose-600 bg-white/90 px-0.5 rounded font-bold">
                      Hardware Margin Limit ({topMarginMm}mm)
                    </span>
                  </div>

                  {/* Check Perforation Lines at 3.5" (31.8%) and 7.0" (63.6%) */}
                  <div 
                    className="absolute w-full border-b border-blue-500 border-dashed pointer-events-none"
                    style={{ top: '31.8%' }}
                  >
                    <span className="absolute right-1 -top-3 text-[7.5px] font-mono text-blue-600 bg-white px-1">
                      Perforation 1 (3.5")
                    </span>
                  </div>
                  <div 
                    className="absolute w-full border-b border-blue-500 border-dashed pointer-events-none"
                    style={{ top: '63.6%' }}
                  >
                    <span className="absolute right-1 -top-3 text-[7.5px] font-mono text-blue-600 bg-white px-1">
                      Perforation 2 (7.0")
                    </span>
                  </div>

                  {/* Dynamic Shifted Check Content Box */}
                  <div 
                    className="absolute inset-x-2 transition-transform duration-75"
                    style={{
                      top: `calc(1% + ${vOffset * 1.5}px)`,
                      height: '30%',
                      transform: `translateX(${hOffset * 1.5}px) scale(${scaleCorrectionPct / 100})`,
                    }}
                  >
                    {/* Check Mock Header */}
                    <div className="border border-slate-700 bg-slate-50/90 rounded p-1.5 h-full flex flex-col justify-between text-[8px]">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-bold text-slate-800 uppercase text-[7.5px]">{companyName}</div>
                          <div className="text-[6.5px] text-slate-500">Routing: {transitRouting}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-slate-900 font-mono text-[8px]">CHECK #{startingCheckNum}</div>
                          <div className="text-[6.5px] text-slate-600 font-mono">DATE: 10/20/2024</div>
                        </div>
                      </div>

                      {/* Pay to order line */}
                      <div className="border-b border-slate-400 pb-0.5 flex justify-between items-end text-[7px]">
                        <span className="text-slate-500 text-[6.5px]">PAY TO:</span>
                        <span className="font-bold text-slate-900 font-mono">MARCUS A. VANCE</span>
                        <span className="font-bold font-mono text-slate-900 bg-white px-1 border border-slate-300 text-[7.5px]">$3,755.94</span>
                      </div>

                      {/* MICR Line at bottom of check (0.625" clear band) */}
                      <div className="border-t border-emerald-500 pt-0.5 bg-emerald-50/70 text-center font-mono font-bold text-[7px] text-slate-900 tracking-wider">
                        ⑆{transitRouting}⑆ 004829⑈ 98214400192⑈
                      </div>
                    </div>
                  </div>

                  {/* Voucher 1 Mock Box */}
                  <div 
                    className="absolute inset-x-2 border border-slate-200 bg-slate-50/50 rounded p-1.5 text-[7px] flex flex-col justify-between"
                    style={{ top: '33%', height: '29%' }}
                  >
                    <div className="flex justify-between font-bold text-slate-700 text-[7px]">
                      <span>EMPLOYEE EARNINGS RECORD (STUB 1)</span>
                      <span>NET: $3,755.94</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-[6.5px] text-slate-500">
                      <div>Regular: 80.00 hrs</div>
                      <div>Fed Tax: $562.10</div>
                      <div>OASDI: $310.00</div>
                    </div>
                  </div>

                  {/* Voucher 2 Mock Box */}
                  <div 
                    className="absolute inset-x-2 border border-slate-200 bg-slate-50/50 rounded p-1.5 text-[7px] flex flex-col justify-between"
                    style={{ top: '65%', height: '32%' }}
                  >
                    <div className="flex justify-between font-bold text-slate-700 text-[7px]">
                      <span>EMPLOYER RETENTION COPY (STUB 2)</span>
                      <span>ACH NACHA: Cleared</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 text-[6.5px] text-slate-500">
                      <div>Gross: $5,000.00</div>
                      <div>State Tax: $212.50</div>
                      <div>Net: $3,755.94</div>
                    </div>
                  </div>

                  {/* Center Alignment Crosshairs */}
                  <div className="absolute top-1/2 left-1/2 w-4 h-4 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                    <div className="w-full h-0.5 bg-blue-600 absolute top-1/2 -translate-y-1/2" />
                    <div className="h-full w-0.5 bg-blue-600 absolute left-1/2 -translate-x-1/2" />
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 mt-2 text-center">
                  Red dashed box = Hardware non-printable margins. Elements inside will print without clipping.
                </p>
              </div>

              {/* Right Column: Interactive Sliders & Calibration Controls */}
              <div className="lg:col-span-6 space-y-4">
                {/* Horizontal X-Axis Offset */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-blue-600">swap_horiz</span>
                      <span>Horizontal Registration Offset (X-Axis)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-slate-900 bg-white px-2.5 py-0.5 rounded border border-slate-300 font-bold">
                        {hOffset > 0 ? `+${hOffset.toFixed(1)}` : hOffset.toFixed(1)} mm
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">({(hOffset / 25.4).toFixed(3)}")</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="-5.0"
                    max="5.0"
                    step="0.1"
                    value={hOffset}
                    onChange={(e) => setHOffset(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>-5.0 mm (Shift Left)</span>
                    <button 
                      type="button" 
                      onClick={() => setHOffset(0)} 
                      className="text-blue-600 underline font-semibold cursor-pointer"
                    >
                      0.0 mm Center
                    </button>
                    <span>+5.0 mm (Shift Right)</span>
                  </div>
                </div>

                {/* Vertical Y-Axis Offset */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-blue-600">swap_vert</span>
                      <span>Vertical Tray Feed Offset (Y-Axis)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-slate-900 bg-white px-2.5 py-0.5 rounded border border-slate-300 font-bold">
                        {vOffset > 0 ? `+${vOffset.toFixed(1)}` : vOffset.toFixed(1)} mm
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">({(vOffset / 25.4).toFixed(3)}")</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="-5.0"
                    max="5.0"
                    step="0.1"
                    value={vOffset}
                    onChange={(e) => setVOffset(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>-5.0 mm (Shift Up)</span>
                    <button 
                      type="button" 
                      onClick={() => setVOffset(0)} 
                      className="text-blue-600 underline font-semibold cursor-pointer"
                    >
                      0.0 mm Center
                    </button>
                    <span>+5.0 mm (Shift Down)</span>
                  </div>
                </div>

                {/* Paper Feed Stretch / Scale Factor Correction */}
                <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[18px] text-blue-600">aspect_ratio</span>
                      <span>Paper Feed Stretch / Scale Correction</span>
                    </div>
                    <span className="font-mono text-slate-900 bg-white px-2.5 py-0.5 rounded border border-slate-300 font-bold">
                      {scaleCorrectionPct.toFixed(2)} %
                    </span>
                  </div>
                  <input
                    type="range"
                    min="98.0"
                    max="102.0"
                    step="0.05"
                    value={scaleCorrectionPct}
                    onChange={(e) => setScaleCorrectionPct(parseFloat(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>98.0% (Shrink Feed)</span>
                    <button 
                      type="button" 
                      onClick={() => setScaleCorrectionPct(100.0)} 
                      className="text-blue-600 underline font-semibold cursor-pointer"
                    >
                      100.00% Exact
                    </button>
                    <span>102.0% (Expand Feed)</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => triggerToast(`Printing Ruler Alignment Calibration Grid to ${activePrinter.name}...`)}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-98"
                  >
                    <span className="material-symbols-outlined text-[18px]">straighten</span>
                    <span>Print Alignment Grid</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => triggerToast(`Printing Sample Test Check to ${activePrinter.name}...`)}
                    className="bg-slate-900 hover:bg-black text-white font-bold text-xs py-2.5 px-3 rounded-lg flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-98"
                  >
                    <span className="material-symbols-outlined text-[18px]">print</span>
                    <span>Print Test Check Sheet</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      savePrinterProfile({
                        printerId: activePrinter.id,
                        printerName: activePrinter.name,
                        paperSize: 'US Letter (8.5 × 11 in)',
                        orientation: 'portrait',
                        horizontalOffset: Math.round((hOffset / 25.4) * 1000) / 1000,
                        verticalOffset: Math.round((vOffset / 25.4) * 1000) / 1000,
                        scalePercent: 100,
                        lastCalibratedDate: new Date().toISOString().split('T')[0],
                        calibratedBy: 'Admin Calibration',
                      });
                      triggerToast(`Calibration profile successfully saved for ${activePrinter.name}`);
                    }}
                    className="col-span-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-all active:scale-98"
                  >
                    <span className="material-symbols-outlined text-[18px]">save</span>
                    <span>Save Calibration Profile for {activePrinter.name}</span>
                  </button>
                </div>

                <div className="bg-[#eff5fd] border border-[#d2e2f3] rounded-lg p-3 text-xs flex items-start gap-2">
                  <span className="material-symbols-outlined text-blue-600 text-[18px] shrink-0 mt-0.5">lightbulb</span>
                  <p className="text-slate-700 text-[11px] leading-relaxed">
                    <strong>Calibration tip:</strong> Print the alignment grid onto blank paper, then lay it over your pre-printed check stock up to a light source. Read the millimeter grid coordinate intersecting the MICR baseline and perforation, and slide the offset knobs to match.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 4: ASSETS TAB */}
      {activeTab === 'assets' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Security Stock & Digital Asset Inventory</h3>
                <p className="text-xs text-slate-500">Manage 24# MOCR paper stock reams, digital signature certificates, and void pantographs.</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className="bg-black text-white text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">visibility</span>
                <span>Back to Preview</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-slate-500">Active Check Stock</div>
                <div className="font-bold text-slate-900 text-sm">24# DocuGard MOCR</div>
                <p className="text-slate-600 text-[11px]">Chemical sensitive paper with hidden VOID pantograph on photocopiers.</p>
                <div className="text-emerald-700 font-bold text-[11px] pt-1">Remaining: 1,840 Sheets</div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-slate-500">Signatures on File</div>
                <div className="font-bold text-slate-900 text-sm">Dual Treasury & Controller</div>
                <p className="text-slate-600 text-[11px]">Hardware security module (HSM) verified vector signature curves.</p>
                <div className="text-blue-700 font-bold text-[11px] pt-1">PKI Verified: Active</div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-1.5">
                <div className="text-[10px] font-mono uppercase text-slate-500">MICR Toner Cartridge</div>
                <div className="font-bold text-slate-900 text-sm">HP CF289A Magnetic Toner</div>
                <p className="text-slate-600 text-[11px]">High-yield iron oxide cartridge calibrated for 600 DPI output.</p>
                <div className="text-emerald-700 font-bold text-[11px] pt-1">Cartridge Level: 78%</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FIXED BOTTOM NAVIGATION DOCK */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg px-4 py-2">
        <div className="max-w-md mx-auto flex items-center justify-around">
          {/* DESIGNER TAB */}
          <button
            type="button"
            onClick={() => setActiveTab('designer')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-md transition-colors cursor-pointer ${
              activeTab === 'designer' ? 'text-black font-bold' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">design_services</span>
            <span className="font-mono text-[9.5px] uppercase tracking-wider">DESIGNER</span>
          </button>

          {/* CALIBRATE TAB */}
          <button
            type="button"
            onClick={() => setActiveTab('calibrate')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-md transition-colors cursor-pointer ${
              activeTab === 'calibrate' ? 'text-black font-bold' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">tune</span>
            <span className="font-mono text-[9.5px] uppercase tracking-wider">CALIBRATE</span>
          </button>

          {/* ASSETS TAB */}
          <button
            type="button"
            onClick={() => setActiveTab('assets')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-md transition-colors cursor-pointer ${
              activeTab === 'assets' ? 'text-black font-bold' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">inventory_2</span>
            <span className="font-mono text-[9.5px] uppercase tracking-wider">ASSETS</span>
          </button>

          {/* PREVIEW TAB (Active by default!) */}
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-md transition-colors cursor-pointer ${
              activeTab === 'preview' ? 'text-black font-bold border-b-2 border-black pb-0.5' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">verified</span>
            <span className="font-mono text-[9.5px] uppercase tracking-wider">PREVIEW</span>
          </button>
        </div>
      </nav>

      {/* MODAL 1: PRINT TEST CHECK CONFIRMATION */}
      {showTestPrintModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">print</span>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Print Test Check Verification</h3>
                <p className="text-xs text-slate-500">Sheet #{record.sheetNumber} • {record.payeeName}</p>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Check Number:</span>
                <span className="font-mono font-bold text-slate-900">#{record.checkNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Disbursement Amount:</span>
                <span className="font-mono font-bold text-[#006c49]">${record.netPay.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Hardware Target:</span>
                <span className="text-slate-900 font-semibold">Production HP LaserJet M507 (Tray 2)</span>
              </div>
              <div className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
                Note: Ensure security check paper is loaded face-down in Tray 2 with MICR toner active.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowTestPrintModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecutePrint}
                className="bg-black text-white hover:bg-slate-900 px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">print</span>
                <span>Send to Printer</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: BATCH PRINT PDF PREPARATION */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-600 text-[22px]">picture_as_pdf</span>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Generate Batch Print PDF</h3>
                  <p className="text-xs text-slate-500">Precision Payroll Run — Cycle #24</p>
                </div>
              </div>
              <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold">
                18 Sheets Staged
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <span className="text-slate-500 text-[10px] block">TOTAL CHECKS</span>
                  <span className="font-mono font-bold text-sm text-slate-900">18 Checks</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block">TOTAL VALUE</span>
                  <span className="font-mono font-bold text-sm text-[#006c49]">$74,210.50</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block">CHECK RANGE</span>
                  <span className="font-mono font-bold text-sm text-slate-900">#004829 - #004846</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg p-3 max-h-48 overflow-y-auto space-y-1.5 divide-y divide-slate-100">
                {CHECK_CYCLE_DATA.map((chk) => (
                  <div key={chk.sheetNumber} className="flex items-center justify-between pt-1 text-[11px]">
                    <span className="font-mono text-slate-500">Sheet {chk.sheetNumber} (#{chk.checkNumber})</span>
                    <span className="font-medium text-slate-900">{chk.payeeName}</span>
                    <span className="font-mono font-semibold text-slate-800">${chk.netPay.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowBatchModal(false);
                  triggerToast('18-sheet batch payroll PDF generated and ready for print spooling.');
                  setTimeout(() => {
                    window.print();
                  }, 400);
                }}
                className="bg-black hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <span className="material-symbols-outlined text-[16px]">download</span>
                <span>Download Batch PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
