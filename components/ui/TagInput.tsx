import React, { memo } from 'react';
import { X, Plus } from 'lucide-react';

export const TagInput: React.FC<{
    tags: string[];
    onAdd: (tag: string) => void;
    onRemove: (tag: string) => void;
    placeholder?: string
}> = memo(({ tags, onAdd, onRemove, placeholder = "Add tag..." }) => {
    const [input, setInput] = React.useState('');

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && input.trim()) {
            e.preventDefault();
            if (!tags.includes(input.trim())) {
                onAdd(input.trim());
            }
            setInput('');
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                    <span key={tag} className="bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border border-primary/10 flex items-center gap-2 animate-in zoom-in duration-200">
                        {tag}
                        <button onClick={() => onRemove(tag)} className="hover:text-error transition-colors">
                            <X size={12} />
                        </button>
                    </span>
                ))}
            </div>
            <div className="relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[10px] font-black uppercase tracking-widest text-slate-900 outline-none focus:border-primary transition-all placeholder:text-slate-400"
                />
                <Plus size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
        </div>
    );
});
