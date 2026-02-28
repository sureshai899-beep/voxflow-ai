
import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, TagInput } from '../components/ui';
import { Play, Share2, User, Search, Plus, Send, ArrowLeft, Clock, Calendar, CheckCircle2, AlertTriangle, FileText, Download } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { selectAllCalls, updateCallTagsDB, fetchCalls } from '../store/slices';
import { CallLog } from '../types';

const CallDetails = () => {
   const { id } = useParams();
   const dispatch = useDispatch<AppDispatch>();
   const calls = useSelector(selectAllCalls);
   const [loading, setLoading] = useState(true);

   const call = calls.find(c => c.id === id) || null;

   // Note State
   const [isAddingNote, setIsAddingNote] = useState(false);
   const [noteText, setNoteText] = useState('');
   const [notes, setNotes] = useState([
      { author: 'John Doe', time: 'Today, 03:15 PM', text: 'Followed up with the carrier. Package confirmed for EOD delivery.' }
   ]);

   useEffect(() => {
      if (calls.length === 0) {
         dispatch(fetchCalls()).then(() => setLoading(false));
      } else {
         setLoading(false);
      }
   }, [dispatch, calls.length]);

   const handleUpdateCallTags = (newTags: string[]) => {
      if (!call) return;
      dispatch(updateCallTagsDB({ id: call.id, tags: newTags }));
   };

   const handleAddTag = (tag: string) => {
      if (call) {
         handleUpdateCallTags([...(call.tags || []), tag]);
      }
   };

   const handleRemoveTag = (tagToRemove: string) => {
      if (call && call.tags) {
         handleUpdateCallTags(call.tags.filter(t => t !== tagToRemove));
      }
   };

   const handleAddNote = () => {
      if (!noteText.trim()) return;
      setNotes([...notes, {
         author: 'You',
         time: 'Just now',
         text: noteText
      }]);
      setNoteText('');
      setIsAddingNote(false);
   };

   if (loading || !call) {
      return <div className="p-8 text-center text-textMuted">Loading call details...</div>;
   }

   return (
      <div className="space-y-6 max-w-6xl mx-auto">
         <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
               <Link to="/app/call-history" className="p-2 rounded-lg border border-gray-700 hover:bg-surfaceHighlight transition-colors text-textMuted hover:text-white">
                  <ArrowLeft size={20} />
               </Link>
               <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                     {call.customerName}
                     <Badge variant={call.status === 'Completed' ? 'success' : call.status === 'Missed' ? 'error' : 'warning'}>
                        {call.status}
                     </Badge>
                  </h1>
                  <div className="flex items-center gap-3 text-sm text-textMuted mt-1">
                     <span className="flex items-center gap-1"><Clock size={14} /> {call.duration}</span>
                     <span>•</span>
                     <span className="flex items-center gap-1"><Calendar size={14} /> {call.date}</span>
                     <span>•</span>
                     <span>ID: #{call.id}</span>
                  </div>
               </div>
            </div>
            <div className="flex gap-3">
               <Button variant="secondary" className="gap-2"><Share2 size={16} /> Share</Button>
               <Button className="gap-2"><Download size={16} /> Export Transcript</Button>
            </div>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content - Audio & Transcript */}
            <div className="lg:col-span-2 space-y-6">
               {/* Audio Player */}
               <Card className="p-6 bg-[#182035] border-gray-800">
                  <div className="flex items-center gap-4 mb-4">
                     <button className="size-12 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primaryHover transition-colors shadow-lg shadow-primary/20">
                        <Play size={24} fill="currentColor" className="ml-1" />
                     </button>
                     <div className="flex-1">
                        <div className="h-10 w-full flex items-center gap-1">
                           {[...Array(40)].map((_, i) => (
                              <div
                                 key={i}
                                 className={`w-1 rounded-full ${i < 15 ? 'bg-primary' : 'bg-gray-700'}`}
                                 style={{ height: `${Math.max(20, Math.random() * 100)}%` }}
                              ></div>
                           ))}
                        </div>
                     </div>
                     <span className="text-sm font-mono text-white">01:15 / {call.duration}</span>
                  </div>
               </Card>

               {/* Transcript */}
               <Card className="flex flex-col h-[600px] bg-[#182035] border-gray-800 overflow-hidden">
                  <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-surfaceHighlight/20">
                     <h3 className="font-bold text-white flex items-center gap-2"><FileText size={18} /> Transcript</h3>
                     <div className="relative">
                        <Search className="absolute left-2 top-2 text-textMuted" size={14} />
                        <input type="text" placeholder="Search text..." className="bg-[#0f1523] border border-gray-700 rounded-md pl-8 pr-3 py-1.5 text-xs text-white focus:border-primary outline-none" />
                     </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                     {/* Mock Transcript Data */}
                     {[
                        { role: 'AI', text: "Thank you for calling support. My name is Nova. How can I verify your account today?", time: "00:05" },
                        { role: 'Customer', text: "Hi, this is John Doe. My account number is 8842-11.", time: "00:12" },
                        { role: 'AI', text: "Thank you, John. I see you're calling about the recent service disruption. Is that correct?", time: "00:18" },
                        { role: 'Customer', text: "Yes, exactly. It's been down for 2 hours.", time: "00:24" },
                        { role: 'AI', text: "I apologize for the inconvenience. Our technical team is aware and a fix is being deployed. Estimated resolution is 30 minutes.", time: "00:35" },
                     ].map((msg, i) => (
                        <div key={i} className={`flex gap-4 ${msg.role === 'AI' ? '' : 'flex-row-reverse'}`}>
                           <div className={`size-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'AI' ? 'bg-primary/20 text-primary' : 'bg-gray-700 text-white'}`}>
                              {msg.role === 'AI' ? 'AI' : <User size={14} />}
                           </div>
                           <div className={`max-w-[80%] ${msg.role === 'AI' ? '' : 'text-right'}`}>
                              <div className={`flex items-baseline gap-2 mb-1 ${msg.role === 'AI' ? '' : 'justify-end'}`}>
                                 <span className="font-bold text-sm text-white">{msg.role === 'AI' ? 'Virtual Agent' : call.customerName}</span>
                                 <span className="text-xs text-textMuted">{msg.time}</span>
                              </div>
                              <p className={`text-sm leading-relaxed p-3 rounded-xl ${msg.role === 'AI' ? 'bg-[#1e293b] text-gray-300 rounded-tl-none' : 'bg-primary text-white rounded-tr-none'}`}>
                                 {msg.text}
                              </p>
                           </div>
                        </div>
                     ))}
                  </div>
               </Card>
            </div>

            {/* Sidebar - Meta Info */}
            <div className="space-y-6">
               {/* Summary */}
               <Card className="p-5 bg-[#182035] border-gray-800">
                  <h3 className="font-bold text-white mb-3 text-sm uppercase tracking-wide text-textMuted">AI Summary</h3>
                  <p className="text-sm text-gray-300 leading-relaxed mb-4">
                     Customer called to report a service outage. AI successfully verified identity and confirmed the issue is known with a pending fix. Customer sentiment started negative but improved after receiving an ETA.
                  </p>
                  <div className="flex gap-2">
                     <Badge variant="success">Resolution Provided</Badge>
                     <Badge variant={call.sentiment === 'Positive' ? 'success' : call.sentiment === 'Negative' ? 'error' : 'neutral'}>
                        {call.sentiment} Sentiment
                     </Badge>
                  </div>
               </Card>

               {/* Tags - Custom Implementation */}
               <Card className="p-5 bg-[#182035] border-gray-800">
                  <h3 className="font-bold text-white mb-3 text-sm uppercase tracking-wide text-textMuted">Tags</h3>
                  <TagInput
                     tags={call.tags || []}
                     onAdd={handleAddTag}
                     onRemove={handleRemoveTag}
                     placeholder="Add tag..."
                  />
               </Card>

               {/* Customer Details */}
               <Card className="p-5 bg-[#182035] border-gray-800">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-white text-sm uppercase tracking-wide text-textMuted">Customer Details</h3>
                     <Button variant="ghost" size="sm" className="h-6 text-xs px-2">Edit</Button>
                  </div>
                  <div className="space-y-3">
                     <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
                           <img src={`https://ui-avatars.com/api/?name=${call.customerName}&background=random`} alt="User" />
                        </div>
                        <div>
                           <p className="font-bold text-white text-sm">{call.customerName}</p>
                           <p className="text-xs text-textMuted">Premium Plan</p>
                        </div>
                     </div>
                     <div className="pt-3 border-t border-gray-800 space-y-2">
                        <div className="flex justify-between text-sm">
                           <span className="text-textMuted">Phone</span>
                           <span className="text-white">{call.phoneNumber}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                           <span className="text-textMuted">Email</span>
                           <span className="text-white">john.doe@example.com</span>
                        </div>
                        <div className="flex justify-between text-sm">
                           <span className="text-textMuted">Location</span>
                           <span className="text-white">New York, USA</span>
                        </div>
                     </div>
                  </div>
               </Card>

               {/* Notes */}
               <Card className="p-5 bg-[#182035] border-gray-800 flex-1 flex flex-col">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-white text-sm uppercase tracking-wide text-textMuted">Internal Notes</h3>
                     <button onClick={() => setIsAddingNote(true)} className="text-primary hover:text-primaryHover transition-colors"><Plus size={18} /></button>
                  </div>

                  <div className="space-y-4 flex-1">
                     {isAddingNote && (
                        <div className="mb-4 animate-in fade-in slide-in-from-top-2">
                           <textarea
                              autoFocus
                              className="w-full bg-[#0f1523] border border-gray-700 rounded-lg p-2 text-sm text-white focus:border-primary outline-none resize-none"
                              rows={3}
                              placeholder="Type your note..."
                              value={noteText}
                              onChange={(e) => setNoteText(e.target.value)}
                           ></textarea>
                           <div className="flex justify-end gap-2 mt-2">
                              <Button variant="secondary" size="sm" onClick={() => setIsAddingNote(false)}>Cancel</Button>
                              <Button size="sm" onClick={handleAddNote}>Save</Button>
                           </div>
                        </div>
                     )}

                     {notes.map((note, i) => (
                        <div key={i} className="bg-[#0f1523] rounded-lg p-3 border border-gray-800">
                           <div className="flex justify-between items-center mb-1">
                              <span className="font-bold text-xs text-white">{note.author}</span>
                              <span className="text-[10px] text-textMuted">{note.time}</span>
                           </div>
                           <p className="text-sm text-gray-300">{note.text}</p>
                        </div>
                     ))}
                  </div>
               </Card>
            </div>
         </div>
      </div>
   );
};

export default CallDetails;
