import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiSlice } from '../apiSlice';
import { leadRepo, ticketRepo } from '../../services/repositories';
import { apiService } from '../../services/api';
import { configureStore } from '@reduxjs/toolkit';

vi.mock('../../services/repositories', () => ({
    leadRepo: {
        getAll: vi.fn(),
        create: vi.fn(),
        delete: vi.fn()
    },
    ticketRepo: {
        getAll: vi.fn(),
        create: vi.fn()
    }
}));

vi.mock('../../services/api', () => ({
    apiService: {
        getCalls: vi.fn(),
        getIntegrations: vi.fn(),
        updateIntegrationStatus: vi.fn(),
        getUsers: vi.fn(),
        removeUser: vi.fn(),
        getRoles: vi.fn(),
        persistRole: vi.fn(),
        deleteRole: vi.fn(),
        getPlans: vi.fn(),
        getOrgSettings: vi.fn(),
        saveOrgSettings: vi.fn(),
        getAgentConfig: vi.fn(),
        saveAgentConfig: vi.fn()
    }
}));

describe('apiSlice', () => {
    let store: any;

    beforeEach(() => {
        vi.clearAllMocks();
        store = configureStore({
            reducer: {
                [apiSlice.reducerPath]: apiSlice.reducer,
                auth: (state = { activeOrgId: 'org-123' }) => state
            },
            middleware: (getDefaultMiddleware) =>
                getDefaultMiddleware().concat(apiSlice.middleware),
        });
    });

    it('getLeads triggers leadRepo.getAll', async () => {
        const mockResult = { data: [], count: 0 };
        vi.mocked(leadRepo.getAll).mockResolvedValue(mockResult);

        await store.dispatch(apiSlice.endpoints.getLeads.initiate({ page: 0, pageSize: 20 }));

        expect(leadRepo.getAll).toHaveBeenCalledWith('org-123', 0, 20);
    });

    it('createLead triggers leadRepo.create', async () => {
        const mockLead = {
            id: 'lead-1',
            name: 'Test',
            email: 'test@test.com',
            company: 'Test Inc',
            status: 'New',
            lastContact: '',
            score: 5
        } as any;
        vi.mocked(leadRepo.create).mockResolvedValue(mockLead);

        await store.dispatch(apiSlice.endpoints.createLead.initiate({ name: 'Test' }));

        expect(leadRepo.create).toHaveBeenCalledWith('org-123', { name: 'Test' });
    });

    it('getOrgSettings triggers apiService.getOrgSettings', async () => {
        const mockSettings = { theme: 'dark' };
        vi.mocked(apiService.getOrgSettings).mockResolvedValue(mockSettings);

        await store.dispatch(apiSlice.endpoints.getOrgSettings.initiate('org-123'));

        expect(apiService.getOrgSettings).toHaveBeenCalledWith('org-123');
    });

    it('saveAgentConfig triggers apiService.saveAgentConfig', async () => {
        const config = { engine: 'neural' };
        vi.mocked(apiService.saveAgentConfig).mockResolvedValue(config);

        await store.dispatch(apiSlice.endpoints.saveAgentConfig.initiate(config));

        expect(apiService.saveAgentConfig).toHaveBeenCalledWith('org-123', config);
    });
});
