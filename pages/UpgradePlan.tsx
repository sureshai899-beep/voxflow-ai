
import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '../components/ui';
import { CheckCircle2, MessageSquare, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store/store';
import { fetchPlans, checkoutPlan } from '../store/slices';

const UpgradePlan = () => {
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly');
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const plans = useSelector((state: RootState) => state.plans);

  useEffect(() => {
    dispatch(fetchPlans());
  }, [dispatch]);

  const handleUpgrade = async (plan: any) => {
    if (!user) {
      navigate('/login');
      return;
    }

    setProcessingId(plan.id);
    setPaymentError(null);

    try {
      // Logic: Execute the specialized payment thunk
      await dispatch(checkoutPlan({
        plan,
        cycle: billing,
        email: user.email
      })).unwrap();

      // On success (or Stripe redirect), handled by gateway
    } catch (err: any) {
      setPaymentError(err || "The payment bridge was disrupted. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto py-6 animate-in fade-in duration-500">
      <div className="text-left">
        <h1 className="text-3xl font-[900] text-slate-900 tracking-tight">Expand Neural Capacity</h1>
        <p className="text-textMuted mt-1 font-medium">Select a subscription tier to increase your inference limits and unlock enterprise gateways.</p>
      </div>

      {paymentError && (
        <div className="bg-error/5 border border-error/20 p-4 rounded-2xl flex items-center gap-3 text-error text-sm font-bold animate-in shake duration-300">
          <AlertCircle size={20} />
          {paymentError}
        </div>
      )}

      <div className="flex justify-center mb-12">
        <div className="inline-flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
          <button
            className={`px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${billing === 'monthly' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            onClick={() => setBilling('monthly')}
          >
            Monthly
          </button>
          <button
            className={`px-10 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${billing === 'yearly' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            onClick={() => setBilling('yearly')}
          >
            Yearly <span className="text-success ml-2">Save 20%</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <Card key={plan.id} className={`p-10 flex flex-col border-2 transition-all duration-300 rounded-[2.5rem] relative ${plan.name === 'Pro' ? 'border-primary shadow-2xl shadow-primary/10' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
            {plan.name === 'Pro' && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                Enterprise Choice
              </div>
            )}
            <h3 className="text-2xl font-black text-slate-900 mb-2">{plan.name}</h3>
            <div className="mb-10 flex items-baseline gap-2">
              <span className="text-5xl font-[900] text-slate-900 tracking-tighter">{plan.price}</span>
              <span className="text-slate-400 font-black text-[10px] uppercase tracking-widest">/ month</span>
            </div>

            <Button
              disabled={processingId !== null}
              className={`mb-10 w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs ${plan.name === 'Pro' ? 'bg-primary hover:bg-primaryHover text-white shadow-xl shadow-primary/20' : 'bg-slate-900 hover:bg-black text-white'}`}
              onClick={() => handleUpgrade(plan)}
            >
              {processingId === plan.id ? <Loader2 className="animate-spin" /> : `Initialize ${plan.name}`}
            </Button>

            <div className="space-y-5 text-sm flex-1">
              {[`${plan.calls} Conversations/mo`, 'Advanced Analytics', 'Unlimited Team Seats', 'Neural Training'].map((feat, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div className="size-6 rounded-full bg-success/10 flex items-center justify-center shrink-0 group-hover:bg-success/20 transition-colors">
                    <CheckCircle2 size={14} className="text-success" />
                  </div>
                  <span className="text-slate-600 font-bold">{feat}</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-10 bg-slate-950 border-none rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
        <div className="absolute inset-0 grid-3d opacity-10 pointer-events-none" />
        <div className="flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
          <div className="text-center md:text-left">
            <p className="text-primary font-black text-[10px] uppercase tracking-[0.3em] mb-4">Scale Strategy</p>
            <h2 className="text-4xl font-[900] text-white tracking-tighter">Bespoke Hardware Tiers</h2>
            <p className="text-slate-400 mt-4 max-w-md font-medium">For high-throughput environments requiring dedicated inference clusters and custom cognitive profiles.</p>
          </div>
          <Button variant="secondary" className="h-16 px-12 rounded-2xl bg-white text-slate-950 font-black uppercase tracking-widest border-none hover:scale-105 transition-transform">
            Consult Architects
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default UpgradePlan;
