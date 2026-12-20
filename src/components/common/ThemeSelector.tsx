import { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { THEME_PRESETS } from '../../theme/themes';
import { useTheme } from '../../context/ThemeContext';
import type { ThemeId } from '../../types/brokerage';

export function ThemeSelector({
  onThemeSelect,
  compact = false,
}: {
  onThemeSelect?: (themeId: ThemeId) => void;
  compact?: boolean;
}) {
  const { themeId, setThemeId } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentTheme = THEME_PRESETS.find((t) => t.id === themeId) || THEME_PRESETS[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSelect = (id: ThemeId) => {
    setThemeId(id);
    onThemeSelect?.(id);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select brand theme"
        className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border theme-transition whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          backgroundColor: 'var(--theme-card)',
          color: 'var(--theme-text)',
          borderColor: 'var(--theme-border)',
        }}
      >
        <span
          className="w-3 h-3 rounded-sm shrink-0"
          style={{ backgroundColor: currentTheme.primaryHex }}
          aria-hidden="true"
        />
        {!compact && <span>{currentTheme.name}</span>}
        {compact && <Palette className="w-3.5 h-3.5" aria-hidden="true" />}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Available themes"
          className="absolute right-0 mt-2 w-64 rounded-xl border shadow-lg p-2 z-50 theme-transition"
          style={{
            backgroundColor: 'var(--theme-card)',
            borderColor: 'var(--theme-border)',
            color: 'var(--theme-text)',
          }}
        >
          <div
            className="px-2.5 py-1.5 text-xs font-semibold border-b mb-1"
            style={{ color: 'var(--theme-text-muted)', borderColor: 'var(--theme-border)' }}
          >
            Brand Theme Presets
          </div>
          <div className="space-y-1">
            {THEME_PRESETS.map((preset) => {
              const isSelected = preset.id === themeId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(preset.id)}
                  className="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--theme-accent-soft)' : 'transparent',
                    color: 'var(--theme-text)',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-4 h-4 rounded-sm shrink-0 border"
                      style={{
                        backgroundColor: preset.primaryHex,
                        borderColor: preset.secondaryHex,
                      }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{preset.name}</div>
                      <div
                        className="text-[11px] truncate"
                        style={{ color: 'var(--theme-text-muted)' }}
                      >
                        {preset.description}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <Check
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: 'var(--theme-primary)' }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
