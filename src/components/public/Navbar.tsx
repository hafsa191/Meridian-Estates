import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ThemeSelector } from '../common/ThemeSelector';
import type { ThemeId } from '../../types/brokerage';

export function Navbar({
  companyName,
  onOpenAdmin,
  onThemeChange,
}: {
  companyName: string;
  onOpenAdmin: () => void;
  onThemeChange?: (themeId: ThemeId) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Properties', href: '#properties' },
    { label: 'Process', href: '#process' },
    { label: 'Services', href: '#services' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header
      className="fixed top-0 inset-x-0 z-40 transition-colors duration-250 border-b"
      style={{
        backgroundColor: scrolled ? 'rgba(255, 255, 255, 0.96)' : 'rgba(20, 20, 19, 0.18)',
        backdropFilter: 'blur(12px)',
        borderColor: scrolled ? 'var(--theme-border)' : 'rgba(255, 255, 255, 0.12)',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#home"
          className="font-editorial text-xl font-medium tracking-tight whitespace-nowrap shrink-0 transition-colors"
          style={{ color: scrolled ? 'var(--theme-text)' : '#FFFFFF' }}
        >
          {companyName}
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 whitespace-nowrap shrink-0 transition-opacity hover:opacity-75"
              style={{
                color: scrolled ? 'var(--theme-text-muted)' : 'rgba(255, 255, 255, 0.88)',
              }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <ThemeSelector onThemeSelect={onThemeChange} compact />
          <button
            type="button"
            onClick={onOpenAdmin}
            className="btn-primary px-4 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0"
          >
            Admin
          </button>
        </div>

        <div className="flex md:hidden items-center gap-2 shrink-0">
          <ThemeSelector compact onThemeSelect={onThemeChange} />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="p-2 rounded-md border cursor-pointer"
            style={{
              borderColor: scrolled ? 'var(--theme-border)' : 'rgba(255,255,255,0.28)',
              backgroundColor: scrolled ? '#FFFFFF' : 'rgba(20,20,19,0.4)',
              color: scrolled ? 'var(--theme-text)' : '#FFFFFF',
            }}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className="md:hidden border-t px-5 py-4 space-y-2"
          style={{
            backgroundColor: '#FFFFFF',
            borderColor: 'var(--theme-border)',
          }}
        >
          <nav className="flex flex-col text-sm font-medium">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 border-b"
                style={{
                  color: 'var(--theme-text)',
                  borderColor: 'var(--theme-border)',
                }}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="btn-primary w-full mt-2 py-2.5 text-xs font-semibold rounded-md cursor-pointer"
          >
            Admin Portal
          </button>
        </div>
      )}
    </header>
  );
}
