import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { ApiKey, Webhook } from '../../types';
import { apiKeyService } from '../../services/apikeys';
import { webhookService } from '../../services/webhooks';

export const fetchApiKeys = createAsyncThunk('apiKeys/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiKeyService.listApiKeys(auth.activeOrgId);
});

export const createNewApiKey = createAsyncThunk('apiKeys/create', async (name: string, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiKeyService.createApiKey(auth.activeOrgId, name, auth.user?.id);
});

export const removeApiKeyFromDB = createAsyncThunk('apiKeys/remove', async (id: string) => {
    await apiKeyService.revokeApiKey(id);
    return id;
});

export const updateApiKeyStatus = createAsyncThunk('apiKeys/updateStatus', async (payload: { id: string, status: string }) => {
    if (payload.status === 'Revoked') {
        await apiKeyService.revokeApiKey(payload.id);
    }
    return payload;
});

export const fetchWebhooks = createAsyncThunk('webhooks/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await webhookService.listWebhooks(auth.activeOrgId);
});

export const provisionWebhook = createAsyncThunk('webhooks/create', async (payload: { url: string, events: string[] }, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await webhookService.createWebhook(auth.activeOrgId, payload.url, payload.events);
});

export const removeWebhook = createAsyncThunk('webhooks/delete', async (id: string) => {
    await webhookService.deleteWebhook(id);
    return id;
});

export const apiKeysSlice = createSlice({
    name: 'apiKeys',
    initialState: [] as ApiKey[],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchApiKeys.fulfilled, (_, action) => action.payload)
            .addCase(createNewApiKey.fulfilled, (state, action) => [action.payload.data, ...state])
            .addCase(removeApiKeyFromDB.fulfilled, (state, action) => state.filter(k => k.id !== action.payload))
            .addCase(updateApiKeyStatus.fulfilled, (state, action) =>
                state.map(k => k.id === action.payload.id ? { ...k, status: action.payload.status as any } : k)
            );
    }
});

export const webhooksSlice = createSlice({
    name: 'webhooks',
    initialState: [] as Webhook[],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchWebhooks.fulfilled, (_, action) => action.payload)
            .addCase(provisionWebhook.fulfilled, (state, action) => [action.payload, ...state])
            .addCase(removeWebhook.fulfilled, (state, action) => state.filter(w => w.id !== action.payload));
    }
});

export const developerReducers = {
    apiKeys: apiKeysSlice.reducer,
    webhooks: webhooksSlice.reducer
};
