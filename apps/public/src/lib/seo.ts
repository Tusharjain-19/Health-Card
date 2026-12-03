import { useEffect } from 'react';

interface RouteMeta {
  title: string;
  description: string;
  robots?: 'index, follow' | 'noindex, nofollow';
}

const DEFAULT_META: RouteMeta = {
  title: 'HealthCard | Patient-Owned Digital Health Record & QR Card',
  description:
    'One lifelong, OTP-gated health record opened across hospitals, labs, pharmacies, and insurers with a revocable QR card.',
  robots: 'index, follow',
};

const ROUTE_META: Record<string, RouteMeta> = {
  '/': DEFAULT_META,
  '/how-it-works': {
    title: 'How It Works | HealthCard',
    description:
      'Learn how HealthCard connects patients, doctors, hospitals, labs, and pharmacies with OTP consent, Verhoeff IDs, and append-only records.',
    robots: 'index, follow',
  },
  '/organisations': {
    title: 'For Hospitals, Labs, Pharmacies & Insurers | HealthCard',
    description:
      'Role-scoped clinical workspaces for hospitals, diagnostic laboratories, pharmacies, insurers, and doctors.',
    robots: 'index, follow',
  },
  '/security': {
    title: 'Security, Consent & Verhoeff Safety | HealthCard',
    description:
      'Zero-PII QR tokens, Verhoeff check digits, append-only medical records, transparent audit logs, and DPDP Act 2023 alignment.',
    robots: 'index, follow',
  },
  '/faq': {
    title: 'Frequently Asked Questions | HealthCard',
    description:
      'Answers on OTP-gated access, SMS support without a smartphone, lost card blocking, emergency access, and record amendments.',
    robots: 'index, follow',
  },
  '/apply': {
    title: 'Apply Online | HealthCard',
    description:
      'Apply for a Patient HealthCard, 10-digit Doctor ID, or register a Hospital, Diagnostic Lab, Pharmacy, or Insurer.',
    robots: 'index, follow',
  },
  '/apply/patient': {
    title: 'Patient Card Application | HealthCard',
    description: 'Apply online for your lifelong patient-owned HealthCard.',
    robots: 'index, follow',
  },
  '/apply/doctor': {
    title: 'Doctor ID Application | HealthCard',
    description: 'Apply for a verified 10-digit Doctor ID to scan patient HealthCards.',
    robots: 'index, follow',
  },
  '/track': {
    title: 'Track Application Status | HealthCard',
    description: 'Check real-time verification status for your HealthCard application.',
    robots: 'index, follow',
  },
  '/login': {
    title: 'Sign In | HealthCard',
    description: 'Sign in to HealthCard via mobile OTP or registered credentials.',
    robots: 'index, follow',
  },
  '/found': {
    title: 'Report a Found Card | HealthCard',
    description: 'Report a lost or found HealthCard safely.',
    robots: 'index, follow',
  },
};

function setMetaTag(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

export function usePageMeta(pathname: string) {
  useEffect(() => {
    const isPrivateScan =
      pathname.startsWith('/c/') ||
      pathname.startsWith('/apply/submitted/') ||
      pathname === '/select-context';

    const meta = isPrivateScan
      ? {
          title: pathname.startsWith('/c/')
            ? 'Emergency Card Info | HealthCard'
            : 'HealthCard',
          description: 'HealthCard verification and access.',
          robots: 'noindex, nofollow' as const,
        }
      : ROUTE_META[pathname] ?? DEFAULT_META;

    document.title = meta.title;
    setMetaTag('description', meta.description);
    setMetaTag('robots', meta.robots ?? 'index, follow');

    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) {
      canonical.href = `https://healthcard.health${pathname === '/' ? '/' : pathname}`;
    }
  }, [pathname]);
}
