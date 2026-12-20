import rawPresets from './presets.json';
import { PresetsArraySchema, type Preset } from './schema';

export * from './schema';

export const presets: Preset[] = PresetsArraySchema.parse(rawPresets);

export function getPresetById(id: string): Preset | undefined {
  return presets.find((p) => p.id === id);
}
