import { createSlice, createAsyncThunk, createEntityAdapter, PayloadAction } from '@reduxjs/toolkit';
import { User, RoleDef } from '../../types';
import { teamRepo } from '../../services/repositories';
import { apiService } from '../../services/api';

export const usersAdapter = createEntityAdapter<User>();

export const fetchUsers = createAsyncThunk('users/fetch', async (_, { getState }) => {
    const { auth } = getState() as { auth: any };
    return await teamRepo.getAll(auth.activeOrgId);
});

export const updateProfileStatus = createAsyncThunk('users/updateStatus', async (payload: { id: string, status: string }) => {
    return await teamRepo.setStatus(payload.id, payload.status);
});

export const provisionUser = createAsyncThunk('users/provision', async (user: any, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.provisionUser(auth.activeOrgId, user);
});

export const removeUserAccount = createAsyncThunk('users/remove', async (id: string) => {
    await apiService.removeUser(id);
    return id;
});

export const fetchRoles = createAsyncThunk('roles/fetch', async (_, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.getRoles(auth.activeOrgId);
});

export const persistRole = createAsyncThunk('roles/persist', async (role: RoleDef, { getState }) => {
    const { auth = {} } = getState() as { auth: any };
    return await apiService.persistRole(auth.activeOrgId, role);
});

export const deleteRoleFromDB = createAsyncThunk('roles/delete', async (id: string) => {
    await apiService.deleteRole(id);
    return id;
});

export const fetchPermissionMatrix = createAsyncThunk('roles/fetchMatrix', async () => {
    return await apiService.getPermissionMatrix();
});

export const savePermissionMatrix = createAsyncThunk('roles/saveMatrix', async (matrix: any) => {
    return await apiService.savePermissionMatrix(matrix);
});

export const usersSlice = createSlice({
    name: 'users',
    initialState: [] as User[],
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchUsers.fulfilled, (_, action) => action.payload as any)
            .addCase(provisionUser.fulfilled, (state, action) => [...state, action.payload])
            .addCase(removeUserAccount.fulfilled, (state, action) => state.filter(u => u.id !== action.payload))
            .addCase(updateProfileStatus.fulfilled, (state, action) =>
                state.map(u => u.id === action.payload.id ? { ...u, role: action.payload.status as any } : u));
    }
});

export const teamSlice = createSlice({
    name: 'team',
    initialState: [] as User[],
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchUsers.fulfilled, (_, action) => action.payload as any);
    }
});

export const rolesSlice = createSlice({
    name: 'roles',
    initialState: { roles: [] as RoleDef[], matrix: {} as any },
    reducers: {
        toggleMatrixPerm: (state, action: PayloadAction<{ permId: string, roleId: string, current: boolean }>) => {
            const { permId, roleId, current } = action.payload;
            if (!state.matrix[permId]) state.matrix[permId] = {};
            state.matrix[permId][roleId] = !current;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchRoles.fulfilled, (state, action) => { state.roles = action.payload; })
            .addCase(persistRole.fulfilled, (state, action) => { state.roles.push(action.payload); })
            .addCase(deleteRoleFromDB.fulfilled, (state, action) => { state.roles = state.roles.filter(r => r.id !== action.payload); })
            .addCase(fetchPermissionMatrix.fulfilled, (state, action) => { state.matrix = action.payload; });
    }
});

export const { toggleMatrixPerm } = rolesSlice.actions;

export const teamReducers = {
    users: usersSlice.reducer,
    team: teamSlice.reducer,
    roles: rolesSlice.reducer
};
