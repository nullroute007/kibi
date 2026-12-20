'use client';
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { Locale } from '../lib/tools';

export interface PanelProps { locale: Locale; sub?: string }

function Loading() { return <p className="muted">Loading…</p>; }
const opts = { ssr: false, loading: Loading };

/* Each tool loads only when you open it (keeps the first page light and fast). */
export const PANELS: Record<string, ComponentType<PanelProps>> = {
  batch: dynamic(() => import('./BatchTool').then((m) => m.BatchTool), opts),
  sign: dynamic(() => import('./SignatureMaker').then((m) => m.SignatureMaker), opts),
  merge: dynamic(() => import('./PdfMergeSplit').then((m) => m.MergePdf), opts),
  split: dynamic(() => import('./PdfMergeSplit').then((m) => m.SplitPdf), opts),
  ocr: dynamic(() => import('./OcrTool').then((m) => m.OcrTool), opts),
  qr: dynamic(() => import('./QrMaker').then((m) => m.QrMaker), opts),
  video: dynamic(() => import('./VideoTool').then((m) => m.VideoTool), opts),
};