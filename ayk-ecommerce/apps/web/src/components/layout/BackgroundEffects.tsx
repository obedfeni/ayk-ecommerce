import { useEffect, useRef } from 'react';
import { COLORS } from '@/lib/constants';

export function BackgroundEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current, ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let animationId: number;
    let particles = Array.from({ length: 10 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 4 + 2,
      speedY: Math.random() * 0.5 + 0.3,
      opacity: Math.random() * 0.5,
      rotation: Math.random() * Math.PI * 2,
    }));
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p, i) => {
        p.y -= p.speedY; p.rotation += 0.02;
        p.opacity = p.y > canvas.height * 0.8 ? Math.min(p.opacity + 0.02, 0.8) : p.y < 100 ? Math.max(p.opacity - 0.02, 0) : p.opacity;
        if (p.y < -10) particles[i] = { x: Math.random() * canvas.width, y: canvas.height + 10, size: Math.random() * 4 + 2, speedY: Math.random() * 0.5 + 0.3, opacity: 0, rotation: Math.random() * Math.PI * 2 };
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.globalAlpha = p.opacity;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size);
        g.addColorStop(0, COLORS.primaryLight); g.addColorStop(1, COLORS.primary);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      });
      animationId = requestAnimationFrame(animate);
    };
    animate();
    return () => { window.removeEventListener('resize', resize); cancelAnimationFrame(animationId); };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" style={{ opacity: 0.6 }} />
      <div className="fixed top-[-100px] right-[-100px] w-[400px] h-[400px] rounded-full pointer-events-none z-0 animate-pulse" style={{ background: 'radial-gradient(circle, rgba(236,72,153,0.15), transparent)', filter: 'blur(80px)', animationDuration: '6s' }} />
      <div className="fixed bottom-[200px] left-[-80px] w-[300px] h-[300px] rounded-full pointer-events-none z-0 animate-pulse" style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.1), transparent)', filter: 'blur(80px)', animationDuration: '6s', animationDelay: '3s' }} />
    </>
  );
}
