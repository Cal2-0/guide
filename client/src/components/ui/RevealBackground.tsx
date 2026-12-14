import { useRef, useEffect, ReactNode } from "react";

const BG_IMAGE_1 = "/lyra-rock-0.webp";
const BG_IMAGE_2 = "/lyra-rock-1.webp";
const SPOTLIGHT_R = 260;

export function RevealBackground({ children }: { children: ReactNode }) {

  const revealRef = useRef<HTMLDivElement>(null);

  // Smoothed mouse tracking — all done in rAF, no React state needed
  const mouse = useRef({ x: -999, y: -999 });
  const smooth = useRef({ x: -999, y: -999 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const div = revealRef.current;
    if (!div || !matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const loop = () => {
      smooth.current.x += (mouse.current.x - smooth.current.x) * 0.1;
      smooth.current.y += (mouse.current.y - smooth.current.y) * 0.1;

      const x = smooth.current.x;
      const y = smooth.current.y;

      div.style.maskImage = `radial-gradient(circle ${SPOTLIGHT_R}px at ${x}px ${y}px, black 40%, #000c 60%, #0006 75%, #0002 88%, transparent)`;
      rafRef.current = Math.hypot(mouse.current.x-x,mouse.current.y-y)>0.4 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e:MouseEvent) => {
      mouse.current = {x:e.clientX,y:e.clientY};
      if (!rafRef.current) rafRef.current=requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove",onMove);
    return () => {
      window.removeEventListener("mousemove",onMove);
      cancelAnimationFrame(rafRef.current);
      rafRef.current=0;
    };
  }, []);

  return (
    <div className="relative min-h-screen text-white">
      {/* Background Layer 1 */}
      <div
        className="fixed inset-0 bg-center bg-cover bg-no-repeat z-0 hero-zoom pointer-events-none"
        style={{ backgroundImage: `url(${BG_IMAGE_1})` }}
      />
      
      {/* Background Reveal Layer 2 */}
      <div
        ref={revealRef}
        className="fixed inset-0 bg-center bg-cover bg-no-repeat z-0 pointer-events-none brightness-110 contrast-125"
        style={{ maskImage:"linear-gradient(transparent,transparent)",backgroundImage: `url(${BG_IMAGE_2})` }}
      />

      {/* Overlay on top of BOTH images to ensure white text is always readable */}
      <div className="fixed inset-0 bg-black/40 lyra-veil pointer-events-none z-0" />

      {/* Main Content */}
      <div className="relative z-10 w-full min-h-screen flex flex-col">
        {children}
      </div>
    </div>
  );
}
