import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Button, BrandLogo } from '../components/ui';
import { Bot, Eye, EyeOff, Loader2, AlertCircle, ShieldCheck, ArrowRight, User, Mail, Lock } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { authService } from '../services/auth';
import { SignupSchema } from '../utils/validation';
import { addNotification } from '../store/slices';
import { log } from '../utils/logger';
import { motion } from 'framer-motion';

const Signup = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: ''
  });

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    log.debug("UI: Signup form submitted");

    const validation = SignupSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      setLoading(false);
      log.warn("UI: Signup form validation failed");
      return;
    }

    try {
      const data = await authService.signUp(validation.data);

      if (data.session) {
        dispatch(addNotification({ message: 'Account provisioned successfully.', type: 'success' }));
        navigate('/app/dashboard');
      } else {
        dispatch(addNotification({ message: 'Registration protocol initiated. Verification required.', type: 'info' }));
        navigate('/verification', { state: { email: formData.email } });
      }
    } catch (err: any) {
      setErrors({ global: err.message });
      dispatch(addNotification({ message: 'Provisioning disrupted: Please check credentials.', type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex relative overflow-hidden">
      {/* Background Decorative Grid */}
      <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
      <div className="absolute top-0 right-0 size-[1000px] bg-primary/10 rounded-full blur-[180px] pointer-events-none -z-10" />

      {/* Left: Branding Column */}
      <div className="hidden lg:flex w-[45%] flex-col items-center justify-center p-24 relative overflow-hidden bg-slate-950/40 backdrop-blur-3xl border-r border-white/5">
         <div className="relative z-10 max-w-lg text-center">
           <div className="size-32 rounded-[3rem] bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-12 shadow-3xl">
             <Bot className="text-primary size-16" />
           </div>
           <h3 className="text-6xl font-[950] text-white mb-10 leading-[0.85] tracking-tighter uppercase">
             Autonomous <br/><span className="text-primary italic">Intelligence.</span>
           </h3>
           <p className="text-slate-400 text-xl font-medium leading-relaxed italic">
             "Join the next generation of hardware engineering teams building hyper-scalable vision substrates."
           </p>
           
           <div className="mt-20 grid grid-cols-2 gap-4">
              <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[2.5rem] text-left">
                 <p className="text-3xl font-[950] text-white tracking-tighter">99.9%</p>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Core Uptime</p>
              </div>
              <div className="p-6 bg-white/[0.02] border border-white/5 rounded-[2.5rem] text-left">
                 <p className="text-3xl font-[950] text-white tracking-tighter">142ms</p>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Edge Latency</p>
              </div>
           </div>
         </div>
      </div>

      {/* Right: Signup Form Column */}
      <div className="flex-1 p-8 lg:p-24 flex flex-col justify-center">
        <div className="max-w-xl mx-auto w-full space-y-12">
          <div>
            <Link to="/" className="inline-block mb-12">
               <BrandLogo size="md" />
            </Link>
            <h2 className="text-5xl font-[950] text-white mb-4 tracking-tighter uppercase leading-none">Provision Node.</h2>
            <p className="text-slate-400 font-medium text-lg">Establish your unique identifier on the VoxAssist grid.</p>
          </div>

          <Card className="p-12 bg-white/[0.02] border-white/10 backdrop-blur-3xl shadow-3xl rounded-[4rem]">
            {errors.global && (
              <div className="p-6 mb-10 bg-error/5 border border-error/10 text-error text-xs font-black uppercase tracking-widest rounded-2xl flex items-center gap-4 animate-in slide-in-from-left-4">
                <AlertCircle size={20} /> {errors.global}
              </div>
            )}

            <form onSubmit={handleSignup} className="space-y-8">
              <div className="group/field">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-2 group-focus-within/field:text-primary transition-colors">Identity Name</label>
                <div className="relative">
                  <User className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/field:text-primary" size={20} />
                  <input 
                    type="text" 
                    value={formData.fullName}
                    onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                    placeholder="Enter your full name" 
                    className={`w-full bg-white/[0.03] border ${errors.fullName ? 'border-error' : 'border-white/5'} rounded-3xl pl-16 pr-6 py-6 text-white focus:border-primary/50 outline-none transition-all font-bold text-base placeholder:text-slate-700 shadow-inner`} 
                  />
                </div>
                {errors.fullName && <p className="text-error text-[10px] mt-3 font-black uppercase tracking-widest ml-2">{errors.fullName}</p>}
              </div>

              <div className="group/field">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-2 group-focus-within/field:text-primary transition-colors">Neural Endpoint</label>
                <div className="relative">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/field:text-primary" size={20} />
                  <input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    placeholder="name@company.ai" 
                    className={`w-full bg-white/[0.03] border ${errors.email ? 'border-error' : 'border-white/5'} rounded-3xl pl-16 pr-6 py-6 text-white focus:border-primary/50 outline-none transition-all font-bold text-base placeholder:text-slate-700 shadow-inner`} 
                  />
                </div>
                {errors.email && <p className="text-error text-[10px] mt-3 font-black uppercase tracking-widest ml-2">{errors.email}</p>}
              </div>

              <div className="group/field">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-2 group-focus-within/field:text-primary transition-colors">Security Hash</label>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/field:text-primary" size={20} />
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="Generate strong password" 
                    className={`w-full bg-white/[0.03] border ${errors.password ? 'border-error' : 'border-white/5'} rounded-3xl pl-16 pr-16 py-6 text-white focus:border-primary/50 outline-none transition-all font-bold text-base placeholder:text-slate-700 shadow-inner`} 
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                {errors.password && <p className="text-error text-[10px] mt-3 font-black uppercase tracking-widest ml-2">{errors.password}</p>}
              </div>

              <Button disabled={loading} className="w-full h-24 rounded-[2.5rem] text-sm font-black uppercase tracking-[0.4em] shadow-2xl shadow-primary/30 bg-primary hover:bg-primary-hover group">
                {loading ? <Loader2 className="animate-spin" /> : (
                  <span className="flex items-center gap-3">
                    Provision Account <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                  </span>
                )}
              </Button>
            </form>
          </Card>

          <p className="text-center text-slate-500 text-xs font-black uppercase tracking-[0.3em]">
            Already provisioned? <Link to="/login" className="text-primary hover:text-white transition-colors">Re-establish Link</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;