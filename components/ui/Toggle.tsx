import React from 'react';

export const Toggle: React.FC<{ enabled: boolean; onChange: (v: boolean) => void; disabled?: boolean }> = ({ enabled, onChange, disabled = false }) => (
    <button
        role="switch"
        aria-checked={enabled}
        onClick={() => !disabled && onChange(!enabled)}
        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all duration-500 focus:outline-none focus:ring-2 focus:ring-primary ${enabled ? 'bg-primary' : 'bg-white/10'
            } ${disabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer hover:scale-105'}`}
    >
        <span className={`inline-block size-5 transform rounded-full bg-white transition-all duration-500 shadow-xl ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
);
