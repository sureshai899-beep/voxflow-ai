import React, { memo } from 'react';

export const Card: React.FC<{ children?: React.ReactNode; className?: string; onClick?: (e: React.MouseEvent) => void; role?: string; 'aria-label'?: string }> = memo(({ children, className = '', onClick, role = "region", ...props }) => (
    <div
        onClick={onClick}
        className={`bg-white/[0.03] backdrop-blur-2xl border border-white/5 rounded-[3rem] shadow-3xl transition-all duration-700 overflow-hidden relative group ${className} ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''}`}
        role={onClick ? 'button' : role}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={(e) => onClick && e.key === 'Enter' && onClick(e as any)}
        aria-label={props['aria-label']}
    >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
        {children}
    </div>
));
