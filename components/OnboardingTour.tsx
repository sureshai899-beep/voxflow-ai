
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button, Card } from './ui';
import { ChevronRight, ChevronLeft, X, Bot, Sparkles } from 'lucide-react';

interface Step {
  targetId: string;
  title: string;
  description: string;
  position: 'top' | 'bottom' | 'left' | 'right';
}

const steps: Step[] = [
  {
    targetId: 'nav-dashboard',
    title: 'Your Command Center',
    description: 'Welcome to VoxAssist! This dashboard gives you a bird\'s-eye view of your entire AI support infrastructure.',
    position: 'right'
  },
  {
    targetId: 'tour-metrics',
    title: 'Real-time Intelligence',
    description: 'Monitor lead capture, ticket resolution, and system health in real-time. Our neural engine syncs data across every node.',
    position: 'bottom'
  },
  {
    targetId: 'tour-voice-agent',
    title: 'AI Agent Deployment',
    description: 'Launch hyper-realistic voice agents instantly. Test your configurations directly from the console.',
    position: 'bottom'
  },
  {
    targetId: 'nav-scripts',
    title: 'Script Architecture',
    description: 'Design non-linear conversational flows on our neural canvas. Direct customer intent with zero code required.',
    position: 'right'
  }
];

export const OnboardingTour = ({ onComplete }: { onComplete: () => void }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  const updateSpotlight = useCallback(() => {
    const element = document.getElementById(steps[currentStep].targetId);
    if (element) {
      setRect(element.getBoundingClientRect());
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentStep]);

  useEffect(() => {
    updateSpotlight();
    window.addEventListener('resize', updateSpotlight);
    return () => window.removeEventListener('resize', updateSpotlight);
  }, [updateSpotlight]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (!rect) return null;

  const step = steps[currentStep];

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Background with spotlight cutout */}
      <svg className="absolute inset-0 w-full h-full pointer-events-auto">
        <defs>
          <mask id="spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            <rect 
              x={rect.left - 8} 
              y={rect.top - 8} 
              width={rect.width + 16} 
              height={rect.height + 16} 
              rx="12" 
              fill="black" 
            />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="rgba(0,0,0,0.7)" mask="url(#spotlight-mask)" />
      </svg>

      {/* Instruction Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ 
            opacity: 1, 
            y: 0, 
            scale: 1,
            top: step.position === 'bottom' ? rect.bottom + 24 : step.position === 'top' ? rect.top - 200 : rect.top,
            left: step.position === 'right' ? rect.right + 24 : step.position === 'left' ? rect.left - 340 : rect.left,
          }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="absolute pointer-events-auto w-80 z-50"
        >
          <Card className="p-6 bg-white border-none shadow-[0_20px_50px_rgba(0,0,0,0.2)] rounded-[2rem] overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent" />
            
            <div className="flex justify-between items-start mb-4">
              <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <Bot size={20} />
              </div>
              <button onClick={onComplete} className="text-slate-400 hover:text-slate-900 transition-colors">
                <X size={18} />
              </button>
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2 tracking-tight">
              {step.title} <Sparkles size={14} className="text-warning animate-pulse" />
            </h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-6 font-medium">
              {step.description}
            </p>

            <div className="flex justify-between items-center">
              <div className="flex gap-1">
                {steps.map((_, i) => (
                  <div key={i} className={`h-1 rounded-full transition-all ${i === currentStep ? 'w-4 bg-primary' : 'w-1 bg-slate-200'}`} />
                ))}
              </div>
              <div className="flex gap-2">
                {currentStep > 0 && (
                  <Button variant="secondary" size="sm" onClick={handlePrev} className="size-10 p-0 rounded-xl border-slate-200">
                    <ChevronLeft size={18} />
                  </Button>
                )}
                <Button size="sm" onClick={handleNext} className="h-10 px-4 rounded-xl gap-2 font-black uppercase text-[10px] tracking-widest">
                  {currentStep === steps.length - 1 ? 'Get Started' : 'Next'} <ChevronRight size={14} />
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
