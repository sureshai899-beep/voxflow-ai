import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { messagingService, MessageLog } from '../../services/messaging';

export const fetchSMSHistory = createAsyncThunk('messaging/fetchSMS', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await messagingService.getSMSHistory(auth.activeOrgId);
});

export const fetchWhatsAppHistory = createAsyncThunk('messaging/fetchWhatsApp', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await messagingService.getWhatsAppHistory(auth.activeOrgId);
});

export const sendSMS = createAsyncThunk('messaging/sendSMS', async (payload: { to: string, body: string }, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await messagingService.sendSMS(auth.activeOrgId, payload.to, payload.body);
});

export const sendWhatsApp = createAsyncThunk('messaging/sendWhatsApp', async (payload: { to: string, body: string }, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await messagingService.sendWhatsApp(auth.activeOrgId, payload.to, payload.body);
});

export const messagingSlice = createSlice({
    name: 'messaging',
    initialState: { sms: [], whatsapp: [] } as { sms: MessageLog[], whatsapp: MessageLog[] },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSMSHistory.fulfilled, (state, action) => {
                state.sms = action.payload;
            })
            .addCase(fetchWhatsAppHistory.fulfilled, (state, action) => {
                state.whatsapp = action.payload;
            })
            .addCase(sendSMS.fulfilled, (state, action) => {
                state.sms.unshift(action.payload);
            })
            .addCase(sendWhatsApp.fulfilled, (state, action) => {
                state.whatsapp.unshift(action.payload);
            });
    }
});

export default messagingSlice.reducer;
