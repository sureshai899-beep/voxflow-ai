import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Integration } from '../../types';
import { apiService } from '../../services/api';

export const fetchAgentConfig = createAsyncThunk('org/fetchAgentConfig', async (_, { getState }) => {
    const { auth } = getState() as { auth: any };
    return await apiService.getAgentConfig(auth.activeOrgId);
});

export const saveAgentConfig = createAsyncThunk('org/saveAgentConfig', async (config: any, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.saveAgentConfig(auth.activeOrgId, config);
});

export const fetchIntegrations = createAsyncThunk('org/fetchIntegrations', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.getIntegrations(auth.activeOrgId);
});

export const updateIntegrationStatus = createAsyncThunk('org/updateIntegrationStatus', async (payload: { id: string, status: string }) => {
    return await apiService.updateIntegrationStatus(payload.id, payload.status);
});

export const fetchKnowledgeSources = createAsyncThunk('org/fetchKnowledge', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.getKnowledgeSources(auth.activeOrgId);
});

export const addKnowledgeSource = createAsyncThunk('org/addKnowledge', async (source: any, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.addKnowledgeSource(auth.activeOrgId, source);
});

export const removeKnowledgeSource = createAsyncThunk('org/removeKnowledge', async (id: string) => {
    await apiService.removeKnowledgeSource(id);
    return id;
});

export const fetchScripts = createAsyncThunk('org/fetchScripts', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.getScripts(auth.activeOrgId);
});

export const saveScriptFlow = createAsyncThunk('org/saveScript', async (script: any, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.saveScript(auth.activeOrgId, script);
});

export const fetchOrgSettings = createAsyncThunk('org/fetchSettings', async (_, { getState }) => {
    const { auth } = getState() as { auth: any };
    return await apiService.getOrgSettings(auth.activeOrgId);
});

export const saveOrgSettings = createAsyncThunk('org/saveSettings', async (settings: any, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.saveOrgSettings(auth.activeOrgId, settings);
});

export const orgSlice = createSlice({
    name: 'org',
    initialState: { settings: {} as any, agent: {} as any, integrations: [] as Integration[], knowledge: [] as any[], scripts: [] as any[] },
    reducers: {
        updateKnowledgeStatus: (state, action: PayloadAction<{ id: string, status: string }>) => {
            state.knowledge = state.knowledge.map(k => k.id === action.payload.id ? { ...k, status: action.payload.status } : k);
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchOrgSettings.fulfilled, (state, action) => { state.settings = action.payload; })
            .addCase(fetchAgentConfig.fulfilled, (state, action) => { state.agent = action.payload; })
            .addCase(fetchIntegrations.fulfilled, (state, action) => { state.integrations = action.payload; })
            .addCase(fetchKnowledgeSources.fulfilled, (state, action) => { state.knowledge = action.payload; })
            .addCase(addKnowledgeSource.fulfilled, (state, action) => { state.knowledge.push(action.payload); })
            .addCase(removeKnowledgeSource.fulfilled, (state, action) => { state.knowledge = state.knowledge.filter(k => k.id !== action.payload); })
            .addCase(fetchScripts.fulfilled, (state, action) => { state.scripts = action.payload; });
    }
});

export const { updateKnowledgeStatus } = orgSlice.actions;
export default orgSlice.reducer;
