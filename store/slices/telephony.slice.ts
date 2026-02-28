import { createSlice, createAsyncThunk, createEntityAdapter } from '@reduxjs/toolkit';
import { twilioService, PhoneNumber } from '../../services/twilio';

export const phoneNumbersAdapter = createEntityAdapter<PhoneNumber>();

export const fetchPhoneNumbers = createAsyncThunk('phoneNumbers/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await twilioService.listProvisionedNumbers(auth.activeOrgId);
});

export const provisionPhoneNumber = createAsyncThunk('phoneNumbers/provision', async (payload: { areaCode: string, label?: string }, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    const available = await twilioService.searchAvailableNumbers(payload.areaCode);
    if (available.length === 0) throw new Error('No numbers available in this area code.');
    return await twilioService.provisionNumber(auth.activeOrgId, available[0], payload.label);
});

export const releasePhoneNumber = createAsyncThunk('phoneNumbers/release', async (id: string) => {
    await twilioService.releaseNumber(id);
    return id;
});

export const phoneNumbersSlice = createSlice({
    name: 'phoneNumbers',
    initialState: phoneNumbersAdapter.getInitialState({ loading: false }),
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchPhoneNumbers.pending, (state) => { state.loading = true; })
            .addCase(fetchPhoneNumbers.fulfilled, (state, action) => {
                state.loading = false;
                phoneNumbersAdapter.setAll(state, action.payload);
            })
            .addCase(fetchPhoneNumbers.rejected, (state) => { state.loading = false; })
            .addCase(provisionPhoneNumber.fulfilled, (state, action) => {
                phoneNumbersAdapter.addOne(state, action.payload);
            })
            .addCase(releasePhoneNumber.fulfilled, (state, action) => {
                phoneNumbersAdapter.removeOne(state, action.payload);
            });
    }
});

export const { selectAll: selectAllPhoneNumbers } = phoneNumbersAdapter.getSelectors((state: any) => state.phoneNumbers);
export default phoneNumbersSlice.reducer;
