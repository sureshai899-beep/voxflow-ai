import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from '../../services/api';

export const fetchReports = createAsyncThunk('reports/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.getReports(auth.activeOrgId);
});

export const requestReportGeneration = createAsyncThunk('reports/generate', async (config: any, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.generateReport(auth.activeOrgId, config);
});

export const reportsSlice = createSlice({
    name: 'reports',
    initialState: [] as any[],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchReports.fulfilled, (_, action) => action.payload)
            .addCase(requestReportGeneration.fulfilled, (state, action) => [action.payload, ...state]);
    }
});

export default reportsSlice.reducer;
