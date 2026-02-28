import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../components/ui';
import { Download, Calendar, Eye, Trash2, RefreshCw, Search, X, Filter, FileText, ChevronRight, PieChart, BarChart3, Clock } from 'lucide-react';
import { exportToCSV, exportToJSON } from '../utils/export';
import { supabase } from '../utils/supabase';
import { log } from '../utils/logger';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchReports, requestReportGeneration } from '../store/slices';
import { motion, AnimatePresence } from 'framer-motion';

const Reports = () => {
   const dispatch = useDispatch<AppDispatch>();
   const { activeOrgId } = useSelector((state: RootState) => state.auth);
   const reports = useSelector((state: RootState) => state.reports);

   const [reportConfig, setReportConfig] = useState({
      type: 'Performance',
      dateRange: 'Oct 5, 2023 - Nov 7, 2023',
      format: 'PDF'
   });

   const [searchQuery, setSearchQuery] = useState('');
   const [typeFilter, setTypeFilter] = useState('All');
   const [isGenerating, setIsGenerating] = useState(false);

   useEffect(() => {
      dispatch(fetchReports());
   }, [dispatch]);

   const handleGenerate = async () => {
      setIsGenerating(true);
      await dispatch(requestReportGeneration(reportConfig));
      setIsGenerating(false);
   };

   const filteredReports = reports.filter((report: any) => {
      const matchesSearch = report.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'All' || report.type === typeFilter;
      return matchesSearch && matchesType;
   });

   return (
      <div className="space-y-12 animate-in fade-in duration-500 pb-32">
         <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div>
               <p className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-4">Substrate Documentation</p>
               <h1 className="text-5xl font-[950] text-slate-900 tracking-tighter uppercase leading-[0.8] mb-4">Intelligence <br />Reports.</h1>
               <p className="text-lg text-textMuted max-w-xl font-medium">Extract high-fidelity relational datasets and performance audits from your neural node history.</p>
            </div>
            <div className="flex gap-4">
               <div className="flex items-center gap-3 bg-white px-6 py-4 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="size-2 rounded-full bg-success animate-pulse" />
                  <span className="text-[10px] font-black uppercase text-slate-400">Ledger Status: <span className="text-slate-900">Synchronized</span></span>
               </div>
            </div>
         </header>

         <Card className="p-12 bg-white border-2 border-slate-100 rounded-[4rem] shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12">
               <FileText size={200} className="text-slate-900" />
            </div>

            <div className="relative z-10">
               <div className="flex items-center gap-3 mb-12">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary"><RefreshCw size={18} /></div>
                  <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em]">Configure Generation Node</h3>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                  <div className="space-y-4">
                     <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Archive Domain</label>
                     <div className="grid grid-cols-1 gap-2">
                        {['Performance', 'Usage', 'Activity', 'Billing'].map(type => (
                           <button
                              key={type}
                              onClick={() => setReportConfig({ ...reportConfig, type })}
                              className={`flex items-center justify-between px-6 py-4 rounded-2xl border-2 transition-all font-black text-xs uppercase tracking-tight ${reportConfig.type === type ? 'bg-slate-950 border-slate-950 text-white shadow-xl' : 'bg-slate-50 border-slate-50 text-slate-400 hover:border-slate-200'}`}
                           >
                              <div className="flex items-center gap-3">
                                 {type === 'Performance' ? <PieChart size={16} /> : type === 'Usage' ? <BarChart3 size={16} /> : <FileText size={16} />}
                                 {type}
                              </div>
                              {reportConfig.type === type && <ChevronRight size={14} className="text-primary" />}
                           </button>
                        ))}
                     </div>
                  </div>

                  <div className="space-y-4">
                     <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Temporal Window</label>
                     <div className="bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] p-8 flex flex-col justify-center h-full min-h-[160px]">
                        <div className="flex items-center gap-4 mb-4">
                           <div className="p-3 bg-white rounded-2xl shadow-sm text-slate-400"><Calendar size={20} /></div>
                           <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{reportConfig.dateRange}</p>
                        </div>
                        <button className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline text-left ml-14">Modify Spectrum</button>
                     </div>
                  </div>

                  <div className="space-y-4 flex flex-col">
                     <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Protocol Format</label>
                     <div className="flex gap-2 p-1.5 bg-slate-50 rounded-2xl border-2 border-slate-50">
                        {['PDF', 'CSV', 'JSON'].map(format => (
                           <button
                              key={format}
                              onClick={() => setReportConfig({ ...reportConfig, format })}
                              className={`flex-1 py-3 rounded-xl text-[10px] font-black transition-all ${reportConfig.format === format ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-900 uppercase'}`}
                           >
                              {format}
                           </button>
                        ))}
                     </div>
                     <div className="mt-auto">
                        <Button
                           isLoading={isGenerating}
                           className="w-full h-20 rounded-[2.5rem] font-[950] uppercase text-xs tracking-[0.2em] shadow-2xl shadow-primary/20 bg-primary hover:bg-primaryHover text-white gap-3"
                           onClick={handleGenerate}
                        >
                           {isGenerating ? 'Synthesizing...' : <><RefreshCw size={20} /> Commit Archive</>}
                        </Button>
                     </div>
                  </div>
               </div>
            </div>
         </Card>

         <div className="space-y-8">
            <div className="flex flex-col sm:flex-row gap-6 justify-between items-center">
               <div className="relative w-full sm:w-96 group">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                  <input
                     type="text"
                     placeholder="Search intelligence ledger..."
                     className="w-full bg-white border-2 border-slate-100 rounded-[2rem] pl-14 pr-6 py-4 text-sm focus:border-primary/30 outline-none text-slate-900 font-medium shadow-sm"
                     value={searchQuery}
                     onChange={(e) => setSearchQuery(e.target.value)}
                  />
               </div>
               <div className="flex gap-2">
                  <button className="flex items-center gap-3 px-6 py-4 rounded-2xl bg-white border-2 border-slate-100 text-[10px] font-black uppercase text-slate-400 hover:text-slate-900 transition-all shadow-sm">
                     <Filter size={16} /> Domain: {typeFilter}
                  </button>
               </div>
            </div>

            <Card className="p-0 overflow-hidden bg-white border-2 border-slate-100 rounded-[3rem] shadow-sm">
               <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                     <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100">
                        <tr>
                           <th className="px-10 py-6">Intelligence Artifact</th>
                           <th className="px-6 py-6">Synchronized</th>
                           <th className="px-6 py-6">Protocol Type</th>
                           <th className="px-6 py-6">Integrity</th>
                           <th className="px-10 py-6 text-right">Actions</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                        <AnimatePresence>
                           {filteredReports.map((report) => (
                              <motion.tr
                                 key={report.id}
                                 initial={{ opacity: 0, scale: 0.98 }}
                                 animate={{ opacity: 1, scale: 1 }}
                                 exit={{ opacity: 0, scale: 0.98 }}
                                 className="hover:bg-slate-50/50 transition-colors group"
                              >
                                 <td className="px-10 py-6">
                                    <div className="flex items-center gap-4">
                                       <div className="p-3 bg-slate-50 rounded-2xl text-slate-300 group-hover:text-primary transition-colors shadow-inner">
                                          <Download size={18} />
                                       </div>
                                       <div>
                                          <p className="font-black text-slate-900 uppercase tracking-tighter text-sm leading-tight">{report.name}</p>
                                          <p className="text-[9px] text-textMuted font-black uppercase tracking-widest mt-1">ID: {report.id}</p>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="px-6 py-6 font-bold text-slate-500 text-xs">
                                    <div className="flex items-center gap-2">
                                       <Clock size={14} className="text-slate-300" />
                                       {report.date}
                                    </div>
                                 </td>
                                 <td className="px-6 py-6 font-black text-slate-400 text-[10px] uppercase tracking-widest">{report.type}</td>
                                 <td className="px-6 py-6">
                                    <Badge variant={
                                       report.status === 'Completed' ? 'success' :
                                          report.status === 'In Progress' ? 'warning' : 'error'
                                    } className="border-none font-black text-[9px] uppercase tracking-widest px-4 py-1.5">
                                       {report.status}
                                    </Badge>
                                 </td>
                                 <td className="px-10 py-6 text-right">
                                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                       <button className="p-2.5 bg-slate-50 hover:bg-white hover:text-primary hover:shadow-lg rounded-xl text-slate-400 transition-all"><Eye size={18} /></button>
                                       <button className="p-2.5 bg-slate-50 hover:bg-error/5 hover:text-error hover:shadow-lg rounded-xl text-slate-400 transition-all"><Trash2 size={18} /></button>
                                    </div>
                                 </td>
                              </motion.tr>
                           ))}
                        </AnimatePresence>
                        {filteredReports.length === 0 && (
                           <tr>
                              <td colSpan={5} className="py-32 text-center">
                                 <p className="text-slate-300 font-black uppercase tracking-[0.3em] text-xs italic">Memory Buffer Empty: Generate new intelligence node.</p>
                              </td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>
               <div className="p-8 border-t border-slate-50 bg-slate-50/30">
                  <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                     <span>Intelligence Ledger: {filteredReports.length} Artifacts</span>
                     <span className="flex items-center gap-2"><div className="size-2 rounded-full bg-success" /> Substrate Online</span>
                  </div>
               </div>
            </Card>
         </div>
      </div>
   );
};

export default Reports;
