import type { ComponentType } from 'react';
import type { Locale } from '../lib/tools';
import { BatchTool } from './BatchTool';
import { SignatureMaker } from './SignatureMaker';
import { MergePdf, SplitPdf } from './PdfMergeSplit';
import { OcrTool } from './OcrTool';
import { QrMaker } from './QrMaker';
import { VideoTool } from './VideoTool';

export interface PanelProps { locale: Locale; sub?: string }

/* Tools that have their own full panel. */
export const PANELS: Record<string, ComponentType<PanelProps>> = {
  batch: BatchTool,
  sign: SignatureMaker,
  merge: MergePdf,
  split: SplitPdf,
  ocr: OcrTool,
  qr: QrMaker,
  video: VideoTool,
};