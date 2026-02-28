
import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Modal, PageLoader } from '../components/ui';
import { Filter, Search, X, Plus, Trash2, MoreVertical, MessageSquare, Database, AlertCircle, Loader2, User } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchTickets, createTicket, addNotification, selectAllTickets } from '../store/slices';
import { TicketSchema } from '../utils/validation';
import Protect from '../components/RBACWrapper';
import { recordAction } from '../utils/audit';

const SupportTickets = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTransitionModalOpen, setIsTransitionModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [transitionNotes, setTransitionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fix: use selectAllTickets to get tickets as an array
  const tickets = useSelector(selectAllTickets);
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    dispatch(fetchTickets());
  }, [dispatch]);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [newTicket, setNewTicket] = useState({
    subject: '',
    priority: 'Medium' as 'Low' | 'Medium' | 'High',
    requester: 'Internal Identity'
  });

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    const validation = TicketSchema.safeParse(newTicket);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const created = await dispatch(createTicket(validation.data)).unwrap();
      recordAction('Incident Recorded', `User initialized support node: ${created.subject}`, user);
      dispatch(addNotification({ message: 'New incident recorded in the support ledger.', type: 'success' }));
      setIsModalOpen(false);
      setNewTicket({ subject: '', priority: 'Medium', requester: 'Internal Identity' });
    } catch (err: any) {
      setErrors({ global: err.message });
      dispatch(addNotification({ message: 'Failed to record incident.', type: 'error' }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusTransition = (ticket: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTicket(ticket);
    setIsTransitionModalOpen(true);
  };

  const commitStatusChange = async () => {
    if (!selectedTicket) return;
    setIsSubmitting(true);
    try {
      // Simulated status update - in real app would dispatch an action
      dispatch(addNotification({
        message: `Incident #${selectedTicket.id.substring(0, 8)} status transitioning to RESOLVED. Synchronizing ledger...`,
        type: 'success'
      }));
      recordAction('Ticket Resolved', `User resolved incident node ${selectedTicket.id}: ${transitionNotes}`, user);
      setIsTransitionModalOpen(false);
      setTransitionNotes('');
      // Force refresh for simulation
      dispatch(fetchTickets());
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignAgent = (ticketId: string, agentName: string) => {
    dispatch(addNotification({
      message: `Agent ${agentName} assigned to Node #${ticketId.substring(0, 8)}. Propagating across substrate...`,
      type: 'info'
    }));
  };

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-[900] text-slate-900 tracking-tight">Support Ledger</h1>
          {/* Fix: tickets is now an array, length works */}
          <p className="text-textMuted text-sm font-medium">Relational persistence for {tickets.length} incident nodes.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => dispatch(fetchTickets())} className="gap-2 bg-white">
            <Database size={16} /> Sync Buffer
          </Button>
          <Protect permission="agent_manage">
            <Button className="gap-2 px-6 shadow-xl shadow-primary/20" onClick={() => setIsModalOpen(true)}>
              <Plus size={18} /> Initialize Incident
            </Button>
          </Protect>
        </div>
      </div>

      <Card className="p-0 overflow-hidden bg-white border-slate-200 rounded-[2rem] shadow-sm">
        <div className="p-6 border-b border-slate-50 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Query specific incident ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-3 text-sm focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all font-medium"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"><Search size={18} /></span>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer uppercase tracking-widest"
            >
              <option value="All">All States</option>
              <option value="Open">Open</option>
              <option value="In Progress">Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        <div className="min-h-[400px]">
          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                <tr>
                  <th className="px-8 py-4">Incident Details</th>
                  <th className="px-6 py-4">Originator</th>
                  <th className="px-6 py-4">State</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                          <MessageSquare size={16} />
                        </div>
                        <div>
                          <p className="font-black text-slate-900 text-sm">{ticket.subject}</p>
                          <p className="text-[10px] text-textMuted font-bold uppercase tracking-tight">Node #{ticket.id.substring(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 font-bold text-slate-600 text-xs">{ticket.requester}</td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <Badge variant={ticket.status === 'Open' ? 'error' : ticket.status === 'Resolved' ? 'success' : 'warning'} className="border-none font-bold">
                          {ticket.status}
                        </Badge>
                        {ticket.status !== 'Resolved' && (
                          <button
                            onClick={(e) => handleStatusTransition(ticket, e)}
                            className="text-[9px] font-black text-primary uppercase tracking-widest hover:underline"
                          >
                            Resolve
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-900 transition-colors"><MoreVertical size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden grid grid-cols-1 gap-4 p-6 bg-slate-50/50">
            {filteredTickets.map((ticket) => (
              <Card key={ticket.id} className="p-6 bg-white border-slate-200 rounded-3xl space-y-4 shadow-sm active:scale-[0.98] transition-all">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-xl bg-primary/5 flex items-center justify-center text-primary">
                      <MessageSquare size={20} />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-sm leading-tight">{ticket.subject}</h3>
                      <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">ID: {ticket.id.substring(0, 8)}</p>
                    </div>
                  </div>
                  <Badge variant={ticket.status === 'Open' ? 'error' : ticket.status === 'Resolved' ? 'success' : 'warning'} className="text-[8px] font-black border-none uppercase">
                    {ticket.status}
                  </Badge>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-slate-400" />
                    <span className="text-xs font-bold text-slate-600">{ticket.requester}</span>
                  </div>
                  <button className="text-primary font-black uppercase text-[10px] tracking-widest">Inspect Node</button>
                </div>
              </Card>
            ))}
          </div>

          {filteredTickets.length === 0 && (
            <div className="px-8 py-20 text-center text-slate-400 font-bold italic">Zero incidents found in current memory buffer.</div>
          )}
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} className="bg-white border-slate-200 p-10 rounded-[3rem] w-full max-w-md shadow-2xl">
        <h2 className="text-3xl font-[900] text-slate-900 tracking-tighter mb-2">Record Incident</h2>
        <p className="text-textMuted text-sm font-medium mb-8">Provision a new support request in the secure ledger.</p>

        {errors.global && (
          <div className="p-4 mb-6 bg-error/10 border border-error/20 text-error text-xs font-bold rounded-xl flex items-center gap-2">
            <AlertCircle size={14} /> {errors.global}
          </div>
        )}

        <form onSubmit={handleCreateTicket} className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Subject Matter</label>
            <input
              type="text" required
              className={`w-full bg-slate-50 border ${errors.subject ? 'border-error' : 'border-slate-100'} rounded-2xl px-4 py-4 text-sm focus:border-primary outline-none transition-all font-medium`}
              placeholder="Describe the issue succinctly"
              value={newTicket.subject}
              onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
            />
            {errors.subject && <p className="text-error text-[10px] mt-1 font-bold">{errors.subject}</p>}
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Severity Protocol</label>
            <select
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 text-sm focus:border-primary outline-none transition-all font-bold"
              value={newTicket.priority}
              onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value as any })}
            >
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </select>
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" className="flex-1 h-12 rounded-xl" onClick={() => setIsModalOpen(false)}>Abort</Button>
            <Button type="submit" disabled={isSubmitting} className="flex-1 h-12 rounded-xl">
              {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : 'Commit to Ledger'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isTransitionModalOpen} onClose={() => setIsTransitionModalOpen(false)} className="bg-white border-slate-200 p-10 rounded-[3rem] w-full max-w-md shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <AlertCircle size={80} className="text-success" />
        </div>
        <h2 className="text-3xl font-[900] text-slate-900 tracking-tighter mb-2">Resolve Incident</h2>
        <p className="text-textMuted text-sm font-medium mb-8">Commit final resolution protocol to the support substrate.</p>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Resolution Summary</label>
            <textarea
              className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-4 py-4 text-sm focus:border-primary outline-none transition-all font-medium resize-none"
              rows={4}
              placeholder="Document the resolution steps taken..."
              value={transitionNotes}
              onChange={(e) => setTransitionNotes(e.target.value)}
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl space-y-3">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assign Success Agent</label>
            <div className="flex flex-wrap gap-2">
              {['KARA (AI)', 'ADAM', 'SARA'].map(agent => (
                <button
                  key={agent}
                  onClick={() => handleAssignAgent(selectedTicket?.id, agent)}
                  className="px-3 py-1.5 bg-white border border-slate-100 rounded-lg text-[10px] font-black text-slate-600 hover:border-primary hover:text-primary transition-all uppercase"
                >
                  {agent}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="secondary" className="flex-1 h-12 rounded-xl" onClick={() => setIsTransitionModalOpen(false)}>Abort</Button>
            <Button
              onClick={commitStatusChange}
              className="flex-1 h-12 rounded-xl bg-success hover:bg-success/90"
              isLoading={isSubmitting}
            >
              Close Incident
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SupportTickets;
