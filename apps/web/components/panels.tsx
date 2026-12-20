'use client';
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import type { Locale } from '../lib/tools';

export interface PanelProps { locale: Locale; sub?: string }

function Loading() { return <p className="muted">Loading…</p>; }

/* Each tool loads only when you open it (keeps the first page light and fast). */
export const PANELS: Record<string, ComponentType<PanelProps>> = {
  batch: dynamic(() => import('./BatchTool').then((m) => m.BatchTool), { ssr: false, loading: Loading }),
  sign: dynamic(() => import('./SignatureMaker').then((m) => m.SignatureMaker), { ssr: false, loading: Loading }),
  merge: dynamic(() => import('./PdfMergeSplit').then((m) => m.MergePdf), { ssr: false, loading: Loading }),
  split: dynamic(() => import('./PdfMergeSplit').then((m) => m.SplitPdf), { ssr: false, loading: Loading }),
  ocr: dynamic(() => import('./OcrTool').then((m) => m.OcrTool), { ssr: false, loading: Loading }),
  qr: dynamic(() => import('./QrMaker').then((m) => m.QrMaker), { ssr: false, loading: Loading }),
  video: dynamic(() => import('./VideoTool').then((m) => m.VideoTool), { ssr: false, loading: Loading }),
};