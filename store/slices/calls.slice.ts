import { createSlice, createAsyncThunk, createEntityAdapter } from '@reduxjs/toolkit';
import { CallLog } from '../../types';
import { apiService } from '../../services/api';

export const callsAdapter = createEntityAdapter<CallLog>();

export const fetchCalls = createAsyncThunk('calls/fetch', async (_, { getState }) => {
    const { auth } = getState() as { auth: any };
    return await apiService.getCalls(auth.activeOrgId);
});

export const updateCallTagsDB = createAsyncThunk('calls/updateTags', async (payload: { id: string, tags: string[] }) => {
    return await apiService.updateCallTags(payload.id, payload.tags);
});

export const callsSlice = createSlice({
    name: 'calls',
    initialState: callsAdapter.getInitialState({ loading: false }),
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchCalls.fulfilled, (state, action) => {
                callsAdapter.setAll(state, (action.payload as any).data || action.payload);
            })
            .addCase(updateCallTagsDB.fulfilled, (state, action) => {
                callsAdapter.updateOne(state, { id: action.payload.id, changes: { tags: action.payload.tags } });
            });
    }
});

export const { selectAll: selectAllCalls } = callsAdapter.getSelectors((state: any) => state.calls);
export default callsSlice.reducer;
