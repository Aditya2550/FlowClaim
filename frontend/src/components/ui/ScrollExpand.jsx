import React, { useCallback, useEffect, useRef } from 'react';
import { Maximize2 } from 'lucide-react';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

export default function ScrollExpand({
  src = '',
  mediaType = 'image',
  poster = '',
  alt = '',
  title = '',
  scrollHint = '',
  startWidth = 42,
  startHeight = 58,
  startRadius = 24,
  endRadius = 0,
  mediaZoom = 1.35,
  scrollDistance = 1.15,
  holdDistance = 0.18,
  smoothing = 0.1,
  overlayScrim = 0.45,
  useWindowScroll = true,
  enabled = true,
  children,
  className = '',
  style,
  ...rest
}) {
  const rootRef = useRef(null);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const mediaRef = useRef(null);
  const chromeRef = useRef(null);
  const titleRef = useRef(null);
  const overlayRef = useRef(null);
  const scrimRef = useRef(null);
  const hintRef = useRef(null);
  const lastProgressRef = useRef(0);

  const propsRef = useRef({});
  propsRef.current = {
    startWidth,
    startHeight,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    useWindowScroll,
    enabled,
    mediaType,
  };

  const applyProgress = useCallback((p) => {
    lastProgressRef.current = p;
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;
    const c = propsRef.current;

    const e = smoothstep(0, 1, p);
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;

    const startW = isMobile ? Math.max(c.startWidth, 90) : c.startWidth;
    const startH = isMobile ? Math.max(c.startHeight, 60) : c.startHeight;

    const w = startW + (100 - startW) * e;
    const h = startH + (100 - startH) * e;
    const ix = Math.max(0, (100 - w) / 2);
    const iy = Math.max(0, (100 - h) / 2);
    const r = c.startRadius + (c.endRadius - c.startRadius) * e;
    frame.style.clipPath = `inset(${iy.toFixed(2)}% ${ix.toFixed(2)}% ${iy.toFixed(2)}% ${ix.toFixed(2)}% round ${r}px)`;

    media.style.transform = `scale(${c.mediaZoom + (1 - c.mediaZoom) * e})`;

    // Fade out browser window chrome as frame expands full-bleed so it never collides with sticky navbar
    if (chromeRef.current) {
      const chromeOut = smoothstep(0.45, 0.85, p);
      chromeRef.current.style.opacity = `${1 - chromeOut}`;
    }

    // Only scrub video on desktop; mobile autoplays smoothly without scroll-jank
    if (!isMobile && c.mediaType === 'video' && media.duration && !isNaN(media.duration)) {
      const targetTime = p * media.duration;
      if (Math.abs(media.currentTime - targetTime) > 0.03) {
        media.currentTime = targetTime;
      }
    }

    if (scrimRef.current) scrimRef.current.style.opacity = `${c.overlayScrim * e}`;

    if (titleRef.current) {
      const out = smoothstep(0.35, 0.78, p);
      titleRef.current.style.opacity = `${1 - out}`;
      titleRef.current.style.transform = `translate3d(0, ${-24 * out}px, 0) scale(${1 + 0.05 * out})`;
    }

    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, p);
      hintRef.current.style.opacity = `${1 - gone}`;
      hintRef.current.style.transform = `translate3d(0, ${8 * gone}px, 0)`;
    }

    if (overlayRef.current) {
      const inn = smoothstep(0.62, 0.96, p);
      overlayRef.current.style.opacity = `${inn}`;
      overlayRef.current.style.transform = `translate3d(0, ${16 * (1 - inn)}px, 0)`;
      overlayRef.current.style.pointerEvents = inn > 0.5 ? 'auto' : 'none';
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let running = false;

    const measure = () => {
      const c = propsRef.current;
      const isMobile = window.innerWidth < 640;
      stageH = c.useWindowScroll ? window.innerHeight : root.clientHeight;
      if (stageH <= 0) return;

      const effectiveScrollDist = isMobile ? Math.min(c.scrollDistance, 0.65) : c.scrollDistance;
      const effectiveHoldDist = isMobile ? Math.min(c.holdDistance, 0.1) : c.holdDistance;

      stage.style.height = `${stageH}px`;
      track.style.height = `${stageH * (1 + Math.max(0, effectiveScrollDist) + Math.max(0, effectiveHoldDist))}px`;

      const w = root.clientWidth || stageH;
      stage.style.setProperty('--se-title-size', `${clamp(w * 0.075, 20, 84)}px`);

      if (c.mediaType === 'video' && mediaRef.current) {
        if (isMobile) {
          mediaRef.current.play().catch(() => {});
        } else {
          mediaRef.current.pause();
        }
      }
    };

    const readProgress = () => {
      const c = propsRef.current;
      if (!c.enabled || reduceMotion) return 1;
      const isMobile = window.innerWidth < 640;
      const effectiveScrollDist = isMobile ? Math.min(c.scrollDistance, 0.65) : c.scrollDistance;
      const span = stageH * Math.max(0.01, effectiveScrollDist);
      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top;
        return clamp(-top / span, 0, 1);
      }
      return clamp(root.scrollTop / span, 0, 1);
    };

    const tick = () => {
      const c = propsRef.current;
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * c.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;
      running = true;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (propsRef.current.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      kick();
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    const scroller = useWindowScroll ? window : root;
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(root);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, [applyProgress, useWindowScroll]);

  const media =
    mediaType === 'video' ? (
      <video
        ref={mediaRef}
        className="w-full h-full object-cover object-top sm:object-center origin-center select-none [will-change:transform]"
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={alt}
        onLoadedMetadata={() => {
          if (mediaRef.current && mediaRef.current.duration) {
            applyProgress(lastProgressRef.current || 0);
          }
        }}
      />
    ) : (
      <img
        ref={mediaRef}
        className="w-full h-full object-cover object-top sm:object-center origin-center select-none [will-change:transform]"
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        onError={(e) => {
          if (!e.currentTarget.src.includes('ocr-receipt-scanner.png')) {
            e.currentTarget.src = '/assets/screenshots/ocr-receipt-scanner.png';
          }
        }}
      />
    );

  return (
    <div
      ref={rootRef}
      className={`relative w-full h-full ${useWindowScroll ? '' : 'overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div ref={trackRef} className="relative w-full">
        <div ref={stageRef} className="sticky top-0 w-full overflow-hidden flex items-center justify-center [--se-title-size:4rem]">
          <div
            ref={frameRef}
            className="absolute inset-0 [will-change:clip-path] shadow-2xl"
          >
            {/* MAC BROWSER WINDOW CHROME HEADER (fades out before colliding with sticky nav) */}
            <div
              ref={chromeRef}
              className="absolute top-0 inset-x-0 h-9 sm:h-10 px-3 sm:px-4 z-30 flex items-center justify-between pointer-events-none backdrop-blur-md border-b transition-colors bg-white/95 border-[#E2DAD0] text-forest-900"
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#FF5F56] inline-block shadow-xs" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#FFBD2E] inline-block shadow-xs" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#27C93F] inline-block shadow-xs" />
              </div>
              <div className="hidden sm:block px-3.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide border shadow-xs bg-[#F7F4EF] border-[#E2DAD0] text-forest-800">
                flowclaim.app/employee/expenses
              </div>
              <div className="w-6 sm:w-12" />
            </div>

            <div className="absolute inset-0 overflow-hidden flex items-center justify-center">
              {media}
            </div>

            <div
              ref={scrimRef}
              className="absolute inset-0 opacity-0 pointer-events-none transition-colors bg-[linear-gradient(to_top,rgba(247,244,239,0.92),rgba(247,244,239,0.35)_45%,rgba(247,244,239,0.55))]"
            />
            {children ? (
              <div
                ref={overlayRef}
                className="absolute inset-0 flex flex-col items-center justify-center text-center p-[6%] pt-20 opacity-0 pointer-events-none [will-change:opacity,transform]"
              >
                {children}
              </div>
            ) : null}
          </div>
          {title ? (
            <div
              ref={titleRef}
              className="absolute inset-0 flex items-center justify-center m-0 px-6 text-center pointer-events-none z-20 [will-change:opacity,transform]"
            >
              <div className="px-5 py-2.5 rounded-full backdrop-blur-xl border shadow-xl flex items-center gap-2.5 font-manrope font-extrabold text-sm sm:text-base tracking-tight transition-all duration-300 bg-white/95 border-[#E2DAD0] text-forest-950 shadow-forest-900/10">
                <Maximize2 className="w-4 h-4 text-forest-700 stroke-[2.2]" />
                <span>{title}</span>
              </div>
            </div>
          ) : null}
          {scrollHint ? (
            <div
              ref={hintRef}
              className="absolute inset-x-0 bottom-6 flex justify-center pointer-events-none z-20 [will-change:opacity,transform]"
            >
              <div className="px-3.5 py-1.5 rounded-full backdrop-blur-md border text-xs font-semibold tracking-wider flex items-center gap-1.5 shadow-sm bg-white/90 border-[#E2DAD0] text-forest-800">
                <span aria-hidden="true">↓</span>
                <span>{scrollHint}</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
