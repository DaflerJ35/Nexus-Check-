import { 
  PrinterDevice, 
  PrinterCalibrationProfile, 
  CheckStockTemplate, 
  PrinterMargins 
} from '../types';

// Standard Windows / Desktop Installed Printers
export const INSTALLED_PRINTERS: PrinterDevice[] = [
  {
    id: 'hp-laserjet-m507',
    name: 'HP LaserJet Enterprise M507 (Tray 2 MICR)',
    manufacturer: 'HP',
    connectionType: 'Network / Wi-Fi',
    driverName: 'HP LaserJet Enterprise M507 PCL 6 Driver',
    isDefault: true,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'Executive (7.25 × 10.5 in)'],
    hardwareMargins: { top: 0.166, bottom: 0.166, left: 0.166, right: 0.166 },
    dpiResolutions: [600, 1200],
    defaultDpi: 600,
    trays: ['Tray 1 (Multi-Purpose / Envelope)', 'Tray 2 (Security Check Stock)', 'Tray 3 (Standard 20# Plain)'],
    supportsDuplex: true,
    supportsBorderless: false,
  },
  {
    id: 'hp-officejet-9025e',
    name: 'HP OfficeJet Pro 9025e All-in-One',
    manufacturer: 'HP',
    connectionType: 'Network / Wi-Fi',
    driverName: 'HP OfficeJet Pro 9020 series PCL-3',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'A4 (8.27 × 11.69 in)'],
    hardwareMargins: { top: 0.13, bottom: 0.13, left: 0.13, right: 0.13 },
    dpiResolutions: [300, 600, 1200],
    defaultDpi: 600,
    trays: ['Tray 1 (Check / Form Tray)', 'Tray 2 (Plain Paper)'],
    supportsDuplex: true,
    supportsBorderless: true,
  },
  {
    id: 'hp-deskjet-4155e',
    name: 'HP DeskJet 4155e All-in-One',
    manufacturer: 'HP',
    connectionType: 'USB Direct',
    driverName: 'HP DeskJet 4100 series Basic Driver',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)'],
    hardwareMargins: { top: 0.125, bottom: 0.500, left: 0.125, right: 0.125 }, // DeskJet requires 0.5" bottom margin!
    dpiResolutions: [300, 600],
    defaultDpi: 300,
    trays: ['Rear Input Tray'],
    supportsDuplex: false,
    supportsBorderless: false,
  },
  {
    id: 'canon-mf455dw',
    name: 'Canon imageCLASS MF455dw Laser',
    manufacturer: 'Canon',
    connectionType: 'Network / Wi-Fi',
    driverName: 'Canon Generic Plus UFR II Printer Driver',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'Executive (7.25 × 10.5 in)'],
    hardwareMargins: { top: 0.197, bottom: 0.197, left: 0.197, right: 0.197 },
    dpiResolutions: [600, 1200],
    defaultDpi: 600,
    trays: ['Multi-Purpose Feeder (Tray 1)', 'Cassette 1 (Security Stock)'],
    supportsDuplex: true,
    supportsBorderless: false,
  },
  {
    id: 'canon-pixma-tr8620a',
    name: 'Canon PIXMA TR8620a Inkjet',
    manufacturer: 'Canon',
    connectionType: 'Network / Wi-Fi',
    driverName: 'Canon TR8600 series Driver',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'A4 (8.27 × 11.69 in)'],
    hardwareMargins: { top: 0.12, bottom: 0.12, left: 0.12, right: 0.12 },
    dpiResolutions: [300, 600, 1200],
    defaultDpi: 600,
    trays: ['Rear Paper Tray', 'Front Cassette'],
    supportsDuplex: true,
    supportsBorderless: true,
  },
  {
    id: 'epson-ecotank-4850',
    name: 'Epson EcoTank ET-4850 Supertank',
    manufacturer: 'Epson',
    connectionType: 'Network / Wi-Fi',
    driverName: 'EPSON ET-4850 Series Driver',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'Executive (7.25 × 10.5 in)'],
    hardwareMargins: { top: 0.12, bottom: 0.12, left: 0.12, right: 0.12 },
    dpiResolutions: [300, 600, 1200],
    defaultDpi: 600,
    trays: ['Paper Cassette 1', 'Rear Single Sheet Feed'],
    supportsDuplex: true,
    supportsBorderless: true,
  },
  {
    id: 'epson-workforce-7840',
    name: 'Epson WorkForce Pro WF-7840 Wide-Format',
    manufacturer: 'Epson',
    connectionType: 'Network / Wi-Fi',
    driverName: 'EPSON WF-7840 Series PCL 6',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'Tabloid (11 × 17 in)'],
    hardwareMargins: { top: 0.12, bottom: 0.12, left: 0.12, right: 0.12 },
    dpiResolutions: [600, 1200],
    defaultDpi: 600,
    trays: ['Cassette 1 (Letter)', 'Cassette 2 (Payroll Stock)', 'Rear Feed'],
    supportsDuplex: true,
    supportsBorderless: true,
  },
  {
    id: 'brother-hll6200dw',
    name: 'Brother HL-L6200DW High-Speed Business Laser',
    manufacturer: 'Brother',
    connectionType: 'Network / Wi-Fi',
    driverName: 'Brother HL-L6200DW series PCL 6',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'Executive (7.25 × 10.5 in)'],
    hardwareMargins: { top: 0.166, bottom: 0.166, left: 0.166, right: 0.166 },
    dpiResolutions: [600, 1200],
    defaultDpi: 1200,
    trays: ['Multi-Purpose Tray (MP)', 'Tray 1 (Check Paper)'],
    supportsDuplex: true,
    supportsBorderless: false,
  },
  {
    id: 'brother-mfc-j5855dw',
    name: 'Brother MFC-J5855DW INKvestment Inkjet',
    manufacturer: 'Brother',
    connectionType: 'Network / Wi-Fi',
    driverName: 'Brother MFC-J5855DW series',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'Ledger (11 × 17 in)'],
    hardwareMargins: { top: 0.13, bottom: 0.13, left: 0.13, right: 0.13 },
    dpiResolutions: [300, 600, 1200],
    defaultDpi: 600,
    trays: ['Tray 1 (Payroll Stock)', 'Manual Feed Slot'],
    supportsDuplex: true,
    supportsBorderless: true,
  },
  {
    id: 'ms-print-to-pdf',
    name: 'Microsoft Print to PDF',
    manufacturer: 'Microsoft',
    connectionType: 'Virtual Driver',
    driverName: 'Microsoft Print to PDF Driver',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)', 'A4 (8.27 × 11.69 in)'],
    hardwareMargins: { top: 0.0, bottom: 0.0, left: 0.0, right: 0.0 }, // Exact zero margins
    dpiResolutions: [300, 600],
    defaultDpi: 600,
    trays: ['Virtual Output Stream'],
    supportsDuplex: false,
    supportsBorderless: true,
  },
  {
    id: 'windows-generic-driver',
    name: 'Standard Windows Generic / Text Only Driver',
    manufacturer: 'Generic',
    connectionType: 'USB Direct',
    driverName: 'Generic / Text Only PCL',
    isDefault: false,
    status: 'Ready',
    supportedPaperSizes: ['US Letter (8.5 × 11 in)', 'Legal (8.5 × 14 in)'],
    hardwareMargins: { top: 0.25, bottom: 0.25, left: 0.25, right: 0.25 },
    dpiResolutions: [300, 600],
    defaultDpi: 300,
    trays: ['Default Form Feeder'],
    supportsDuplex: false,
    supportsBorderless: false,
  }
];

// Check Stock Format Profiles
export const CHECK_STOCK_TEMPLATES: CheckStockTemplate[] = [
  {
    id: 'check-top',
    name: 'Check on Top (Standard 2-Voucher Below)',
    description: 'Top 3.5" check with two 3.75" earnings stubs below. Standard QuickBooks / ADP layout.',
    checkPosition: 'top',
    checkHeightInches: 3.5,
    voucherCount: 2,
    perforationOffsets: [3.5, 7.25],
  },
  {
    id: 'check-middle',
    name: 'Check in Middle (Stub Above & Below)',
    description: 'Middle 3.5" check with top voucher (3.5") and bottom record voucher (4.0").',
    checkPosition: 'middle',
    checkHeightInches: 3.5,
    voucherCount: 2,
    perforationOffsets: [3.5, 7.0],
  },
  {
    id: 'check-bottom',
    name: 'Check on Bottom (2 Vouchers Above)',
    description: 'Two vouchers at top (3.5" each) with check positioned at the bottom 4.0".',
    checkPosition: 'bottom',
    checkHeightInches: 3.5,
    voucherCount: 2,
    perforationOffsets: [3.5, 7.0],
  },
  {
    id: 'check-3-per-page',
    name: '3 Checks Per Page (Multi-Disbursement Run)',
    description: 'Three equal 3.66" payroll or vendor checks on one Letter page without stubs.',
    checkPosition: 'three_per_page',
    checkHeightInches: 3.66,
    voucherCount: 0,
    perforationOffsets: [3.66, 7.33],
  },
  {
    id: 'check-blank-custom',
    name: 'Blank Custom Layout',
    description: 'Fully flexible canvas for specialized blank security check stock and custom bank forms.',
    checkPosition: 'custom',
    checkHeightInches: 3.5,
    voucherCount: 2,
    perforationOffsets: [3.5, 7.0],
  }
];

// Storage key for printer profiles
const STORAGE_KEY_PROFILES = 'nexus_printer_calibration_profiles';

// Default Profiles per printer
export const DEFAULT_PROFILES: Record<string, PrinterCalibrationProfile> = {
  'hp-laserjet-m507': {
    printerId: 'hp-laserjet-m507',
    printerName: 'HP LaserJet Enterprise M507 (Tray 2 MICR)',
    paperSize: 'US Letter (8.5 × 11 in)',
    orientation: 'portrait',
    horizontalOffset: 0.0,
    verticalOffset: 0.0,
    scalePercent: 100,
    lastCalibratedDate: '2026-09-01',
    calibratedBy: 'Hardware Auto-Detect',
  },
  'hp-officejet-9025e': {
    printerId: 'hp-officejet-9025e',
    printerName: 'HP OfficeJet Pro 9025e All-in-One',
    paperSize: 'US Letter (8.5 × 11 in)',
    orientation: 'portrait',
    horizontalOffset: 0.03,
    verticalOffset: -0.06,
    scalePercent: 100,
    lastCalibratedDate: '2026-08-28',
    calibratedBy: 'Admin Calibration',
  },
  'canon-mf455dw': {
    printerId: 'canon-mf455dw',
    printerName: 'Canon imageCLASS MF455dw Laser',
    paperSize: 'US Letter (8.5 × 11 in)',
    orientation: 'portrait',
    horizontalOffset: -0.02,
    verticalOffset: 0.01,
    scalePercent: 100,
    lastCalibratedDate: '2026-08-15',
    calibratedBy: 'System Default',
  },
};

export const getSavedProfiles = (): Record<string, PrinterCalibrationProfile> => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_PROFILES);
    if (saved) {
      return { ...DEFAULT_PROFILES, ...JSON.parse(saved) };
    }
  } catch {
    // Ignore storage parse errors
  }
  return DEFAULT_PROFILES;
};

export const savePrinterProfile = (profile: PrinterCalibrationProfile): void => {
  try {
    const current = getSavedProfiles();
    current[profile.printerId] = profile;
    localStorage.setItem(STORAGE_KEY_PROFILES, JSON.stringify(current));
  } catch (e) {
    console.error('Failed to save printer calibration profile:', e);
  }
};

// Physical Layout Calculations
export interface PhysicalDimensions {
  pageWidthInches: number;
  pageHeightInches: number;
  printableWidthInches: number;
  printableHeightInches: number;
  printableAreaOriginX: number;
  printableAreaOriginY: number;
  margins: PrinterMargins;
}

export const calculatePrintableArea = (
  printer: PrinterDevice,
  paperSizeName: string = 'US Letter (8.5 × 11 in)'
): PhysicalDimensions => {
  let pageWidth = 8.5;
  let pageHeight = 11.0;

  if (paperSizeName.includes('Legal')) {
    pageWidth = 8.5;
    pageHeight = 14.0;
  } else if (paperSizeName.includes('A4')) {
    pageWidth = 8.27;
    pageHeight = 11.69;
  } else if (paperSizeName.includes('Executive')) {
    pageWidth = 7.25;
    pageHeight = 10.5;
  }

  const m = printer.hardwareMargins;
  const printableWidth = Math.max(0, pageWidth - (m.left + m.right));
  const printableHeight = Math.max(0, pageHeight - (m.top + m.bottom));

  return {
    pageWidthInches: pageWidth,
    pageHeightInches: pageHeight,
    printableWidthInches: printableWidth,
    printableHeightInches: printableHeight,
    printableAreaOriginX: m.left,
    printableAreaOriginY: m.top,
    margins: m,
  };
};

// Unit conversions
export const inchesToMm = (inches: number): number => Math.round(inches * 25.4 * 100) / 100;
export const mmToInches = (mm: number): number => Math.round((mm / 25.4) * 1000) / 1000;
export const inchesToPoints = (inches: number): number => Math.round(inches * 72 * 10) / 10;
export const inchesToPixels = (inches: number, dpi: number = 600): number => Math.round(inches * dpi);
