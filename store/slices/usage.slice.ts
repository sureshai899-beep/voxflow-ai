import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { usageService, UsageDay } from '../../services/usage';
import { apiService } from '../../services/api';

export const incrementUsageThunk = createAsyncThunk('usage/increment', async (_, { getState, dispatch }) => {
    const state = getState() as { usage: any, auth: any };
    const { usage, auth } = state;
    await Promise.all([
        apiService.consumeQuotaUnit(auth.activeOrgId, usage.callsCount, usage.limit),
        usageService.incrementUsage(auth.activeOrgId)
    ]);
    dispatch(usageSlice.actions.incrementCalls());
    return;
});

export const fetchUsageHistory = createAsyncThunk('usage/fetchHistory', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await usageService.getHistory(auth.activeOrgId);
});

export const usageSlice = createSlice({
    name: 'usage',
    initialState: { callsCount: 430, limit: 1000, lastUpdate: new Date().toISOString(), history: [] as UsageDay[] },
    reducers: {
        incrementCalls: (state) => { state.callsCount += 1; state.lastUpdate = new Date().toISOString(); },
        setQuota: (state, action: PayloadAction<number>) => { state.limit = action.payload; }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchUsageHistory.fulfilled, (state, action) => {
            state.history = action.payload;
        });
    }
});

export const { incrementCalls, setQuota } = usageSlice.actions;
export default usageSlice.reducer;
