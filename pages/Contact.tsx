import React from 'react';
import { Card, Button, Badge } from '../components/ui';
import { Mail, Phone, MapPin, Linkedin, Twitter, Send, MessageSquare, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion } from 'framer-motion';
import { FloatingShape } from './Home';

const Contact = () => {
   const handleSendMessage = () => {
   };

   return (
      <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-primary/30">
         <Navbar />

         <div className="absolute inset-0 pointer-events-none -z-10">
            <FloatingShape color="bg-primary/10" size="size-[800px]" top="-10%" left="50%" />
            <div className="absolute inset-0 vision-grid opacity-10" />
         </div>

         <header className="pt-48 pb-24 px-6 text-center max-w-5xl mx-auto relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }}>
               <Badge className="mb-12 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
                  GET IN TOUCH • 24/7 SUPPORT
               </Badge>
               <h1 className="text-7xl md:text-[8rem] font-[950] mb-12 leading-[0.8] tracking-tighter">
                  Contact <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Us.</span>
               </h1>
               <p className="text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium">
                  Get in touch with our team to learn how VoxFlow AI can transform your customer support operations with intelligent voice agents.
               </p>
            </motion.div>
         </header>

         <div className="max-w-7xl mx-auto px-6 pb-64 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
               {/* Form */}
               <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="lg:col-span-7 space-y-10"
               >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                     <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Your Name</label>
                        <input type="text" placeholder="Full Name..." className="w-full bg-white/5 border-2 border-white/5 rounded-[2rem] px-8 py-5 text-white font-bold text-lg focus:border-primary outline-none transition-all placeholder:text-slate-700" />
                     </div>
                     <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
                        <input type="email" placeholder="Work Email..." className="w-full bg-white/5 border-2 border-white/5 rounded-[2rem] px-8 py-5 text-white font-bold text-lg focus:border-primary outline-none transition-all placeholder:text-slate-700" />
                     </div>
                  </div>
                  <div className="space-y-4">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Subject</label>
                     <input type="text" placeholder="Subject / Intent..." className="w-full bg-white/5 border-2 border-white/5 rounded-[2rem] px-8 py-5 text-white font-bold text-lg focus:border-primary outline-none transition-all placeholder:text-slate-700" />
                  </div>
                  <div className="space-y-4">
                     <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Message</label>
                     <textarea rows={6} placeholder="How can we help you today?" className="w-full bg-white/5 border-2 border-white/5 rounded-[3rem] px-8 py-6 text-white font-bold text-lg focus:border-primary outline-none resize-none transition-all placeholder:text-slate-700"></textarea>
                  </div>
                  <Button className="w-full h-24 rounded-[2.5rem] bg-primary text-white font-[950] uppercase text-xl tracking-widest border-none shadow-[0_20px_50px_rgba(99,102,241,0.3)] hover:scale-105 active:scale-95 transition-all gap-4" onClick={handleSendMessage}>
                     Send Message <Send size={24} />
                  </Button>
               </motion.div>

               {/* Info Sidebar */}
               <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="lg:col-span-5"
               >
                  <Card className="p-12 h-fit border-white/10 bg-[#0a0f1e]/60 rounded-[4rem] shadow-3xl backdrop-blur-2xl">
                     <div className="flex items-center gap-4 mb-12">
                        <div className="p-4 bg-primary/10 rounded-2xl text-primary"><MessageSquare size={28} /></div>
                        <h3 className="text-3xl font-[950] text-white uppercase tracking-tighter">Contact Info</h3>
                     </div>

                     <div className="space-y-12">
                        <div className="flex gap-8 group">
                           <div className="size-16 bg-white/5 rounded-[1.5rem] flex items-center justify-center shrink-0 text-slate-500 group-hover:text-primary transition-all group-hover:bg-primary/20 shadow-inner">
                              <Mail size={24} />
                           </div>
                           <div>
                              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Email</p>
                              <p className="text-xl text-white font-[900] tracking-tight group-hover:text-primary transition-colors">contact@voxflow.ai</p>
                           </div>
                        </div>
                        <div className="flex gap-8 group">
                           <div className="size-16 bg-white/5 rounded-[1.5rem] flex items-center justify-center shrink-0 text-slate-500 group-hover:text-primary transition-all group-hover:bg-primary/20 shadow-inner">
                              <Phone size={24} />
                           </div>
                           <div>
                              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Phone</p>
                              <p className="text-xl text-white font-[900] tracking-tight group-hover:text-primary transition-colors">+1 (234) 567-890</p>
                           </div>
                        </div>
                        <div className="flex gap-8 group">
                           <div className="size-16 bg-white/5 rounded-[1.5rem] flex items-center justify-center shrink-0 text-slate-500 group-hover:text-primary transition-all group-hover:bg-primary/20 shadow-inner">
                              <MapPin size={24} />
                           </div>
                           <div>
                              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Address</p>
                              <p className="text-xl text-white font-[900] leading-tight tracking-tight max-w-[200px] group-hover:text-primary transition-colors">123 AI Avenue, Future City, 90210</p>
                           </div>
                        </div>
                     </div>

                     <div className="border-t border-white/10 my-16"></div>

                     <div className="space-y-8">
                        <div className="flex items-center gap-3">
                           <ShieldCheck size={18} className="text-success" />
                           <span className="text-[11px] font-[900] text-slate-400 uppercase tracking-widest">Enterprise Security</span>
                        </div>
                        <div className="flex gap-4">
                           <a href="https://linkedin.com/company/voxflow" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-all bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-primary/50 text-slate-500"><Linkedin size={20} /></a>
                           <a href="https://twitter.com/voxflow" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-all bg-white/5 p-4 rounded-2xl border border-white/5 hover:border-primary/50 text-slate-500"><Twitter size={20} /></a>
                        </div>
                     </div>
                  </Card>
               </motion.div>
            </div>
         </div>

         <PublicFooter />
      </div>
   );
};

export default Contact;
