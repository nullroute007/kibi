export interface Preset {
  id: string;
  label: string;
  maxKB: number;
  w?: number;
  h?: number;
  verifiedAt: string | null; // set a date (YYYY-MM-DD) only after checking the official source
}

// Starter values only. Verify each against the official portal, then set verifiedAt.
export const PRESETS: Preset[] = [
  { id: 'cnic', label: 'CNIC / NADRA photo', maxKB: 100, verifiedAt: null },
  { id: 'passport', label: 'Passport 35Ã—45 mm', maxKB: 100, w: 413, h: 531, verifiedAt: null },
  { id: 'fpsc', label: 'FPSC photo', maxKB: 100, verifiedAt: null },
  { id: 'ppsc', label: 'PPSC photo', maxKB: 100, verifiedAt: null },
  { id: 'usvisa', label: 'US visa photo', maxKB: 240, w: 600, h: 600, verifiedAt: null },
  { id: 'signature', label: 'Signature', maxKB: 20, verifiedAt: null },
];
