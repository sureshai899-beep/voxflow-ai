
import React, { useState } from 'react';
import { Card, Button, Badge } from '../components/ui';
import { Download, FileText, Calendar, CheckCircle } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { exportToCSV, exportToJSON } from '../utils/export';
import { useNotification } from '../hooks/useNotification';
import { selectAllCalls } from '../store/slices';

const DataExport = () => {
  const [format, setFormat] = useState('CSV');
  const [isExporting, setIsExporting] = useState(false);
  const notify = useNotification();

  // Fix: use selectAllCalls to get call logs as an array
  const calls = useSelector(selectAllCalls);
  const leads = useSelector((state: RootState) => (state.leads.entities ? Object.values(state.leads.entities) : []));

  const handleRequestExport = () => {
    setIsExporting(true);
    notify.info(`Initializing ${format} substrate serialization...`);
    
    setTimeout(() => {
      try {
        // Fix: calls is now an array, spread operator works
        const combinedData = [...calls, ...leads];
        const filename = `voxassist_full_export_${new Date().toISOString().split('T')[0]}`;
        
        if (format === 'CSV') {
          exportToCSV(combinedData, filename);
        } else {
          exportToJSON(combinedData, filename);
        }
        
        notify.success('Dataset exported to local terminal.');
      } catch (err) {
        notify.error('Serialization protocol failure.');
      } finally {
        setIsExporting(false);
      }
    }, 1200);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-[900] text-slate-900 tracking-tight">Data Export Engine</h1>
        <p className="text-textMuted mt-1 font-medium">Securely serialize your relational substrate for external analysis.</p>
      </div>

      <Card className="p-10 bg-white border-slate-200 rounded-[2.5rem] shadow-sm">
        <h3 className="text-sm font-black text-slate-900 mb-10 uppercase tracking-[0.2em]">Construct Export Archive</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-10">
           <div>
             <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 ml-1">Substrate Domains</label>
             <div className="space-y-3">
               {['Call Logs', 'Neural Transcripts', 'CRM Identities', 'System Telemetry'].map((type) => (
                 <label key={type} className="flex items-center gap-4 p-5 rounded-2xl border border-slate-100 cursor-pointer bg-slate-50/50 hover:bg-white hover:border-primary/30 transition-all group">
                   <input type="checkbox" className="size-5 rounded border-slate-300 text-primary focus:ring-primary accent-primary" defaultChecked />
                   <span className="text-xs font-black uppercase text-slate-700 group-hover:text-slate-900 tracking-tight">{type}</span>
                 </label>
               ))}
             </div>
           </div>

           <div>
             <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 ml-1">Temporal Window</label>
             <div className="relative mb-8">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  defaultValue="Last 30 Days (Standard)" 
                  className="w-full bg-slate-50 border border-slate-100 rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-900 focus:border-primary outline-none transition-all shadow-sm"
                />
             </div>
             <div className="flex flex-wrap gap-2">
                {['7 Days', '30 Days', 'This Month', 'Custom'].map(label => (
                  <button key={label} className="px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest bg-white border border-slate-100 text-slate-500 hover:text-primary hover:border-primary transition-all shadow-sm hover:shadow-md">
                    {label}
                  </button>
                ))}
             </div>
           </div>

           <div className="flex flex-col">
             <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 ml-1">Protocol Format</label>
             <select 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 text-sm font-bold text-slate-900 outline-none mb-10 cursor-pointer focus:border-primary transition-all shadow-sm"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
             >
               <option>CSV</option>
               <option>JSON</option>
               <option>PDF (Report)</option>
             </select>
             
             <div className="mt-auto">
                <Button 
                  isLoading={isExporting}
                  className="w-full h-20 rounded-[2rem] font-black uppercase text-[10px] tracking-[0.3em] shadow-2xl shadow-primary/20 bg-primary hover:bg-primaryHover text-white" 
                  onClick={handleRequestExport}
                >
                  <Download size={20} /> Generate Artifact
                </Button>
             </div>
           </div>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden bg-white border-slate-200 rounded-[2.5rem] shadow-sm">
         <div className="px-10 py-6 border-b border-slate-50 bg-slate-50/50">
           <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Relational Archive Ledger</h3>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50">
                <tr>
                  <th className="px-10 py-5">Request ID</th>
                  <th className="px-6 py-5">Synchronized</th>
                  <th className="px-6 py-5">Node Domains</th>
                  <th className="px-6 py-5">Protocol</th>
                  <th className="px-10 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                <tr className="hover:bg-slate-50 transition-colors group">
                  <td className="px-10 py-6 font-mono text-[11px] text-slate-400">#E8F6A2-VA</td>
                  <td className="px-6 py-6 text-slate-900 font-bold">Aug 5, 2024</td>
                  <td className="px-6 py-6">
                    <div className="flex gap-2">
                      <Badge variant="neutral" className="border-none font-bold">Call Logs</Badge>
                      <Badge variant="neutral" className="border-none font-bold">CRM</Badge>
                    </div>
                  </td>
                  <td className="px-6 py-6"><Badge variant="success" className="border-none font-bold">Captured</Badge></td>
                  <td className="px-10 py-6 text-right">
                     <button className="text-primary font-black uppercase text-[10px] tracking-widest hover:underline flex items-center gap-2 justify-end group-hover:scale-105 transition-transform" onClick={() => handleRequestExport()}>
                       <Download size={14} /> Download
                     </button>
                  </td>
                </tr>
              </tbody>
            </table>
         </div>
      </Card>
    </div>
  );
};

export default DataExport;
