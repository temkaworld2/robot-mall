"use client";

import { PointerEvent, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "@/components/common/Image";

const slides = [
  { key: "hero-1", image: "/images/new_cover1.png", alt: "ROBOT MALL Black Week promotion" },
  { key: "hero-2", image: "/images/new_cover2.png", alt: "ROBOT MALL iRobot product launch" },
] as const;

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartX = useRef(0);
  const dragCurrentX = useRef(0);

  const goTo = (index: number) => setActive((index + slides.length) % slides.length);
  const next = () => goTo(active + 1);
  const previous = () => goTo(active - 1);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button")) return;
    dragStartX.current = event.clientX;
    dragCurrentX.current = event.clientX;
    setDragOffset(0);
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    dragCurrentX.current = event.clientX;
    setDragOffset(event.clientX - dragStartX.current);
  }

  function handlePointerEnd(event: PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    const delta = dragCurrentX.current - dragStartX.current;
    if (Math.abs(delta) > 60) {
      delta < 0 ? next() : previous();
    }
    setIsDragging(false);
    setDragOffset(0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  useEffect(() => {
    if (hoverPaused || isDragging) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [hoverPaused, isDragging]);

  return (
    <section id="home-hero" data-scroll-section data-scroll-theme="dark" className="home-hero-carousel relative w-full max-w-none overflow-hidden bg-slate-100">
      <div
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onDragStart={(event) => event.preventDefault()}
        className={
          "home-hero-viewport relative h-[100svh] min-h-[520px] w-full max-w-none select-none overflow-hidden bg-slate-100 touch-pan-y md:min-h-[640px] " +
          (isDragging ? "cursor-grabbing" : "cursor-grab")
        }
      >
        {slides.map((slide, index) => {
          const isActive = index === active;
          return (
            <div
              key={slide.key}
              className={
                "home-hero-slide absolute inset-0 flex items-center justify-center bg-slate-100 transition-all duration-700 ease-out " +
                (isActive ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0")
              }
              style={{
                transform: isActive ? `translateX(${dragOffset * 0.18}px)` : undefined,
                transitionDuration: isDragging && isActive ? "0ms" : undefined,
              }}
              aria-hidden={!isActive}
            >
              <Image
                src={slide.image}
                alt=""
                fill
                preload={index === 0}
                loading={index < 2 ? "eager" : "lazy"}
                fetchPriority={index < 2 ? "high" : "auto"}
                draggable={false}
                sizes="100vw"
                className="home-hero-backdrop pointer-events-none scale-110 object-cover opacity-55 blur-2xl saturate-110"
              />
              <div className="home-hero-wash absolute inset-0 bg-white/10" aria-hidden="true" />
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                preload={index === 0}
                loading={index < 2 ? "eager" : "lazy"}
                fetchPriority={index < 2 ? "high" : "auto"}
                draggable={false}
                sizes="100vw"
                className="home-hero-image pointer-events-none object-contain md:object-cover"
              />
            </div>
          );
        })}

        <button
          type="button"
          aria-label="Previous slide"
          onClick={previous}
          className="carousel-chevron-button absolute left-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center md:left-8 md:h-12 md:w-12"
        >
          <ChevronLeft aria-hidden="true" size={28} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={next}
          className="carousel-chevron-button absolute right-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center md:right-8 md:h-12 md:w-12"
        >
          <ChevronRight aria-hidden="true" size={28} strokeWidth={2.2} />
        </button>

        <div className="absolute bottom-4 right-5 z-20 flex gap-2 md:bottom-8 md:right-10">
          {slides.map((slide, index) => (
            <button
              key={slide.key}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              onClick={() => goTo(index)}
              className={
                "h-2 rounded-full transition-all duration-300 " +
                (index === active ? "w-7 bg-slate-950" : "w-2 bg-slate-300 hover:bg-slate-500")
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
