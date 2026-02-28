
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, Button } from '../components/ui';
import { Bot, ArrowLeft, Mail, CheckCircle2, RefreshCw, Loader2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addNotification } from '../store/slices';

const Verification = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const email = location.state?.email || 'your-email@company.ai';
  const [isResending, setIsResending] = useState(false);
  const [isPolling, setIsPolling] = useState(true);
  const [handshakeProgress, setHandshakeProgress] = useState(0);

  useEffect(() => {
      // High-fidelity simulation of polling for backend verification status
      const interval = setInterval(() => {
          setHandshakeProgress(prev => {
              if (prev >= 100) {
                  clearInterval(interval);
                  setIsPolling(false);
                  dispatch(addNotification({ message: 'Identity verified. Accessing console.', type: 'success' }));
                  setTimeout(() => navigate('/app/dashboard'), 1000);
                  return 100;
              }
              return prev + 5;
          });
      }, 300);

      return () => clearInterval(interval);
  }, [navigate, dispatch]);

  const handleResend = () => {
    setIsResending(true);
    setTimeout(() => {
        setIsResending(false);
        dispatch(addNotification({ message: 'Verification node dispatched new link.', type: 'info' }));
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-12 text-center border-white/5 bg-slate-900 shadow-2xl rounded-[3rem] relative overflow-hidden">
        <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
        
        <div className="relative z-10">
            <div className="mb-10 flex justify-center">
                <div className="flex items-center gap-3">
                    <Bot className="text-primary size-10" />
                    <span className="font-[900] text-3xl text-white tracking-tighter uppercase">VoxAssist</span>
                </div>
            </div>
            
            <div className="size-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-primary shadow-[0_0_50px_rgba(99,102,241,0.2)]">
                {isPolling ? <Loader2 className="size-10 animate-spin" /> : <Mail size={40} />}
            </div>

            <h2 className="text-3xl font-[900] text-white mb-3 tracking-tighter uppercase">Neural Link Sent</h2>
            <p className="text-slate-400 text-sm mb-10 px-4 font-medium leading-relaxed">
                Check your terminal at <span className="text-primary font-black underline decoration-primary/40">{email}</span>. 
                Follow the secure handshake protocol in your inbox.
            </p>

            <div className="bg-white/5 border border-white/5 rounded-[2rem] p-6 mb-10 text-left">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Handshake Status</h4>
                <div className="space-y-4">
                    <div className="flex items-start gap-4">
                        <CheckCircle2 size={18} className="text-success mt-0.5 shrink-0" />
                        <p className="text-xs text-slate-300 font-medium">Platform identity provisioned.</p>
                    </div>
                    <div className="flex items-start gap-4">
                        {handshakeProgress < 100 ? (
                            <div className="size-4.5 rounded-full border-2 border-primary border-t-transparent animate-spin mt-1 shrink-0" />
                        ) : (
                            <CheckCircle2 size={18} className="text-success mt-0.5 shrink-0" />
                        )}
                        <p className="text-xs text-slate-300 font-medium">
                            {handshakeProgress < 100 ? 'Awaiting cryptographic verification...' : 'Encryption verified.'}
                        </p>
                    </div>
                </div>
                <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary transition-all duration-300" style={{ width: `${handshakeProgress}%` }} />
                </div>
            </div>

            <div className="space-y-4">
                <Button 
                    variant="secondary" 
                    className="w-full h-14 rounded-2xl bg-white/5 border-white/10 text-white font-black uppercase text-[10px] tracking-widest hover:bg-white/10" 
                    onClick={handleResend}
                    disabled={isResending || !isPolling}
                >
                    {isResending ? <RefreshCw className="animate-spin mr-2" /> : null}
                    {isResending ? 'Relaying...' : 'Resend Neural Link'}
                </Button>
                
                <button 
                    onClick={() => navigate('/login')}
                    className="flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 hover:text-white transition-colors w-full"
                >
                    <ArrowLeft size={14} /> Back to Login
                </button>
            </div>
        </div>
      </Card>
    </div>
  );
};

export default Verification;
