import React from 'react';
import { motion } from 'framer-motion';

export const ProgressBar: React.FC<{ value: number; color?: string; className?: string }> = ({ value, color = "bg-primary", className = "" }) => (
    <div className={`w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/5 shadow-inner ${className}`}>
        <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            className={`h-full ${color} shadow-[0_0_15px_rgba(99,102,241,0.6)]`}
        />
    </div>
);
