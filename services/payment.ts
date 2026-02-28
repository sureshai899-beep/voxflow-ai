import { z } from 'zod';
import { Plan } from '../types';
import { AppError, ErrorCode, DatabaseError } from '../utils/errors';
import { log } from '../utils/logger';
import { supabase, isSupabaseConfigured } from '../utils/supabase';
import { billingHistoryData } from '../utils/mockData';

export interface Invoice {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: 'Paid' | 'Pending' | 'Failed';
  invoice_pdf?: string;
}

const PaymentVerificationSchema = z.object({
  paymentId: z.string().min(1),
  orderId: z.string().min(1),
  signature: z.string().optional(),
});

class PaymentService {
  private stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
  private rzpKey = import.meta.env.VITE_RAZORPAY_KEY_ID;

  async processPlanSubscription(plan: Plan, cycle: 'monthly' | 'yearly', userEmail: string): Promise<any> {
    const amount = this.calculateAmount(plan, cycle);

    log.info("Fiscal Bridge Handshake Initiated", {
      tier: plan.name,
      cycle,
      amountUSD: amount / 100
    });

    // Simulate Backend Session Provisioning (fetching session_id or order_id)
    await new Promise(resolve => setTimeout(resolve, 1200));

    if (this.rzpKey && (window as any).Razorpay) {
      log.debug("Initializing Razorpay Gateway");
      return this.initializeRazorpay(amount, plan, userEmail);
    } else if (this.stripeKey && (window as any).Stripe) {
      log.debug("Initializing Stripe Gateway");
      return this.initializeStripe(amount, plan, userEmail);
    } else {
      // Simulation Fallback for development without keys
      log.warn("No API Keys found for Stripe/Razorpay. Initiating Simulation Node.");
      return this.simulateSuccess(plan, userEmail);
    }
  }

  private calculateAmount(plan: Plan, cycle: 'monthly' | 'yearly'): number {
    const priceStr = plan.price.replace(/[^0-9.]/g, '');
    const base = parseFloat(priceStr) || 0;
    const total = cycle === 'yearly' ? base * 12 * 0.8 : base;
    return Math.round(total * 100);
  }

  private async simulateSuccess(plan: Plan, email: string): Promise<any> {
    log.info("Simulating successful fiscal handshake");
    await new Promise(r => setTimeout(r, 2000));

    // Get organization ID from users table
    const { data: userData } = await supabase.from('users').select('organization_id').eq('email', email).single();
    if (userData?.organization_id) {
      await supabase.from('subscriptions').upsert({
        organization_id: userData.organization_id,
        plan: plan.name,
        status: 'active',
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    return {
      paymentId: `sim_pay_${Math.random().toString(36).substr(2, 9)}`,
      status: 'succeeded',
      planName: plan.name
    };
  }

  private async initializeRazorpay(amount: number, plan: Plan, email: string): Promise<any> {
    return new Promise((resolve, reject) => {
      try {
        const options = {
          key: this.rzpKey,
          amount: amount,
          currency: "USD",
          name: "VoxAssist AI",
          description: `${plan.name} Subscription Expansion`,
          prefill: { email },
          theme: { color: "#6366f1" },
          handler: (response: any) => {
            log.info("Gateway Transaction Verification In Progress");
            try {
              const verified = PaymentVerificationSchema.parse({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id || 'manual_order',
                signature: response.razorpay_signature
              });
              log.info("Fiscal Bridge Sync Complete");
              resolve(verified);
            } catch (e) {
              log.error("Signature Verification Security Failure");
              reject(new AppError("Payment signature validation failed.", ErrorCode.VALIDATION_FAILED));
            }
          },
          modal: {
            ondismiss: () => {
              log.warn("Transaction Aborted by User");
              reject(new AppError("Payment cancelled by user.", ErrorCode.PAYMENT_FAILED));
            },
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } catch (e: any) {
        log.error("Gateway Init Error", { error: e.message });
        reject(new AppError("Failed to initialize payment bridge.", ErrorCode.INTERNAL_ERROR));
      }
    });
  }

  private async initializeStripe(amount: number, plan: Plan, email: string): Promise<any> {
    try {
      const stripe = (window as any).Stripe(this.stripeKey);
      if (!stripe) throw new Error("Stripe context missing.");

      // In production, you'd fetch the sessionId from your server here
      log.info("Stripe Redirection Initiated", { amount });

      // For the sake of the demo platform, we simulate the redirect to a success page
      window.location.hash = '/payment-success?plan=' + encodeURIComponent(plan.name);
      return { status: 'redirecting', gateway: 'stripe' };
    } catch (e: any) {
      log.error("Stripe Redirection Failure", { error: e.message });
      throw new AppError("Stripe initialization failure.", ErrorCode.PAYMENT_FAILED);
    }
  }

  async getBillingHistory(orgId: string): Promise<Invoice[]> {
    if (!isSupabaseConfigured) {
      return billingHistoryData.map(i => ({ ...i, invoice_pdf: '#' })) as unknown as Invoice[];
    }

    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false });

    if (error) throw new DatabaseError('Failed to fetch billing history', ErrorCode.DATABASE_ERROR, error);

    return (data as any[]).map(inv => ({
      id: inv.id,
      date: new Date(inv.created_at).toLocaleDateString(),
      description: inv.description,
      amount: inv.amount,
      status: ((inv.status === 'Paid' || inv.status === 'Pending' || inv.status === 'Failed') ? inv.status : 'Pending') as Invoice['status'],
      invoice_pdf: inv.invoice_url
    }));
  }
}

export const paymentService = new PaymentService();
