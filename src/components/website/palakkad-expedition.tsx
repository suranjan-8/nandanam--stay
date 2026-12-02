"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Plus } from "lucide-react";
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { allowsMotion, gsap, ScrollTrigger } from "@/components/motion/gsap";
import { destinationImage, type Destination } from "@/data/property/palakkad-destinations";
import { expeditionNumber, expeditionPhotos, expeditionPlaces } from "@/data/property/palakkad-journey";
import { GalleryLightbox } from "./gallery-lightbox";
import styles from "./explore-palakkad.module.css";

export function HorizontalExpedition({ choose }: { choose: (place: Destination) => void }) {
  const stage = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const control = useRef<ScrollTrigger>(null);

  useLayoutEffect(() => {
    const root = stage.current;
    const view = viewport.current;
    const strip = track.current;
    if (!root || !view || !strip) return;
    const motion = gsap.matchMedia(root);
    motion.add("(min-width: 1000px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)", () => {
      const panels = Array.from(strip.querySelectorAll<HTMLElement>("[data-expedition-panel]"));
      const pictures = panels.map((panel) => panel.querySelector("[data-expedition-image]"));
      const titles = panels.map((panel) => panel.querySelector("[data-expedition-label]"));
      const pictureSetters = pictures.map((picture) => gsap.quickSetter(picture, "x", "px"));
      const titleSetters = titles.map((title) => gsap.quickSetter(title, "x", "px"));
      const slide = gsap.quickSetter(strip, "x", "px");
      const mark = meter.current;
      let travel = 0;
      let panelWidth = 0;
      let midpoints: number[] = [];
      const measure = () => {
        travel = Math.max(0, strip.scrollWidth - view.clientWidth);
        panelWidth = view.clientWidth;
        midpoints = panels.map((panel) => panel.offsetLeft + panel.offsetWidth / 2);
        root.style.setProperty("--expedition-run", `${travel * 0.52}px`);
      };
      const paint = ({ progress }: ScrollTrigger) => {
        const x = travel * progress;
        slide(-x);
        if (mark) mark.style.setProperty("--expedition-progress", String(progress));
        const center = x + panelWidth / 2;
        midpoints.forEach((midpoint, index) => {
          const offset = gsap.utils.clamp(-1, 1, (center - midpoint) / panelWidth);
          pictureSetters[index](offset * 23);
          titleSetters[index](offset * -13);
        });
      };
      measure();
      const trigger = ScrollTrigger.create({
        trigger: root, start: "top top", end: () => `+=${travel * 0.52}`,
        onRefreshInit: measure, onRefresh: paint, onUpdate: paint,
      });
      control.current = trigger;
      const observer = new ResizeObserver(() => trigger.refresh());
      observer.observe(view);
      return () => {
        observer.disconnect();
        control.current = null;
        root.style.removeProperty("--expedition-run");
        mark?.style.removeProperty("--expedition-progress");
        gsap.set([strip, ...pictures, ...titles], { clearProps: "transform" });
      };
    });
    return () => motion.revert();
  }, []);

  function step(direction: number) {
    const root = control.current;
    if (root) {
      const next = gsap.utils.clamp(0, 1, root.progress + direction * 0.25);
      window.scrollTo({ top: root.start + (root.end - root.start) * next, behavior: "instant" });
    } else if (viewport.current) {
      viewport.current.scrollBy({ left: direction * viewport.current.clientWidth * 0.75, behavior: allowsMotion() ? "smooth" : "instant" });
    }
  }

  return (
    <section className={styles.expeditionRunway} aria-labelledby="expedition-title" data-expedition="" ref={stage}>
      <div className={styles.expeditionDock}>
        <div className={`${styles.container} ${styles.expeditionHeader}`}>
          <div>
            <p className={styles.label}>The expedition</p>
            <CurtainText id="expedition-title" className={styles.heading} lines={["Across Palakkad"]} />
          </div>
          <div className={styles.arrows}>
            <button type="button" aria-label="Move expedition left" onClick={() => step(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
            <button type="button" aria-label="Move expedition right" onClick={() => step(1)}><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <div className={styles.expeditionViewport} ref={viewport} data-expedition-viewport="" onScroll={(event) => {
          if (control.current) return;
          const node = event.currentTarget;
          meter.current?.style.setProperty("--expedition-progress", String(node.scrollLeft / Math.max(1, node.scrollWidth - node.clientWidth)));
        }}>
          <div className={styles.expeditionTrack} ref={track} data-expedition-track="">
            {expeditionPlaces.map((place) => (
              <button type="button" className={styles.expeditionPanel} key={place.id} data-expedition-panel={place.id}
                aria-label={`Show ${place.name} in the atlas`} onClick={() => choose(place)}
                onFocus={(event) => {
                  const active = control.current;
                  const view = viewport.current;
                  if (!active?.isActive || !view || !event.currentTarget.matches(":focus-visible")) return;
                  const button = event.currentTarget;
                  const visible = view.getBoundingClientRect();
                  const panel = button.getBoundingClientRect();
                  if (panel.left >= visible.left && panel.right <= visible.right) return;
                  view.scrollLeft = 0;
                  const phase = gsap.utils.clamp(0, 1, button.offsetLeft / Math.max(1, (track.current?.scrollWidth ?? 0) - view.clientWidth));
                  window.scrollTo({ top: active.start + (active.end - active.start) * phase, behavior: "instant" });
                }}>
                <span className={styles.expeditionImage} data-expedition-image="">
                  <Image src={destinationImage(place)} alt="" fill sizes="(max-width: 800px) 82vw, 54vw" style={{ objectPosition: place.objectPosition }} />
                </span>
                <span className={styles.expeditionLabel} data-expedition-label="">
                  <small>{expeditionNumber(place)} / {place.category}</small><strong>{place.name}</strong>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
        <div ref={meter} className={styles.expeditionProgress} aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}

export function DestinationArchive({ choose, add, draft }: { choose: (place: Destination) => void; add: (place: Destination) => void; draft: readonly string[] }) {
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const opener = useRef<HTMLButtonElement>(null);
  const coast = useRef<gsap.core.Tween>(null);
  const suppressUntil = useRef(0);
  const drag = useRef<{ id: number; start: number; left: number; last: number; at: number; speed: number; moved: boolean } | null>(null);
  const place = expeditionPlaces[selected];

  useLayoutEffect(() => () => { coast.current?.kill(); }, []);

  function select(index: number, focus = false) {
    const next = (index + expeditionPlaces.length) % expeditionPlaces.length;
    setSelected(next);
    const button = buttons.current[next];
    if (!button || !strip.current) return;
    if (focus) button.focus({ preventScroll: true });
    if (focus) strip.current.scrollTo({ left: button.offsetLeft - 6, behavior: allowsMotion() ? "smooth" : "instant" });
  }

  function keys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "ArrowLeft" ? index - 1 : event.key === "ArrowRight" ? index + 1
      : event.key === "Home" ? 0 : event.key === "End" ? expeditionPlaces.length - 1 : null;
    if (next === null) return;
    event.preventDefault();
    select(next, true);
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    coast.current?.kill();
    if (!event.isPrimary || event.pointerType === "touch" || event.button !== 0) return;
    drag.current = { id: event.pointerId, start: event.clientX, left: event.currentTarget.scrollLeft,
      last: event.clientX, at: event.timeStamp, speed: 0, moved: false };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    const distance = event.clientX - gesture.start;
    if (!gesture.moved && Math.abs(distance) < 7) return;
    if (!gesture.moved) {
      gesture.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }
    const elapsed = Math.max(8, event.timeStamp - gesture.at);
    gesture.speed = (event.clientX - gesture.last) / elapsed;
    gesture.last = event.clientX;
    gesture.at = event.timeStamp;
    event.currentTarget.scrollLeft = gesture.left - distance;
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    drag.current = null;
    const node = event.currentTarget;
    delete node.dataset.dragging;
    if (!gesture.moved) return;
    suppressUntil.current = performance.now() + 320;
    if (event.type !== "pointerup" || !allowsMotion() || event.timeStamp - gesture.at > 100) return;
    const position = { left: node.scrollLeft };
    const target = gsap.utils.clamp(0, node.scrollWidth - node.clientWidth, position.left - gesture.speed * 145);
    coast.current = gsap.to(position, { left: target, duration: 0.5, ease: "power2.out", onUpdate: () => { node.scrollLeft = position.left; } });
  }

  return (
    <section className={`${styles.container} ${styles.archive}`} aria-labelledby="archive-title">
      <div className={styles.archiveHeader}>
        <div><p className={styles.label}>Photographic field notes</p><CurtainText id="archive-title" className={styles.heading} lines={["Destination archive"]} /></div>
        <p>Drag or swipe the photographs. Use the arrow keys to browse.</p>
      </div>
      <div ref={strip} className={styles.archiveStrip} aria-label="Destination photographs" role="group" data-archive-strip=""
        onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
        {expeditionPlaces.map((item, index) => (
          <button type="button" className={styles.archiveItem} key={item.id} aria-pressed={index === selected}
            ref={(button) => { buttons.current[index] = button; }} data-archive-photo={item.id}
            onKeyDown={(event) => keys(event, index)}
            onClick={(event) => { if (event.detail === 0 || performance.now() > suppressUntil.current) select(index); }}>
            <span><Image src={destinationImage(item)} alt="" fill sizes="(max-width: 680px) 75vw, 29vw" draggable={false} style={{ objectPosition: item.objectPosition }} /></span>
            <small>{expeditionNumber(item)} / {item.category}</small><strong>{item.name}</strong>
          </button>
        ))}
      </div>
      <div className={styles.archiveActions}>
        <span aria-live="polite">{place.name}</span>
        <button type="button" onClick={() => choose(place)}>Show in atlas <ArrowUpRight size={16} aria-hidden="true" /></button>
        <button type="button" disabled={draft.includes(place.id)} onClick={() => add(place)}><Plus size={16} aria-hidden="true" /> {draft.includes(place.id) ? "Added to itinerary" : "Add to itinerary"}</button>
        <button type="button" ref={opener} onClick={() => setExpanded(selected)}>Expand photograph <Maximize2 size={16} aria-hidden="true" /></button>
      </div>
      {expanded !== null && (
        <GalleryLightbox photos={expeditionPhotos} initial={expanded} findSource={(index) => buttons.current[index] ?? null}
          onDismiss={() => { setExpanded(null); opener.current?.focus({ preventScroll: true }); }} />
      )}
    </section>
  );
}
