import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { FAQItem, faqService } from '../../services/faq';

export const fetchFaqs = createAsyncThunk('faq/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await faqService.getFaqs(auth.activeOrgId);
});

export const provisionFaq = createAsyncThunk('faq/add', async (item: Partial<FAQItem>, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await faqService.addFaq(auth.activeOrgId, item);
});

export const updateFaqDB = createAsyncThunk('faq/update', async (payload: { id: string, updates: Partial<FAQItem> }) => {
    return await faqService.updateFaq(payload.id, payload.updates);
});

export const deleteFaqDB = createAsyncThunk('faq/delete', async (id: string) => {
    await faqService.deleteFaq(id);
    return id;
});

export const faqsSlice = createSlice({
    name: 'faqs',
    initialState: [] as FAQItem[],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchFaqs.fulfilled, (_, action) => action.payload)
            .addCase(provisionFaq.fulfilled, (state, action) => [action.payload, ...state])
            .addCase(updateFaqDB.fulfilled, (state, action) => state.map(f => f.id === action.payload.id ? action.payload : f))
            .addCase(deleteFaqDB.fulfilled, (state, action) => state.filter(f => f.id !== action.payload));
    }
});

export default faqsSlice.reducer;
