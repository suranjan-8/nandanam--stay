"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import { featuredPhotos } from "@/data/property/exhibition";
import { GalleryLightbox } from "./gallery-lightbox";
import styles from "./photo-exhibition.module.css";

const total = featuredPhotos.length;
const geometry = ["left", "top", "width", "height", "opacity", "clipPath"] as const;
type Frame = Record<typeof geometry[number], string>;

function measure(node: HTMLElement) {
  const style = getComputedStyle(node);
  return Object.fromEntries(geometry.map((key) => [key, style[key]])) as Frame;
}

function slot(index: number, active: number) {
  const offset = (index - active + total) % total;
  return offset > total / 2 ? offset - total : offset;
}

export function FeaturedExhibition() {
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const previous = useRef<{ index: number; frames: Frame[] } | null>(null);
  const morph = useRef<gsap.core.Timeline>(null);
  const gesture = useRef<{ x: number; y: number; id: number; moved: boolean }>(null);
  const swallowClick = useRef(false);
  const active = featuredPhotos[index];

  function step(direction: number) {
    if (allowsMotion()) previous.current = { index: previous.current?.index ?? index, frames: cards.current.map((node) => measure(node!)) };
    setIndex((current) => (current + direction + total) % total);
  }

  useLayoutEffect(() => {
    const snapshot = previous.current;
    previous.current = null;
    if (!snapshot || !allowsMotion()) return;
    const nodes = cards.current.filter((node): node is HTMLButtonElement => !!node);
    morph.current?.kill();
    gsap.set(nodes, { clearProps: "left,top,width,height,opacity,clipPath,zIndex" });
    const ends = nodes.map(measure);
    const move = gsap.timeline({ onComplete: () => {
      gsap.set(nodes, { clearProps: "left,top,width,height,opacity,clipPath,zIndex" });
    } });
    nodes.forEach((node, photoIndex) => {
      const before = slot(photoIndex, snapshot.index);
      const after = slot(photoIndex, index);
      if (Math.abs(before - after) > 2 || (Math.abs(before) > 1 && Math.abs(after) > 1)) return;
      move.fromTo(node, { ...snapshot.frames[photoIndex], zIndex: after === 0 ? 4 : before === 0 ? 3 : 1 }, {
        ...ends[photoIndex], duration: 0.68, ease: "power3.inOut",
      }, 0);
    });
    morph.current = move;
  }, [index]);

  useLayoutEffect(() => {
    const root = section.current;
    const board = stage.current;
    if (!root || !board) return;
    const motion = gsap.matchMedia(root);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(board.querySelectorAll("[data-featured-photograph] > span"), {
        clipPath: "inset(0% 0% 100% 0%)", y: 9, duration: 0.82, ease: "power3.out",
        stagger: { each: 0.075, from: "center" }, clearProps: "clipPath,transform",
      });
    });
    motion.add("(min-width: 850px) and (prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
        trigger: root, start: "top 68px", end: "bottom top", scrub: true,
      } });
      timeline.to(board, { y: 28 }, 0).to(root.querySelector("[data-journey-copy]"), { y: -23 }, 0);
      timeline.to(board.querySelectorAll("[data-image-parallax]"), { yPercent: 3.5 }, 0);
    });
    const resize = new ResizeObserver(() => {
      if (!morph.current?.isActive()) return;
      morph.current.kill();
      gsap.set(cards.current, { clearProps: "left,top,width,height,opacity,clipPath,zIndex" });
    });
    resize.observe(board);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => {
      if (!preference.matches) return;
      morph.current?.progress(1).kill();
    };
    preference.addEventListener("change", settle);
    return () => {
      preference.removeEventListener("change", settle);
      resize.disconnect();
      morph.current?.kill();
      motion.revert();
    };
  }, []);

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    swallowClick.current = false;
    gesture.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (drag?.id !== event.pointerId || drag.moved) return;
    const x = Math.abs(event.clientX - drag.x);
    if (x < 10 || x <= Math.abs(event.clientY - drag.y)) return;
    drag.moved = true;
    swallowClick.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current;
    if (drag?.id !== event.pointerId) return;
    gesture.current = null;
    const x = event.clientX - drag.x;
    if (event.type === "pointerup" && drag.moved && Math.abs(x) >= 37 && Math.abs(x) > Math.abs(event.clientY - drag.y) * 1.25) step(x < 0 ? 1 : -1);
  }

  return (
    <section ref={section} className={`${styles.rail} ${styles.hero}`} aria-labelledby="gallery-title">
      <div className={styles.heroCopy} data-journey-copy="">
        <p className={styles.eyebrow}>Gallery</p>
        <CurtainText as="h1" id="gallery-title" className={styles.title} lines={["A Visual", "Journey"]} trigger="entrance" />
        <p className={styles.lede}>Moments, spaces and details from Nandanam Stay.</p>
      </div>
      <div className={styles.feature} role="group" aria-label="Featured photographs" onKeyDown={(event) => {
        if (event.target instanceof Element && event.target.closest("dialog")) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
        <div ref={stage} className={styles.stage} onPointerDown={start} onPointerMove={move} onPointerUp={finish}
          onPointerCancel={finish} onLostPointerCapture={(event) => {
            if (event.target === event.currentTarget) finish(event);
          }} onClickCapture={(event) => {
            if (!swallowClick.current || event.detail === 0) return;
            swallowClick.current = false;
            event.stopPropagation();
          }}>
          {featuredPhotos.map((photo, at) => {
            const position = slot(at, index);
            return <button key={photo.id} ref={(node) => { cards.current[at] = node; }} className={styles.slide}
              type="button" data-slot={position} data-featured-photograph={photo.id}
              aria-label={position === 0 ? `View ${photo.title}` : undefined} aria-hidden={position !== 0}
              tabIndex={-1} disabled={position !== 0} onClick={() => setExpanded(at)}>
              <span className={styles.slidePhoto}>
                <Image fill src={photo.src} alt={position === 0 ? photo.alt : ""} draggable={false}
                  sizes={position === 0 ? "(max-width: 625px) 84vw, 50vw" : "(max-width: 625px) 31vw, 23vw"}
                  preload={at === 0} data-image-parallax=""
                  style={{ objectPosition: photo.position }} />
              </span>
            </button>;
          })}
        </div>
        <div className={styles.featureControls}>
          <div className={styles.featureCaption}>
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
            <span className="sr-only" role="status">{active.title}. Photograph {index + 1} of {total}.</span>
            {active.source === "illustrative" && <small>Illustrative</small>}
          </div>
          <button type="button" className={styles.round} aria-label="Previous featured photograph" onClick={() => step(-1)}><ArrowLeft aria-hidden="true" /></button>
          <button type="button" className={styles.round} aria-label="Next featured photograph" onClick={() => step(1)}><ArrowRight aria-hidden="true" /></button>
          <button type="button" className={styles.viewFeatured} onClick={() => setExpanded(index)}>View photograph</button>
        </div>
      </div>
      {expanded !== null && <GalleryLightbox photos={featuredPhotos} initial={expanded} findSource={(at) => cards.current[at]}
        sourceClip onDismiss={() => setExpanded(null)} />}
    </section>
  );
}
