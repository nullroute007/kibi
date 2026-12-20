import { z } from 'zod';

export const PresetFormatSchema = z.enum(['jpeg', 'webp', 'png', 'pdf']);
export const PresetRegionSchema = z.enum(['PK', 'US', 'UK', 'EU', 'Global']);
export const PresetCategorySchema = z.enum([
  'id',
  'passport',
  'exam',
  'admission',
  'visa',
  'document',
  'chat',
]);

export const PresetSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  labelUr: z.string().min(1),
  region: PresetRegionSchema,
  category: PresetCategorySchema,
  maxKB: z.number().int().positive(),
  minKB: z.number().int().positive().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  dpi: z.number().int().positive().optional(),
  format: PresetFormatSchema,
  background: z.string().optional(),
  requireText: z.boolean().optional(),
  note: z.string().optional(),
  noteUr: z.string().optional(),
  source: z.string().url(),
  verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type Preset = z.infer<typeof PresetSchema>;
export type PresetFormat = z.infer<typeof PresetFormatSchema>;
export type PresetRegion = z.infer<typeof PresetRegionSchema>;
export type PresetCategory = z.infer<typeof PresetCategorySchema>;

export const PresetsArraySchema = z.array(PresetSchema);
