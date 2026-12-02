"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Maximize2 } from "lucide-react";
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { gsap } from "@/components/motion/gsap";
import type { GalleryPhoto } from "@/data/property/gallery";
import { GalleryLightbox } from "./gallery-lightbox";
import styles from "./room-detail.module.css";

const stageSizes = "(max-width: 740px) 95vw, (max-width: 1100px) 85vw, 92vw";

export function RoomDetailGallery({ photos, mask, children }: { photos: readonly GalleryPhoto[]; mask: string; children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const shell = useRef<HTMLElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const photo = photos[active];
  const multiple = photos.length > 1;

  useLayoutEffect(() => {
    const root = shell.current;
    if (!root) return;
    const motion = gsap.matchMedia(root);

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const frame = root.querySelector("[data-room-reveal]");
      const image = root.querySelector("[data-room-parallax]");
      if (frame) gsap.from(frame, {
        clipPath: "inset(0% 0% 8% 0%)",
        duration: 0.84,
        ease: "power3.out",
        clearProps: "clipPath",
      });
      if (frame && image) gsap.fromTo(image, { yPercent: -1.25 }, {
        yPercent: 1.25,
        ease: "none",
        scrollTrigger: { trigger: frame, start: "top top", end: "bottom top", scrub: true },
      });
    });

    return () => motion.revert();
  }, []);

  function step(direction: number) {
    setActive((index) => (index + direction + photos.length) % photos.length);
  }

  function key(event: KeyboardEvent<HTMLElement>, fromThumbnail = false) {
    if (!multiple) return;
    const index = event.key === "Home" ? 0
      : event.key === "End" ? photos.length - 1
      : event.key === "ArrowLeft" ? (active + photos.length - 1) % photos.length
      : event.key === "ArrowRight" ? (active + 1) % photos.length
      : null;
    if (index === null) return;
    event.preventDefault();
    setActive(index);
    if (fromThumbnail) thumbs.current[index]?.focus();
  }

  function beginSwipe(event: PointerEvent<HTMLElement>) {
    if (!multiple || event.pointerType === "mouse" || !event.isPrimary) return;
    if (event.target instanceof Element && event.target.closest("button")) return;
    swipe.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
  }

  function endSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipe.current;
    if (start?.id !== event.pointerId) return;
    swipe.current = null;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.4) step(dx < 0 ? 1 : -1);
  }

  function crop(photo: GalleryPhoto): CSSProperties | undefined {
    return photo.crop ? { transform: `scale(${photo.crop.scale})`, transformOrigin: photo.crop.origin } : undefined;
  }

  return (
    <section ref={shell} aria-labelledby="room-title">
      <div className={styles.hero}>
        {children}
        <svg className={styles.mask} width="0" height="0" aria-hidden="true" focusable="false">
          <defs>
            <clipPath id={mask} clipPathUnits="objectBoundingBox">
              <path d="M .332 0 H .97 C .987 0 1 .034 1 .077 V .923 C 1 .966 .987 1 .97 1 H .039 C .017 1 0 .963 0 .91 V .342 C 0 .29 .017 .25 .039 .25 H .233 C .266 .25 .287 .206 .29 .126 L .291 .111 C .294 .046 .309 0 .332 0 Z" />
            </clipPath>
            <clipPath id={`${mask}-small`} clipPathUnits="objectBoundingBox">
              <path d="M .2 0 H .934 Q 1 0 1 .048 V .952 Q 1 1 .934 1 H .066 Q 0 1 0 .952 V .132 Q 0 .088 .068 .088 H .087 Q .144 .088 .151 .047 Q .158 0 .2 0 Z" />
            </clipPath>
          </defs>
        </svg>
        <figure
          className={styles.art}
          style={{ "--hero-mask": `url(#${mask})`, "--small-mask": `url(#${mask}-small)` } as CSSProperties}
          onPointerDown={beginSwipe}
          onPointerUp={endSwipe}
          onPointerCancel={() => { swipe.current = null; }}
          onKeyDown={key}
        >
          <div className={styles.reveal} data-room-reveal="">
            <div className={styles.parallax} data-room-parallax="">
              {photos.map((entry, index) => (
                <div key={entry.id} className={styles.frame} data-active={active === index} aria-hidden={active !== index}>
                  <Image src={entry.src} alt={entry.alt} fill sizes={stageSizes} preload={index === 0} draggable={false} style={crop(entry)} />
                </div>
              ))}
            </div>
          </div>
          <button type="button" ref={expand} className={styles.expand} aria-label="Open full-screen photograph" onClick={() => setExpanded(true)}>
            <Maximize2 size={18} aria-hidden="true" />
          </button>
          {photo.source === "illustrative" && <figcaption className={styles.photoNote}>Illustrative room imagery</figcaption>}
        </figure>
      </div>
      <div className={styles.gallery} aria-label="Room photographs" role="group">
        <div className={styles.galleryMeta}>
          <span>{photo.title}</span>
          <span aria-live="polite">{String(active + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}</span>
        </div>
        {multiple && (
          <>
            <div className={styles.thumbnails}>
              {photos.map((entry, index) => (
                <button
                  key={entry.id}
                  ref={(button) => { thumbs.current[index] = button; }}
                  type="button"
                  aria-label={entry.title}
                  aria-pressed={active === index}
                  onClick={() => setActive(index)}
                  onKeyDown={(event) => key(event, true)}
                >
                  <span>
                    <Image src={entry.src} alt="" fill sizes="(max-width: 740px) 25vw, 240px" draggable={false} style={crop(entry)} />
                  </span>
                </button>
              ))}
            </div>
            <div className={styles.galleryArrows}>
              <button type="button" aria-label="Previous room photograph" onClick={() => step(-1)}><ArrowLeft size={17} aria-hidden="true" /></button>
              <button type="button" aria-label="Next room photograph" onClick={() => step(1)}><ArrowRight size={17} aria-hidden="true" /></button>
            </div>
          </>
        )}
      </div>
      {expanded && (
        <GalleryLightbox photos={photos} initial={active} findSource={(index) => thumbs.current[index] ?? null} onDismiss={() => {
          setExpanded(false);
          expand.current?.focus({ preventScroll: true });
        }} />
      )}
    </section>
  );
}
