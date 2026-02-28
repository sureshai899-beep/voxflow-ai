import React from 'react';
import { motion } from 'framer-motion';

const NeuroScanner = () => {
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
      <div className="relative size-[800px] flex items-center justify-center opacity-30">

        {/* Main Rotating Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 border border-primary/20 rounded-full border-dashed border-[1px]"
        />

        {/* Counter Rotating Ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="absolute inset-10 border border-accent/20 rounded-full border-dashed border-[2px]"
        />

        {/* Pulsing Core Glow */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.3, 0.1]
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute size-96 bg-primary rounded-full blur-[120px]"
        />

        {/* Scanning Beam */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="absolute w-[2px] h-[400px] bg-gradient-to-t from-primary/60 to-transparent origin-bottom bottom-1/2"
        />

        {/* Floating Data Points */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute size-1 bg-primary rounded-full shadow-[0_0_10px_#6366f1]"
            animate={{
              x: [Math.cos(i) * 300, Math.cos(i) * 320, Math.cos(i) * 300],
              y: [Math.sin(i) * 300, Math.sin(i) * 320, Math.sin(i) * 300],
              opacity: [0.2, 0.8, 0.2]
            }}
            transition={{
              duration: 2 + i,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}

        {/* Oscillating Frequency Ring */}
        <svg className="absolute size-full opacity-40" viewBox="0 0 100 100">
          <motion.circle
            cx="50" cy="50" r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.1"
            className="text-primary"
            animate={{
              strokeDasharray: ["1, 5", "10, 2", "1, 5"],
              rotate: [0, 180, 360]
            }}
            transition={{ duration: 15, repeat: Infinity }}
          />
        </svg>

      </div>
    </div>
  );
};

export default NeuroScanner;