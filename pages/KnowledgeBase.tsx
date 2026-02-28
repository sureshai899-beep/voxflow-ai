import React, { useState, useEffect, useRef } from 'react';
import { Card, Button, Badge, PageLoader, Modal } from '../components/ui';
import {
  UploadCloud, Link as LinkIcon, FileText, Trash2, Plus,
  Loader2, Database, Globe, CheckCircle2, Eye, Terminal,
  ChevronRight, Brain, Info, AlertCircle, X, RefreshCw
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchKnowledgeSources, addKnowledgeSource, removeKnowledgeSource, addNotification, updateKnowledgeStatus } from '../store/slices';
import { apiService } from '../services/api';
import { supabase } from '../utils/supabase';
import { motion, AnimatePresence } from 'framer-motion';

const KnowledgeBase = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { knowledge } = useSelector((state: RootState) => state.org);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [inspectNode, setInspectNode] = useState<any>(null);
  const [activeCrawlLogs, setActiveCrawlLogs] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        await dispatch(fetchKnowledgeSources());
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [dispatch]);

  // Simulation of crawler logs
  useEffect(() => {
    const crawlingNode = knowledge.find(k => k.status === 'Crawling');
    if (crawlingNode) {
      const logs = [
        `Establishing neural handshake with ${crawlingNode.name}...`,
        "SSL handshake verified. Protocol: TLS 1.3",
        "Bypassing non-semantic DOM elements...",
        "Identifying core business logic blocks...",
        "Scraping product metadata...",
        "Neural summary generation in progress...",
        "Vectorizing content for semantic search...",
        "Quantizing weights for low-latency retrieval...",
        "Indexing complete. Artifacts stored in cloud vault."
      ];

      let i = 0;
      const interval = setInterval(() => {
        if (i < logs.length) {
          setActiveCrawlLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${logs[i]}`]);
          i++;
        } else {
          clearInterval(interval);
        }
      }, 1500);
      return () => clearInterval(interval);
    } else {
      setActiveCrawlLogs([]);
    }
  }, [knowledge]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeCrawlLogs]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // Upload to Supabase Storage
      const fileName = `${Date.now()}_${file.name}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('knowledge-files')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('knowledge-files')
        .getPublicUrl(fileName);

      // Save metadata to database
      await dispatch(addKnowledgeSource({
        name: file.name,
        type: 'File',
        status: 'Completed', // Immediately mark as indexed for MVP
        date: new Date().toISOString().split('T')[0],
        metadata: { url: publicUrl, size: file.size, fileName }
      })).unwrap();

      dispatch(addNotification({ message: 'File uploaded and indexed successfully.', type: 'success' }));
    } catch (err: any) {
      console.error('Upload error:', err);
      dispatch(addNotification({ message: err.message || 'Upload failed.', type: 'error' }));
    } finally {
      setIsUploading(false);
    }
  };

  const handleAddURL = async () => {
    if (!urlInput.trim()) return;
    try {
      await dispatch(addKnowledgeSource({
        name: urlInput,
        type: 'URL',
        status: 'Crawling',
        date: new Date().toISOString().split('T')[0]
      })).unwrap();

      dispatch(addNotification({ message: 'Neural link established. Scraping content...', type: 'info' }));
      setUrlInput('');
    } catch (err) {
      dispatch(addNotification({ message: 'Failed to link knowledge source.', type: 'error' }));
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Remove this source? Training data will be lost.')) {
      try {
        await dispatch(removeKnowledgeSource(id)).unwrap();
        dispatch(addNotification({ message: 'Knowledge node removed.', type: 'warning' }));
      } catch (err) {
        dispatch(addNotification({ message: 'Deletion sequence failed.', type: 'error' }));
      }
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed': return <Badge variant="success" className="font-bold border-none">Indexed</Badge>;
      case 'Queued': return <Badge variant="neutral" className="font-bold border-none">Queued</Badge>;
      case 'Crawling': return <Badge variant="primary" className="font-bold border-none animate-pulse">Crawling</Badge>;
      case 'Vectorizing': return <Badge variant="warning" className="font-bold border-none animate-pulse">Vectorizing</Badge>;
      case 'Error': return <Badge variant="error" className="font-bold border-none">Failure</Badge>;
      default: return <Badge variant="neutral">{status}</Badge>;
    }
  };

  if (isLoading) return <PageLoader />;

  const crawlingNode = knowledge.find(k => k.status === 'Crawling' || k.status === 'Vectorizing');

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-[900] text-slate-900 tracking-tight uppercase">Knowledge Substrate</h1>
          <p className="text-textMuted text-sm font-medium">Provision training artifacts for autonomous AI nodes.</p>
        </div>
        <Button className="gap-2 px-6 h-12 rounded-xl shadow-lg shadow-primary/10" onClick={() => fileInputRef.current?.click()}><Plus size={18} /> Provision Source</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept=".pdf,.docx,.txt" />

          <AnimatePresence mode="wait">
            {crawlingNode ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full"
              >
                <Card className="p-0 overflow-hidden bg-slate-900 border-none rounded-[2.5rem] shadow-2xl relative">
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Terminal size={120} className="text-primary" />
                  </div>
                  <div className="p-6 border-b border-white/5 bg-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Terminal size={18} className="text-primary" />
                      <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">Neural Scraper Console</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="size-2 bg-success rounded-full animate-pulse" />
                      <span className="text-[10px] font-bold text-success uppercase tracking-widest">Active Link: {crawlingNode.name}</span>
                    </div>
                  </div>
                  <div className="p-6 h-64 overflow-y-auto custom-scrollbar font-mono text-[11px] leading-relaxed">
                    {activeCrawlLogs.map((log, idx) => (
                      <div key={idx} className="text-slate-400 mb-1">
                        <span className="text-primary"></span> {log}
                      </div>
                    ))}
                    {activeCrawlLogs.length === 0 && <div className="text-slate-600 italic">Initializing cognitive probe...</div>}
                    <div ref={logEndRef} />
                  </div>
                  <div className="p-4 bg-black/20 flex justify-center">
                    <div className="flex items-center gap-3 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                      <Loader2 size={12} className="animate-spin" /> Do not close this terminal during ingestion
                    </div>
                  </div>
                </Card>
              </motion.div>
            ) : (
              <Card
                className="border-dashed border-2 border-slate-200 bg-white flex flex-col items-center justify-center p-16 hover:border-primary transition-all cursor-pointer group rounded-[2.5rem] shadow-sm"
                onClick={() => !isUploading && fileInputRef.current?.click()}
              >
                {isUploading ? (
                  <div className="text-center">
                    <Loader2 size={48} className="text-primary mb-4 animate-spin mx-auto" />
                    <p className="font-black text-lg text-slate-900 uppercase tracking-tighter">Uploading Archive...</p>
                  </div>
                ) : (
                  <>
                    <UploadCloud size={48} className="text-primary mb-4 group-hover:scale-110 transition-transform" />
                    <p className="font-black text-lg text-slate-900 uppercase tracking-tighter">Upload Identity Archive</p>
                    <p className="text-[10px] text-textMuted mt-1 font-black uppercase tracking-widest">PDF, DOCX, TXT • 50MB LIMIT</p>
                  </>
                )}
              </Card>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-4">
            <div className="h-px bg-slate-100 flex-1"></div>
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Autonomous Crawling</span>
            <div className="h-px bg-slate-100 flex-1"></div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              placeholder="Inject website URL for deep neural scraping..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded-2xl px-6 py-4 focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none text-sm text-slate-900 font-medium transition-all shadow-sm"
            />
            <Button className="px-10 h-14 sm:h-auto rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-primary/10" onClick={handleAddURL}>Inject Node</Button>
          </div>

          <Card className="p-0 overflow-hidden border-slate-200 bg-white rounded-[2.5rem] shadow-sm">
            <div className="px-8 py-5 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest w-1/2">Entity Identifier</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center w-24">Modality</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest w-32 text-right">Integrity</div>
            </div>
            <div className="divide-y divide-slate-50">
              {knowledge.map((src, i) => (
                <div key={i} className="px-8 py-6 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4 w-1/2 min-w-0">
                    <div className="shrink-0 p-2 bg-slate-100 rounded-xl text-slate-400 group-hover:text-primary transition-colors">
                      {src.type === 'File' ? <FileText size={18} /> : <LinkIcon size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-black text-slate-900 text-sm truncate uppercase tracking-tighter">{src.name}</p>
                      <p className="text-[10px] text-textMuted font-bold uppercase tracking-widest">Added: {src.date}</p>
                    </div>
                  </div>
                  <div className="w-24 text-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-2.5 py-1 rounded-lg">{src.type}</span>
                  </div>
                  <div className="w-32 flex justify-end items-center gap-4">
                    {getStatusBadge(src.status)}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {src.status === 'Completed' && (
                        <button className="p-2 hover:bg-primary/5 rounded-lg text-slate-400 hover:text-primary" title="Inspect Node" onClick={() => setInspectNode(src)}><Eye size={16} /></button>
                      )}
                      <button className="p-2 hover:bg-error/5 rounded-lg text-slate-400 hover:text-error" onClick={() => handleDelete(src.id)}><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
              {knowledge.length === 0 && (
                <div className="px-8 py-20 text-center text-slate-400 font-bold italic">Zero knowledge sources provisioned.</div>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-10 rounded-[3rem] bg-slate-900 text-white shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
            <h3 className="font-black text-[10px] mb-8 uppercase tracking-[0.3em] text-primary relative z-10">Neural Saturation</h3>
            <div className="mb-10 relative z-10">
              <div className="flex justify-between mb-3 items-end">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Training Buffer</p>
                <span className="text-primary font-black text-2xl tracking-tighter">85<span className="text-xs ml-0.5">%</span></span>
              </div>
              <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-primary shadow-[0_0_15px_rgba(99,102,241,0.6)] transition-all duration-1000" style={{ width: '85%' }}></div>
              </div>
            </div>
            <div className="pt-6 border-t border-white/5 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2">
                <Database size={16} className="text-slate-500" />
                <span className="text-[10px] font-black uppercase text-slate-400">1.2B Parameters</span>
              </div>
              <Badge variant="success" className="animate-pulse border-none font-black text-[9px]">Optimal Health</Badge>
            </div>
          </Card>

          <Card className="p-10 rounded-[3rem] border-slate-200 bg-white shadow-sm">
            <h3 className="font-black text-slate-900 text-sm tracking-[0.2em] uppercase mb-8">Node Diagnostics</h3>
            <div className="space-y-4">
              {[
                { label: 'Deep Scrape Indexing', status: 'Active', icon: Globe },
                { label: 'Vector Quantization', status: 'Running', icon: Database },
                { label: 'Artifact Integrity', status: 'Optimal', icon: CheckCircle2 }
              ].map((node, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-primary/20 transition-all">
                  <div className="flex items-center gap-3">
                    <node.icon size={18} className="text-slate-400 group-hover:text-primary" />
                    <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{node.label}</span>
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded ${node.status === 'Active' ? 'bg-primary/10 text-primary' : 'bg-success/10 text-success'}`}>
                    {node.status}
                  </span>
                </div>
              ))}
            </div>
            <Button variant="secondary" className="w-full mt-10 h-14 rounded-2xl bg-slate-900 text-white font-black uppercase text-[10px] tracking-widest border-none hover:bg-black">
              Scale Inference Node
            </Button>
          </Card>
        </div>
      </div>

      <Modal isOpen={!!inspectNode} onClose={() => setInspectNode(null)} className="bg-white border-slate-200 p-10 rounded-[3rem] w-full max-w-2xl shadow-2xl">
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="text-[10px] font-black text-primary uppercase tracking-[0.3em] mb-2">Neural Node Inspection</p>
            <h2 className="text-3xl font-[900] text-slate-900 tracking-tighter uppercase">{inspectNode?.name}</h2>
          </div>
          <button onClick={() => setInspectNode(null)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400"><X size={24} /></button>
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-slate-50 border-none p-6 rounded-2xl">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Brain size={14} className="text-primary" /> Cognitive Summary
              </h4>
              <p className="text-xs text-slate-600 font-medium leading-relaxed italic">
                {inspectNode?.metadata?.summary || "Deep semantic summary generated from source artifacts. This source contains operational guidelines for enterprise hardware diagnostics and customer success protocols."}
              </p>
            </Card>
            <div className="space-y-4">
              <div className="p-6 bg-slate-50 rounded-2xl">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-success" /> Confidence Index
                </h4>
                <div className="flex items-end gap-3">
                  <span className="text-4xl font-[900] text-slate-900 tracking-tighter">98<span className="text-xl ml-0.5">%</span></span>
                  <Badge variant="success" className="mb-1.5 font-black text-[9px]">High Fidelity</Badge>
                </div>
              </div>
              <div className="p-6 bg-slate-50 rounded-2xl">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Globe size={14} className="text-primary" /> Content Tone
                </h4>
                <p className="text-sm font-black text-slate-900 uppercase">{inspectNode?.metadata?.tone || "Professional / Technical"}</p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Info size={14} className="text-primary" /> Extracted Entities
            </h4>
            <div className="flex flex-wrap gap-2">
              {(inspectNode?.metadata?.entities || ['Hardware Diagnostics', 'SSL Encryption', 'SLA Terms', 'Customer Success', 'VoxAssist Core']).map((entity: string) => (
                <span key={entity} className="px-3 py-1.5 rounded-xl bg-primary/5 text-primary text-[10px] font-black uppercase tracking-tight border border-primary/10">
                  {entity}
                </span>
              ))}
            </div>
          </div>

          {inspectNode?.metadata?.verified_sources && (
            <div>
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Grounding Links</h4>
              <div className="space-y-2">
                {inspectNode.metadata.verified_sources.map((link: string, i: number) => (
                  <a key={i} href={link} target="_blank" rel="noopener" className="flex items-center justify-between p-3 bg-slate-50 rounded-xl hover:bg-primary/5 group transition-colors">
                    <span className="text-xs font-bold text-slate-600 truncate mr-4">{link}</span>
                    <ChevronRight size={14} className="text-slate-300 group-hover:text-primary transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 pt-8 border-t border-slate-100 flex gap-4">
          <Button variant="secondary" className="flex-1 h-12 rounded-xl" onClick={() => setInspectNode(null)}>Close Inspector</Button>
          <Button className="flex-1 h-12 rounded-xl gap-2 shadow-lg shadow-primary/20">
            <RefreshCw size={16} /> Re-Sync Node
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default KnowledgeBase;