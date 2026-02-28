import React, { useState, useEffect } from 'react';
import { Card, Button, Modal, Badge, PageLoader, Toggle } from '../components/ui';
import { Plus, Edit2, Trash2, Search, Shield, Lock, Users, AlertTriangle, X, Check, AlertCircle, ChevronDown, ChevronUp, Layers, Terminal, Activity, ShieldCheck, RefreshCw, ChevronRight, Zap, Target } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchRoles, persistRole, deleteRoleFromDB, fetchPermissionMatrix, toggleMatrixPerm, savePermissionMatrix, addNotification } from '../store/slices';
import { RoleDef } from '../types';
import { RoleSchema } from '../utils/validation';
import { log } from '../utils/logger';
import { motion, AnimatePresence } from 'framer-motion';

interface Permission {
  id: string;
  feature: string;
  module: string;
  description?: string;
}

const SYSTEM_PERMISSIONS: Permission[] = [
  { id: 'dash_view', module: 'Analytics Substrate', feature: 'View Core Telemetry' },
  { id: 'dash_export', module: 'Analytics Substrate', feature: 'Export Result Vectors' },
  { id: 'analytics_advanced', module: 'Neural Engine', feature: 'Heuristic Modeling' },
  { id: 'agent_manage', module: 'Neural Engine', feature: 'Provision fresh nodes' },
  { id: 'agent_train', module: 'Neural Engine', feature: 'Knowledge Base Calibration' },
  { id: 'chat_view', module: 'Signal History', feature: 'Transcript Ingestion' },
  { id: 'chat_intervene', module: 'Signal History', feature: 'Real-time Override' },
  { id: 'users_manage', module: 'Identity Hub', feature: 'Provision Sub-nodes' },
  { id: 'roles_manage', module: 'Identity Hub', feature: 'Modify Access Substrate' },
  { id: 'dev_api', module: 'Developer Core', feature: 'Cryptographic Key Control' },
  { id: 'dev_logs', module: 'Developer Core', feature: 'Hex Matrix Streams' },
];

const COLORS = [
  { name: 'Primary', class: 'text-primary' },
  { name: 'Accent', class: 'text-accent' },
  { name: 'Success', class: 'text-success' },
  { name: 'Warning', class: 'text-warning' },
  { name: 'Error', class: 'text-error' },
  { name: 'Slate', class: 'text-slate-400' },
];

const RolesPermissions = () => {
  const [activeTab, setActiveTab] = useState<'Roles' | 'Matrix'>('Roles');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingMatrix, setIsSavingMatrix] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [expandedPerm, setExpandedPerm] = useState<string | null>(null);

  const { roles, matrix } = useSelector((state: RootState) => state.roles);
  const dispatch = useDispatch<AppDispatch>();

  const [newRole, setNewRole] = useState<Partial<RoleDef>>({
    name: '',
    description: '',
    color: 'text-primary'
  });

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        await Promise.all([dispatch(fetchRoles()), dispatch(fetchPermissionMatrix())]);
      } catch (e) {
        log.error("API: RBAC sync failure", { error: e });
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const validation = RoleSchema.safeParse(newRole);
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
      await dispatch(persistRole({
        ...validation.data,
        id: validation.data.name.toLowerCase().replace(/\s+/g, '-'),
        usersCount: 0,
        isSystem: false,
        color: newRole.color || 'text-primary'
      } as RoleDef)).unwrap();

      dispatch(addNotification({ message: 'Authorization tier committed to substrate.', type: 'success' }));
      setIsModalOpen(false);
      setNewRole({ name: '', description: '', color: 'text-primary' });
    } catch (err: any) {
      setErrors({ global: err.message || 'Identity commit failure.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveMatrix = async () => {
    setIsSavingMatrix(true);
    try {
      await dispatch(savePermissionMatrix(matrix)).unwrap();
      dispatch(addNotification({ message: 'Access matrix synchronized across nodes.', type: 'success' }));
    } catch (e) {
      dispatch(addNotification({ message: 'Matrix commit failed.', type: 'error' }));
    } finally {
      setIsSavingMatrix(false);
    }
  };

  const handleDeleteRole = async (id: string) => {
    if (window.confirm('Revoke this entire authorization tier? All associated users will lose access.')) {
      try {
        await dispatch(deleteRoleFromDB(id)).unwrap();
        dispatch(addNotification({ message: 'Tier purged from relational grid.', type: 'warning' }));
      } catch (err) {
        dispatch(addNotification({ message: 'Deletion protocol failed.', type: 'error' }));
      }
    }
  };

  const handleTogglePerm = (permId: string, roleId: string, current: boolean) => {
    dispatch(toggleMatrixPerm({ permId, roleId, current }));
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Organizational Security Substrate</p>
          <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Access <br />Control.</h1>
          <p className="text-lg text-textMuted max-w-xl font-medium">Calibrate organizational hierarchy, provision fresh authorization tiers, and manage the bit-level access matrix across the node network.</p>
        </div>
        <div className="flex gap-4">
          <Button
            className="px-10 h-16 bg-slate-950 hover:bg-black text-white font-black uppercase text-[10px] tracking-[0.2em] gap-3 shadow-2xl shadow-slate-900/10 rounded-2xl border-none"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus size={20} /> Provision Tier Node
          </Button>
        </div>
      </header>

      <div className="flex gap-1.5 p-1.5 bg-slate-100 rounded-[2.5rem] border border-slate-200 shadow-inner w-fit">
        {['Roles', 'Matrix'].map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t as any)}
            className={`px-10 py-3.5 rounded-[2rem] transition-all font-[950] uppercase text-[10px] tracking-[0.1em] ${activeTab === t ? 'bg-white text-primary shadow-md' : 'text-slate-400 hover:text-slate-900'}`}
          >
            {t === 'Roles' ? 'Tier Definitions' : 'Access Hub'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'Roles' ? (
          <motion.div
            key="roles"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-10"
          >
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 px-4">
              <div className="relative flex-1 group w-full">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Query authorization tier label..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white border-2 border-slate-100 rounded-[2.5rem] pl-16 pr-8 py-5 text-sm font-medium focus:border-primary/20 outline-none text-slate-900 transition-all shadow-sm"
                />
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                <Badge variant="neutral" className="bg-slate-100 border-none px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400">{roles.length} Tiers Active</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {roles.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase())).map((role, i) => (
                <motion.div
                  key={role.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="p-10 bg-white border-2 border-slate-100 rounded-[3.5rem] shadow-sm hover:shadow-2xl hover:border-primary/20 transition-all duration-500 group flex flex-col h-full relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none scale-150 rotate-45">
                      <Shield size={100} className={role.color} />
                    </div>

                    <div className="flex justify-between items-start mb-10">
                      <div className={`size-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center border-2 border-slate-50 group-hover:bg-white group-hover:shadow-2xl transition-all duration-500 ${role.color}`}>
                        <Shield size={32} />
                      </div>
                      {role.isSystem ? (
                        <Badge variant="neutral" className="bg-slate-950 border-none text-white font-black flex gap-2 items-center px-4 py-2 uppercase text-[8px] tracking-[0.2em] rounded-xl shadow-2xl">
                          <Lock size={12} className="text-primary" /> Immutable Node
                        </Badge>
                      ) : (
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                          <button className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 hover:shadow-xl transition-all"><Edit2 size={18} /></button>
                          <button onClick={() => handleDeleteRole(role.id)} className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-error hover:shadow-xl transition-all"><Trash2 size={18} /></button>
                        </div>
                      )}
                    </div>

                    <h3 className="text-3xl font-[950] text-slate-900 tracking-tighter mb-4 group-hover:text-primary transition-colors uppercase leading-none">{role.name}</h3>
                    <p className="text-textMuted text-sm font-medium leading-relaxed mb-12 flex-1 italic">"{role.description}"</p>

                    <div className="pt-8 border-t border-slate-50 flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-3">
                        <Users size={18} className="text-slate-300" />
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest leading-none">{role.usersCount} <span className="text-slate-400 font-bold ml-1">Assigned Identities</span></span>
                      </div>
                      <button onClick={() => setActiveTab('Matrix')} className="p-2 border border-slate-100 rounded-xl text-primary hover:bg-primary hover:text-white transition-all"><ChevronRight size={18} /></button>
                    </div>
                  </Card>
                </motion.div>
              ))}
              <div className="border-4 border-dashed border-slate-100 rounded-[3.5rem] p-10 flex flex-col items-center justify-center text-center group cursor-pointer hover:bg-slate-50 transition-all h-full min-h-[300px]" onClick={() => setIsModalOpen(true)}>
                <div className="size-20 bg-white rounded-3xl shadow-xl border border-slate-50 flex items-center justify-center text-slate-200 group-hover:scale-110 transition-transform mb-8">
                  <Plus size={40} />
                </div>
                <h4 className="font-black text-slate-400 uppercase tracking-widest text-xs">Provision New Tier Node</h4>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="matrix"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="space-y-10"
          >
            <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative group">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="sticky top-0 z-10 bg-white shadow-sm">
                    <tr className="bg-slate-50/50 border-b border-slate-100">
                      <th className="px-12 py-10 min-w-[350px]">
                        <div className="flex items-center gap-4">
                          <div className="size-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400"><Layers size={21} /></div>
                          <div>
                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Neural Access Ledger</h4>
                            <p className="text-lg font-[950] text-slate-900 tracking-tighter uppercase leading-none mt-1">Matrix Grid v4.0</p>
                          </div>
                        </div>
                      </th>
                      {roles.map(role => (
                        <th key={role.id} className="px-6 py-10 text-center min-w-[160px]">
                          <div className={`text-[11px] font-black uppercase tracking-[0.2em] mb-2 leading-none ${role.color}`}>{role.name}</div>
                          <Badge variant="neutral" className="bg-slate-100 border-none px-3 py-1 font-black text-[8px] tracking-widest uppercase text-slate-400">{role.usersCount} Nodes</Badge>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {SYSTEM_PERMISSIONS.map((perm) => (
                      <motion.tr
                        key={perm.id}
                        className="hover:bg-slate-50/80 transition-colors group/row"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <td className="px-12 py-10">
                          <div className="flex items-center gap-5">
                            <div className="size-10 rounded-[1rem] bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 group-hover/row:bg-primary group-hover/row:text-white group-hover/row:shadow-lg transition-all duration-500">
                              <Target size={18} />
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-1">{perm.module}</p>
                              <p className="text-base font-black text-slate-900 tracking-tight uppercase leading-none">{perm.feature}</p>
                            </div>
                          </div>
                        </td>
                        {roles.map(role => (
                          <td key={role.id} className="px-6 py-10 text-center">
                            <div className="flex justify-center">
                              <Toggle
                                enabled={matrix[perm.id]?.[role.id] || false}
                                onChange={() => handleTogglePerm(perm.id, role.id, !!matrix[perm.id]?.[role.id])}
                                disabled={role.name === 'Admin'}
                              />
                            </div>
                          </td>
                        ))}
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-slate-950 p-12 flex flex-col lg:flex-row items-center justify-between gap-10">
                <div className="flex items-center gap-6 text-center lg:text-left">
                  <div className="p-4 bg-primary/20 rounded-[1.5rem] text-primary shadow-2xl animate-pulse"><AlertTriangle size={32} /></div>
                  <div>
                    <h5 className="text-white font-[950] text-xl uppercase tracking-tighter leading-none mb-2">Protocol Warning.</h5>
                    <p className="text-slate-400 text-xs font-medium italic">Changes to the access matrix are synchronized across all active organizational nodes immediately upon commitment.</p>
                  </div>
                </div>
                <Button
                  isLoading={isSavingMatrix}
                  onClick={handleSaveMatrix}
                  className="w-full lg:w-auto px-16 h-20 rounded-[2.5rem] bg-white text-slate-950 font-[950] uppercase text-xs tracking-[0.2em] border-none shadow-[0_20px_50px_rgba(255,255,255,0.1)] hover:scale-[1.02] transition-transform"
                >
                  Sync Access Substrate
                </Button>
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal isOpen={isModalOpen} onClose={() => { setIsModalOpen(false); setErrors({}); }} className="p-0 border-none bg-transparent w-full max-w-2xl">
        <div className="bg-white border-none p-12 rounded-[4.5rem] shadow-[0_100px_200px_-50px_rgba(0,0,0,0.3)] relative overflow-hidden animate-in zoom-in-95 duration-300">
          <div className="flex justify-between items-start mb-16 relative z-10">
            <div className="flex items-center gap-6">
              <div className="bg-slate-50 p-5 rounded-[2rem] text-primary shadow-inner border border-slate-100 flex items-center justify-center">
                <ShieldCheck size={40} />
              </div>
              <div>
                <h2 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Provision <br />Authorization.</h2>
                <p className="text-textMuted font-medium text-sm">Define a new capability tier within the organizational substrate.</p>
              </div>
            </div>
            <button onClick={() => setIsModalOpen(false)} className="text-slate-300 hover:text-slate-900 transition-colors p-3 hover:bg-slate-50 rounded-2xl"><X size={32} /></button>
          </div>

          {errors.global && (
            <div className="p-6 mb-10 bg-error/5 border-2 border-error/10 text-error text-[11px] font-[950] uppercase tracking-widest rounded-3xl flex items-center gap-4">
              <AlertCircle size={20} /> {errors.global}
            </div>
          )}

          <form onSubmit={handleCreateRole} className="space-y-10 relative z-10">
            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Tier Identifier Label</label>
              <input
                type="text" required
                placeholder="e.g. Senior Security Architect"
                className={`w-full bg-slate-50 border-2 ${errors.name ? 'border-error' : 'border-slate-50'} rounded-[2rem] px-10 py-6 text-sm font-black text-slate-900 focus:border-primary/20 outline-none transition-all shadow-inner placeholder:text-slate-200`}
                value={newRole.name}
                onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
              />
              {errors.name && <p className="text-error text-[10px] mt-2 font-black uppercase tracking-widest px-8">{errors.name}</p>}
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Semantic Tier Profile</label>
              <textarea
                rows={3} required
                placeholder="Describe the operational scope of this tier node..."
                className={`w-full bg-slate-50 border-2 ${errors.description ? 'border-error' : 'border-slate-50'} rounded-[2.5rem] px-10 py-6 text-sm font-medium text-slate-900 focus:border-primary/20 outline-none transition-all resize-none shadow-inner placeholder:text-slate-200`}
                value={newRole.description}
                onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
              />
              {errors.description && <p className="text-error text-[10px] mt-2 font-black uppercase tracking-widest px-8">{errors.description}</p>}
            </div>

            <div className="space-y-4">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Visual Marker Protocol</label>
              <div className="flex gap-4 bg-slate-50 p-4 rounded-[2rem] border-2 border-slate-50 overflow-x-auto no-scrollbar shadow-inner">
                {COLORS.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setNewRole({ ...newRole, color: color.class })}
                    className={`size-14 shrink-0 rounded-2xl flex items-center justify-center transition-all ${newRole.color === color.class ? 'bg-white shadow-xl scale-110' : 'opacity-30 hover:opacity-100 hover:scale-105'}`}
                  >
                    <Shield size={24} className={color.class} />
                    {newRole.color === color.class && <div className="absolute top-2 right-2 size-2 rounded-full bg-primary" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-6 pt-10">
              <Button type="button" variant="secondary" className="flex-1 h-20 rounded-[2.5rem] bg-white border-2 border-slate-100 text-slate-400 font-[950] uppercase text-[10px] tracking-widest transition-all" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>Abort</Button>
              <Button type="submit" className="flex-1 h-20 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary/20 border-none hover:scale-[1.02] transition-transform" isLoading={isSubmitting}>Commit Tier</Button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default RolesPermissions;
