import { createSlice, createAsyncThunk, createEntityAdapter, PayloadAction } from '@reduxjs/toolkit';
import { Lead, Ticket } from '../../types';
import { leadRepo, ticketRepo } from '../../services/repositories';

export const leadsAdapter = createEntityAdapter<Lead>();
export const ticketsAdapter = createEntityAdapter<Ticket>();

export const fetchLeads = createAsyncThunk('leads/fetch', async (params: { page: number, pageSize: number } | void, { getState }) => {
    const { auth } = getState() as { auth: any };
    const page = (params as any)?.page ?? 0;
    const pageSize = (params as any)?.pageSize ?? 20;
    return await leadRepo.getAll(auth.activeOrgId, page, pageSize);
});

export const createLead = createAsyncThunk('leads/create', async (lead: Partial<Lead>, { getState }) => {
    const { auth } = getState() as { auth: any };
    return await leadRepo.create(auth.activeOrgId, lead);
});

export const removeLead = createAsyncThunk('leads/remove', async (id: string) => {
    await leadRepo.delete(id);
    return id;
});

export const fetchTickets = createAsyncThunk('tickets/fetch', async (_, { getState }) => {
    const { auth } = getState() as { auth: any };
    return await ticketRepo.getAll(auth.activeOrgId);
});

export const createTicket = createAsyncThunk('tickets/create', async (ticket: Partial<Ticket>, { getState }) => {
    const { auth } = getState() as { auth: any };
    return await ticketRepo.create(auth.activeOrgId, ticket);
});

export const leadsSlice = createSlice({
    name: 'leads',
    initialState: leadsAdapter.getInitialState({ loading: false, total: 0, page: 0 }),
    reducers: {
        setLeadsPage: (state, action: PayloadAction<number>) => { state.page = action.payload; }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchLeads.pending, (state) => { state.loading = true; })
            .addCase(fetchLeads.fulfilled, (state, action) => {
                state.loading = false;
                leadsAdapter.setAll(state, action.payload.data);
                state.total = action.payload.count;
            })
            .addCase(createLead.fulfilled, (state, action) => {
                leadsAdapter.addOne(state, action.payload);
                state.total += 1;
            })
            .addCase(removeLead.fulfilled, (state, action) => {
                leadsAdapter.removeOne(state, action.payload);
                state.total -= 1;
            });
    }
});

export const ticketsSlice = createSlice({
    name: 'tickets',
    initialState: ticketsAdapter.getInitialState({ loading: false, total: 0 }),
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchTickets.fulfilled, (state, action) => {
                ticketsAdapter.setAll(state, action.payload.data);
                state.total = action.payload.count;
            })
            .addCase(createTicket.fulfilled, (state, action) => {
                ticketsAdapter.addOne(state, action.payload);
                state.total += 1;
            });
    }
});

export const { setLeadsPage } = leadsSlice.actions;
export const { selectAll: selectAllLeads } = leadsAdapter.getSelectors((state: any) => state.leads);
export const { selectAll: selectAllTickets } = ticketsAdapter.getSelectors((state: any) => state.tickets);

export const crmReducers = {
    leads: leadsSlice.reducer,
    tickets: ticketsSlice.reducer
};
