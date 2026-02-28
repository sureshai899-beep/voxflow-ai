import React from 'react';

export const Badge: React.FC<{ children: React.ReactNode; variant?: 'primary' | 'success' | 'warning' | 'error' | 'neutral'; className?: string }> = ({ children, variant = 'neutral', className = '' }) => {
    const styles = {
        primary: 'bg-primary/10 text-primary border-primary/20',
        success: 'bg-success/10 text-success border-success/20',
        warning: 'bg-warning/10 text-warning border-warning/20',
        error: 'bg-error/10 text-error border-error/20',
        neutral: 'bg-white/5 text-slate-400 border-white/10'
    };

    return (
        <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.4em] border backdrop-blur-md ${styles[variant]} ${className}`}>
            {children}
        </span>
    );
};
