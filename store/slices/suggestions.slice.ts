import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AISuggestion, suggestionsService } from '../../services/suggestions';

export const fetchSuggestions = createAsyncThunk('suggestions/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await suggestionsService.getSuggestions(auth.activeOrgId);
});

export const updateSuggestionStatusDB = createAsyncThunk('suggestions/updateStatus', async (payload: { id: string, status: any }) => {
    await suggestionsService.updateSuggestionStatus(payload.id, payload.status);
    return payload;
});

export const dismissSuggestionDB = createAsyncThunk('suggestions/dismiss', async (id: string) => {
    await suggestionsService.dismissSuggestion(id);
    return id;
});

export const suggestionsSlice = createSlice({
    name: 'suggestions',
    initialState: [] as AISuggestion[],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSuggestions.fulfilled, (_, action) => action.payload)
            .addCase(updateSuggestionStatusDB.fulfilled, (state, action) =>
                state.map(s => s.id === action.payload.id ? { ...s, status: action.payload.status } : s))
            .addCase(dismissSuggestionDB.fulfilled, (state, action) => state.filter(s => s.id !== action.payload));
    }
});

export default suggestionsSlice.reducer;
