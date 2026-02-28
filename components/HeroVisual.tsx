
import React, { useRef, useEffect } from 'react';

const HeroVisual: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width: number, height: number;
    let particles: Particle[] = [];
    let mouse = { x: -1000, y: -1000 };

    class Particle {
      x: number; y: number; z: number;
      size: number;
      vx: number; vy: number;
      color: string;
      life: number;
      pulse: number;

      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * window.innerWidth;
        this.y = Math.random() * window.innerHeight;
        this.z = Math.random() * 2 + 0.5;
        this.size = Math.random() * 2 + 1;
        this.vx = (Math.random() - 0.5) * 0.15;
        this.vy = (Math.random() - 0.5) * 0.15;
        this.life = Math.random() * Math.PI * 2;
        this.pulse = Math.random();
        this.color = Math.random() > 0.6 ? '#6366f1' : '#2dd4bf';
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life += 0.01;
        this.pulse += 0.02;

        // Subtle Magnetic Interaction
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 400) {
          const force = (400 - dist) / 400;
          this.vx += dx * force * 0.0005;
          this.vy += dy * force * 0.0005;
        }

        // Friction to prevent runaway particles
        this.vx *= 0.99;
        this.vy *= 0.99;

        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
      }

      draw() {
        if (!ctx) return;
        const opacity = (Math.sin(this.life) * 0.3 + 0.4) / this.z;
        const glow = Math.sin(this.pulse) * 5;
        
        // Fix: Ensure radius is non-negative to avoid IndexSizeError
        const radius = Math.max(0, (this.size / this.z) + (glow * 0.1));
        
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.globalAlpha = opacity;
        ctx.fill();
      }
    }

    const init = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      particles = Array.from({ length: 120 }, () => new Particle());
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Background base
      ctx.fillStyle = 'rgba(2, 6, 23, 1)';
      ctx.fillRect(0, 0, width, height);

      // Draw Filaments first (neural mesh)
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i];
          const p2 = particles[j];
          const d = Math.sqrt((p1.x - p2.x)**2 + (p1.y - p2.y)**2);
          
          if (d < 150) {
            const filamentAlpha = (1 - d / 150) * 0.12;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = p1.color;
            ctx.globalAlpha = filamentAlpha;
            ctx.stroke();

            // Data Pulse along filament
            if (Math.random() > 0.998) {
               ctx.beginPath();
               ctx.arc(p1.x, p1.y, 2, 0, Math.PI * 2);
               ctx.fillStyle = '#fff';
               ctx.globalAlpha = 0.5;
               ctx.fill();
            }
          }
        }
      }

      // Draw Particles on top
      particles.forEach(p => {
        p.update();
        p.draw();
      });

      requestAnimationFrame(animate);
    };

    window.addEventListener('resize', init);
    window.addEventListener('mousemove', e => { mouse = { x: e.clientX, y: e.clientY }});
    
    init();
    animate();
    return () => window.removeEventListener('resize', init);
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
};

export default HeroVisual;
