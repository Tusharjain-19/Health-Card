import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { BrandLogo, Button } from '@healthcard/ui';
import { usePageMeta } from '../lib/seo';

const NAV_LINKS = [
  { to: '/how-it-works', label: 'How it works' },
  { to: '/organisations', label: 'Organisations' },
  { to: '/security', label: 'Security' },
  { to: '/track', label: 'Track' },
  { to: '/faq', label: 'FAQ' },
];

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  usePageMeta(location.pathname);

  return (
    <div data-panel="public" className="min-h-screen flex flex-col bg-[var(--paper)] text-[var(--ink)]">
      <header className="glass-surface sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="hover:opacity-95 hc-transition">
            <BrandLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
            {NAV_LINKS.map((link) => {
              const active = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`hc-transition rounded-lg px-3.5 py-2 ${
                    active
                      ? 'bg-[#E3F0ED] text-[#0C594B] font-semibold'
                      : 'text-[#52605D] hover:bg-[#EFECE4] hover:text-[#111C1A]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Log in
              </Button>
            </Link>
            <Link to="/apply">
              <Button variant="primary" size="sm">
                Apply now
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFDBD0] bg-white text-lg font-bold text-[#111C1A] hover:bg-[#EFECE4] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? '×' : '≡'}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[var(--line)] bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col gap-1 text-sm font-medium">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2.5 ${
                    location.pathname === link.to
                      ? 'bg-[#E3F0ED] text-[#0C594B] font-semibold'
                      : 'hover:bg-[#EFECE4]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[var(--line)]">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="secondary" className="w-full">
                  Log in
                </Button>
              </Link>
              <Link to="/apply" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="primary" className="w-full">
                  Apply now
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[var(--line)] bg-[#111C1A] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-4">
              <BrandLogo dark />
              <p className="text-sm leading-relaxed text-white/70 max-w-xs">
                One lifelong, patient-owned health record - opened at any hospital, lab, or pharmacy
                only with your QR card and OTP.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">Platform</p>
              <ul className="space-y-2 text-sm text-white/75">
                <li><Link to="/" className="hover:text-white">Home</Link></li>
                <li><Link to="/how-it-works" className="hover:text-white">How it works</Link></li>
                <li><Link to="/organisations" className="hover:text-white">For organisations</Link></li>
                <li><Link to="/security" className="hover:text-white">Security &amp; privacy</Link></li>
                <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">Apply Online</p>
              <ul className="space-y-2 text-sm text-white/75">
                <li><Link to="/apply/patient" className="hover:text-white">Patient HealthCard</Link></li>
                <li><Link to="/apply/doctor" className="hover:text-white">Doctor ID Registration</Link></li>
                <li><Link to="/apply/org/hospital" className="hover:text-white">Hospital / Clinic</Link></li>
                <li><Link to="/apply/org/lab" className="hover:text-white">Diagnostic Laboratory</Link></li>
                <li><Link to="/apply/org/pharmacy" className="hover:text-white">Pharmacy</Link></li>
                <li><Link to="/apply/org/insurer" className="hover:text-white">Insurer / TPA</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">Quick Access</p>
              <ul className="space-y-2 text-sm text-white/75">
                <li><Link to="/track" className="hover:text-white">Track application</Link></li>
                <li><Link to="/login" className="hover:text-white">Sign in</Link></li>
                <li><Link to="/found" className="hover:text-white">Report a found card</Link></li>
                <li className="pt-1 text-xs text-white/55">Support: help@healthcard.health</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>HealthCard - Patient-Owned Health Record Platform.</p>
            <p>© 2026 HealthCard</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
