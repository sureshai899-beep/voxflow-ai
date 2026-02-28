
import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, PageLoader } from '../components/ui.tsx';
import { Plus, Search, X, Trash2, Ban, RotateCcw, AlertCircle } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store.ts';
import { fetchUsers, provisionUser, removeUserAccount, updateProfileStatus, fetchRoles, addNotification } from '../store/slices.ts';
import { UserProvisionSchema } from '../utils/validation.ts';
import { log } from '../utils/logger.ts';

const AdminUsers = () => {
   const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
   const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
   const [selectedUser, setSelectedUser] = useState<any>(null);
   const [isLoading, setIsLoading] = useState(true);
   const [isSubmitting, setIsSubmitting] = useState(false);
   const [errors, setErrors] = useState<Record<string, string>>({});

   // Redux
   const users = useSelector((state: RootState) => state.users);
   const roles = useSelector((state: RootState) => state.roles.roles);
   const dispatch = useDispatch<AppDispatch>();

   const [searchQuery, setSearchQuery] = useState('');
   const [roleFilter, setRoleFilter] = useState('All');
   const [statusFilter, setStatusFilter] = useState('All');
   const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
   const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Agent' });

   useEffect(() => {
      const init = async () => {
         setIsLoading(true);
         try {
            await Promise.all([dispatch(fetchUsers()), dispatch(fetchRoles())]);
         } catch (e) {
            log.error("API: Identity sync failure during admin init", { error: e });
         } finally {
            setIsLoading(false);
         }
      };
      init();
   }, [dispatch]);

   const handleAddUser = async (e: React.FormEvent) => {
      e.preventDefault();
      setErrors({});

      log.debug("UI: Provisioning protocol started", { email: newUser.email });

      const validation = UserProvisionSchema.safeParse(newUser);
      if (!validation.success) {
         const fieldErrors: Record<string, string> = {};
         validation.error.errors.forEach(err => {
            if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
         });
         setErrors(fieldErrors);
         log.warn("UI: User provisioning validation failed");
         return;
      }

      setIsSubmitting(true);
      try {
         await dispatch(provisionUser({
            name: validation.data.name,
            email: validation.data.email,
            role: validation.data.role,
            status: 'Active',
            lastLogin: 'Never',
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(validation.data.name)}&background=random`
         })).unwrap();

         dispatch(addNotification({ message: 'Identity provisioned in platform ledger.', type: 'success' }));
         setIsAddUserModalOpen(false);
         setNewUser({ name: '', email: '', role: 'Agent' });
      } catch (err: any) {
         setErrors({ global: err.message || 'Identity commit sequence failed.' });
      } finally {
         setIsSubmitting(false);
      }
   };

   const handleSelectUser = (id: string) => {
      setSelectedUsers(prev => prev.includes(id) ? prev.filter(u => u !== id) : [...prev, id]);
   };

   const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.checked) {
         setSelectedUsers(filteredUsers.map(u => u.id));
      } else {
         setSelectedUsers([]);
      }
   };

   const handleBulkDeactivate = async () => {
      log.info("UI: Bulk deactivation triggered", { count: selectedUsers.length });
      await Promise.all(selectedUsers.map(id => dispatch(updateProfileStatus({ id, status: 'Inactive' }))));
      setSelectedUsers([]);
   };

   const handleDeleteUser = async (id: string) => {
      if (window.confirm('Delete this user profile permanently?')) {
         log.info("UI: Permanent user erasure confirmed", { id });
         await dispatch(removeUserAccount(id));
         if (selectedUser?.id === id) setIsDetailModalOpen(false);
      }
   };

   const handleResetToken = (user: any) => {
      dispatch(addNotification({
         message: `Access token rotation sequence started for ${user.name}. New JWT will be dispatched to secure relay.`,
         type: 'info'
      }));
   };

   const filteredUsers = users.filter((user: any) => {
      const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || user.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesRole = roleFilter === 'All' || user.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || user.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
   });

   if (isLoading) return <PageLoader />;

   return (
      <div className="space-y-6 animate-in fade-in duration-500">
         <div className="flex justify-between items-center">
            <div>
               <p className="text-sm text-textMuted mb-1">Admin Portal</p>
               <h1 className="text-2xl font-bold text-white">User Management</h1>
               <p className="text-textMuted mt-1">Directly connected to the VoxAssist relational ledger.</p>
            </div>
            <Button className="gap-2" onClick={() => setIsAddUserModalOpen(true)}><Plus size={18} /> Add New User</Button>
         </div>

         <Card className="p-0 overflow-hidden bg-[#182035] border-gray-800">
            <div className="p-4 border-b border-gray-800 flex flex-col sm:flex-row gap-4 justify-between items-center bg-surfaceHighlight/20">
               <div className="relative w-full sm:w-96">
                  <input
                     type="text"
                     placeholder="Search ledger..."
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                     className="w-full bg-[#0f1523] border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-1 focus:ring-primary outline-none text-white transition-all"
                  />
                  <Search className="absolute left-3 top-2.5 text-textMuted" size={18} />
               </div>
               <div className="flex gap-2 w-full sm:w-auto">
                  {selectedUsers.length > 0 && (
                     <Button variant="danger" size="sm" onClick={handleBulkDeactivate} className="gap-2">
                        <Ban size={14} /> Deactivate ({selectedUsers.length})
                     </Button>
                  )}
                  <select
                     value={roleFilter}
                     onChange={(e) => setRoleFilter(e.target.value)}
                     className="bg-[#0f1523] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none"
                  >
                     <option value="All">All Roles</option>
                     {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                  <select
                     value={statusFilter}
                     onChange={(e) => setStatusFilter(e.target.value)}
                     className="bg-[#0f1523] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none"
                  >
                     <option value="All">All Statuses</option>
                     <option value="Active">Active</option>
                     <option value="Inactive">Inactive</option>
                     <option value="Pending">Pending</option>
                  </select>
               </div>
            </div>

            <div className="overflow-x-auto">
               <table className="w-full text-left text-sm">
                  <thead className="bg-[#1e293b] text-textMuted text-xs uppercase font-medium">
                     <tr>
                        <th className="px-6 py-4 w-10">
                           <input type="checkbox" onChange={handleSelectAll} checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0} className="rounded bg-surface border-gray-700 text-primary focus:ring-0" />
                        </th>
                        <th className="px-6 py-4">Identity</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Last Sync</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                     {filteredUsers.map((user: any) => (
                        <tr key={user.id} className="hover:bg-[#212d4a]/30 transition-colors group cursor-pointer" onClick={() => { setSelectedUser(user); setIsDetailModalOpen(true); }}>
                           <td className="px-6 py-4">
                              <input type="checkbox" checked={selectedUsers.includes(user.id)} onChange={() => handleSelectUser(user.id)} className="rounded bg-surface border-gray-700 text-primary focus:ring-0" />
                           </td>
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <img
                                    src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=1e293b&color=6366f1&bold=true`}
                                    onError={(e) => {
                                       (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=1e293b&color=6366f1&bold=true`;
                                    }}
                                    className="size-10 rounded-xl border border-gray-700 bg-[#0f1523]"
                                    alt={user.name}
                                 />
                                 <div>
                                    <p className="font-bold text-white">{user.name}</p>
                                    <p className="text-xs text-textMuted">{user.email}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-4">
                              <Badge variant="neutral">{user.role}</Badge>
                           </td>
                           <td className="px-6 py-4">
                              <Badge variant={user.status === 'Active' ? 'success' : user.status === 'Inactive' ? 'error' : 'warning'}>{user.status}</Badge>
                           </td>
                           <td className="px-6 py-4 text-textMuted text-xs">
                              {user.lastLogin || 'Never'}
                           </td>
                           <td className="px-6 py-4 text-right">
                              <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                 {user.status === 'Inactive' ? (
                                    <button onClick={() => dispatch(updateProfileStatus({ id: user.id, status: 'Active' }))} className="p-1 text-success hover:bg-success/10 rounded" title="Reactivate"><RotateCcw size={16} /></button>
                                 ) : (
                                    <button onClick={() => dispatch(updateProfileStatus({ id: user.id, status: 'Inactive' }))} className="p-1 text-warning hover:bg-warning/10 rounded" title="Deactivate"><Ban size={16} /></button>
                                 )}
                                 <button onClick={() => handleDeleteUser(user.id)} className="p-1 text-error hover:bg-error/10 rounded" title="Remove Permanently"><Trash2 size={16} /></button>
                              </div>
                           </td>
                        </tr>
                     ))}
                     {filteredUsers.length === 0 && (
                        <tr>
                           <td colSpan={6} className="px-6 py-20 text-center text-textMuted italic">No users found matching current criteria.</td>
                        </tr>
                     )}
                  </tbody>
               </table>
            </div>
         </Card>

         <Modal isOpen={isAddUserModalOpen} onClose={() => { setIsAddUserModalOpen(false); setErrors({}); }} className="bg-[#182035] border border-gray-700 p-6 rounded-xl w-full max-w-md">
            <div className="flex justify-between items-center mb-6">
               <h2 className="text-xl font-bold text-white">Provision New User</h2>
               <button onClick={() => setIsAddUserModalOpen(false)} className="text-textMuted hover:text-white"><X size={20} /></button>
            </div>

            {errors.global && (
               <div className="p-4 mb-6 bg-error/10 border border-error/20 text-error text-xs font-bold rounded-xl flex items-center gap-2">
                  <AlertCircle size={14} /> {errors.global}
               </div>
            )}

            <form onSubmit={handleAddUser} className="space-y-4">
               <div>
                  <label className="block text-sm font-medium text-textMuted mb-1">Full Name</label>
                  <input type="text" required className={`w-full bg-[#0f1523] border ${errors.name ? 'border-error' : 'border-gray-700'} rounded-lg px-4 py-2 text-white focus:border-primary outline-none transition-all`} value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} />
                  {errors.name && <p className="text-error text-[10px] mt-1 font-bold">{errors.name}</p>}
               </div>
               <div>
                  <label className="block text-sm font-medium text-textMuted mb-1">Email Address</label>
                  <input type="email" required className={`w-full bg-[#0f1523] border ${errors.email ? 'border-error' : 'border-gray-700'} rounded-lg px-4 py-2 text-white focus:border-primary outline-none transition-all`} value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} />
                  {errors.email && <p className="text-error text-[10px] mt-1 font-bold">{errors.email}</p>}
               </div>
               <div>
                  <label className="block text-sm font-medium text-textMuted mb-1">Assigned Role</label>
                  <select className={`w-full bg-[#0f1523] border ${errors.role ? 'border-error' : 'border-gray-700'} rounded-lg px-4 py-2 text-white focus:border-primary outline-none transition-all`} value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                     {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                  {errors.role && <p className="text-error text-[10px] mt-1 font-bold">{errors.role}</p>}
               </div>
               <div className="flex justify-end gap-3 mt-6">
                  <Button type="button" variant="secondary" onClick={() => setIsAddUserModalOpen(false)} disabled={isSubmitting}>Cancel</Button>
                  <Button type="submit" isLoading={isSubmitting}>Create User</Button>
               </div>
            </form>
         </Modal>
      </div>
   );
};

export default AdminUsers;
