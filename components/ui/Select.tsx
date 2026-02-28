import React, { memo } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select: React.FC<{
    options: (string | { value: string; label: string })[];
    value: string;
    onChange: (v: string) => void;
    className?: string
}> = memo(({ options, value, onChange, className = '' }) => {
    return (
        <div className={`relative ${className}`}>
            <select
                aria-label="Select option"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-[10px] font-black uppercase tracking-widest text-slate-700 outline-none appearance-none cursor-pointer focus:ring-4 focus:ring-primary/5 transition-all"
            >
                {options.map((opt) => {
                    const val = typeof opt === 'string' ? opt : opt.value;
                    const label = typeof opt === 'string' ? opt : opt.label;
                    return <option key={val} value={val}>{label}</option>;
                })}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
    );
});
