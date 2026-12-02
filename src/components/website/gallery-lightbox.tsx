"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import type { GalleryPhoto } from "@/data/property/gallery";
import styles from "./living-gallery.module.css";

type Props = {
  photos: readonly GalleryPhoto[];
  initial: number;
  findSource: (index: number) => HTMLButtonElement | null;
  onDismiss: () => void;
  sourceClip?: boolean;
};

export function GalleryLightbox({ photos, initial, findSource, onDismiss, sourceClip = false }: Props) {
  const [index, setIndex] = useState(initial);
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const transition = useRef<gsap.core.Timeline | null>(null);
  const ghost = useRef<HTMLImageElement | null>(null);
  const closing = useRef(false);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const photo = photos[index];

  function sharedImage(at: number, fromGallery: boolean) {
    if (photos[at].crop) return null;
    const source = findSource(at);
    const full = image.current;
    const thumb = source?.querySelector("img");
    const end = source?.getBoundingClientRect();
    if (!end || !thumb?.currentSrc || !full || (!sourceClip && source?.tabIndex === -1) || source?.disabled ||
      end.top >= innerHeight || end.bottom <= 0 || end.left >= innerWidth || end.right <= 0) return null;

    const start = full.getBoundingClientRect();
    const clone = document.createElement("img");
    clone.src = thumb.currentSrc;
    clone.alt = "";
    clone.className = styles.ghost;
    clone.style.objectPosition = getComputedStyle(thumb).objectPosition;
    ghost.current?.remove();
    ghost.current = clone;
    dialog.current?.append(clone);
    const tileMask = sourceClip && source ? getComputedStyle(source).clipPath : "none";
    const rectangle = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
    return {
      clone, from: fromGallery ? end : start, to: fromGallery ? start : end,
      fromMask: fromGallery && tileMask !== "none" ? tileMask : rectangle,
      toMask: !fromGallery && tileMask !== "none" ? tileMask : rectangle,
    };
  }

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    const root = document.documentElement;
    root.style.setProperty("--gallery-scrollbar", `${window.innerWidth - root.clientWidth}px`);
    modal.showModal();
    closeButton.current?.focus({ preventScroll: true });
    if (allowsMotion()) {
      const shared = sharedImage(initial, true);
      const opening = gsap.timeline({ onComplete: () => {
        ghost.current?.remove();
        ghost.current = null;
      } });
      opening.fromTo(shade.current, { opacity: 0 }, { opacity: 1, duration: 0.48 }, 0);
      opening.fromTo(content.current, { opacity: 0 }, { opacity: 1, duration: 0.3 }, shared ? 0.22 : 0);
      if (shared) {
        const { clone, from, to, fromMask, toMask } = shared;
        opening.fromTo(clone, { left: from.x, top: from.y, width: from.width, height: from.height, clipPath: fromMask }, {
          left: to.x, top: to.y, width: to.width, height: to.height, clipPath: toMask, duration: 0.58, ease: "power3.inOut",
        }, 0);
        opening.to(clone, { opacity: 0, duration: 0.24 }, 0.31);
      }
      transition.current = opening;
    }
    return () => {
      transition.current?.kill();
      ghost.current?.remove();
      modal.close();
      root.style.removeProperty("--gallery-scrollbar");
    };
    // The dialog opens once per mount. Navigation within it changes only the photograph.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function step(direction: number) {
    if (closing.current) return;
    setIndex((previous) => (previous + direction + photos.length) % photos.length);
  }

  function dismiss() {
    if (closing.current) return;
    closing.current = true;
    const done = () => {
      dialog.current?.close();
      onDismiss();
    };
    if (!allowsMotion()) {
      done();
      return;
    }
    transition.current?.kill();
    ghost.current?.remove();
    const shared = sharedImage(index, false);
    const closingMotion = gsap.timeline({ onComplete: done });
    closingMotion.to(shade.current, { opacity: 0, duration: 0.48 }, 0);
    closingMotion.to(content.current, { opacity: 0, duration: 0.22 }, 0);
    if (shared) {
      const { clone, from, to, fromMask, toMask } = shared;
      closingMotion.fromTo(clone, { left: from.x, top: from.y, width: from.width, height: from.height, clipPath: fromMask, opacity: 0 }, {
        left: to.x, top: to.y, width: to.width, height: to.height, clipPath: toMask, opacity: 1, duration: 0.48, ease: "power3.inOut",
      }, 0);
      closingMotion.to(clone, { opacity: 0, duration: 0.12 }, 0.36);
    }
    transition.current = closingMotion;
  }

  function keyboard(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Tab") {
      const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const active = document.activeElement;
      if (first && last && (event.shiftKey ? active === first : active === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
      return;
    }
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function endSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipe.current;
    if (start?.id !== event.pointerId) return;
    swipe.current = null;
    const x = event.clientX - start.x;
    if (Math.abs(x) > 42 && Math.abs(x) > Math.abs(event.clientY - start.y) * 1.4) step(x < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={dialog}
      className={styles.lightbox}
      aria-labelledby="gallery-lightbox-caption"
      onKeyDown={keyboard}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss(); }}
    >
      <div className={styles.shade} ref={shade} />
      <button ref={closeButton} type="button" className={styles.close} onClick={dismiss} aria-label="Close photograph"><X aria-hidden="true" /></button>
      <div ref={content} className={styles.lightboxContent}>
        <figure
          className={styles.figure}
          style={{ "--photo-ratio": photo.width / photo.height } as CSSProperties}
          onPointerDown={(event) => {
            if (event.pointerType !== "mouse" && event.isPrimary) swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onPointerUp={endSwipe}
          onPointerCancel={() => { swipe.current = null; }}
        >
          <div className={styles.lightboxImageFrame}>
            <Image
              key={photo.id}
              className={styles.expandedImage}
              ref={image}
              src={photo.src}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 640px) 94vw, 84vw"
              alt={photo.alt}
              draggable={false}
              style={photo.crop ? { transform: `scale(${photo.crop.scale})`, transformOrigin: photo.crop.origin } : undefined}
            />
          </div>
          <figcaption id="gallery-lightbox-caption" aria-live="polite">
            <span>{photo.title}</span>
            <small>{photo.credit ?? (photo.source === "property" ? "Nandanam Stay property photograph" : "Illustrative imagery")} · {index + 1} / {photos.length}</small>
          </figcaption>
        </figure>
        {photos.length > 1 && (
          <div className={styles.lightboxNavigation} role="group" aria-label="Browse expanded photographs">
            <button type="button" aria-label="Previous expanded photograph" onClick={() => step(-1)}><ArrowLeft aria-hidden="true" /></button>
            <button type="button" aria-label="Next expanded photograph" onClick={() => step(1)}><ArrowRight aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </dialog>
  );
}
