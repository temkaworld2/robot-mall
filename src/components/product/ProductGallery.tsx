"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { KeyboardEvent, TouchEvent, useEffect, useRef, useState } from "react";
import Image from "@/components/common/Image";

type ProductGalleryProps = {
  images: string[];
  productName: string;
  labels: {
    gallery: string;
    open: string;
    previous: string;
    next: string;
    close: string;
  };
};

export function ProductGallery({ images, productName, labels }: ProductGalleryProps) {
  const galleryImages = images.length ? images : [""];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const selectPrevious = () => setSelectedIndex((current) => (current - 1 + galleryImages.length) % galleryImages.length);
  const selectNext = () => setSelectedIndex((current) => (current + 1) % galleryImages.length);

  useEffect(() => {
    if (!viewerOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setViewerOpen(false);
      if (event.key === "ArrowLeft" && galleryImages.length > 1) setSelectedIndex((current) => (current - 1 + galleryImages.length) % galleryImages.length);
      if (event.key === "ArrowRight" && galleryImages.length > 1) setSelectedIndex((current) => (current + 1) % galleryImages.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [galleryImages.length, viewerOpen]);

  function onGalleryKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (viewerOpen || galleryImages.length < 2) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectPrevious();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectNext();
    }
  }

  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (touchStartX.current === null || galleryImages.length < 2) return;
    const distance = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(distance) < 45) return;
    if (distance > 0) selectPrevious();
    else selectNext();
  }

  const selectedImage = galleryImages[selectedIndex] ?? galleryImages[0];

  return (
    <div className="min-w-0" onKeyDown={onGalleryKeyDown}>
      <div
        className="group/gallery relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-[var(--product-surface)]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button type="button" onClick={() => setViewerOpen(true)} aria-label={labels.open} className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--cta)]">
          <Image key={selectedImage || "placeholder"} src={selectedImage} fallback="/images/placeholder.png" alt={`${productName} — ${selectedIndex + 1}`} fill priority className="product-gallery-image object-contain p-7 sm:p-10 lg:p-14" sizes="(min-width: 1024px) 58vw, 100vw" />
        </button>

        {galleryImages.length > 1 ? (
          <>
            <button type="button" onClick={selectPrevious} aria-label={labels.previous} className="absolute left-3 top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:text-[var(--cta)] focus-visible:outline-2 focus-visible:outline-[var(--cta)] sm:left-5">
              <ChevronLeft aria-hidden="true" size={20} />
            </button>
            <button type="button" onClick={selectNext} aria-label={labels.next} className="absolute right-3 top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-slate-800 shadow-sm ring-1 ring-slate-200 transition hover:text-[var(--cta)] focus-visible:outline-2 focus-visible:outline-[var(--cta)] sm:right-5">
              <ChevronRight aria-hidden="true" size={20} />
            </button>
            <span className="absolute bottom-4 right-4 z-20 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold tabular-nums text-slate-600 ring-1 ring-slate-200">{selectedIndex + 1} / {galleryImages.length}</span>
          </>
        ) : null}
      </div>

      {galleryImages.length > 1 ? (
        <div className="mt-4" aria-label={labels.gallery}>
          <div className="flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]">
            {galleryImages.map((image, index) => (
              <button key={`${image}-${index}`} type="button" onClick={() => setSelectedIndex(index)} aria-label={`${productName} ${index + 1}`} aria-current={selectedIndex === index ? "true" : undefined} className={`relative size-20 flex-none snap-start overflow-hidden rounded-xl bg-[var(--product-surface)] transition sm:size-24 ${selectedIndex === index ? "ring-2 ring-[var(--cta)] ring-offset-2" : "ring-1 ring-slate-200 hover:ring-[var(--primary)]"}`}>
                <Image src={image} alt="" fill className="object-contain p-2" sizes="96px" />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {viewerOpen ? (
        <div className="fixed inset-0 z-[200] grid place-items-center bg-slate-950/90 p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={labels.gallery}>
          <button type="button" onClick={() => setViewerOpen(false)} aria-label={labels.close} className="absolute right-4 top-4 z-20 grid size-11 place-items-center rounded-full bg-white text-slate-900 transition hover:text-[var(--cta)] focus-visible:outline-2 focus-visible:outline-white sm:right-7 sm:top-7">
            <X aria-hidden="true" size={21} />
          </button>
          <div className="relative h-full max-h-[88vh] w-full max-w-6xl">
            <Image key={`viewer-${selectedImage || "placeholder"}`} src={selectedImage} fallback="/images/placeholder.png" alt={`${productName} — ${selectedIndex + 1}`} fill priority className="product-gallery-image object-contain" sizes="100vw" />
          </div>
          {galleryImages.length > 1 ? (
            <>
              <button type="button" onClick={selectPrevious} aria-label={labels.previous} className="absolute left-3 top-1/2 z-20 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-900 transition hover:text-[var(--cta)] sm:left-7"><ChevronLeft aria-hidden="true" size={22} /></button>
              <button type="button" onClick={selectNext} aria-label={labels.next} className="absolute right-3 top-1/2 z-20 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-900 transition hover:text-[var(--cta)] sm:right-7"><ChevronRight aria-hidden="true" size={22} /></button>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
