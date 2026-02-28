import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Plan } from '../../types';
import { paymentService, Invoice } from '../../services/payment';
import { apiService } from '../../services/api';

export const fetchPlans = createAsyncThunk('plans/fetch', async () => {
    return await apiService.getPlans();
});

export const persistPlan = createAsyncThunk('plans/persist', async (plan: any) => {
    return await apiService.persistPlan(plan);
});

export const updatePlanStatusDB = createAsyncThunk('plans/updateStatus', async (payload: { id: number, status: string }) => {
    return await apiService.updatePlanStatus(payload.id, payload.status);
});

export const checkoutPlan = createAsyncThunk('plans/checkout', async (payload: { plan: Plan, cycle: 'monthly' | 'yearly', email: string }) => {
    return await paymentService.processPlanSubscription(payload.plan, payload.cycle, payload.email);
});

export const fetchBillingHistory = createAsyncThunk('billing/fetchHistory', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await paymentService.getBillingHistory(auth.activeOrgId);
});

export const plansSlice = createSlice({
    name: 'plans',
    initialState: [] as Plan[],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchPlans.fulfilled, (_, action) => action.payload)
            .addCase(persistPlan.fulfilled, (state, action) => [...state, action.payload])
            .addCase(updatePlanStatusDB.fulfilled, (state, action) =>
                state.map(p => p.id === action.payload.id ? { ...p, status: action.payload.status as any } : p));
    }
});

export const billingSlice = createSlice({
    name: 'billing',
    initialState: [] as Invoice[],
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchBillingHistory.fulfilled, (_, action) => action.payload);
    }
});

export const billingReducers = {
    plans: plansSlice.reducer,
    billing: billingSlice.reducer
};
