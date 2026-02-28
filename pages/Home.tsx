
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useSpring, useMotionValue, AnimatePresence } from 'framer-motion';
import {
  Cpu, Zap, ChevronRight, Target,
  ArrowRight, Bot, Globe, Activity, Terminal,
  ShieldCheck, Sparkles, Brain, Workflow,
  Mic, Phone, Volume2, Radio, Headphones
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { Button, Card, Badge } from '../components/ui';
import Navbar from '../components/Navbar';
import CustomCursor from '../components/CustomCursor';
import PublicFooter from '../components/PublicFooter';
import HeroVisual from '../components/HeroVisual';
import NeuroScanner from '../components/NeuroScanner';

gsap.registerPlugin(ScrollTrigger);

export const FloatingShape = ({ color, size, top, left, delay = 0 }: any) => (
  <motion.div
    className={`absolute rounded-full blur-[120px] opacity-20 pointer-events-none ${color} ${size}`}
    style={{ top, left }}
    animate={{
      x: [0, 50, 0],
      y: [0, 30, 0],
      scale: [1, 1.1, 1],
    }}
    transition={{
      duration: 10 + delay,
      repeat: Infinity,
      ease: "easeInOut",
      delay,
    }}
  />
);

// Added exported TiltCard component for interactive tilt effects used in multiple pages
export const TiltCard = ({ children, depth = 20, className = "" }: any) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [depth, -depth]), {
    stiffness: 300,
    damping: 30,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-depth, depth]), {
    stiffness: 300,
    damping: 30,
  });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateY,
        rotateX,
        transformStyle: "preserve-3d",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const HeroStatusTicker = () => {
  const items = [
    "VOICE CORE: OPERATIONAL",
    "LATENCY: 142MS (ULTRA-LOW)",
    "SYNTHESIS: NEURAL-HD",
    "CONCURRENT STREAMS: 4,000+",
    "SENTIMENT ENGINE: LIVE",
    "RELIABILITY: 99.99%",
    "ENCRYPTION: AES-256-GCM"
  ];

  return (
    <div className="w-full overflow-hidden whitespace-nowrap py-4 border-y border-white/5 bg-white/[0.02] mb-12 relative">
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10" />
      <div className="inline-block animate-ticker">
        {[...items, ...items].map((item, i) => (
          <span key={i} className="mx-8 text-[9px] font-black text-slate-500 uppercase tracking-[0.4em] flex-shrink-0">
            <span className="text-primary mr-2">/</span> {item}
          </span>
        ))}
      </div>
    </div>
  );
};

const Home = () => {
  const containerRef = useRef(null);
  const titleContainerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -100]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.reveal-item', {
        y: 60,
        opacity: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: 'power4.out',
        delay: 0.4
      });
    });
    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = titleContainerRef.current?.getBoundingClientRect();
    if (rect) {
      mouseX.set((e.clientX - rect.left - rect.width / 2) * 0.1);
      mouseY.set((e.clientY - rect.top - rect.height / 2) * 0.1);
    }
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div ref={containerRef} className="bg-background min-h-screen relative selection:bg-primary/30 overflow-x-hidden">
      <Navbar />
      <CustomCursor />
      <HeroVisual />
      <NeuroScanner />

      <FloatingShape color="bg-primary/20" size="size-[800px]" top="-10%" left="-10%" />

      <motion.section
        style={{ y: heroY, opacity: heroOpacity }}
        className="relative min-h-screen flex flex-col items-center justify-center pt-32 px-6 text-center z-10"
      >
        <div className="max-w-[1200px] mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <Badge className="mb-8 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl border">
              AI VOICE PLATFORM • VOXFLOW v4
            </Badge>
          </motion.div>

          <HeroStatusTicker />

          <div
            ref={titleContainerRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative inline-block px-12 py-16"
          >
            <motion.div style={{ x: useTransform(springX, (v) => v * -1), y: useTransform(springY, (v) => v * -1) }} className="reticle-corner absolute top-0 left-0 border-t-2 border-l-2 border-primary/40" />
            <motion.div style={{ x: springX, y: useTransform(springY, (v) => v * -1) }} className="reticle-corner absolute top-0 right-0 border-t-2 border-r-2 border-primary/40" />
            <motion.div style={{ x: useTransform(springX, (v) => v * -1), y: springY }} className="reticle-corner absolute bottom-0 left-0 border-b-2 border-l-2 border-primary/40" />
            <motion.div style={{ x: springX, y: springY }} className="reticle-corner absolute bottom-0 right-0 border-b-2 border-r-2 border-primary/40" />

            <motion.h1
              style={{ x: springX, y: springY }}
              className="text-6xl md:text-[10rem] font-[950] tracking-tighter leading-[0.75] text-white"
            >
              <span className="reveal-item block">Neural Audio</span>
              <span className="reveal-item block text-gradient-primary italic">Intelligence.</span>
            </motion.h1>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 1 }}
            className="text-2xl md:text-3xl text-slate-400 max-w-4xl mx-auto mb-20 leading-relaxed font-medium mt-12"
          >
            Enterprise-grade voice automation with visual workflow orchestration and real-time sentiment analysis. Deploy agents that listen, understand, and resolve.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-8"
          >
            <Link to="/signup">
              <Button size="lg" className="h-24 px-16 bg-primary hover:bg-primary-hover text-white border-none rounded-[2.5rem] shadow-[0_25px_60px_rgba(99,102,241,0.5)] text-xs tracking-[0.4em] font-[950] uppercase group">
                Start Building <Workflow className="ml-2 group-hover:scale-110 transition-transform" />
              </Button>
            </Link>
            <Link to="/app/monitor">
              <Button variant="secondary" size="lg" className="h-24 px-16 rounded-[2.5rem] bg-white/5 backdrop-blur-xl border-white/10 text-white hover:bg-white/10 text-xs tracking-[0.4em] font-[950] uppercase group">
                Neural Lab <Activity className="ml-2 group-hover:animate-pulse transition-transform" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.section>

      <section className="py-64 px-6 relative z-10 bg-slate-950/40 backdrop-blur-3xl border-y border-white/5">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-32">
            <h2 className="text-6xl md:text-8xl font-[950] text-white mb-8 tracking-tighter uppercase leading-none">Intelligent <br /><span className="text-primary italic">Conversations.</span></h2>
            <p className="text-slate-400 text-2xl max-w-3xl mx-auto font-medium">Our Gemini-powered AI agents understand context, detect sentiment, execute complex workflows, and resolve customer inquiries in seconds.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {[
              { icon: Workflow, title: 'Visual Flow Builder', desc: 'Design complex conversational logic with our drag-and-drop editor. Direct calls based on sentiment, intent, or CRM data.' },
              { icon: Activity, title: 'Neural Audio Lab', desc: 'Analyze audio files for deep sentiment insights and intent mapping. Calibrate your agents with real-world formatting.' },
              { icon: Brain, title: 'Knowledge RAG', desc: 'Upload PDF manuals, pricing sheets, and FAQs. Agents instantly ingest and reference your knowledge base during calls.' },
              { icon: Globe, title: 'Omnichannel Core', desc: 'Unified conduit for Voice, SMS, and WhatsApp. Manage all customer touchpoints from a single neural interface.' }
            ].map((item, i) => (
              <Card key={i} className="p-12 bg-white/[0.03] border-white/10 rounded-[4rem] group hover:border-primary/50 transition-all duration-700">
                <div className="size-16 bg-primary/10 rounded-[1.5rem] flex items-center justify-center text-primary mb-8 group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-xl">
                  <item.icon size={32} />
                </div>
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-4">{item.title}</h3>
                <p className="text-slate-400 text-lg leading-relaxed font-medium">{item.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default Home;
