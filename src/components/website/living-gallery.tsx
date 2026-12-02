"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import { galleryCategories, galleryPhotos, type GalleryCategory } from "@/data/property/gallery";
import { galleryPerspective, positionGallery } from "./gallery-geometry";
import { GalleryLightbox } from "./gallery-lightbox";
import styles from "./living-gallery.module.css";

const heading = [["The ", { text: "Living", italic: true }, " Gallery."]] as const;
const photosFor = (category: GalleryCategory) => galleryPhotos.filter((photo) => category === "All" || photo.category === category);
const initialIndex = (category: GalleryCategory) => category === "All" ? 2 : Math.max(0, Math.floor((photosFor(category).length - 1) / 2));
const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));

export function LivingGallery() {
  const [category, setCategory] = useState<GalleryCategory>("All");
  const [active, setActive] = useState(2);
  const [expanded, setExpanded] = useState<number | null>(null);
  const photos = photosFor(category);
  const viewport = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const mounts = useRef<HTMLButtonElement[]>([]);
  const metrics = useRef({ width: 1, height: 1, left: 0 });
  const position = useRef({ value: 2 });
  const target = useRef(2);
  const tween = useRef<gsap.core.Tween | null>(null);
  const camera = useRef<gsap.core.Tween | null>(null);
  const previousCategory = useRef<GalleryCategory>("All");
  const opener = useRef<HTMLButtonElement | null>(null);
  const gesture = useRef<{ id: number; x: number; y: number; base: number; last: number; time: number; velocity: number; moved: boolean } | null>(null);
  const dragEndedAt = useRef(-Infinity);

  function paint() {
    positionGallery(mounts.current, position.current.value, metrics.current);
  }

  useLayoutEffect(() => {
    const frame = stage.current;
    if (!frame) return;
    const changed = previousCategory.current !== category && allowsMotion();
    const destination = target.current;
    if (changed) position.current.value += 0.26;
    mounts.current = Array.from(frame.querySelectorAll<HTMLButtonElement>("button[data-gallery-photo]"));
    const measure = () => {
      const rect = frame.getBoundingClientRect();
      metrics.current = { width: rect.width, height: rect.height, left: rect.left };
      frame.style.perspective = `${galleryPerspective(rect.width)}px`;
      paint();
    };
    measure();
    frame.dataset.ready = "";
    const reveal = changed
      ? gsap.fromTo(frame, { opacity: 0.34 }, { opacity: 1, duration: 0.36, ease: "power2.out", clearProps: "opacity" })
      : null;
    if (changed) tween.current = gsap.to(position.current, { value: destination, duration: 0.49, ease: "power3.out", onUpdate: paint });
    previousCategory.current = category;
    const resize = new ResizeObserver(measure);
    resize.observe(frame);
    return () => {
      resize.disconnect();
      reveal?.kill();
      frame.style.removeProperty("opacity");
    };
  }, [category]);

  useLayoutEffect(() => {
    const frame = viewport.current;
    if (!frame) return;
    const media = gsap.matchMedia(frame);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(frame, { opacity: 0, y: 18 }, {
        opacity: 1,
        y: 0,
        duration: 0.85,
        ease: "power3.out",
        clearProps: "opacity,transform",
        scrollTrigger: { trigger: frame, start: "top 88%", once: true },
      });
      return () => {
        tween.current?.progress(1);
        camera.current?.kill();
        stage.current?.style.removeProperty("perspective-origin");
      };
    });
    return () => {
      media.revert();
      tween.current?.kill();
      camera.current?.kill();
    };
  }, []);

  function settle(index: number, coast = false) {
    const next = clamp(Math.round(index), photos.length - 1);
    target.current = next;
    setActive(next);
    tween.current?.kill();
    if (!allowsMotion() || Math.abs(position.current.value - next) < 0.002) {
      position.current.value = next;
      paint();
      return;
    }
    tween.current = gsap.to(position.current, {
      value: next,
      duration: coast ? 0.68 : 0.52,
      ease: "power3.out",
      onUpdate: paint,
    });
  }

  function filter(nextCategory: GalleryCategory) {
    if (nextCategory === category) return;
    tween.current?.kill();
    const index = initialIndex(nextCategory);
    position.current.value = index;
    target.current = index;
    setActive(index);
    setCategory(nextCategory);
  }

  function keyboard(event: KeyboardEvent<HTMLElement>) {
    const index = event.key === "ArrowLeft" ? target.current - 1
      : event.key === "ArrowRight" ? target.current + 1
      : event.key === "Home" ? 0
      : event.key === "End" ? photos.length - 1 : null;
    if (index === null) return;
    event.preventDefault();
    stage.current?.focus({ preventScroll: true });
    settle(index);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || photos.length < 2) return;
    tween.current?.kill();
    dragEndedAt.current = -Infinity;
    if (event.target instanceof Element) event.target.setPointerCapture(event.pointerId);
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, base: position.current.value,
      last: event.clientX, time: event.timeStamp, velocity: 0, moved: false,
    };
  }

  function trackPointer(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (!drag) {
      if (event.pointerType !== "mouse" || !allowsMotion()) return;
      camera.current?.kill();
      camera.current = gsap.to(event.currentTarget, {
        perspectiveOrigin: `${50 + ((event.clientX - metrics.current.left) / metrics.current.width - 0.5) * 3}% 50%`,
        duration: 0.45,
        overwrite: "auto",
      });
      return;
    }
    if (drag.id !== event.pointerId) return;
    const x = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(x) < 7 || Math.abs(x) < Math.abs(event.clientY - drag.y)) return;
      drag.moved = true;
      event.currentTarget.dataset.dragging = "";
    }
    const travel = Math.max(112, metrics.current.width * 0.235);
    const elapsed = Math.max(8, event.timeStamp - drag.time);
    const velocity = (drag.last - event.clientX) / (elapsed * travel);
    drag.velocity = drag.velocity * 0.46 + velocity * 0.54;
    drag.last = event.clientX;
    drag.time = event.timeStamp;
    position.current.value = clamp(drag.base - x / travel, photos.length - 1);
    paint();
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (drag?.id !== event.pointerId) return;
    gesture.current = null;
    delete event.currentTarget.dataset.dragging;
    if (!drag.moved) {
      settle(position.current.value);
      return;
    }
    dragEndedAt.current = event.timeStamp;
    const velocity = event.type === "pointerup" && event.timeStamp - drag.time < 95 && allowsMotion() ? drag.velocity : 0;
    const coast = Math.min(1.25, Math.max(-1.25, velocity * 205));
    settle(position.current.value + coast, true);
  }

  function leaveStage(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current && !gesture.current.moved) endDrag(event);
    if (!allowsMotion()) return;
    camera.current?.kill();
    camera.current = gsap.to(event.currentTarget, { perspectiveOrigin: "50% 50%", duration: 0.45 });
  }

  const current = photos[active];
  const onlyIllustrations = photos.length > 0 && photos.every(({ source }) => source === "illustrative");
  const mixedPhotos = photos.some(({ source }) => source === "illustrative") && !onlyIllustrations;

  return (
    <section id="living-gallery" className={styles.section} aria-labelledby="living-gallery-title">
      <div className={styles.kicker}>
        <span>05 / The Gallery</span>
        <span aria-hidden="true" />
        <span>Nandanam Stay</span>
      </div>
      <header className={styles.header}>
        <CurtainText id="living-gallery-title" lines={heading} className={styles.heading} />
        <p>Moments from Nandanam Stay</p>
      </header>
      <div className={styles.viewport} ref={viewport}>
        <div
          className={styles.stage}
          ref={stage}
          tabIndex={photos.length > 0 ? 0 : -1}
          role="group"
          aria-label="Photographs. Use the left and right arrow keys to browse."
          onKeyDown={keyboard}
          onPointerDown={startDrag}
          onPointerMove={trackPointer}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onPointerLeave={leaveStage}
        >
          {photos.length === 0 && <p className={styles.empty}>Property photographs for this category are pending.</p>}
          {photos.map((photo, index) => (
            <button
              key={`${category}-${photo.id}`}
              type="button"
              className={styles.photo}
              data-gallery-photo={photo.id}
              data-initial-slot={index - initialIndex(category)}
              data-source={photo.source}
              aria-label={`Expand ${photo.title}${photo.source === "illustrative" ? ", illustrative image" : ""}`}
              onClick={(event) => {
                if (event.detail > 0 && event.timeStamp - dragEndedAt.current < 320) return;
                opener.current = event.currentTarget;
                setExpanded(index);
              }}
            >
              <Image
                src={photo.src}
                alt=""
                fill
                sizes="(max-width: 640px) 72vw, 37vw"
                style={{ objectPosition: photo.position }}
                draggable={false}
              />
            </button>
          ))}
        </div>
      </div>
      <div className={styles.information}>
        <p className={styles.description}>Spaces, light and small moments from around the house.</p>
        <div className={styles.filters} role="group" aria-label="Photograph categories">
          {galleryCategories.map((item) => (
            <button type="button" key={item} aria-pressed={item === category} onClick={() => filter(item)}>
              <span aria-hidden="true" />{item}
            </button>
          ))}
        </div>
        <div className={styles.navigation} role="group" aria-label="Browse photographs">
          <button type="button" aria-label="Previous photograph" disabled={active <= 0} onClick={() => settle(target.current - 1)}><ArrowLeft aria-hidden="true" /></button>
          <button type="button" aria-label="Next photograph" disabled={active >= photos.length - 1} onClick={() => settle(target.current + 1)}><ArrowRight aria-hidden="true" /></button>
        </div>
      </div>
      <p className={styles.provenance}>
        {onlyIllustrations ? "Illustrative selection · Property photographs for this category are pending."
          : mixedPhotos ? "Property photographs and illustrative imagery · Source shown when opened."
          : photos.length > 0 ? "Nandanam Stay property photographs" : ""}
      </p>
      <p className="sr-only" role="status">{current ? `${category}. ${active + 1} of ${photos.length}. ${current.title}.` : `${category}. Property photographs are pending.`}</p>
      {expanded !== null && (
        <GalleryLightbox
          photos={photos}
          initial={expanded}
          findSource={(index) => mounts.current[index] ?? null}
          onDismiss={() => {
            setExpanded(null);
            opener.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </section>
  );
}
