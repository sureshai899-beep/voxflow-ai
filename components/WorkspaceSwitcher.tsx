
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Plus } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { switchOrganization, fetchLeads, fetchTickets, fetchCalls, addNotification } from '../store/slices';

const organizations = [
  { id: 'org-1', name: 'Acme Global', role: 'Admin', icon: 'AG' },
  { id: 'org-2', name: 'Tech Solutions', role: 'Agent', icon: 'TS' },
  { id: 'org-3', name: 'Personal Lab', role: 'Owner', icon: 'PL' }
];

const WorkspaceSwitcher = () => {
  const dispatch = useDispatch<AppDispatch>();
  const activeOrgId = useSelector((state: RootState) => state.auth.activeOrgId);
  const [isOpen, setIsOpen] = useState(false);
  
  const activeOrg = organizations.find(o => o.id === activeOrgId) || organizations[0];

  const handleSwitch = async (org: typeof organizations[0]) => {
    if (org.id === activeOrgId) return;
    
    setIsOpen(false);
    dispatch(switchOrganization(org.id));
    dispatch(addNotification({ message: `Switching to ${org.name} node...`, type: 'info' }));
    
    // Trigger fresh data sync for the new organization context
    try {
      // Fix: fetchLeads can now be called without arguments
      await Promise.all([
        dispatch(fetchLeads()),
        dispatch(fetchTickets()),
        dispatch(fetchCalls())
      ]);
      dispatch(addNotification({ message: `Successfully synchronized with ${org.name}.`, type: 'success' }));
    } catch (e) {
      dispatch(addNotification({ message: 'Relational sync failed during switch.', type: 'error' }));
    }
  };

  return (
    <div className="relative mb-6 px-2">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all border ${isOpen ? 'bg-slate-50 border-slate-200' : 'bg-white border-transparent hover:bg-slate-50'}`}
      >
        <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black text-xs shadow-sm shrink-0">
          {activeOrg.icon}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className="text-xs font-black text-slate-900 truncate uppercase tracking-tighter">{activeOrg.name}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-0.5">{activeOrg.role}</p>
        </div>
        <ChevronDown size={16} className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <motion.div 
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-full left-2 right-2 mt-2 bg-white border border-slate-100 rounded-3xl shadow-2xl z-50 overflow-hidden p-2"
            >
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest p-3">Switch Node</p>
              <div className="space-y-1">
                {organizations.map((org) => (
                  <button
                    key={org.id}
                    onClick={() => handleSwitch(org)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${activeOrgId === org.id ? 'bg-primary/5 text-primary' : 'hover:bg-slate-50 text-slate-600'}`}
                  >
                    <div className={`size-8 rounded-lg flex items-center justify-center font-black text-[10px] ${activeOrgId === org.id ? 'bg-primary text-white' : 'bg-slate-100'}`}>
                      {org.icon}
                    </div>
                    <span className="flex-1 text-left text-sm font-bold truncate">{org.name}</span>
                    {activeOrgId === org.id && <Check size={14} />}
                  </button>
                ))}
              </div>
              <div className="h-px bg-slate-50 my-2 mx-2" />
              <button className="w-full flex items-center gap-3 p-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all">
                <Plus size={18} className="text-slate-400" />
                <span className="text-sm font-bold">New Workspace</span>
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WorkspaceSwitcher;
