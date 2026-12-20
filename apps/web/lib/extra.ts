import type { MegaGroup } from './tools';
import type { SeoPage } from './site';

/* Part 2 tools plug in here. */
export const EXTRA_MEGA: MegaGroup[] = [];
export const EXTRA_INFO: Record<string, Record<'en' | 'ur', { title: string; desc: string }>> = {};
export const EXTRA_PAGES: SeoPage[] = [];
