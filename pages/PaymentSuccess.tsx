
import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, Button, Badge } from '../components/ui';
import { CheckCircle2, Bot, ArrowRight, Zap, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get('plan') || 'Pro';

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[10%] left-[20%] size-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[10%] right-[20%] size-96 bg-accent/20 rounded-full blur-[120px] animate-pulse" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full relative z-10"
      >
        <Card className="p-12 bg-slate-900 border-white/5 shadow-2xl rounded-[3rem] text-center overflow-hidden relative">
          <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
          
          <div className="size-24 bg-success/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 text-success shadow-[0_0_50px_rgba(16,185,129,0.2)]">
            <CheckCircle2 size={48} />
          </div>

          <h1 className="text-4xl font-[900] text-white tracking-tighter uppercase mb-4">Neural Link Expanded</h1>
          <p className="text-slate-400 text-sm font-medium leading-relaxed mb-10">
            Provisioning successful. Your enterprise substrate has been upgraded to the <span className="text-primary font-black uppercase tracking-widest">{plan}</span> tier.
          </p>

          <div className="space-y-4 mb-12">
             <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                   <Zap size={16} className="text-primary" />
                   <span className="text-xs font-black uppercase tracking-widest text-slate-300">Inference Limit</span>
                </div>
                <span className="text-xs font-black text-white">Expanded</span>
             </div>
             <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                <div className="flex items-center gap-3">
                   <ShieldCheck size={16} className="text-success" />
                   <span className="text-xs font-black uppercase tracking-widest text-slate-300">Enterprise Access</span>
                </div>
                <Badge variant="success" className="border-none font-black text-[9px]">Active</Badge>
             </div>
          </div>

          <Button 
            className="w-full h-16 rounded-2xl font-black uppercase tracking-widest text-xs gap-2 group" 
            onClick={() => navigate('/app/dashboard')}
          >
            Access Console <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Button>
        </Card>
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;
