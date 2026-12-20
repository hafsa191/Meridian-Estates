import type { ThemeId } from '../types/brokerage';

export interface ThemePreset {
  id: ThemeId;
  name: string;
  description: string;
  primaryHex: string;
  secondaryHex: string;
  bgHex: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'luxury-gold',
    name: 'Champagne Brass',
    description: 'Gallery white with matte champagne brass',
    primaryHex: '#8C6D3F',
    secondaryHex: '#141413',
    bgHex: '#FFFFFF',
  },
  {
    id: 'deep-blue',
    name: 'Deep Navy',
    description: 'Crisp white with tailored architectural navy',
    primaryHex: '#1E3A5F',
    secondaryHex: '#111827',
    bgHex: '#FFFFFF',
  },
  {
    id: 'emerald',
    name: 'Forest Emerald',
    description: 'Pure white with restrained botanical green',
    primaryHex: '#1F513F',
    secondaryHex: '#141917',
    bgHex: '#FFFFFF',
  },
  {
    id: 'burgundy',
    name: 'Oxblood',
    description: 'Clean stone white with deep oxblood wine',
    primaryHex: '#6E2433',
    secondaryHex: '#181314',
    bgHex: '#FFFFFF',
  },
  {
    id: 'slate',
    name: 'Graphite Slate',
    description: 'Minimal white with monochrome architectural slate',
    primaryHex: '#334155',
    secondaryHex: '#0F172A',
    bgHex: '#FFFFFF',
  },
  {
    id: 'modern-teal',
    name: 'Ocean Teal',
    description: 'Airy white with muted mineral teal',
    primaryHex: '#1B5E63',
    secondaryHex: '#121A1B',
    bgHex: '#FFFFFF',
  },
];

export function isValidThemeId(value: string): value is ThemeId {
  return THEME_PRESETS.some((t) => t.id === value);
}
