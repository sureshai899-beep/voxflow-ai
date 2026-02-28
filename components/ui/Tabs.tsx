import React from 'react';

export const Tabs: React.FC<{ tabs: string[]; activeTab: string; onChange: (tab: string) => void }> = ({ tabs, activeTab, onChange }) => (
    <div className="flex gap-1.5 bg-white/5 p-1.5 rounded-full w-fit border border-white/5 shadow-2xl backdrop-blur-xl">
        {tabs.map(tab => (
            <button
                key={tab}
                onClick={() => onChange(tab)}
                className={`px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeTab === tab ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
                    }`}
            >
                {tab}
            </button>
        ))}
    </div>
);
