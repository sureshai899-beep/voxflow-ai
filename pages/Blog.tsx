import React, { useState } from 'react';
import { Card, Button, Badge } from '../components/ui';
import { blogPosts } from '../utils/mockData';
import { Search, ArrowRight, BookOpen, Clock, Calendar } from 'lucide-react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion, AnimatePresence } from 'framer-motion';
import { FloatingShape, TiltCard } from './Home';

const Blog = () => {
   const [activeCategory, setActiveCategory] = useState('All');
   const categories = ['All', 'AI in CX', 'Product', 'Case Studies', 'Engineering'];

   const filteredPosts = activeCategory === 'All'
      ? blogPosts
      : blogPosts.filter(p => p.category === activeCategory);

   return (
      <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-primary/30">
         <Navbar />

         <div className="absolute inset-0 pointer-events-none -z-10">
            <FloatingShape color="bg-primary/10" size="size-[800px]" top="-10%" left="50%" />
            <div className="absolute inset-0 vision-grid opacity-10" />
         </div>

         <header className="py-48 px-6 text-center max-w-5xl mx-auto relative z-10">
            <motion.div
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               transition={{ duration: 1.2 }}
               className="space-y-12"
            >
               <Badge className="mb-6 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
                  INSIGHTS & UPDATES
               </Badge>
               <h1 className="text-7xl md:text-[8rem] font-[950] mb-12 leading-[0.8] tracking-tighter">
                  Voice AI <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Insights.</span>
               </h1>
               <p className="text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-bold">
                  Explore the latest insights, best practices, and success stories in conversational AI and intelligent voice automation.
               </p>
            </motion.div>
         </header>

         <section className="py-24 px-6 max-w-7xl mx-auto relative z-10">
            <div className="flex flex-col md:flex-row justify-between items-center mb-24 gap-10">
               <div className="relative w-full md:w-[400px] group">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-all" size={20} />
                  <input
                     type="text"
                     placeholder="Search articles..."
                     className="w-full bg-white/5 backdrop-blur-xl border-2 border-white/5 rounded-[2rem] pl-16 pr-8 py-5 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-slate-600 shadow-2xl"
                  />
               </div>
               <div className="flex gap-4 overflow-x-auto pb-4 md:pb-0 w-full md:w-auto no-scrollbar scroll-smooth">
                  {categories.map((cat, i) => (
                     <button
                        key={i}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-[0.3em] whitespace-nowrap transition-all border-2 ${activeCategory === cat ? 'bg-primary border-primary text-white shadow-xl shadow-primary/20' : 'bg-white/5 border-white/5 text-slate-500 hover:text-white hover:border-white/20'}`}
                     >
                        {cat}
                     </button>
                  ))}
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 pb-48">
               <AnimatePresence mode="popLayout">
                  {filteredPosts.map((post, i) => (
                     <motion.article
                        key={post.id}
                        initial={{ opacity: 0, scale: 0.95, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        transition={{ delay: i * 0.1, duration: 0.8 }}
                        className="group"
                     >
                        <TiltCard depth={20} className="h-full">
                           <Card className="bg-[#0a0f1e]/40 border border-white/5 p-4 rounded-[3.5rem] overflow-hidden hover:border-primary/40 transition-all duration-700 h-full flex flex-col group backdrop-blur-2xl shadow-3xl">
                              <div className="rounded-[3rem] overflow-hidden relative aspect-video bg-slate-900 border border-white/5">
                                 <img src={post.image} alt={post.title} className="size-full object-cover transition-transform duration-[2000ms] group-hover:scale-125 opacity-60 group-hover:opacity-100 grayscale group-hover:grayscale-0" />
                                 <div className="absolute top-6 left-6">
                                    <Badge className="bg-black/40 backdrop-blur-md border-white/10 text-white text-[9px] font-black uppercase tracking-[0.3em] px-4 py-1.5 rounded-full">{post.category}</Badge>
                                 </div>
                              </div>
                              <div className="p-8 flex-1 flex flex-col">
                                 <div className="flex items-center gap-6 mb-8">
                                    <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest"><Calendar size={12} /> {post.date}</div>
                                    <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest"><Clock size={12} /> 5 MIN READ</div>
                                 </div>
                                 <h3 className="text-3xl font-[950] text-white tracking-tighter uppercase leading-none mb-6 group-hover:text-primary transition-colors">{post.title}</h3>
                                 <p className="text-slate-400 text-base leading-relaxed line-clamp-3 font-medium mb-10">{post.excerpt}</p>
                                 <div className="mt-auto flex items-center gap-3 text-[10px] font-black text-white uppercase tracking-[0.4em] group-hover:gap-6 transition-all">
                                    Access Article <ArrowRight size={18} className="text-primary" />
                                 </div>
                              </div>
                           </Card>
                        </TiltCard>
                     </motion.article>
                  ))}
               </AnimatePresence>
            </div>
         </section>

         <PublicFooter />
      </div>
   );
};

export default Blog;
