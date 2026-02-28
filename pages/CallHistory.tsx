
import React, { useState, useEffect } from 'react';
import { Card, Button, Modal, TagInput, Badge, PageLoader } from '../components/ui.tsx';
import { PlayCircle, FileText, Download, Search, Bell, X, Tag, Loader2, PauseCircle, Clock } from 'lucide-react';
import { FixedSizeList as List } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';
import { CallLog } from '../types.ts';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store.ts';
import { fetchCalls, updateCallTagsDB, selectAllCalls } from '../store/slices.ts';
import { exportToCSV } from '../utils/export.ts';

const CallHistory = () => {
  const dispatch = useDispatch<AppDispatch>();
  // Fix: use selectAllCalls to get call logs as an array
  const allCalls = useSelector(selectAllCalls);
  const [isLoading, setIsLoading] = useState(true);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);
  const [tagModalCall, setTagModalCall] = useState<CallLog | null>(null);
  const [activePlaybackId, setActivePlaybackId] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
        setIsLoading(true);
        try {
            await dispatch(fetchCalls());
        } finally {
            setIsLoading(false);
        }
    };
    init();
  }, [dispatch]);

  const handleTogglePlayback = (id: string) => {
    if (activePlaybackId === id) {
        setActivePlaybackId(null);
    } else {
        setActivePlaybackId(id);
        // Simulate end of audio after 3 seconds
        setTimeout(() => setActivePlaybackId(null), 3000);
    }
  };

  const handleExport = () => {
    exportToCSV(allCalls, 'voxassist_call_history_export');
  };

  const handleUpdateTags = async (callId: string, newTags: string[]) => {
      await dispatch(updateCallTagsDB({ id: callId, tags: newTags }));
      if (tagModalCall && tagModalCall.id === callId) {
          setTagModalCall({ ...tagModalCall, tags: newTags });
      }
  };

  const handleAddTag = (tag: string) => {
      if (tagModalCall) {
          handleUpdateTags(tagModalCall.id, [...(tagModalCall.tags || []), tag]);
      }
  };

  const handleRemoveTag = (tagToRemove: string) => {
      if (tagModalCall) {
          const newTags = (tagModalCall.tags || []).filter(t => t !== tagToRemove);
          handleUpdateTags(tagModalCall.id, newTags);
      }
  };

  if (isLoading) return <PageLoader />;

  const Row = ({ index, style }: { index: number, style: React.CSSProperties }) => {
    const call = allCalls[index];
    if (!call) return null;

    return (
      <div style={style} className="flex items-center px-8 border-b border-slate-100 hover:bg-slate-50 transition-colors group bg-white">
        <div className="w-1/6 text-textMuted text-xs font-medium truncate">{call.date}</div>
        <div className="w-1/4">
          <p className="font-black text-slate-900 text-sm truncate uppercase tracking-tighter">{call.customerName}</p>
          <p className="text-textMuted text-[10px] uppercase font-bold tracking-tight">{call.phoneNumber}</p>
        </div>
        <div className="w-1/6 text-slate-600 text-xs font-bold">{call.agent}</div>
        <div className="w-1/6 font-mono text-slate-400 text-xs">{call.duration}</div>
        <div className="w-1/6 flex flex-col gap-1 justify-center">
          <Badge variant={call.status === 'Completed' ? 'success' : call.status === 'Missed' ? 'error' : 'warning'}>
              {call.status}
          </Badge>
        </div>
        <div className="w-1/6 text-right">
          <div className="flex justify-end gap-1 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="hover:text-primary p-2 rounded-xl hover:bg-primary/5" onClick={() => setTagModalCall(call)}><Tag size={16} /></button>
            <button className={`${activePlaybackId === call.id ? 'text-primary' : 'hover:text-slate-900'} p-2 rounded-xl hover:bg-slate-100`} onClick={() => handleTogglePlayback(call.id)}>
                {activePlaybackId === call.id ? <PauseCircle size={16} className="animate-pulse" /> : <PlayCircle size={16} />}
            </button>
            <button className="hover:text-slate-900 p-2 rounded-xl hover:bg-slate-100" onClick={() => setIsTranscriptOpen(true)}><FileText size={16} /></button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-[900] text-slate-900 tracking-tight">Interaction Archive</h1>
           {/* Fix: allCalls is now an array, length works */}
           <p className="text-textMuted text-sm font-medium">Cloud-synchronized audit trail of {allCalls.length} interaction nodes.</p>
        </div>
        <Button variant="secondary" onClick={handleExport} className="gap-2 bg-white rounded-xl border-slate-200">
          <Download size={16} /> Export Dataset
        </Button>
      </div>

      <Card className="flex-1 overflow-hidden border-slate-200 bg-white flex flex-col p-0 rounded-[2.5rem] shadow-sm">
        <div className="flex items-center px-8 py-5 bg-slate-50 border-b border-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-widest shrink-0">
          <div className="w-1/6">Temporal Stamp</div>
          <div className="w-1/4">Identity</div>
          <div className="w-1/6">Assigned Node</div>
          <div className="w-1/6">Duration</div>
          <div className="w-1/6">Protocol State</div>
          <div className="w-1/6 text-right">Actions</div>
        </div>
        
        <div className="flex-1">
          <AutoSizer>
            {({ height, width }) => (
              /* Fix: allCalls is now an array, length works */
              <List height={height} itemCount={allCalls.length} itemSize={80} width={width} className="custom-scrollbar">
                {Row}
              </List>
            )}
          </AutoSizer>
        </div>
      </Card>

      <Modal isOpen={!!tagModalCall} onClose={() => setTagModalCall(null)} className="bg-white border-slate-200 p-10 rounded-[3rem] w-full max-w-md shadow-2xl">
          <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-[900] text-slate-900 tracking-tighter flex items-center gap-3"><Tag size={24} className="text-primary" /> Classify Event</h2>
          </div>
          <p className="text-sm text-textMuted font-medium mb-8">
              Update metadata tags for interaction with <strong>{tagModalCall?.customerName}</strong>.
          </p>
          {tagModalCall && (
              <TagInput tags={tagModalCall.tags || []} onAdd={handleAddTag} onRemove={handleRemoveTag} />
          )}
          <div className="flex justify-end pt-8">
              <Button className="w-full h-12 rounded-xl" onClick={() => setTagModalCall(null)}>Update Ledger</Button>
          </div>
      </Modal>

      <Modal isOpen={isTranscriptOpen} onClose={() => setIsTranscriptOpen(false)} className="bg-white border-slate-200 p-10 rounded-[3rem] w-full max-w-2xl h-[70vh] flex flex-col shadow-2xl">
          <h2 className="text-3xl font-[900] mb-8 text-slate-900 tracking-tighter uppercase">Event Transcript</h2>
          <div className="flex-1 bg-slate-50 border border-slate-100 rounded-[2rem] p-8 overflow-y-auto custom-scrollbar">
             <div className="space-y-8">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] pb-4 border-b border-slate-200/50 mb-4">
                   <Clock size={12} /> Start: 10:45:00 • Latency: 142ms
                </div>
                
                <div className="flex gap-6 group">
                   <div className="shrink-0 w-16 text-right">
                      <span className="text-[10px] font-black text-primary uppercase block">NOVA</span>
                      <span className="text-[8px] font-mono text-slate-400 block mt-1">10:45:02</span>
                   </div>
                   <p className="text-sm text-slate-600 font-medium leading-relaxed">"Hello, thank you for contacting premium support. How may I assist you with your inquiry today?"</p>
                </div>

                <div className="flex gap-6 group">
                   <div className="shrink-0 w-16 text-right">
                      <span className="text-[10px] font-black text-slate-900 uppercase block">USER</span>
                      <span className="text-[8px] font-mono text-slate-400 block mt-1">10:45:12</span>
                   </div>
                   <p className="text-sm text-slate-900 font-black leading-relaxed">"I noticed a duplicate charge on my last invoice. Can you help me resolve this?"</p>
                </div>

                <div className="flex gap-6 group">
                   <div className="shrink-0 w-16 text-right">
                      <span className="text-[10px] font-black text-primary uppercase block">NOVA</span>
                      <span className="text-[8px] font-mono text-slate-400 block mt-1">10:45:15</span>
                   </div>
                   <p className="text-sm text-slate-600 font-medium leading-relaxed">"I apologize for that discrepancy. I am reviewing your billing substrate now. Please remain connected."</p>
                </div>
             </div>
          </div>
          <div className="flex gap-4 pt-8">
             <Button variant="secondary" className="flex-1 h-14 rounded-2xl bg-slate-100 border-none font-bold" onClick={() => setIsTranscriptOpen(false)}>Close Inspector</Button>
             <Button 
              onClick={() => exportToCSV([{id: 'transcript', content: 'Invoiced Interaction Log'}], 'call_transcript')}
              className="flex-1 h-14 rounded-2xl shadow-xl shadow-primary/20 font-black uppercase text-[10px] tracking-widest"><Download size={16} /> Export Transcript</Button>
          </div>
      </Modal>
    </div>
  );
};

export default CallHistory;
