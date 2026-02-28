import React from 'react';
import { Card, Button, Badge } from '../components/ui';
import { publicTeam } from '../utils/mockData';
import { Users, Zap, CheckCircle2, Globe, Cpu, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion } from 'framer-motion';
import { FloatingShape, TiltCard } from './Home';

const About = () => {
   return (
      <div className="min-h-screen bg-slate-950 text-white font-sans overflow-x-hidden selection:bg-primary/30">
         <Navbar />
         <div className="absolute inset-0 pointer-events-none -z-10">
            <FloatingShape color="bg-primary/10" size="size-[800px]" top="-10%" left="50%" />
            <div className="absolute inset-0 vision-grid opacity-10" />
         </div>

         <header className="py-64 px-6 text-center max-w-5xl mx-auto relative z-10">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }}>
               <Badge variant="primary" className="mb-12 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
                  OUR MISSION
               </Badge>
               <h1 className="text-7xl md:text-[9rem] font-[950] mb-12 leading-[0.8] tracking-tighter text-white">
                  Democratizing <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-fuchsia-400 to-cyan-400 animate-prism italic">Voice Automation.</span>
               </h1>
               <p className="text-2xl text-slate-400 max-w-3xl mx-auto leading-relaxed font-medium italic">
                  "We believe every business deserves access to hyper-intelligent voice infrastructure. Our mission is to provide the neural backbone for the next generation of customer experiences."
               </p>
            </motion.div>
         </header>

         <section className="py-48 px-6 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12 relative z-10">
            <ValueDetail icon={Zap} title="Real-time Inference" desc="Sub-100ms latency on edge nodes. Our neural engine processes speech and sentiment instantly, enabling fluid, natural interruptions." delay={0.1} />
            <ValueDetail icon={Users} title="Augmented Intelligence" desc="We don't replace humans; we give them superpowers. Real-time suggestions, sentiment alerts, and automated call summaries." delay={0.2} />
            <ValueDetail icon={ShieldCheck} title="Sovereign Infra" desc="Your data, your rules. Complete role-based access control (RBAC), API key management, and private cloud deployment options." delay={0.3} />
         </section>

         <section className="py-64 bg-white/5 backdrop-blur-3xl border-y border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
            <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
               <h2 className="text-6xl md:text-[8rem] font-[950] mb-24 tracking-tighter text-white">The Architects.</h2>
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-16">
                  {publicTeam.map((member, i) => (
                     <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1, duration: 1 }}
                     >
                        <TiltCard depth={25}>
                           <div className="group relative overflow-hidden rounded-[4rem] border border-white/10 bg-slate-900 p-4 shadow-3xl hover:border-primary/50 transition-all duration-700">
                              <div className="aspect-[4/5] overflow-hidden rounded-[3.5rem] bg-slate-800 relative">
                                 <img
                                    src={member.image}
                                    alt={member.name}
                                    className="size-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000 group-hover:scale-110"
                                 />
                                 <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
                              </div>
                              <div className="pt-10 pb-6 text-center">
                                 <h3 className="text-3xl font-[950] text-white tracking-tighter uppercase leading-none">{member.name}</h3>
                                 <p className="text-[9px] font-black text-primary uppercase tracking-[0.5em] mt-3">{member.role}</p>
                              </div>
                           </div>
                        </TiltCard>
                     </motion.div>
                  ))}
               </div>
            </div>
         </section>

         <section className="py-64 px-6 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-16">
               <div className="flex justify-center">
                  <div className="p-8 bg-primary/10 rounded-[3rem] text-primary shadow-[0_0_50px_rgba(79,70,229,0.2)]">
                     <Globe size={64} />
                  </div>
               </div>
               <h2 className="text-5xl md:text-7xl font-[950] tracking-tighter uppercase leading-[0.85]">Global Presence. <br /><span className="text-slate-500">Local Performance.</span></h2>
               <p className="text-xl text-slate-400 font-medium leading-relaxed">Our infrastructure spans 14 global data centers, serving businesses across e-commerce, healthcare, financial services, and customer support operations worldwide.</p>
               <div className="flex flex-wrap justify-center gap-4">
                  {['US-East', 'EU-Central', 'Asia-South', 'Inference-Core-01'].map(region => (
                     <Badge key={region} className="bg-white/5 border-white/10 text-slate-300 font-black px-6 py-2 uppercase tracking-[0.3em]">{region}</Badge>
                  ))}
               </div>
            </div>
         </section>

         <PublicFooter />
      </div>
   );
};

const ValueDetail = ({ icon: Icon, title, desc, delay }: any) => (
   <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
   >
      <Card className="bg-white/5 border border-white/10 p-12 hover:border-primary/40 transition-all duration-700 group shadow-2xl rounded-[3.5rem] h-full flex flex-col items-center text-center">
         <div className="size-20 bg-primary/10 rounded-[2rem] flex items-center justify-center text-primary mb-10 group-hover:bg-primary group-hover:text-white transition-all duration-700 shadow-xl group-hover:scale-110">
            <Icon size={36} />
         </div>
         <h3 className="text-3xl font-[950] mb-6 text-white tracking-tighter uppercase leading-none">{title}</h3>
         <p className="text-slate-400 text-lg leading-relaxed font-medium flex-1">{desc}</p>
      </Card>
   </motion.div>
);

export default About;
