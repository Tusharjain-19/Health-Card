import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { api } from '@healthcard/ui';
import { LandingPage } from './pages/LandingPage';
import { ApplyChooserPage } from './pages/ApplyChooserPage';
import { PublicScanPage } from './pages/PublicScanPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { OrganisationsPage } from './pages/OrganisationsPage';
import { SecurityPage } from './pages/SecurityPage';
import { FaqPage } from './pages/FaqPage';

describe('Public panel components', () => {
  it('renders LandingPage with headline and CTA', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/One card\. Every hospital\./i);
    expect(screen.getByRole('button', { name: /Apply for your card/i })).toBeInTheDocument();
  });

  it('renders ApplyChooserPage with 5 options and doctor note', () => {
    render(
      <MemoryRouter>
        <ApplyChooserPage />
      </MemoryRouter>,
    );
    expect(screen.getByText('Patient (Individual)')).toBeInTheDocument();
    expect(screen.getByText('Doctor (Individual)')).toBeInTheDocument();
    expect(screen.getByText('Hospital / Clinic')).toBeInTheDocument();
    expect(screen.getByText('Diagnostic Laboratory')).toBeInTheDocument();
    expect(screen.getByText('Pharmacy')).toBeInTheDocument();
    expect(screen.getByText('Insurer / TPA')).toBeInTheDocument();
    expect(screen.getByText(/Independent doctors can apply directly above/i)).toBeInTheDocument();
  });

  it('renders active public scan profile when resolver returns active card', async () => {
    const spy = vi.spyOn(api.cards, 'resolvePublic').mockResolvedValueOnce({
      status: 'active',
      patientUserId: 'usr-test-1',
      profile: {
        photoUrl: '',
        name: 'Test Patient',
        age: 25,
        sex: 'Female',
        bloodGroup: 'O+',
      },
    });

    render(
      <MemoryRouter initialEntries={['/c/validTestToken12345678']}>
        <Routes>
          <Route path="/c/:token" element={<PublicScanPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByText('Test Patient')).toBeInTheDocument());
    expect(screen.getByText('O+')).toBeInTheDocument();
    spy.mockRestore();
  });

  it('renders identical inactive view for blocked and unknown tokens', async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/c/blockedToken0000000000']}>
        <Routes>
          <Route path="/c/:token" element={<PublicScanPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByText('This card is not active')).toBeInTheDocument());
    unmount();

    render(
      <MemoryRouter initialEntries={['/c/unknownToken0000000000']}>
        <Routes>
          <Route path="/c/:token" element={<PublicScanPage />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => expect(screen.getByText('This card is not active')).toBeInTheDocument());
  });

  it('renders dedicated HowItWorks, Organisations, Security, and FAQ pages', () => {
    render(
      <MemoryRouter>
        <HowItWorksPage />
        <OrganisationsPage />
        <SecurityPage />
        <FaqPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/How HealthCard works across every visit/i)).toBeInTheDocument();
    expect(screen.getByText(/Built for hospitals, labs, pharmacies, and insurers/i)).toBeInTheDocument();
    expect(screen.getByText(/Security, consent & Verhoeff safety/i)).toBeInTheDocument();
    expect(screen.getByText(/Frequently Asked Questions/i)).toBeInTheDocument();
  });
});
