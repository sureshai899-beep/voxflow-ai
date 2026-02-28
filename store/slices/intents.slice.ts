import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { IntentMapping, intentMappingService } from '../../services/intents';

export const fetchIntents = createAsyncThunk('intents/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await intentMappingService.getIntents(auth.activeOrgId);
});

export const updateIntentDB = createAsyncThunk('intents/save', async (intent: Partial<IntentMapping>, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await intentMappingService.saveIntent(auth.activeOrgId, intent);
});

export const deleteIntentDB = createAsyncThunk('intents/delete', async (id: string) => {
    await intentMappingService.deleteIntent(id);
    return id;
});

export const intentsSlice = createSlice({
    name: 'intents',
    initialState: [] as IntentMapping[],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchIntents.fulfilled, (_, action) => action.payload)
            .addCase(updateIntentDB.fulfilled, (state, action) => {
                const exists = state.find(i => i.id === action.payload.id);
                if (exists) return state.map(i => i.id === action.payload.id ? action.payload : i);
                return [action.payload, ...state];
            })
            .addCase(deleteIntentDB.fulfilled, (state, action) => state.filter(i => i.id !== action.payload));
    }
});

export default intentsSlice.reducer;
