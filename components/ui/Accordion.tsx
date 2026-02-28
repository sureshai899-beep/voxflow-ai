import React from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Accordion: React.FC<{
    items: { title: string | React.ReactNode; content: React.ReactNode; id: string }[];
    className?: string;
    allowMultiple?: boolean;
}> = ({ items, className = '', allowMultiple = false }) => {
    const [openIds, setOpenIds] = React.useState<string[]>([]);

    const toggleItem = (id: string) => {
        if (allowMultiple) {
            setOpenIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
        } else {
            setOpenIds(prev => prev.includes(id) ? [] : [id]);
        }
    };

    return (
        <div className={`space-y-4 ${className}`}>
            {items.map((item) => {
                const isOpen = openIds.includes(item.id);
                return (
                    <div key={item.id} className="bg-white/5 border border-white/5 rounded-[2rem] overflow-hidden transition-all duration-500 hover:border-white/10">
                        <button
                            onClick={() => toggleItem(item.id)}
                            className="w-full px-8 py-6 flex items-center justify-between text-left group"
                            aria-expanded={isOpen}
                        >
                            <div className="flex-1">{item.title}</div>
                            <ChevronDown
                                size={18}
                                className={`text-slate-500 transition-transform duration-500 ${isOpen ? 'rotate-180 text-primary' : ''}`}
                            />
                        </button>
                        <AnimatePresence>
                            {isOpen && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                    className="overflow-hidden"
                                >
                                    <div className="px-8 pb-8 text-slate-400 text-sm leading-relaxed border-t border-white/5 pt-6">
                                        {item.content}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                );
            })}
        </div>
    );
};
