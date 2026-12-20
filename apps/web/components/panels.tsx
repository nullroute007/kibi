import type { ComponentType } from 'react';
import type { Locale } from '../lib/tools';
import { BatchTool } from './BatchTool';

export interface PanelProps { locale: Locale; sub?: string }

/* Tools that have their own full panel. Part 2 adds more here. */
export const PANELS: Record<string, ComponentType<PanelProps>> = {
  batch: BatchTool,
};
