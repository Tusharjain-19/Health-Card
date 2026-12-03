import type { RouteObject } from 'react-router-dom';
import { PublicLayout } from './layout/PublicLayout';
import { LandingPage } from './pages/LandingPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { OrganisationsPage } from './pages/OrganisationsPage';
import { SecurityPage } from './pages/SecurityPage';
import { FaqPage } from './pages/FaqPage';
import { ApplyChooserPage } from './pages/ApplyChooserPage';
import { ApplyWizardPage } from './pages/ApplyWizardPage';
import { SubmittedPage } from './pages/SubmittedPage';
import { TrackPage } from './pages/TrackPage';
import { PublicScanPage } from './pages/PublicScanPage';
import { FoundCardPage } from './pages/FoundCardPage';
import { LoginPage } from './pages/LoginPage';
import { ContextPickerPage } from './pages/ContextPickerPage';

export const publicRoutes: RouteObject = {
  element: <PublicLayout />,
  children: [
    { path: '/', element: <LandingPage /> },
    { path: '/how-it-works', element: <HowItWorksPage /> },
    { path: '/organisations', element: <OrganisationsPage /> },
    { path: '/security', element: <SecurityPage /> },
    { path: '/faq', element: <FaqPage /> },
    { path: '/apply', element: <ApplyChooserPage /> },
    { path: '/apply/patient', element: <ApplyWizardPage mode="patient" /> },
    { path: '/apply/doctor', element: <ApplyWizardPage mode="doctor" /> },
    { path: '/apply/org/:type', element: <ApplyWizardPage mode="org" /> },
    { path: '/apply/submitted/:refNo', element: <SubmittedPage /> },
    { path: '/track', element: <TrackPage /> },
    { path: '/c/:token', element: <PublicScanPage /> },
    { path: '/found', element: <FoundCardPage /> },
    { path: '/login', element: <LoginPage /> },
    { path: '/select-context', element: <ContextPickerPage /> },
  ],
};
