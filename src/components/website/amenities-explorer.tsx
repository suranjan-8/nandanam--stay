"use client";

import Image from "next/image";
import { Armchair, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, CookingPot, Sprout, Umbrella } from "lucide-react";
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import { accessCopy, amenities, amenitiesOverviewPhoto } from "@/data/property/amenities";
import styles from "./amenities.module.css";

const icons = { library: BookOpen, kitchen: CookingPot, garden: Sprout, living: Armchair, verandah: Umbrella };
const total = amenities.length;
const number = (index: number) => String(index + 1).padStart(2, "0");
const wrap = (index: number) => (index + total) % total;
const label = (index: number) => `${number(index)} / ${number(total - 1)}`;

export function AmenitiesExplorer({ hero }: { hero: ReactNode }) {
  const [{ index, engaged }, setSelection] = useState({ index: 0, engaged: false });
  const scope = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const directory = useRef<HTMLElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const lastSwipe = useRef(-Infinity);
  const panelTween = useRef<gsap.core.Tween | null>(null);
  const selected = amenities[index];
  const directoryPhoto = engaged ? selected.photographs[0] : amenitiesOverviewPhoto;
  const Icon = icons[selected.id];

  useLayoutEffect(() => {
    const root = scope.current;
    if (!root) return;
    const motion = gsap.matchMedia(root);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const reveal = root.querySelector("[data-amenities-reveal]");
      const heroImage = root.querySelector("[data-amenities-hero-image]");
      if (reveal && heroImage) {
        gsap.from(reveal, { clipPath: "inset(0% 0% 9% 9%)", duration: 0.88, ease: "power3.out", clearProps: "clipPath" });
        gsap.fromTo(heroImage, { yPercent: -1.5 }, {
          yPercent: 1.5, ease: "none",
          scrollTrigger: { trigger: reveal, start: "top top", end: "bottom top", scrub: true },
        });
      }
      if (stage.current) gsap.fromTo(stage.current.querySelectorAll("[data-panel-image]"), { yPercent: -1.4 }, {
        yPercent: 1.4, ease: "none",
        scrollTrigger: { trigger: stage.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
    return () => motion.revert();
  }, []);

  useLayoutEffect(() => {
    const panels = stage.current?.querySelectorAll("[data-amenity-panel]");
    if (!panels?.length) return;
    const apply = (animate: boolean, expanded: number) => {
      panelTween.current?.kill();
      const flexGrow = (position: number) => position === index ? expanded : 1;
      if (animate) {
        panelTween.current = gsap.to(panels, { flexGrow, duration: 0.62, ease: "power3.inOut", overwrite: "auto" });
      } else gsap.set(panels, { flexGrow });
    };
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 940px)");
    const gallery = window.matchMedia("(min-width: 701px)");
    const expansion = () => engaged ? (desktop.matches ? 1.36 : 1.25) : 1.12;
    const retarget = () => apply(false, expansion());
    apply(engaged && !media.matches && gallery.matches, expansion());
    media.addEventListener("change", retarget);
    desktop.addEventListener("change", retarget);
    gallery.addEventListener("change", retarget);
    return () => {
      panelTween.current?.kill();
      media.removeEventListener("change", retarget);
      desktop.removeEventListener("change", retarget);
      gallery.removeEventListener("change", retarget);
    };
  }, [index, engaged]);

  function select(next: number) {
    setSelection({ index: wrap(next), engaged: true });
  }

  function step(offset: number) {
    setSelection((current) => ({ index: wrap(current.index + offset), engaged: true }));
  }

  function key(event: KeyboardEvent<HTMLElement>, current: number, selector: string) {
    const next = event.key === "Home" ? 0
      : event.key === "End" ? total - 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? wrap(current - 1)
      : event.key === "ArrowRight" || event.key === "ArrowDown" ? wrap(current + 1)
      : null;
    if (next === null) return;
    event.preventDefault();
    select(next);
    const stackedPanel = selector === "[data-amenity-panel]" && window.matchMedia("(max-width: 700px)").matches;
    const target = stackedPanel
      ? scope.current?.querySelectorAll<HTMLButtonElement>("[data-amenity-option]")[next]
      : event.currentTarget.closest("[data-amenity-choices]")?.querySelectorAll<HTMLButtonElement>(selector)[next];
    target?.focus({ preventScroll: true });
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.pointerType === "mouse") return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    pointer.current = null;
    const x = event.clientX - start.x;
    if (Math.abs(x) <= 42 || Math.abs(x) < Math.abs(event.clientY - start.y) * 1.35) return;
    lastSwipe.current = performance.now();
    step(x < 0 ? 1 : -1);
  }

  return (
    <div ref={scope}>
      {hero}
      <section className={styles.container} aria-label="Amenities explorer">
        <div className={styles.mobilePicker} data-amenity-choices="" role="group" aria-label="Choose an amenity">
          {amenities.map((item, position) => (
            <button key={item.id} type="button" data-amenity-option="" aria-pressed={position === index}
              aria-controls="amenity-information" onClick={() => select(position)}
              onKeyDown={(event) => key(event, position, "[data-amenity-option]")}>{item.name}</button>
          ))}
        </div>
        <div ref={stage} className={styles.panels} data-amenity-choices=""
          onPointerDown={startSwipe} onPointerUp={endSwipe} onPointerCancel={() => { pointer.current = null; }}>
          {amenities.map((item, position) => {
            const photo = item.photographs[0];
            const active = position === index;
            return (
              <button type="button" key={item.id} className={styles.panel} data-amenity-panel={item.id}
                data-active={active} aria-pressed={active} aria-controls="amenity-information" aria-label={item.name}
                aria-describedby={photo.source === "illustrative" ? `amenity-${item.id}-provenance` : undefined}
                onClick={(event) => { if (event.detail === 0 || performance.now() - lastSwipe.current > 320) select(position); }}
                onKeyDown={(event) => key(event, position, "[data-amenity-panel]")}>
                <span className={styles.panelImage} data-panel-image="">
                  <Image src={photo.src} alt="" fill sizes="(max-width: 700px) 92vw, 25vw" style={{ objectPosition: photo.position }} draggable={false} />
                </span>
                <span className={styles.panelShade} aria-hidden="true" />
                <span className={styles.panelCopy}>
                  <span className={styles.panelNumber}>{number(position)} <span aria-hidden="true">—</span></span>
                  <span className={styles.panelTitle}>{item.name}</span>
                  <span className={styles.panelLine}>{item.line}</span>
                </span>
                <span className={styles.panelFoot}>
                  {photo.source === "illustrative" && <span className={styles.provenance} id={`amenity-${item.id}-provenance`}>Illustrative imagery</span>}
                  {active && <span className={styles.activeMarker} aria-hidden="true">{label(index)}<span /></span>}
                </span>
              </button>
            );
          })}
        </div>
        <div id="amenity-information" className={styles.summary}>
          <div>
            <CurtainText key={selected.id} className={styles.selectionTitle} lines={[selected.name]} trigger="entrance" duration={0.58} />
            <p className={styles.selectionCopy}>{selected.description}</p>
          </div>
          <div className={styles.arrows} role="group" aria-label="Browse amenities">
            <button type="button" aria-label="Previous amenity" onClick={() => step(-1)}><ArrowLeft size={19} aria-hidden="true" /></button>
            <button type="button" aria-label="Next amenity" onClick={() => step(1)}><ArrowRight size={19} aria-hidden="true" /></button>
          </div>
          <a className={styles.outline} href="#amenity-directory" onClick={(event) => {
            if (event.metaKey || event.shiftKey || event.ctrlKey || event.altKey || event.button !== 0 || !directory.current) return;
            event.preventDefault();
            if (location.hash !== "#amenity-directory") history.pushState(null, "", "#amenity-directory");
            directory.current.focus({ preventScroll: true });
            directory.current.scrollIntoView({ behavior: allowsMotion() ? "smooth" : "instant" });
          }}>Explore All Amenities <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <div className={styles.access}>
          <Icon size={23} aria-hidden="true" /> <span>{selected.category} space</span>
          <span>{accessCopy[selected.access]}</span>
          {selected.facilities.length > 0 && <span>{selected.facilities.join(" · ")}</span>}
        </div>
        <p className="sr-only" role="status">{selected.name}. {index + 1} of {total}. {selected.description} {accessCopy[selected.access]}</p>
      </section>

      <section id="amenity-directory" className={`${styles.container} ${styles.directory}`} ref={directory} tabIndex={-1}
        aria-labelledby="amenity-directory-title">
        <figure className={styles.directoryPhoto}>
          <div key={directoryPhoto.src} className={styles.directoryFrame} data-directory-image={engaged ? selected.id : "overview"}>
            <Image src={directoryPhoto.src} alt={directoryPhoto.alt} fill sizes="(max-width: 700px) 92vw, 44vw" style={{ objectPosition: directoryPhoto.position }} />
          </div>
          <figcaption className={styles.directoryCredit}>{directoryPhoto.source === "illustrative" ? "Illustrative imagery" : "Nandanam Stay property photograph"}</figcaption>
        </figure>
        <div className={styles.directoryCopy}>
          <p className={styles.label}>Indoor &amp; Outdoor Spaces</p>
          <CurtainText id="amenity-directory-title" className={styles.sectionTitle} lines={["Spaces for every", "mood."]} />
          <p>{engaged ? selected.description : "From serene interiors to lush greenery, find your perfect space."}</p>
        </div>
        <div className={styles.directoryChoices} data-amenity-choices="" role="group" aria-label="Indoor and outdoor amenity directory">
          {amenities.map((item, position) => {
            const ItemIcon = icons[item.id];
            return (
              <button key={item.id} type="button" data-directory-choice={item.id} aria-pressed={engaged && position === index}
                aria-controls="amenity-information" onClick={() => select(position)}
                onKeyDown={(event) => key(event, position, "[data-directory-choice]")}>
                <ItemIcon size={22} aria-hidden="true" /><span>{item.directoryName}</span><ArrowUpRight size={14} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
