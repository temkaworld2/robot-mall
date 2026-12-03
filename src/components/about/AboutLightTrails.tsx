"use client";

import { useEffect, useRef } from "react";

export default function AboutLightTrails() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const hero = layer?.parentElement;

    if (!layer || !hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let position = { x: 0, y: 0 };

    const updatePosition = () => {
      layer.style.setProperty("--trail-parallax-x", `${position.x}px`);
      layer.style.setProperty("--trail-parallax-y", `${position.y}px`);
      frame = 0;
    };

    const handlePointerMove = (event: PointerEvent) => {
      const bounds = hero.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 14;
      const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 10;
      position = { x, y };

      if (!frame) frame = window.requestAnimationFrame(updatePosition);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={layerRef} className="about-light-trails" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="none" focusable="false">
        <g className="about-trail-motion about-trail-motion-a">
          <path className="about-light-trail about-light-trail-primary" d="M1800 110C1510 250 1380 70 1110 170S670 470 390 330-10 160-260 300" />
          <path className="about-light-trail about-light-trail-soft" d="M1760 195c-285 85-395-60-650 40S715 385 460 275-40 145-250 245" />
        </g>
        <g className="about-trail-motion about-trail-motion-b">
          <path className="about-light-trail about-light-trail-ice" d="M1810 335c-255-105-480 145-725 45S750 105 480 260-5 505-260 380" />
          <path className="about-light-trail about-light-trail-primary" d="M1800 425c-290-80-405 130-690 55S765 245 515 405 20 655-250 530" />
        </g>
        <g className="about-trail-motion about-trail-motion-c">
          <path className="about-light-trail about-light-trail-soft" d="M1780 555c-250 145-475-20-700 105S760 885 470 705-25 500-270 650" />
          <path className="about-light-trail about-light-trail-ice" d="M1800 650c-280 90-450-60-700 65S750 920 490 800-20 620-260 735" />
        </g>
        <g className="about-trail-motion about-trail-motion-d">
          <path className="about-light-trail about-light-trail-primary" d="M1800 760c-260-125-445 25-695-60S750 500 475 650 5 920-255 830" />
          <path className="about-light-trail about-light-trail-soft" d="M1770 835c-245-75-420 55-665-20S775 620 500 760 0 1030-255 935" />
        </g>
      </svg>
    </div>
  );
}
