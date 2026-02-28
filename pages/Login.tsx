import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Button, BrandLogo } from '../components/ui';
import { Lock, Mail, Eye, EyeOff, Loader2, Bot, AlertCircle, ShieldCheck, ArrowRight } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { authService } from '../services/auth';
import { loginStart, loginFailure, addNotification, setAuth } from '../store/slices';
import { LoginSchema } from '../utils/validation';
import { log } from '../utils/logger';
import { motion } from 'framer-motion';

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    dispatch(loginStart());

    log.debug("UI: Login form submitted");

    const validation = LoginSchema.safeParse(formData);
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      setLoading(false);
      log.warn("UI: Login form validation failed");
      return;
    }

    try {
      const data = await authService.signIn(validation.data);

      if (data.session) {
        dispatch(setAuth({ user: data.user, token: data.session.access_token }));
        dispatch(addNotification({ message: 'Identity verified. Neural bridge established.', type: 'success' }));
        navigate('/app/dashboard');
      }
    } catch (err: any) {
      setErrors({ global: err.message });
      dispatch(loginFailure(err.message));
      dispatch(addNotification({ message: 'Authorization failed: Invalid credentials.', type: 'error' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Grid */}
      <div className="absolute inset-0 grid-3d opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-[800px] bg-primary/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="w-full max-w-xl space-y-10 animate-in fade-in zoom-in duration-700 relative z-10">
        <div className="text-center">
          <Link to="/" className="inline-block mb-10 group">
            <BrandLogo size="lg" className="group-hover:scale-105 transition-transform duration-500" />
          </Link>
          <h2 className="text-5xl font-[950] text-white tracking-tighter uppercase leading-none mb-4">Neural Handshake.</h2>
          <p className="text-slate-400 font-medium text-lg">Initialize authorized session to the command substrate.</p>
        </div>

        <Card className="p-16 bg-white/[0.02] border-white/10 backdrop-blur-3xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] rounded-[4rem] relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

          <form onSubmit={handleLogin} className="space-y-10">
            {errors.global && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="p-6 bg-error/5 border border-error/10 text-error text-xs font-black uppercase tracking-widest rounded-2xl flex items-center gap-4">
                <AlertCircle size={20} /> {errors.global}
              </motion.div>
            )}

            <div className="space-y-8">
              <div className="group/field">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-2 group-focus-within/field:text-primary transition-colors">Access Identifier</label>
                <div className="relative">
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/field:text-primary transition-colors" size={20} />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@company.ai"
                    className={`w-full bg-white/[0.03] border ${errors.email ? 'border-error' : 'border-white/5'} rounded-3xl pl-16 pr-6 py-6 text-white focus:border-primary/50 outline-none transition-all font-bold text-base placeholder:text-slate-700 shadow-inner`}
                  />
                </div>
                {errors.email && <p className="text-error text-[10px] mt-3 font-black uppercase tracking-widest ml-2">{errors.email}</p>}
              </div>

              <div className="group/field">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4 ml-2 group-focus-within/field:text-primary transition-colors">Encryption Key</label>
                <div className="relative">
                  <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within/field:text-primary transition-colors" size={20} />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter access token"
                    className="w-full bg-white/[0.03] border border-white/5 rounded-3xl pl-16 pr-16 py-6 text-white focus:border-primary/50 outline-none transition-all font-bold text-base placeholder:text-slate-700 shadow-inner"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            <Button disabled={loading} className="w-full h-24 rounded-[2.5rem] text-sm font-black uppercase tracking-[0.4em] shadow-2xl shadow-primary/30 bg-primary hover:bg-primary-hover group">
              {loading ? <Loader2 className="animate-spin" /> : (
                <span className="flex items-center gap-3">
                  Establish Connection <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
                </span>
              )}
            </Button>

            <div className="relative py-4 flex items-center gap-6">
              <div className="h-px flex-1 bg-white/5"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-700">Handshake</span>
              <div className="h-px flex-1 bg-white/5"></div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/signup" className="flex-1">
                <Button variant="secondary" className="w-full h-18 rounded-3xl bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10 font-black uppercase text-[10px] tracking-[0.2em]">
                  New Deployment
                </Button>
              </Link>
              <Button variant="ghost" className="flex-1 h-18 rounded-3xl text-slate-600 font-black uppercase text-[10px] tracking-[0.2em]">
                Forgot Token?
              </Button>
            </div>
          </form>
        </Card>

        <div className="flex items-center justify-center gap-10 text-[9px] font-black text-slate-700 uppercase tracking-[0.5em]">
          <div className="flex items-center gap-2"><ShieldCheck size={14} className="text-success" /> End-to-End Secure</div>
          <div>AES-256 Protocol</div>
          <div>Node: US-EAST-1</div>
        </div>
      </div>
    </div>
  );
};

export default Login;