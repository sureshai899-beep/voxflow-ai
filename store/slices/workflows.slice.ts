import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { EscalationRule, EmailAutomation, workflowService } from '../../services/workflows';

export const fetchEscalationRules = createAsyncThunk('workflows/esc/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await workflowService.getEscalationRules(auth.activeOrgId);
});

export const toggleEscRule = createAsyncThunk('workflows/esc/toggle', async (payload: { id: string, active: boolean }) => {
    await workflowService.toggleEscalationRule(payload.id, payload.active);
    return payload;
});

export const fetchEmailAutomations = createAsyncThunk('workflows/email/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await workflowService.getEmailAutomations(auth.activeOrgId);
});

export const toggleEmailAuto = createAsyncThunk('workflows/email/toggle', async (payload: { id: string, enabled: boolean }) => {
    await workflowService.toggleEmailAutomation(payload.id, payload.enabled);
    return payload;
});

export const fetchAutomationLogs = createAsyncThunk('workflows/email/logs', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await workflowService.getAutomationLogs(auth.activeOrgId);
});

export const workflowsSlice = createSlice({
    name: 'workflows',
    initialState: { escalations: [] as EscalationRule[], automations: [] as EmailAutomation[], logs: [] as any[] },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchEscalationRules.fulfilled, (state, action) => { state.escalations = action.payload; })
            .addCase(toggleEscRule.fulfilled, (state, action) => {
                state.escalations = state.escalations.map(r => r.id === action.payload.id ? { ...r, is_active: action.payload.active } : r);
            })
            .addCase(fetchEmailAutomations.fulfilled, (state, action) => { state.automations = action.payload; })
            .addCase(toggleEmailAuto.fulfilled, (state, action) => {
                state.automations = state.automations.map(a => a.id === action.payload.id ? { ...a, enabled: action.payload.enabled } : a);
            })
            .addCase(fetchAutomationLogs.fulfilled, (state, action) => {
                state.logs = action.payload;
            });
    }
});

export default workflowsSlice.reducer;
