import React from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; children: React.ReactNode; className?: string }> = ({ isOpen, onClose, children, className = '' }) => {
    if (!isOpen) return null;
    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6" role="dialog" aria-modal="true">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-slate-950/80 backdrop-blur-2xl" onClick={onClose} aria-label="Close modal background" />
            <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: "spring", damping: 30, stiffness: 400 }}
                className={`relative z-10 glass-card rounded-[3.5rem] ${className}`}
            >
                {children}
            </motion.div>
        </div>,
        document.body
    );
};
