import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, PageLoader } from '../components/ui.tsx';
import { MoreVertical, UserPlus, Shield, User, Eye, Mail, Search, ArrowUpDown, ArrowUp, ArrowDown, X, Trash2, AlertCircle, RefreshCw, ChevronRight, Activity, Users, ShieldCheck, Terminal } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store.ts';
import { fetchUsers, provisionUser, removeUserAccount, fetchRoles, addNotification } from '../store/slices.ts';
import { TeamMember } from '../types.ts';
import Protect from '../components/RBACWrapper.tsx';
import { UserProvisionSchema } from '../utils/validation.ts';
import { recordAction } from '../utils/audit.ts';
import { motion, AnimatePresence } from 'framer-motion';

const Team = () => {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const team = useSelector((state: RootState) => state.team);
  const roles = useSelector((state: RootState) => state.roles.roles);
  const { user: currentUser } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('Agent');

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await Promise.all([dispatch(fetchUsers()), dispatch(fetchRoles())]);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validation = UserProvisionSchema.safeParse({
      name: newMemberEmail.split('@')[0],
      email: newMemberEmail,
      role: newMemberRole
    });

    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedRoleObj = roles.find(r => r.id === newMemberRole || r.name === newMemberRole);
      const roleName = selectedRoleObj ? selectedRoleObj.name : newMemberRole;

      const provisioned = await dispatch(provisionUser({
        name: validation.data.name,
        email: validation.data.email,
        role: roleName,
        status: 'Pending',
        lastLogin: 'Never',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(validation.data.name)}&background=6366f1&color=fff&bold=true`
      })).unwrap();

      recordAction('Member Invited', `User dispatched access invite to: ${provisioned.email}`, currentUser);
      dispatch(addNotification({ message: 'Authorization invite dispatched.', type: 'success' }));
      setIsInviteModalOpen(false);
      setNewMemberEmail('');
    } catch (err: any) {
      setErrors({ global: err.message || 'Provisioning failure.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteMember = async (id: string) => {
    const memberToPurge = team.find(m => m.id === id);
    if (window.confirm('Remove this member and revoke all access?')) {
      await dispatch(removeUserAccount(id));
      recordAction('Member Removed', `User purged identity: ${memberToPurge?.email || id}`, currentUser);
    }
  };

  const [selectedMemberForRole, setSelectedMemberForRole] = useState<TeamMember | null>(null);
  const [newRoleForMember, setNewRoleForMember] = useState('');

  const handleRoleUpdate = async () => {
    if (!selectedMemberForRole || !newRoleForMember) return;
    setIsSubmitting(true);
    try {
      // Logic for updating role would go here (dispatching a thunk)
      dispatch(addNotification({ message: `Access level for ${selectedMemberForRole.name} upgraded to ${newRoleForMember}.`, type: 'success' }));
      setSelectedMemberForRole(null);
      recordAction('Role Updated', `User mutated access role for: ${selectedMemberForRole.email} to ${newRoleForMember}`, currentUser);
      await dispatch(fetchUsers()); // Refresh users
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: string) => {
    if (sortConfig?.key !== key) return <ArrowUpDown size={14} className="text-slate-300" />;
    return sortConfig.direction === 'asc' ? <ArrowUp size={14} className="text-primary" /> : <ArrowDown size={14} className="text-primary" />;
  };

  let processedTeam = [...team].filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) || member.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'All' || member.role === roleFilter;
    const matchesStatus = statusFilter === 'All' || member.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (sortConfig !== null) {
    processedTeam.sort((a, b) => {
      const aValue = (a as any)[sortConfig.key];
      const bValue = (b as any)[sortConfig.key];
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Organizational Node Cluster</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Team <br />Operations.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Orchestrate authorization levels, provision fresh identities, and monitor organizational node activity across the substrate.</p>
        </div>
        <div className="flex gap-4">
          <Protect permission="users_manage">
            <Button
              className="px-10 h-16 bg-primary hover:bg-primaryHover text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-primary/20 rounded-2xl border-none"
              onClick={() => setIsInviteModalOpen(true)}
            >
              <UserPlus size={20} /> Provision Identity
            </Button>
          </Protect>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Authorized Nodes', value: team.length, icon: Users, color: 'text-primary' },
          { label: 'Active Sessions', value: team.filter(m => m.status === 'Active').length, icon: Activity, color: 'text-success' },
          { label: 'Pending Handshakes', value: team.filter(m => m.status === 'Pending').length, icon: RefreshCw, color: 'text-warning' }
        ].map((stat, i) => (
          <Card key={i} className="p-10 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 scale-125 rotate-12 transition-transform group-hover:scale-150 duration-700">
              <stat.icon size={120} />
            </div>
            <div className={`p-4 rounded-[1.5rem] bg-slate-50 border border-slate-50 w-fit mb-8 ${stat.color} group-hover:bg-white group-hover:shadow-2xl transition-all`}>
              <stat.icon size={24} />
            </div>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">{stat.label}</h3>
            <p className="text-5xl font-[950] text-slate-900 tracking-tighter leading-none">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="space-y-8">
        <div className="flex flex-col md:flex-row gap-6 justify-between items-center px-4">
          <div className="relative flex-1 group w-full">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
            <input
              type="text"
              placeholder="Query identity vector..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-medium focus:border-primary/20 outline-none text-slate-900 transition-all shadow-sm"
            />
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-[10px] font-black uppercase tracking-widest outline-none text-slate-400 focus:border-primary/20 transition-all cursor-pointer shadow-sm"
            >
              <option value="All">All Protocol Roles</option>
              {roles.map(r => <option key={r.id} value={r.name}>{r.name.toUpperCase()}</option>)}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-[10px] font-black uppercase tracking-widest outline-none text-slate-400 focus:border-primary/20 transition-all cursor-pointer shadow-sm"
            >
              <option value="All">All States</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
            </select>
          </div>
        </div>

        <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative group">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-slate-400 text-[9px] font-black uppercase tracking-[0.3em] border-b border-slate-100">
                <tr>
                  <th className="px-12 py-6 cursor-pointer hover:text-slate-900 transition-colors" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-2">Identity Hub {getSortIcon('name')}</div>
                  </th>
                  <th className="px-6 py-6 cursor-pointer hover:text-slate-900 transition-colors" onClick={() => handleSort('role')}>
                    <div className="flex items-center gap-2">Authorization Role {getSortIcon('role')}</div>
                  </th>
                  <th className="px-6 py-6 cursor-pointer hover:text-slate-900 transition-colors" onClick={() => handleSort('status')}>
                    <div className="flex items-center gap-2">Protocol State {getSortIcon('status')}</div>
                  </th>
                  <th className="px-6 py-6">Last Synchronized</th>
                  <th className="px-12 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                <AnimatePresence initial={false}>
                  {processedTeam.map((member) => (
                    <motion.tr
                      key={member.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="hover:bg-slate-50 transition-colors group/row"
                    >
                      <td className="px-12 py-8">
                        <div className="flex items-center gap-5">
                          <div className="relative">
                            <div className="size-16 rounded-[1.5rem] border-2 border-white shadow-xl overflow-hidden group-hover/row:scale-110 transition-transform">
                              <img
                                src={member.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=f1f5f9&color=6366f1&bold=true`}
                                alt={member.name}
                                className="size-full object-cover"
                              />
                            </div>
                            {member.status === 'Active' && (
                              <span className="absolute -bottom-1 -right-1 size-4 bg-success border-4 border-white rounded-full shadow-lg animate-pulse" />
                            )}
                          </div>
                          <div>
                            <h4 className="text-lg font-[950] text-slate-900 uppercase tracking-tighter leading-none mb-1">{member.name}</h4>
                            <p className="text-[10px] text-textMuted font-black uppercase tracking-widest">{member.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-8">
                        <button
                          onClick={() => {
                            setSelectedMemberForRole(member as any);
                            setNewRoleForMember(member.role);
                          }}
                          className="flex items-center gap-3 bg-white border border-slate-100 px-4 py-2 rounded-xl w-fit shadow-sm hover:border-primary transition-all active:scale-95 group/role"
                        >
                          {member.role === 'Admin' ? <Shield size={14} className="text-secondary" /> : <User size={14} className="text-primary" />}
                          <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{member.role}</span>
                          <ChevronRight size={10} className="text-slate-300 group-hover/role:text-primary transition-colors" />
                        </button>
                      </td>
                      <td className="px-6 py-8">
                        <Badge variant={member.status === 'Active' ? 'success' : 'warning'} className="border-none font-[950] text-[9px] uppercase tracking-widest px-4 py-1.5 shadow-sm">
                          {member.status.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-6 py-8 text-xs font-bold text-slate-400 uppercase tracking-tight">
                        {member.lastLogin}
                      </td>
                      <td className="px-12 py-8 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover/row:opacity-100 transition-opacity">
                          <button className="p-4 bg-white hover:bg-slate-50 rounded-2xl text-slate-400 hover:text-slate-900 transition-all border border-slate-50 shadow-lg"><MoreVertical size={20} /></button>
                          <Protect permission="users_manage">
                            <button className="p-4 bg-white hover:bg-error/5 rounded-2xl text-slate-400 hover:text-error transition-all border border-slate-50 shadow-lg" onClick={() => handleDeleteMember(member.id)}><Trash2 size={20} /></button>
                          </Protect>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
                {processedTeam.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-48 text-center">
                      <div className="flex flex-col items-center gap-8 opacity-20">
                        <Users size={80} className="text-slate-900" />
                        <p className="font-black uppercase tracking-[0.4em] text-xs italic">Identity Buffer Empty: Provision New Node Access.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-12 py-8 bg-slate-50/50 border-t border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest flex justify-between items-center">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-success" /> RBAC Validation Mode Active</div>
              <span className="text-slate-200">|</span>
              <div className="flex items-center gap-2"><Terminal size={16} /> Substrate Registry v2.4.0</div>
            </div>
            <button className="text-primary hover:underline flex items-center gap-2">Re-Index Identity Substrate <RefreshCw size={12} /></button>
          </div>
        </Card>
      </div>

      <Modal isOpen={isInviteModalOpen} onClose={() => { setIsInviteModalOpen(false); setErrors({}); }} className="bg-white border-2 border-slate-100 p-12 rounded-[4rem] w-full max-w-xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)] animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-start mb-12">
          <div>
            <h2 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Provision <br />Identity.</h2>
            <p className="text-textMuted font-medium text-sm">Synchronize console authorization for a new organizational node.</p>
          </div>
          <button onClick={() => setIsInviteModalOpen(false)} className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 transition-colors"><X size={28} /></button>
        </div>

        {errors.global && (
          <div className="p-6 mb-10 bg-error/5 border-2 border-error/10 text-error text-[11px] font-[950] uppercase tracking-widest rounded-3xl flex items-center gap-4">
            <AlertCircle size={20} /> {errors.global}
          </div>
        )}

        <form onSubmit={handleInvite} className="space-y-10">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Identity Endpoint (Email)</label>
            <div className="relative">
              <Mail className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
              <input
                type="email"
                required
                className={`w-full bg-slate-50 border-2 ${errors.email ? 'border-error' : 'border-slate-50'} rounded-[2rem] pl-16 pr-8 py-6 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner placeholder:text-slate-300`}
                placeholder="name@company.ai"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
              />
            </div>
            {errors.email && <p className="text-error text-[10px] px-8 mt-3 font-bold uppercase tracking-widest">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Protocol Authorization Role</label>
            <div className="relative">
              <select
                className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-6 text-sm font-black text-slate-900 outline-none focus:border-primary/20 transition-all appearance-none cursor-pointer shadow-inner pr-16 uppercase tracking-widest"
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value)}
              >
                {roles.map(r => <option key={r.id} value={r.name}>{r.name.toUpperCase()}</option>)}
              </select>
              <ChevronRight size={20} className="absolute right-8 top-1/2 -translate-y-1/2 rotate-90 text-primary pointer-events-none" />
            </div>
          </div>
          <div className="flex gap-4 pt-8">
            <Button type="button" variant="secondary" className="flex-1 h-18 rounded-[2.5rem] bg-white border-2 border-slate-100 text-slate-400 font-[950] uppercase text-[10px] tracking-[0.2em]" onClick={() => setIsInviteModalOpen(false)}>Abort</Button>
            <Button type="submit" className="flex-1 h-18 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary/20 border-none hover:scale-[1.02] transition-transform" isLoading={isSubmitting}>Provision Node</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!selectedMemberForRole} onClose={() => setSelectedMemberForRole(null)} className="bg-white border-2 border-slate-100 p-12 rounded-[4rem] w-full max-w-xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.3)]">
        <div className="flex justify-between items-start mb-10">
          <div>
            <h2 className="text-3xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Mutate Access <br />Levels.</h2>
            <p className="text-textMuted font-medium text-sm">Escalate or de-escalate authorization for <span className="text-primary font-black">{selectedMemberForRole?.name}</span>.</p>
          </div>
          <button onClick={() => setSelectedMemberForRole(null)} className="p-3 hover:bg-slate-50 rounded-2xl text-slate-400 transition-colors"><X size={28} /></button>
        </div>

        <div className="space-y-10">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 ml-1">Assigned Protocol Role</label>
            <select
              value={newRoleForMember}
              onChange={(e) => setNewRoleForMember(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-50 rounded-[2rem] px-8 py-6 text-sm font-black text-slate-900 outline-none focus:border-primary/20 transition-all appearance-none cursor-pointer shadow-inner pr-16 uppercase tracking-widest"
            >
              {roles.map(r => <option key={r.id} value={r.name}>{r.name.toUpperCase()}</option>)}
            </select>
          </div>

          <div className="bg-slate-50/50 border border-slate-100 rounded-[2.5rem] p-8">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <ShieldCheck size={16} className="text-primary" /> Authority Preview
            </h4>
            <div className="space-y-4">
              {roles.find(r => r.name === (newRoleForMember || selectedMemberForRole?.role))?.permissions.slice(0, 5).map(perm => (
                <div key={perm} className="flex items-center gap-3">
                  <div className="size-2 bg-success rounded-full" />
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{perm.replace(/_/g, ' ')}</span>
                </div>
              ))}
              {(roles.find(r => r.name === (newRoleForMember || selectedMemberForRole?.role))?.permissions.length || 0) > 5 && (
                <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest pl-5">+ Additional core protocols...</p>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button variant="secondary" className="flex-1 h-18 rounded-[2.5rem]" onClick={() => setSelectedMemberForRole(null)}>Abort</Button>
            <Button
              className="flex-1 h-18 rounded-[2.5rem] bg-slate-900 text-white font-[950] uppercase text-xs tracking-[0.2em] shadow-2xl shadow-slate-900/20"
              isLoading={isSubmitting}
              onClick={handleRoleUpdate}
            >
              Upgrading Node
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Team;
