import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
    AnimatePresence: ({ children }: any) => children,
}));

// ── Sub-component tests ────────────────────────────────────────────────────────

import ProfileSettings from '../../components/settings/ProfileSettings';
import TemporalSettings from '../../components/settings/TemporalSettings';
import SecuritySettings from '../../components/settings/SecuritySettings';

const renderWithRouter = (ui: React.ReactElement) =>
    render(<BrowserRouter>{ui}</BrowserRouter>);

// ─── ProfileSettings ──────────────────────────────────────────────────────────
describe('ProfileSettings', () => {
    const defaultProfile = {
        companyName: 'VoxFlow Inc',
        website: 'https://voxflow.ai',
        supportEmail: 'support@voxflow.ai',
        logo: ''
    };
    const setProfile = vi.fn();
    const onSave = vi.fn();
    const onLogoUpload = vi.fn();

    beforeEach(() => vi.clearAllMocks());

    it('renders company name input with correct value', () => {
        renderWithRouter(
            <ProfileSettings
                profile={defaultProfile}
                setProfile={setProfile}
                isSaving={false}
                isUploading={false}
                onSave={onSave}
                onLogoUpload={onLogoUpload}
            />
        );
        const input = screen.getByDisplayValue('VoxFlow Inc');
        expect(input).toBeInTheDocument();
    });

    it('calls onSave when Synchronize Profile button is clicked', () => {
        renderWithRouter(
            <ProfileSettings
                profile={defaultProfile}
                setProfile={setProfile}
                isSaving={false}
                isUploading={false}
                onSave={onSave}
                onLogoUpload={onLogoUpload}
            />
        );
        fireEvent.click(screen.getByText(/Synchronize Profile/i));
        expect(onSave).toHaveBeenCalledTimes(1);
    });

    it('shows loading state on save button when isSaving', () => {
        const { container } = renderWithRouter(
            <ProfileSettings
                profile={defaultProfile}
                setProfile={setProfile}
                isSaving={true}
                isUploading={false}
                onSave={onSave}
                onLogoUpload={onLogoUpload}
            />
        );
        // When isSaving, Button replaces children with a Loader2 spinner and disables itself
        // The text "Synchronize Profile" is hidden — find the disabled button by its disabled attribute
        const disabledButtons = Array.from(container.querySelectorAll('button[disabled]'));
        expect(disabledButtons.length).toBeGreaterThan(0);
    });

    it('renders Cpu icon when no logo is provided', () => {
        const { container } = renderWithRouter(
            <ProfileSettings
                profile={{ ...defaultProfile, logo: '' }}
                setProfile={setProfile}
                isSaving={false}
                isUploading={false}
                onSave={onSave}
                onLogoUpload={onLogoUpload}
            />
        );
        // Cpu icon renders as an SVG
        expect(container.querySelector('svg')).toBeInTheDocument();
    });
});

// ─── TemporalSettings ─────────────────────────────────────────────────────────
describe('TemporalSettings', () => {
    const metaSettings = { timezone: 'UTC-5:00 Eastern Time', retention: '90 Days', gdpr: true };
    const setMetaSettings = vi.fn();
    const onSave = vi.fn();
    const weeklyHours = {
        Monday: { start: '09:00 AM', end: '05:00 PM', open: true },
        Tuesday: { start: '09:00 AM', end: '05:00 PM', open: true },
        Wednesday: { start: '09:00 AM', end: '05:00 PM', open: true },
        Thursday: { start: '09:00 AM', end: '05:00 PM', open: true },
        Friday: { start: '09:00 AM', end: '05:00 PM', open: true },
        Saturday: { start: '10:00 AM', end: '02:00 PM', open: false },
        Sunday: { start: '10:00 AM', end: '02:00 PM', open: false },
    };
    const updateHours = vi.fn();

    beforeEach(() => vi.clearAllMocks());

    it('renders each day of the week', () => {
        renderWithRouter(
            <TemporalSettings metaSettings={metaSettings} setMetaSettings={setMetaSettings} weeklyHours={weeklyHours} updateHours={updateHours} isSaving={false} onSave={onSave} />
        );
        ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].forEach(day => {
            expect(screen.getByText(day)).toBeInTheDocument();
        });
    });

    it('calls onSave when commit button is clicked', () => {
        renderWithRouter(
            <TemporalSettings metaSettings={metaSettings} setMetaSettings={setMetaSettings} weeklyHours={weeklyHours} updateHours={updateHours} isSaving={false} onSave={onSave} />
        );
        fireEvent.click(screen.getByText(/Commit Operational Hub/i));
        expect(onSave).toHaveBeenCalledTimes(1);
    });

    it('calls updateHours when toggle is clicked', () => {
        renderWithRouter(
            <TemporalSettings metaSettings={metaSettings} setMetaSettings={setMetaSettings} weeklyHours={weeklyHours} updateHours={updateHours} isSaving={false} onSave={onSave} />
        );
        // There are 7 toggles (one per day), click the first
        const toggles = screen.getAllByRole('switch');
        fireEvent.click(toggles[0]);
        expect(updateHours).toHaveBeenCalled();
    }, 10000);
});

// ─── SecuritySettings ─────────────────────────────────────────────────────────
describe('SecuritySettings', () => {
    const metaSettings = { timezone: 'UTC-5:00 Eastern Time', retention: '90 Days', gdpr: true };
    const setMetaSettings = vi.fn();
    const onSave = vi.fn();

    beforeEach(() => vi.clearAllMocks());

    it('renders GDPR toggle in correct state', () => {
        renderWithRouter(
            <SecuritySettings metaSettings={metaSettings} setMetaSettings={setMetaSettings} isSaving={false} onSave={onSave} />
        );
        const toggle = screen.getByRole('switch');
        expect(toggle).toHaveAttribute('aria-checked', 'true');
    });

    it('renders retention dropdown with current value', () => {
        renderWithRouter(
            <SecuritySettings metaSettings={metaSettings} setMetaSettings={setMetaSettings} isSaving={false} onSave={onSave} />
        );
        const select = screen.getByRole('combobox', { name: /data retention/i });
        // The stored value is '90 Days', displayed as '90 Days (Persistent)'
        expect(select).toHaveValue('90 Days');
    });

    it('calls onSave when Sync Security Matrix is clicked', () => {
        renderWithRouter(
            <SecuritySettings metaSettings={metaSettings} setMetaSettings={setMetaSettings} isSaving={false} onSave={onSave} />
        );
        fireEvent.click(screen.getByText(/Sync Security Matrix/i));
        expect(onSave).toHaveBeenCalledTimes(1);
    });
});
