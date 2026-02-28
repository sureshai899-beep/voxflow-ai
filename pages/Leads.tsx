
import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, ProgressBar, Badge, Modal, PageLoader } from '../components/ui';
import { MoreVertical, UserPlus, Search, Trash2, ChevronLeft, ChevronRight, Phone, Mail, Globe, User, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchLeads, createLead, removeLead, selectAllLeads, setLeadsPage, addNotification } from '../store/slices';
import { useDebounce } from '../hooks/useDebounce';
import Protect from '../components/RBACWrapper';
import { LeadSchema } from '../utils/validation';
import { recordAction } from '../utils/audit';

const Leads = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  const dispatch = useDispatch<AppDispatch>();
  const leads = useSelector(selectAllLeads);
  const { page, total, loading } = useSelector((state: RootState) => state.leads);
  const { user } = useSelector((state: RootState) => state.auth);
  const pageSize = 20;

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    dispatch(fetchLeads({ page, pageSize }));
  }, [dispatch, page]);

  const [newLead, setNewLead] = useState({ name: '', company: '', email: '' });

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const validation = LeadSchema.safeParse(newLead);
    if (!validation.success) {
      const errors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        if (err.path[0]) errors[err.path[0] as string] = err.message;
      });
      setFormErrors(errors);
      return;
    }

    try {
      const created = await dispatch(createLead(validation.data)).unwrap();
      recordAction('Lead Provisioned', `User provisioned new identity: ${created.name} (${created.email})`, user);
      dispatch(addNotification({ message: `Identity for ${newLead.name} provisioned.`, type: 'success' }));
      setIsModalOpen(false);
      setNewLead({ name: '', company: '', email: '' });
    } catch (err) {
      dispatch(addNotification({ message: 'Provisioning failed.', type: 'error' }));
    }
  };

  const handleDeleteLead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const leadToDelete = leads.find(l => l.id === id);
    if (window.confirm('Delete this lead permanently?')) {
      try {
        await dispatch(removeLead(id)).unwrap();
        recordAction('Lead Erased', `User purged identity from ledger: ${leadToDelete?.email || id}`, user);
        dispatch(addNotification({ message: 'Identity erased.', type: 'info' }));
        if (selectedLead?.id === id) setIsDetailModalOpen(false);
      } catch (err) {
        dispatch(addNotification({ message: 'Erasure sequence disrupted.', type: 'error' }));
      }
    }
  };

  const handleQuickContact = (type: 'Call' | 'Email', lead: any, e: React.MouseEvent | React.FocusEvent) => {
    e.stopPropagation();
    dispatch(addNotification({
      message: `${type} sequence initialized for ${lead.name}. Connecting via secure relay...`,
      type: 'info'
    }));
  };

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) =>
      lead.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      lead.company.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
    );
  }, [leads, debouncedSearchQuery]);

  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-[900] text-slate-900 tracking-tight uppercase">Identity Ledger</h1>
          <p className="text-textMuted text-sm font-medium">Synchronizing {total} lead nodes across the substrate.</p>
        </div>
        <Protect permission="agent_manage">
          <Button className="w-full sm:w-auto gap-2 px-8 h-12 rounded-xl shadow-xl shadow-primary/20" onClick={() => setIsModalOpen(true)}>
            <UserPlus size={18} /> Provision Lead
          </Button>
        </Protect>
      </div>

      <Card className="p-0 overflow-hidden bg-white border-slate-200 rounded-[2.5rem] shadow-sm">
        <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div className="relative w-full sm:w-96 group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
            <input
              type="text"
              placeholder="Query database ledger..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none text-slate-900 transition-all font-medium"
            />
          </div>
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl">
              <Button
                variant="ghost"
                size="sm"
                disabled={page === 0 || loading}
                onClick={() => dispatch(setLeadsPage(page - 1))}
                className="size-10 p-0 rounded-lg"
              >
                <ChevronLeft size={18} />
              </Button>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">
                {page + 1} / {Math.max(1, totalPages)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={page >= totalPages - 1 || loading}
                onClick={() => dispatch(setLeadsPage(page + 1))}
                className="size-10 p-0 rounded-lg"
              >
                <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        </div>

        <div className="min-h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center py-40">
              <PageLoader />
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                    <tr>
                      <th className="px-8 py-5">Identity Node</th>
                      <th className="px-6 py-5 text-center">Modality</th>
                      <th className="px-6 py-5">Engagement Score</th>
                      <th className="px-6 py-5">State</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer" onClick={() => { setSelectedLead(lead); setIsDetailModalOpen(true); }}>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="size-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                              <Globe size={18} />
                            </div>
                            <div>
                              <p className="font-black text-slate-900 truncate uppercase tracking-tighter text-sm">{lead.name}</p>
                              <p className="text-[10px] text-textMuted font-bold uppercase tracking-tight">{lead.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-center">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-lg group-hover:bg-primary/5 group-hover:text-primary transition-colors">{lead.company}</span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3 w-32">
                            <ProgressBar value={lead.score} color={lead.score > 80 ? 'bg-success' : lead.score > 50 ? 'bg-primary' : 'bg-warning'} />
                            <span className="text-[10px] font-black text-slate-900">{lead.score}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <Badge variant={lead.status === 'Qualified' ? 'primary' : 'neutral'} className="font-black border-none uppercase text-[9px] tracking-widest">
                            {lead.status}
                          </Badge>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-colors" onClick={(e) => handleQuickContact('Call', lead, e)} title="Initialize Voice Relay"><Phone size={18} /></button>
                            <button className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-colors" onClick={(e) => handleQuickContact('Email', lead, e)} title="Initialize SMTP Relay"><Mail size={18} /></button>
                            <button className="p-2 hover:bg-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-colors"><MoreVertical size={18} /></button>
                            <Protect permission="agent_manage">
                              <button className="p-2 hover:bg-error/5 rounded-xl text-slate-400 hover:text-error transition-colors" onClick={(e) => handleDeleteLead(lead.id, e)}><Trash2 size={18} /></button>
                            </Protect>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Layout */}
              <div className="md:hidden grid grid-cols-1 gap-4 p-6 bg-slate-50/50">
                {filteredLeads.map((lead) => (
                  <Card key={lead.id} className="p-6 bg-white border-slate-200 rounded-3xl space-y-4 shadow-sm active:scale-95 transition-transform" onClick={() => navigate(`/app/leads/${lead.id}`)}>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-3">
                        <div className="size-12 rounded-2xl bg-primary/5 flex items-center justify-center text-primary">
                          <User size={24} />
                        </div>
                        <div>
                          <h3 className="font-black text-slate-900 uppercase tracking-tighter">{lead.name}</h3>
                          <p className="text-[10px] text-textMuted font-bold uppercase">{lead.email}</p>
                        </div>
                      </div>
                      <Badge variant={lead.status === 'Qualified' ? 'primary' : 'neutral'} className="text-[8px] uppercase font-black border-none">{lead.status}</Badge>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                      <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Engagement</p>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full ${lead.score > 80 ? 'bg-success' : 'bg-primary'}`} style={{ width: `${lead.score}%` }} />
                          </div>
                          <span className="text-[10px] font-black text-slate-900">{lead.score}</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" className="size-10 p-0 rounded-xl bg-slate-50 border-slate-100 text-primary">
                          <Phone size={14} />
                        </Button>
                        <Protect permission="agent_manage">
                          <Button variant="secondary" size="sm" className="size-10 p-0 rounded-xl bg-slate-50 border-slate-100 text-error" onClick={(e) => handleDeleteLead(lead.id, e)}>
                            <Trash2 size={14} />
                          </Button>
                        </Protect>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}

          {!loading && filteredLeads.length === 0 && (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <Globe size={48} className="text-slate-200 mb-4" />
              <p className="text-slate-400 font-black uppercase text-xs tracking-widest italic">Zero identities found.</p>
            </div>
          )}
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="bg-white border-slate-200 p-10 rounded-[3rem] w-full max-w-md shadow-2xl">
        <h2 className="text-3xl font-[900] text-slate-900 tracking-tighter mb-2 uppercase">New Identity</h2>
        <p className="text-textMuted text-sm font-medium mb-10">Provision a new lead into the relational grid.</p>

        <form onSubmit={handleAddLead} className="space-y-8">
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Legal Name</label>
              <input
                type="text"
                value={newLead.name}
                placeholder="Identity identifier"
                onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                className={`w-full bg-slate-50 border ${formErrors.name ? 'border-error' : 'border-slate-100'} rounded-2xl px-6 py-4 text-sm font-bold focus:border-primary outline-none transition-all`}
              />
              {formErrors.name && <p className="text-error text-[10px] mt-2 font-bold">{formErrors.name}</p>}
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Email Endpoint</label>
              <input
                type="email"
                value={newLead.email}
                placeholder="Communication endpoint"
                onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                className={`w-full bg-slate-50 border ${formErrors.email ? 'border-error' : 'border-slate-100'} rounded-2xl px-6 py-4 text-sm font-bold focus:border-primary outline-none transition-all`}
              />
              {formErrors.email && <p className="text-error text-[10px] mt-2 font-bold">{formErrors.email}</p>}
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">Enterprise Node</label>
              <input
                type="text"
                value={newLead.company}
                placeholder="Enterprise node"
                onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
                className={`w-full bg-slate-50 border ${formErrors.company ? 'border-error' : 'border-slate-100'} rounded-2xl px-6 py-4 text-sm font-bold focus:border-primary outline-none transition-all`}
              />
              {formErrors.company && <p className="text-error text-[10px] mt-2 font-bold">{formErrors.company}</p>}
            </div>
          </div>
          <div className="flex gap-4 pt-4">
            <Button type="button" variant="secondary" className="flex-1 h-14 rounded-2xl bg-white border-slate-100 text-slate-500 font-bold" onClick={() => setIsModalOpen(false)}>Abort</Button>
            <Button type="submit" className="flex-1 h-14 rounded-2xl shadow-xl shadow-primary/20 font-black uppercase text-[10px] tracking-widest">Initialize</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} className="bg-white border-slate-200 p-12 rounded-[4rem] w-full max-w-2xl shadow-2xl relative overflow-hidden">
        {selectedLead && (
          <div className="space-y-10">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-6">
                <div className="size-20 rounded-3xl bg-primary/5 flex items-center justify-center text-primary shadow-inner">
                  <User size={40} />
                </div>
                <div>
                  <h2 className="text-4xl font-[950] text-slate-900 tracking-tighter uppercase leading-none mb-2">{selectedLead.name}</h2>
                  <div className="flex items-center gap-3">
                    <Badge variant="neutral" className="bg-slate-100 border-none font-black text-[9px] uppercase tracking-widest px-3 py-1">{selectedLead.company}</Badge>
                    <span className="text-textMuted text-xs font-bold uppercase tracking-tight">{selectedLead.email}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsDetailModalOpen(false)} className="p-3 hover:bg-slate-50 rounded-2xl text-slate-300 hover:text-slate-900 transition-all"><X size={32} /></button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <Card className="p-8 bg-slate-50 border-none rounded-3xl space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Neural Engagement Score</p>
                <div className="flex items-end gap-4">
                  <span className="text-5xl font-[950] text-slate-900 leading-none">{selectedLead.score}</span>
                  <Badge variant={selectedLead.score > 80 ? 'success' : 'primary'} className="mb-1 font-black uppercase text-[8px]">Propensity High</Badge>
                </div>
                <ProgressBar value={selectedLead.score} color={selectedLead.score > 80 ? 'bg-success' : 'bg-primary'} />
              </Card>
              <Card className="p-8 bg-slate-50 border-none rounded-3xl space-y-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Conversational State</p>
                <div className="flex items-center gap-4">
                  <Badge variant={selectedLead.status === 'Qualified' ? 'primary' : 'neutral'} className="font-black border-none uppercase text-xs tracking-widest py-2 px-6">
                    {selectedLead.status}
                  </Badge>
                </div>
                <p className="text-[10px] text-textMuted font-medium italic">"Identity has reached the requisite semantic threshold for autonomous conversion."</p>
              </Card>
            </div>

            <div className="space-y-6">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Communication Substrate</h3>
              <div className="flex gap-4">
                <Button className="flex-1 h-16 rounded-2xl gap-3 text-[10px] font-black uppercase tracking-[0.2em]" onClick={(e) => handleQuickContact('Call', selectedLead, e as any)}>
                  <Phone size={18} /> Initialize Voice
                </Button>
                <Button variant="secondary" className="flex-1 h-16 rounded-2xl bg-slate-50 border-slate-100 gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600" onClick={(e) => handleQuickContact('Email', selectedLead, e as any)}>
                  <Mail size={18} /> Inject SMTP
                </Button>
              </div>
            </div>

            <div className="pt-8 border-t border-slate-50 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <span>Registered Node: {selectedLead.id.substring(0, 12)}</span>
              <button className="text-error hover:bg-error/5 px-4 py-2 rounded-xl transition-colors" onClick={(e) => handleDeleteLead(selectedLead.id, e as any)}>Purge Identity</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Leads;
