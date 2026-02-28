import React from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ImageCarousel: React.FC<{
    images: { url: string; caption?: string }[];
    className?: string;
}> = ({ images, className = '' }) => {
    const [index, setIndex] = React.useState(0);

    const next = () => setIndex((i) => (i + 1) % images.length);
    const prev = () => setIndex((i) => (i - 1 + images.length) % images.length);

    return (
        <div className={`relative group rounded-[3rem] overflow-hidden bg-slate-900 ${className}`}>
            <div className="relative h-[400px] w-full">
                <AnimatePresence mode="wait">
                    <motion.img
                        key={index}
                        src={images[index].url}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 size-full object-cover opacity-60"
                        alt={images[index].caption || "Carousel image"}
                    />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />

                {images[index].caption && (
                    <div className="absolute bottom-10 left-10 right-10 z-10">
                        <motion.p
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-[10px] font-black uppercase tracking-[0.4em] text-primary mb-2"
                        >
                            Neural Visage
                        </motion.p>
                        <motion.h4
                            key={`h4-${index}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-2xl font-[950] text-white uppercase tracking-tighter"
                        >
                            {images[index].caption}
                        </motion.h4>
                    </div>
                )}
            </div>

            <div className="absolute top-1/2 -translate-y-1/2 left-6 right-6 flex justify-between pointer-events-none">
                <button
                    onClick={prev}
                    className="size-14 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all active:scale-90 pointer-events-auto opacity-0 group-hover:opacity-100"
                >
                    <ChevronDown size={20} className="rotate-90" />
                </button>
                <button
                    onClick={next}
                    className="size-14 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all active:scale-90 pointer-events-auto opacity-0 group-hover:opacity-100"
                >
                    <ChevronDown size={20} className="-rotate-90" />
                </button>
            </div>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                {images.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setIndex(i)}
                        className={`h-1 transition-all duration-500 rounded-full ${i === index ? 'w-8 bg-primary shadow-[0_0_10px_rgba(99,102,241,1)]' : 'w-2 bg-white/20'}`}
                    />
                ))}
            </div>
        </div>
    );
};
