import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AuthState, User } from '../../types';
import { authService } from '../../services/auth';

export const fetchSession = createAsyncThunk('auth/fetchSession', async () => {
    return await authService.getCurrentSession();
});

export const authSlice = createSlice({
    name: 'auth',
    initialState: { user: null, token: null, isAuthenticated: false, isLoading: true, error: null, activeOrgId: 'org-1' } as AuthState & { activeOrgId: string },
    reducers: {
        setAuth: (state, action: PayloadAction<{ user: User; token: string } | null>) => {
            state.isLoading = false;
            if (action.payload) {
                state.isAuthenticated = true;
                state.user = action.payload.user;
                state.token = action.payload.token;
            } else {
                state.isAuthenticated = false;
                state.user = null;
                state.token = null;
            }
        },
        loginStart: (state) => { state.isLoading = true; state.error = null; },
        loginFailure: (state, action: PayloadAction<string>) => { state.isLoading = false; state.error = action.payload; },
        switchOrganization: (state, action: PayloadAction<string>) => { state.activeOrgId = action.payload; }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchSession.fulfilled, (state, action) => {
            state.isLoading = false;
            if (action.payload) {
                state.isAuthenticated = true;
                state.user = action.payload.user;
                state.token = action.payload.token;
            }
        });
        builder.addCase(fetchSession.rejected, (state) => {
            state.isLoading = false;
        });
    }
});

export const { setAuth, loginStart, loginFailure, switchOrganization } = authSlice.actions;
export default authSlice.reducer;
