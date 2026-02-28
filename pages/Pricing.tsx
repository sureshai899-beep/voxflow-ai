import React, { useState } from 'react';
import { Button, Card, Badge } from '../components/ui';
import { CheckCircle2, Sparkles, Zap, Shield, Rocket, ChevronRight, Activity, Phone, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import PublicFooter from '../components/PublicFooter';
import { motion, AnimatePresence } from 'framer-motion';
import { FloatingShape, TiltCard } from './Home';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';

const PLANS = [
  {
    name: 'Lite',
    icon: Zap,
    monthly: 49,
    yearly: 39,
    perMinute: 0.10,
    concurrency: 5,
    desc: 'Perfect for testing and early-stage deployments.',
    features: [
      '5 concurrent calls',
      '$0.10 per minute',
      'Basic analytics dashboard',
      'Email support',
      'Deepgram streaming ASR',
    ],
  },
  {
    name: 'Standard',
    icon: Rocket,
    monthly: 149,
    yearly: 119,
    perMinute: 0.08,
    concurrency: 15,
    desc: 'For growing call centers that need scale and confidence.',
    popular: true,
    features: [
      '15 concurrent calls',
      '$0.08 per minute',
      'Advanced analytics + alerts',
      'Human handoff flows',
      'WhatsApp + SMS summaries',
      'Priority support',
    ],
  },
  {
    name: 'High Volume',
    icon: Shield,
    monthly: null,
    yearly: null,
    perMinute: null,
    concurrency: null,
    desc: 'Dedicated infrastructure for enterprise call volumes.',
    features: [
      'Unlimited concurrency',
      'Volume-based per-minute rate',
      'Custom SIP routing',
      'Dedicated observability dashboard',
      '24/7 priority support + SLA',
      'Custom LLM fine-tuning',
    ],
  },
];

const Pricing = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const usage = useSelector((state: RootState) => state.usage);
  const isLoggedIn = useSelector((state: RootState) => state.auth.isAuthenticated);

  const usagePercent = Math.min((usage.callsCount / usage.limit) * 100, 100);

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-primary/30">
      <Navbar />

      <div className="absolute inset-0 pointer-events-none -z-10">
        <FloatingShape color="bg-primary/10" size="size-[800px]" top="-20%" left="-20%" />
        <div className="absolute inset-0 grid-3d opacity-10" />
      </div>

      {/* Hero */}
      <div className="text-center pt-56 pb-24 px-6 max-w-6xl mx-auto relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
          <Badge className="mb-10 py-3 px-10 bg-white/5 border-white/10 text-primary font-black tracking-[0.6em] text-[10px] rounded-full backdrop-blur-3xl shadow-2xl">
            HYPER-SCALE • ZERO FRICTION
          </Badge>
          <h1 className="text-7xl md:text-[9rem] font-[950] mb-10 tracking-tighter leading-[0.75]">
            Pricing <br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-indigo-400 to-cyan-400 animate-prism italic">Synthesis.</span>
          </h1>
          <p className="text-2xl text-slate-400 max-w-2xl mx-auto mb-20 leading-relaxed font-medium">
            Pay only for what you use. Every plan includes Deepgram streaming ASR, WhatsApp flows, and human handoff.
          </p>
        </motion.div>

        {/* Billing Toggle */}
        <div className="inline-flex bg-white/5 backdrop-blur-3xl border border-white/10 p-2 rounded-[2.5rem] relative mb-32 shadow-2xl">
          <motion.div
            className="absolute bg-primary shadow-[0_0_30px_rgba(99,102,241,0.4)] rounded-[2rem] h-[calc(100%-16px)] top-[8px]"
            animate={{ x: billingCycle === 'monthly' ? 0 : 160, width: 160 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
          <button className={`relative z-10 w-[160px] py-4 text-[10px] font-black uppercase tracking-[0.3em] transition-colors ${billingCycle === 'monthly' ? 'text-white' : 'text-slate-500'}`} onClick={() => setBillingCycle('monthly')}>Monthly</button>
          <button className={`relative z-10 w-[160px] py-4 text-[10px] font-black uppercase tracking-[0.3em] transition-colors ${billingCycle === 'yearly' ? 'text-white' : 'text-slate-500'}`} onClick={() => setBillingCycle('yearly')}>Yearly −20%</button>
        </div>
      </div>

      {/* Plan Cards */}
      <div className="max-w-5xl mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        {PLANS.map((plan, i) => {
          const price = billingCycle === 'monthly' ? plan.monthly : plan.yearly;
          return (
            <motion.div key={plan.name} initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 1.2 }}>
              <TiltCard depth={25} className="h-full">
                <Card className={`p-10 h-full flex flex-col bg-[#0a0f1e]/40 relative group transition-all duration-700 rounded-[3.5rem] ${plan.popular ? 'border-primary ring-2 ring-primary/20 shadow-[0_50px_100px_-20px_rgba(99,102,241,0.3)]' : 'border-white/5 hover:border-white/20'}`}>
                  {plan.popular && (
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-primary text-white text-[9px] font-black uppercase tracking-[0.4em] px-8 py-2.5 rounded-full shadow-2xl z-20">
                      MOST DEPLOYED
                    </div>
                  )}

                  <div className={`mb-8 size-16 rounded-[1.5rem] flex items-center justify-center transition-all duration-700 ${plan.popular ? 'bg-primary text-white shadow-[0_0_30px_rgba(99,102,241,0.4)]' : 'bg-white/5 text-slate-400 group-hover:bg-primary group-hover:text-white'}`}>
                    <plan.icon size={32} />
                  </div>

                  <h3 className="text-3xl font-[950] mb-2 text-white tracking-tighter uppercase leading-none">{plan.name}</h3>
                  <p className="text-slate-400 text-sm mb-8 leading-relaxed font-medium min-h-[40px]">{plan.desc}</p>

                  {/* Pricing Block */}
                  <div className="mb-6 p-6 bg-white/5 rounded-2xl border border-white/5">
                    <div className="flex items-baseline gap-2 mb-3">
                      <span className="text-5xl font-[950] text-white tracking-tighter leading-none">
                        {price !== null ? `$${price}` : 'Custom'}
                      </span>
                      {price !== null && <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">/ mo</span>}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/5 rounded-xl p-3 text-center">
                        <p className="text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1">Per Minute</p>
                        <p className="text-sm font-[950] text-primary">{plan.perMinute ? `$${plan.perMinute}` : 'Variable'}</p>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3 text-center">
                        <p className="text-[8px] font-black uppercase tracking-widest text-slate-500 mb-1">Concurrency</p>
                        <p className="text-sm font-[950] text-cyan-400">{plan.concurrency ?? '∞'} calls</p>
                      </div>
                    </div>
                  </div>

                  {/* Feature List */}
                  <div className="space-y-4 mb-10 flex-1">
                    {plan.features.map((feat, j) => (
                      <div key={j} className="flex gap-3 items-center">
                        <div className="size-4 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                          <ChevronRight size={10} className="text-primary" />
                        </div>
                        <span className="text-xs text-slate-300 font-bold">{feat}</span>
                      </div>
                    ))}
                  </div>

                  <Link to="/signup" className="w-full">
                    <Button variant={plan.popular ? 'primary' : 'secondary'} className="w-full py-6 h-18 rounded-[2rem] font-black uppercase tracking-[0.2em] text-[10px] shadow-2xl hover:scale-105 active:scale-95 transition-all">
                      {plan.concurrency ? 'Get Started' : 'Contact Sales'}
                    </Button>
                  </Link>
                </Card>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>

      {/* Live Usage Meter (only for logged-in users) */}
      {isLoggedIn && (
        <div className="max-w-2xl mx-auto px-6 pb-24 relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <Card className="bg-white/5 border-white/10 backdrop-blur-xl p-8 rounded-[2.5rem]">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-primary/20 text-primary rounded-xl"><Activity size={18} /></div>
                <h3 className="font-black text-sm text-white uppercase tracking-widest">Your Usage This Month</h3>
                <span className="size-2 bg-success rounded-full animate-pulse ml-auto" />
              </div>
              <div className="space-y-4">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <span>AI Minutes Consumed</span>
                  <span className="text-primary">{usage.callsCount} / {usage.limit}</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${usagePercent}%` }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    className={`h-full rounded-full ${usagePercent > 80 ? 'bg-red-500 shadow-red-500/40' : 'bg-primary shadow-primary/40'} shadow-[0_0_15px]`}
                  />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">{usagePercent.toFixed(0)}% of plan used</span>
                  {usagePercent > 80 && (
                    <Link to="/app/upgrade">
                      <Button className="h-8 px-4 text-[9px] font-black uppercase tracking-widest rounded-lg">Upgrade Now</Button>
                    </Link>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      )}

      {/* Custom CTA */}
      <section className="bg-white/[0.02] py-48 px-6 relative overflow-hidden border-y border-white/5">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-5xl md:text-[7rem] font-[950] text-white mb-10 tracking-tighter leading-[0.85]">Custom <br /><span className="text-primary italic">Solutions.</span></h2>
          <p className="text-slate-400 text-xl mb-16 font-medium max-w-2xl mx-auto leading-relaxed">For high-volume call centers requiring dedicated voice infrastructure and custom integrations with your existing systems.</p>
          <Link to="/contact">
            <Button className="px-16 h-20 rounded-full bg-white text-slate-950 border-none font-black uppercase tracking-widest hover:scale-110 active:scale-90 transition-all shadow-2xl">
              Contact Sales
            </Button>
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default Pricing;