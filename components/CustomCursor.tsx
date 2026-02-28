import React, { useEffect, useState } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';

const CustomCursor = () => {
  const [isHovering, setIsHovering] = useState(false);
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  
  const springConfig = { damping: 30, stiffness: 400 };
  const cursorXSpring = useSpring(cursorX, springConfig);
  const cursorYSpring = useSpring(cursorY, springConfig);

  useEffect(() => {
    const moveCursor = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
    };

    const handleOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button') || target.closest('a') || target.closest('.tilt-card')) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mouseover', handleOver);
    return () => {
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mouseover', handleOver);
    };
  }, [cursorX, cursorY]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] hidden lg:block">
      <motion.div
        className="size-2 bg-primary rounded-full absolute -translate-x-1/2 -translate-y-1/2 shadow-[0_0_15px_#6366f1]"
        style={{
          left: cursorXSpring,
          top: cursorYSpring,
          scale: isHovering ? 0 : 1,
        }}
      />
      <motion.div
        className="size-16 border border-white/20 rounded-full absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center backdrop-blur-sm bg-white/5"
        animate={{
          scale: isHovering ? 1.4 : 0.4,
          opacity: isHovering ? 1 : 0,
        }}
        transition={{ type: 'spring', damping: 25 }}
        style={{
          left: cursorXSpring,
          top: cursorYSpring,
        }}
      >
        <div className="size-1.5 bg-primary rounded-full animate-pulse" />
      </motion.div>
    </div>
  );
};

export default CustomCursor;