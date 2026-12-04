"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

interface MetaSplashProps {
  imageSrc: string;
  duration?: number;
  onComplete?: () => void;
}

export default function MetaSplash({
  imageSrc,
  duration = 2.6,
  onComplete,
}: MetaSplashProps) {
  const splashRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const splash = splashRef.current;
    const logo = logoRef.current;
    const glow = glowRef.current;

    if (!splash || !logo || !glow ) return;

    const ctx = gsap.context(() => {
      // Initial state
      gsap.set(splash, {
        opacity: 1,
      });

      gsap.set(logo, {
        opacity: 0,
        scale: 0.82,
        y: 10,
        filter: "blur(10px)",
      });

      gsap.set(glow, {
        opacity: 0,
        scale: 0.65,
      });


      const tl = gsap.timeline({
        onComplete,
      });

      // Logo entrance
      tl.to(logo, {
        opacity: 1,
        scale: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.9,
        ease: "power3.out",
      });

      // Ambient glow
      tl.to(
        glow,
        {
          opacity: 0.65,
          scale: 1,
          duration: 1.1,
          ease: "power2.out",
        },
        "-=0.7"
      );

  
      // Gentle breathing
      tl.to(logo, {
        scale: 1.025,
        duration: 0.5,
        ease: "sine.inOut",
      });


    

      // Exit
      tl.to(
        logo,
        {
          opacity: 0,
          scale: 1.035,
          filter: "blur(10px)",
          duration: 1,
          ease: "power2.inOut",
        }
      );

      tl.to(
        glow,
        {
          opacity: 0,
          scale: 1.15,
          duration: 0.65,
          ease: "power2.out",
        },
        "<"
      );

  

      // Fade the whole splash away
      tl.to(splash, {
        opacity: 0,
        duration: 0.4,
        ease: "power2.inOut",
      });
    }, splashRef);

    return () => ctx.revert();
  }, [duration, onComplete]);

  return (
    <div
      ref={splashRef}
      className="fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden bg-[#050505]/0"
    >
      {/* Ambient center light */}
      <div
        ref={glowRef}
        className="pointer-events-none absolute"
        style={{
          width: 420,
          height: 420,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(25,25,555,0.8) 0%, rgba(255,255,255,0.058) 28%, transparent 68%)",
          filter: "blur(30px)",
        }}
      />

      {/* Minimal expanding ring */}
    

      {/* Meta logo */}
      <div className="relative z-10 flex items-center justify-center">
        <img
          ref={logoRef}
          src={imageSrc}
          alt="Meta"
          draggable={false}
          className="w-[180px] select-none sm:w-[220px] md:w-[250px]"
          style={{
            userSelect: "none",
            filter:
              "drop-shadow(0 20px 45px rgba(0,0,0,0.8))",
          }}
        />
      </div>

      {/* Cinematic vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 25%, rgba(0,0,0,0.45) 100%)",
        }}
      />
    </div>
  );
}
