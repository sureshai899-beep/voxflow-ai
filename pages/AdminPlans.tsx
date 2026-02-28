
import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Toggle, Modal, PageLoader } from '../components/ui';
import { Edit2, Plus, Download, Filter, Database, X } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchPlans, persistPlan, updatePlanStatusDB } from '../store/slices';
import { Plan } from '../types';

const AdminPlans = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const plans = useSelector((state: RootState) => state.plans);
  const dispatch = useDispatch<AppDispatch>();

  const [newPlan, setNewPlan] = useState({ name: '', price: '', calls: '' });
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await dispatch(fetchPlans());
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  const togglePlanStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    await dispatch(updatePlanStatusDB({ id, status: newStatus }));
  };

  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlan.name) return;

    await dispatch(persistPlan({
      name: newPlan.name,
      price: newPlan.price || '$0',
      calls: newPlan.calls || '0',
      status: 'Inactive'
    }));

    setIsAddModalOpen(false);
    setNewPlan({ name: '', price: '', calls: '' });
  };

  const handleEditPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    setIsEditModalOpen(true);
  };

  const commitPlanUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    await dispatch(persistPlan(selectedPlan));
    setIsEditModalOpen(false);
    dispatch({ type: 'notifications/addNotification', payload: { message: `Fiscal policy for ${selectedPlan.name} synchronized.`, type: 'success' } });
  };

  const filteredPlans = plans.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-textMuted mb-1">Financial Tier Management</p>
          <h1 className="text-2xl font-black text-white flex items-center gap-2 tracking-tighter">
            <Database className="text-primary" /> Subscription Ledger
          </h1>
          <p className="text-textMuted mt-1">Configure fiscal logic and feature availability for all user accounts.</p>
        </div>
        <Button className="gap-2 bg-primary hover:bg-primaryHover text-white font-bold shadow-xl shadow-primary/20 px-6" onClick={() => setIsAddModalOpen(true)}>
          <Plus size={18} /> Provision New Tier
        </Button>
      </div>

      <Card className="p-0 overflow-hidden bg-[#182035] border-gray-800 rounded-2xl shadow-2xl">
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#212d4a]/20">
          <div className="relative w-80">
            <input
              type="text"
              placeholder="Search tiers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0f1523] border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-1 focus:ring-primary outline-none text-white placeholder:text-gray-600 transition-all"
            />
            <div className="absolute left-3 top-2.5 text-textMuted">
              <Filter size={16} />
            </div>
          </div>
          <div className="flex gap-3">
            <button className="p-2 text-textMuted hover:text-white transition-colors"><Download size={20} /></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#1e293b] text-textMuted text-[10px] font-black uppercase tracking-widest border-b border-gray-800">
              <tr>
                <th className="px-6 py-4 tracking-wider">Plan Identifier</th>
                <th className="px-6 py-4 tracking-wider">Fiscal Rate</th>
                <th className="px-6 py-4 tracking-wider">Quota (Calls/Mo)</th>
                <th className="px-6 py-4 tracking-wider">State</th>
                <th className="px-6 py-4 text-right tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredPlans.map((plan) => (
                <tr key={plan.id} className="hover:bg-[#212d4a]/30 transition-colors group">
                  <td className="px-6 py-5 font-black text-white text-base tracking-tight">{plan.name}</td>
                  <td className="px-6 py-5 text-gray-300 font-mono font-bold">{plan.price}</td>
                  <td className="px-6 py-5 text-gray-300 font-mono">{plan.calls}</td>
                  <td className="px-6 py-5">
                    <Badge variant={plan.status === 'Active' ? 'success' : 'neutral'} className="font-black">
                      {plan.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-6">
                      <button onClick={() => handleEditPlan(plan)} className="text-textMuted hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg"><Edit2 size={18} /></button>
                      <Toggle enabled={plan.status === 'Active'} onChange={() => togglePlanStatus(plan.id, plan.status)} />
                    </div>
                  </td>
                </tr>
              ))}
              {plans.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-textMuted italic font-bold">No plans found in the substrate ledger.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} className="bg-[#182035] border border-gray-700 max-w-md w-full p-10 rounded-[2.5rem] shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-black text-white tracking-tighter uppercase">Initialize Tier</h3>
          <button onClick={() => setIsAddModalOpen(false)} className="text-textMuted hover:text-white"><X size={20} /></button>
        </div>
        <form onSubmit={handleAddPlan} className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Plan Identifier</label>
            <input
              type="text" required
              value={newPlan.name}
              onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
              className="w-full bg-[#0f1523] border border-gray-700 rounded-xl px-4 py-4 text-sm text-white focus:border-primary outline-none transition-all font-bold"
              placeholder="e.g. Enterprise Pro"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Fiscal Rate (USD)</label>
            <input
              type="text"
              value={newPlan.price}
              onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })}
              className="w-full bg-[#0f1523] border border-gray-700 rounded-xl px-4 py-4 text-sm text-white focus:border-primary outline-none transition-all font-mono"
              placeholder="$999"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Monthly Inference Quota</label>
            <input
              type="text"
              value={newPlan.calls}
              onChange={(e) => setNewPlan({ ...newPlan, calls: e.target.value })}
              className="w-full bg-[#0f1523] border border-gray-700 rounded-xl px-4 py-4 text-sm text-white focus:border-primary outline-none transition-all font-mono"
              placeholder="50,000"
            />
          </div>
          <div className="flex gap-4 pt-4">
            <Button type="button" variant="secondary" className="flex-1 h-12 rounded-xl bg-transparent border-gray-700 text-white" onClick={() => setIsAddModalOpen(false)}>Abort</Button>
            <Button type="submit" className="flex-1 h-12 rounded-xl">Commit Tier</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} className="bg-[#182035] border border-gray-700 max-w-md w-full p-10 rounded-[2.5rem] shadow-2xl">
        {selectedPlan && (
          <>
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-white tracking-tighter uppercase">Edit Fiscal Policy</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-textMuted hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={commitPlanUpdate} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Plan Identifier</label>
                <input
                  type="text" required
                  value={selectedPlan.name}
                  onChange={(e) => setSelectedPlan({ ...selectedPlan, name: e.target.value })}
                  className="w-full bg-[#0f1523] border border-gray-700 rounded-xl px-4 py-4 text-sm text-white focus:border-primary outline-none transition-all font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Fiscal Rate (USD)</label>
                <input
                  type="text"
                  value={selectedPlan.price}
                  onChange={(e) => setSelectedPlan({ ...selectedPlan, price: e.target.value })}
                  className="w-full bg-[#0f1523] border border-gray-700 rounded-xl px-4 py-4 text-sm text-white focus:border-primary outline-none transition-all font-mono text-success"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Monthly Inference Quota</label>
                <input
                  type="text"
                  value={selectedPlan.calls}
                  onChange={(e) => setSelectedPlan({ ...selectedPlan, calls: e.target.value })}
                  className="w-full bg-[#0f1523] border border-gray-700 rounded-xl px-4 py-4 text-sm text-white focus:border-primary outline-none transition-all font-mono text-primary"
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="button" variant="secondary" className="flex-1 h-12 rounded-xl bg-transparent border-gray-700 text-white" onClick={() => setIsEditModalOpen(false)}>Abort</Button>
                <Button type="submit" className="flex-1 h-12 rounded-xl bg-primary hover:bg-primaryHover">Synchronize Policy</Button>
              </div>
            </form>
          </>
        )}
      </Modal>
    </div>
  );
};

export default AdminPlans;
