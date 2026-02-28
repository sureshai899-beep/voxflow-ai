import React from 'react';
import { Bot } from 'lucide-react';
import { Link } from 'react-router-dom';

export const BrandLogo: React.FC<{ size?: 'sm' | 'md' | 'lg', className?: string }> = ({ size = 'md', className = '' }) => {
    const containerSizes = { sm: 'size-9 rounded-xl', md: 'size-14 rounded-[1.75rem]', lg: 'size-20 rounded-[2.5rem]' };
    const textSizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' };

    return (
        <Link to="/" className={`flex items-center gap-4 group ${className}`}>
            <div className={`${containerSizes[size]} bg-primary flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.4)] group-hover:scale-105 transition-all duration-700 relative overflow-hidden`}>
                <div className="absolute inset-0 bg-gradient-to-tr from-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <Bot className="text-white size-1/2 relative z-10" />
            </div>
            <span className={`font-[950] ${textSizes[size]} text-white tracking-tighter uppercase select-none flex flex-col leading-[0.8]`}>
                VoxFlow
                <span className="text-[9px] tracking-[0.5em] text-primary font-black opacity-60 mt-1">AI</span>
            </span>
        </Link>
    );
};
