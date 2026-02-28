import React from 'react';
import { Bot } from 'lucide-react';
import HeroVisual from '../HeroVisual';

export const PageLoader: React.FC = () => (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#020617]">
        <HeroVisual />
        <div className="relative">
            <div className="size-24 rounded-[2.5rem] bg-primary/10 flex items-center justify-center animate-pulse">
                <Bot className="text-primary size-12" />
            </div>
            <div className="absolute inset-0 rounded-[2.5rem] border-4 border-primary/10 animate-ping" />
        </div>
        <p className="mt-12 text-[10px] font-black uppercase tracking-[1em] text-primary animate-pulse ml-[1em]">Neural Ingestion</p>
    </div>
);
