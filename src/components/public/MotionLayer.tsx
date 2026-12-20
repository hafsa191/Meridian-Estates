import { useEffect, useRef } from 'react';

export function MotionLayer() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let dotX = -100;
    let dotY = -100;
    let active = false;
    let rafId = 0;

    let lastTiltEl: HTMLElement | null = null;
    let lastMagEl: HTMLElement | null = null;

    const resetTilt = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.transform = '';
    };

    const resetMagnetic = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.transform = '';
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      dotX += (mouseX - dotX) * 0.48;
      dotY += (mouseY - dotY) * 0.48;

      if (active) {
        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
        dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!active) {
        active = true;
        ringX = mouseX;
        ringY = mouseY;
        dotX = mouseX;
        dotY = mouseY;
        ring.classList.add('is-active');
        dot.classList.add('is-active');
      }

      const target = e.target instanceof Element ? e.target : null;
      const isInteractive = Boolean(
        target?.closest('a, button, input, select, textarea, label, [role="button"], [data-tilt]')
      );
      ring.classList.toggle('is-link', isInteractive);

      // 3D Tilt + dynamic cursor spotlight on [data-tilt] cards
      const tiltEl = target?.closest<HTMLElement>('[data-tilt]') ?? null;
      if (lastTiltEl && lastTiltEl !== tiltEl) {
        resetTilt(lastTiltEl);
      }
      lastTiltEl = tiltEl;
      if (tiltEl) {
        const rect = tiltEl.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const relY = (e.clientY - rect.top) / rect.height;
        const rotY = (relX - 0.5) * 7;
        const rotX = (relY - 0.5) * -6;
        tiltEl.style.setProperty('--card-mx', `${Math.round(relX * 100)}%`);
        tiltEl.style.setProperty('--card-my', `${Math.round(relY * 100)}%`);
        tiltEl.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
      }

      // Magnetic pull on [data-magnetic] controls
      const magEl = target?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (lastMagEl && lastMagEl !== magEl) {
        resetMagnetic(lastMagEl);
      }
      lastMagEl = magEl;
      if (magEl) {
        const rect = magEl.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
        magEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }
    };

    const onPointerLeave = () => {
      active = false;
      ring.classList.remove('is-active', 'is-link');
      dot.classList.remove('is-active');
      resetTilt(lastTiltEl);
      resetMagnetic(lastMagEl);
      lastTiltEl = null;
      lastMagEl = null;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      resetTilt(lastTiltEl);
      resetMagnetic(lastMagEl);
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="motion-cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="motion-cursor-dot" aria-hidden="true" />
    </>
  );
}

export function CircuitField() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <path
            className="circuit-base"
            d={`M0 ${140 + i * 115} H${80 + i * 14} l45 -45 h90 l45 45 h75`}
          />
          <path
            className="circuit-trace"
            style={{ animationDelay: `${i * 0.45}s` }}
            d={`M0 ${140 + i * 115} H${80 + i * 14} l45 -45 h90 l45 45 h75`}
          />
          <path
            className="circuit-base"
            d={`M1440 ${100 + i * 115} h-${80 + i * 14} l-45 45 h-90 l-45 -45 h-75`}
          />
          <path
            className="circuit-trace"
            style={{ animationDelay: `${0.3 + i * 0.45}s` }}
            d={`M1440 ${100 + i * 115} h-${80 + i * 14} l-45 45 h-90 l-45 -45 h-75`}
          />
        </g>
      ))}
    </svg>
  );
}
