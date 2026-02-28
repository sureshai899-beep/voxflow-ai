import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, Button, Badge, BrandLogo } from '../components/ui';
import { UploadCloud, Zap, ShieldCheck, CheckCircle2, ChevronRight, Image as ImageIcon, RefreshCw, AlertTriangle, Workflow, Gauge } from 'lucide-react';
import { aiService } from '../services/ai';

const ClientGateway = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selected);
    }
  };

  const handleAnalyze = async () => {
    if (!preview || !file) return;

    setAnalyzing(true);
    setError(null);
    try {
      const base64 = preview.split(',')[1];
      const data = await aiService.analyzeHardware(base64, file.type);
      setReport(data);
    } catch (err: any) {
      setError(err.message || 'The diagnostic bridge failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col font-sans vision-grid selection:bg-primary/40">
      <header className="h-20 bg-slate-900/40 backdrop-blur-xl border-b border-white/5 px-8 flex items-center justify-between sticky top-0 z-50">
         <BrandLogo size="sm" />
         <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-2 text-slate-500 font-black text-[9px] uppercase tracking-[0.3em]">
               <ShieldCheck size={14} className="text-success" /> Secure Diagnostic Channel
            </div>
            <Button variant="secondary" size="sm" className="h-9 px-6 rounded-full bg-white/5 text-white border-white/10 text-[9px] font-black uppercase tracking-widest">Help Desk</Button>
         </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-6 sm:p-20">
        <AnimatePresence mode="wait">
          {!report ? (
            <motion.div 
              key="upload" 
              initial={{ opacity: 0, y: 30 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -30 }}
              className="space-y-12"
            >
              <div className="text-center space-y-6">
                 <Badge className="py-2 px-8 bg-primary/10 border-primary/20 text-primary font-black tracking-[0.5em] text-[9px] rounded-full">INSTANT HARDWARE AUDIT</Badge>
                 <h1 className="text-5xl sm:text-8xl font-[950] text-white tracking-tighter leading-none">Diagnostic <span className="text-primary italic">Portal.</span></h1>
                 <p className="text-slate-400 font-medium text-xl max-w-2xl mx-auto leading-relaxed">Upload a physical artifact. Our Vision Core will deconstruct the substrate and identify failures in sub-seconds.</p>
              </div>

              <Card 
                className={`p-20 border-dashed border-2 bg-white/5 backdrop-blur-3xl flex flex-col items-center justify-center cursor-pointer transition-all rounded-[4rem] shadow-3xl group relative overflow-hidden ${file ? 'border-primary ring-4 ring-primary/10' : 'border-white/10 hover:border-primary/40'}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input type="file" ref={fileInputRef} onChange={handleFile} className="hidden" accept="image/*" />
                {preview ? (
                  <div className="relative group overflow-hidden rounded-[3rem] border-4 border-white/10">
                    <img src={preview} className="max-h-[450px] rounded-[2.5rem] shadow-3xl transition-transform duration-1000 group-hover:scale-[1.05]" alt="Selected" />
                    <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <p className="text-white font-black uppercase text-[10px] tracking-[0.4em] bg-primary px-8 py-4 rounded-full shadow-2xl">Change Image</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 space-y-8">
                    <div className="size-32 bg-primary/10 rounded-[3.5rem] flex items-center justify-center mx-auto text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-700 shadow-inner">
                       <UploadCloud size={56} />
                    </div>
                    <div>
                        <p className="font-black text-white uppercase tracking-[0.3em] text-sm">Transfer Hardware Image</p>
                        <p className="text-slate-500 text-[10px] mt-3 font-bold uppercase tracking-[0.5em]">L1 Vision Protocol Readiness: Optimal</p>
                    </div>
                  </div>
                )}
              </Card>

              <Button 
                onClick={handleAnalyze} 
                disabled={!file || analyzing} 
                className="w-full h-24 rounded-[2.5rem] bg-primary hover:bg-primaryHover text-white font-black uppercase tracking-[0.4em] text-xs shadow-[0_30px_60px_-15px_rgba(99,102,241,0.5)] disabled:opacity-30 transition-all active:scale-[0.98]"
              >
                {analyzing ? <RefreshCw className="animate-spin mr-3" /> : <Zap className="mr-3" />}
                {analyzing ? 'Deconstructing Substrate...' : 'Initialize Analysis Protocol'}
              </Button>

              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 bg-error/5 border border-error/20 rounded-3xl flex items-center justify-center gap-4 text-error font-black uppercase text-[10px] tracking-widest">
                  <AlertTriangle size={20} /> {error}
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="report" 
              initial={{ opacity: 0, scale: 0.9 }} 
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-12 pb-40"
            >
               <div className="text-center space-y-6">
                  <Badge variant="success" className="py-2 px-8 font-black tracking-[0.4em] text-[9px] rounded-full border-none bg-success/10 text-success">SYNTHESIS COMPLETE</Badge>
                  <h2 className="text-4xl sm:text-7xl font-[950] text-white tracking-tighter uppercase leading-none">Diagnostic Result.</h2>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                  <div className="md:col-span-7 space-y-8">
                    <Card className="p-10 bg-white/[0.03] border-white/10 rounded-[3.5rem] shadow-3xl relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-10 opacity-10"><Gauge size={100} className="text-primary"/></div>
                       <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-4">Core Diagnosis</p>
                       <h3 className="text-4xl font-[950] text-white tracking-tighter uppercase mb-8 leading-[0.9]">{report.likely_issue}</h3>
                       
                       <div className="grid grid-cols-2 gap-8 mb-10">
                          <div className="space-y-2">
                             <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Confidence Index</p>
                             <p className="text-3xl font-[950] text-white tracking-tighter">{report.confidence}%</p>
                          </div>
                          <div className="space-y-2">
                             <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Hardware Integrity</p>
                             <p className="text-3xl font-[950] text-white tracking-tighter">{report.operational_integrity}%</p>
                          </div>
                       </div>
                       
                       <div className="p-8 bg-white/[0.03] rounded-[2rem] border border-white/5 font-medium text-slate-400 text-lg leading-relaxed italic relative">
                          <div className="absolute top-0 left-0 w-1 h-full bg-primary/40 rounded-full" />
                          "{report.anomaly_report}"
                       </div>
                    </Card>

                    <div className="rounded-[4rem] overflow-hidden border-4 border-white/5 shadow-3xl relative aspect-video bg-black/40">
                       <img src={preview!} className="size-full object-cover opacity-80" alt="Hardware Scan" />
                       <div className="absolute inset-0 scan-line" />
                    </div>
                  </div>

                  <div className="md:col-span-5">
                    <Card className="p-10 bg-slate-900 border-none rounded-[3.5rem] shadow-2xl relative overflow-hidden h-full">
                       <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
                       <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.4em] mb-12 relative z-10">Remediation Protocol</h3>
                       <div className="space-y-8 relative z-10">
                          {report.diagnostic_steps.map((step: any, i: number) => (
                             <motion.div 
                                key={i} 
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.15 }}
                                className="flex gap-6 group"
                             >
                                <div className="font-black text-primary text-sm bg-primary/10 size-10 rounded-xl flex items-center justify-center shrink-0 border border-primary/20 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-lg">0{i+1}</div>
                                <div>
                                   <p className="text-sm font-black text-slate-100 uppercase tracking-tight leading-relaxed mb-3 group-hover:text-primary transition-colors">{step.action}</p>
                                   <div className="flex flex-wrap gap-2">
                                      {step.tools_required?.map((tool: string) => (
                                         <span key={tool} className="text-[8px] font-black bg-white/5 px-3 py-1 rounded-full border border-white/10 uppercase text-slate-500 tracking-widest">{tool}</span>
                                      ))}
                                   </div>
                                </div>
                             </motion.div>
                          ))}
                       </div>
                       
                       <div className="mt-20 pt-10 border-t border-white/5 relative z-10 text-center">
                          <Button 
                            variant="secondary"
                            onClick={() => {setReport(null); setFile(null); setPreview(null);}}
                            className="w-full h-20 rounded-[2rem] bg-white text-slate-900 font-black uppercase text-[10px] tracking-[0.3em] shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
                          >
                            Establish New Session
                          </Button>
                       </div>
                    </Card>
                  </div>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="py-12 border-t border-white/5 text-center bg-slate-950/40 backdrop-blur-md">
         <p className="text-[9px] font-black text-slate-700 uppercase tracking-[0.5em]">VOXASSIST NEURAL VISION SUBSTRATE • US-EAST-CORE-01</p>
      </footer>
    </div>
  );
};

export default ClientGateway;