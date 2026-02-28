import React, { memo } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = memo(({ children, variant = 'primary', size = 'md', className = '', isLoading = false, ...props }) => {
    const variants = {
        primary: "bg-primary hover:bg-primary-hover text-white shadow-[0_20px_50px_-10px_rgba(99,102,241,0.5)] rounded-full",
        secondary: "bg-white/5 backdrop-blur-xl border border-white/10 text-white hover:bg-white/10 rounded-full",
        danger: "bg-error text-white hover:bg-red-600 rounded-full shadow-[0_20px_50px_-10px_rgba(239,68,68,0.4)]",
        ghost: "text-slate-400 hover:text-white rounded-full hover:bg-white/5"
    };

    const sizes = {
        sm: "px-7 py-3 text-[10px]",
        md: "px-10 py-5 text-[11px]",
        lg: "px-14 py-7 text-xs"
    };

    return (
        <button
            className={`font-black uppercase tracking-[0.35em] transition-all duration-500 flex items-center gap-3 justify-center disabled:opacity-30 disabled:cursor-not-allowed active:scale-[0.96] whitespace-nowrap overflow-hidden relative border-none group ${variants[variant]} ${sizes[size]} ${className}`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : children}
            <div className="absolute top-0 -left-[100%] w-[40%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-25deg] group-hover:left-[100%] transition-all duration-1000 ease-in-out pointer-events-none" />
        </button>
    );
});
