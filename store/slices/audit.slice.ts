import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../utils/supabase';

export const fetchActivityLogs = createAsyncThunk('audit/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    const { data, error } = await supabase.from('activity_logs').select('*').eq('organization_id', auth.activeOrgId).order('created_at', { ascending: false }).limit(100);
    if (error) throw error;
    return data;
});

export const activityLogsSlice = createSlice({
    name: 'activityLogs',
    initialState: [] as any[],
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchActivityLogs.fulfilled, (_, action) => action.payload);
    }
});

export default activityLogsSlice.reducer;
