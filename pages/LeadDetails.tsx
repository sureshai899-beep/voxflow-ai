
import React from 'react';
import { Card, Button, Badge } from '../components/ui';
import { Phone, Mail, FileText, User, ArrowLeft, CheckCircle2, Search, Filter, Plus, Clock, MessageSquare, MoreVertical, Edit2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const LeadDetails = () => {
  return (
    <div className="space-y-6">
       <div className="flex items-center gap-4">
          <Link to="/app/leads" className="p-2 rounded-lg border border-gray-700 hover:bg-surfaceHighlight transition-colors text-textMuted hover:text-white">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Lead Timeline: John Doe</h1>
          </div>
       </div>

       <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-12rem)]">
          {/* Left Sidebar - Info */}
          <Card className="w-full lg:w-80 shrink-0 h-full overflow-y-auto bg-[#182035] border-gray-800">
             <div className="flex flex-col items-center text-center mb-6">
               <div className="relative mb-4">
                 <img src="https://picsum.photos/150/150?random=50" className="size-24 rounded-full object-cover border-4 border-[#212d4a]" alt="Lead" />
               </div>
               <h2 className="text-xl font-bold text-white">John Doe</h2>
               <p className="text-textMuted text-sm">Acme Corporation</p>
               <div className="mt-2 text-sm text-[#10b981] font-medium">
                 Lead Status: Qualified
               </div>
             </div>

             <div className="flex gap-2 mb-8">
                <Button variant="secondary" className="flex-1 bg-[#212d4a] border-gray-700 hover:bg-gray-700 text-white border-none">Add Note</Button>
                <Button className="flex-1 bg-primary hover:bg-primaryHover text-white">Send Email</Button>
             </div>
          </Card>

          {/* Main - Timeline */}
          <div className="flex-1 flex flex-col gap-6">
             {/* Filter Bar */}
             <div className="flex flex-wrap gap-2 items-center">
               <button className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-white">All</button>
               <button className="px-4 py-2 rounded-lg text-sm font-medium bg-[#182035] border border-gray-700 text-gray-400 hover:text-white hover:bg-[#212d4a]">Calls</button>
               <button className="px-4 py-2 rounded-lg text-sm font-medium bg-[#182035] border border-gray-700 text-gray-400 hover:text-white hover:bg-[#212d4a]">Emails</button>
               <button className="px-4 py-2 rounded-lg text-sm font-medium bg-[#182035] border border-gray-700 text-gray-400 hover:text-white hover:bg-[#212d4a]">Messages</button>
               <button className="px-4 py-2 rounded-lg text-sm font-medium bg-[#182035] border border-gray-700 text-gray-400 hover:text-white hover:bg-[#212d4a]">Notes</button>
               <button className="px-4 py-2 rounded-lg text-sm font-medium bg-[#182035] border border-gray-700 text-gray-400 hover:text-white hover:bg-[#212d4a]">Status Changes</button>
               
               <div className="ml-auto relative">
                 <input type="text" placeholder="Search timeline..." className="bg-[#182035] border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none w-64 text-white placeholder:text-gray-500" />
                 <span className="absolute left-3 top-2.5 text-textMuted"><Search size={16} /></span>
               </div>
             </div>

             <div className="flex-1 overflow-y-auto pr-4 space-y-8 relative pb-20 custom-scrollbar">
                <div className="absolute left-[19px] top-4 bottom-0 w-0.5 bg-gray-800"></div>

                {/* Event 1: Call */}
                <div className="relative pl-14 group">
                   <div className="absolute left-0 top-0 size-10 rounded-full bg-[#182035] border border-gray-700 flex items-center justify-center z-10 group-hover:border-primary transition-colors">
                      <Phone size={18} className="text-primary" />
                   </div>
                   <div className="flex flex-col mb-3">
                      <h3 className="font-bold text-white text-base">Outbound Call</h3>
                      <span className="text-xs text-textMuted">October 26, 2023 at 2:30 PM</span>
                   </div>
                   <Card className="bg-[#182035] border-gray-800 p-4">
                      <p className="text-sm text-gray-300 mb-3">Agent Sarah Miller called John to discuss the enterprise plan. Call duration: 12 minutes.</p>
                      <Link to="/app/call-details" className="text-xs text-primary hover:underline font-medium">View call transcript</Link>
                   </Card>
                </div>

                {/* Event 2: Email */}
                <div className="relative pl-14 group">
                   <div className="absolute left-0 top-0 size-10 rounded-full bg-[#182035] border border-gray-700 flex items-center justify-center z-10 group-hover:border-accent transition-colors">
                      <Mail size={18} className="text-accent" />
                   </div>
                   <div className="flex flex-col mb-3">
                      <h3 className="font-bold text-white text-base">Email Sent: Follow-up</h3>
                      <span className="text-xs text-textMuted">October 26, 2023 at 2:45 PM</span>
                   </div>
                   <Card className="bg-[#182035] border-gray-800 p-4">
                      <p className="text-xs font-bold text-gray-400 mb-2">Subject: Following up on our conversation</p>
                      <p className="text-sm text-gray-300 mb-3">"Hi John, It was great speaking with you earlier. As discussed, I've attached the proposal for the enterprise plan..."</p>
                      <div className="flex items-center gap-2 text-xs text-success bg-success/10 px-2 py-1 rounded w-fit font-medium">
                        <CheckCircle2 size={12} /> Opened
                      </div>
                   </Card>
                </div>

                {/* Event 3: Note */}
                <div className="relative pl-14 group">
                   <div className="absolute left-0 top-0 size-10 rounded-full bg-[#182035] border border-gray-700 flex items-center justify-center z-10 group-hover:border-warning transition-colors">
                      <FileText size={18} className="text-warning" />
                   </div>
                   <div className="flex flex-col mb-3">
                      <h3 className="font-bold text-white text-base">Note Added by Sarah Miller</h3>
                      <span className="text-xs text-textMuted">October 26, 2023 at 2:48 PM</span>
                   </div>
                   <Card className="bg-[#182035] border-gray-800 p-4">
                      <p className="text-sm text-gray-300 leading-relaxed">John is very interested in the real-time analytics feature. He will be discussing the proposal with his team and will get back to us by Friday.</p>
                   </Card>
                </div>

                {/* Event 4: Status Change */}
                <div className="relative pl-14 group">
                   <div className="absolute left-0 top-0 size-10 rounded-full bg-[#182035] border border-gray-700 flex items-center justify-center z-10 group-hover:border-success transition-colors">
                      <CheckCircle2 size={18} className="text-success" />
                   </div>
                   <div className="flex flex-col mb-3">
                      <h3 className="font-bold text-white text-base">Status Change</h3>
                      <span className="text-xs text-textMuted">October 25, 2023 at 11:15 AM</span>
                   </div>
                   <Card className="bg-[#182035] border-gray-800 p-4">
                      <p className="text-sm text-gray-300">Status changed from <span className="text-warning font-bold">Contacted</span> to <span className="text-success font-bold">Qualified</span> by AI System.</p>
                   </Card>
                </div>

                {/* Event 5: Lead Created */}
                <div className="relative pl-14 group">
                   <div className="absolute left-0 top-0 size-10 rounded-full bg-[#182035] border border-gray-700 flex items-center justify-center z-10">
                      <User size={18} className="text-textMuted" />
                   </div>
                   <div className="flex flex-col mb-3">
                      <h3 className="font-bold text-white text-base">New Lead Created</h3>
                      <span className="text-xs text-textMuted">October 25, 2023 at 9:00 AM</span>
                   </div>
                   <Card className="bg-[#182035] border-gray-800 p-4">
                      <p className="text-sm text-gray-300">Lead created from "Request a Demo" form submission.</p>
                   </Card>
                </div>

             </div>
          </div>
       </div>
    </div>
  );
};

export default LeadDetails;
