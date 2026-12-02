"use client";

import Image from "next/image";
import { Grid2X2, LayoutGrid } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import { exhibitionCategories, exhibitionPhotos, type ExhibitionCategory } from "@/data/property/exhibition";
import { FeaturedExhibition } from "./featured-exhibition";
import { GalleryLightbox } from "./gallery-lightbox";
import styles from "./photo-exhibition.module.css";

gsap.registerPlugin(Flip);

type Layout = "editorial" | "grid";
type Snapshot = { layout: Flip.FlipState; height: number };
const clearTile = "clipPath,transform";
const tileSelector = "[data-exhibition-photo]:not([hidden])";

export function PhotoExhibition() {
  const [category, setCategory] = useState<ExhibitionCategory>("All");
  const [layout, setLayout] = useState<Layout>("editorial");
  const [viewer, setViewer] = useState<number | null>(null);
  const area = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const exitLayer = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const tileRefs = useRef(new Map<string, HTMLButtonElement>());
  const snapshot = useRef<Snapshot>(null);
  const rearrange = useRef<gsap.core.Timeline>(null);
  const entrance = useRef<gsap.core.Tween>(null);
  const visible = exhibitionPhotos.filter((photo) => category === "All" || photo.collection === category);
  const visibleIndexes = new Map(visible.map((photo, index) => [photo.id, index]));

  function update(nextCategory: ExhibitionCategory, nextLayout: Layout) {
    if (nextCategory === category && nextLayout === layout) return;
    const images = wall.current;
    const overlay = exitLayer.current;
    const holder = frame.current;
    if (allowsMotion() && images && overlay && holder) {
      rearrange.current?.progress(1).kill();
      entrance.current?.progress(1).kill();
      const currentTiles = [...images.querySelectorAll<HTMLButtonElement>(tileSelector)];
      snapshot.current = { layout: Flip.getState(currentTiles), height: holder.getBoundingClientRect().height };
      overlay.replaceChildren();
      for (const tile of currentTiles) {
        if (nextCategory === "All" || tile.dataset.collection === nextCategory) continue;
        const rect = tile.getBoundingClientRect();
        const photo = tile.querySelector("img");
        if (!photo?.complete || !photo.currentSrc || rect.bottom <= 0 || rect.top >= innerHeight) continue;
        const departing = document.createElement("img");
        departing.src = photo.currentSrc;
        departing.alt = "";
        departing.className = styles.departing;
        Object.assign(departing.style, {
          left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`,
          objectPosition: getComputedStyle(photo).objectPosition,
        });
        overlay.append(departing);
      }
    }
    setCategory(nextCategory);
    setLayout(nextLayout);
  }

  useLayoutEffect(() => {
    const start = snapshot.current;
    snapshot.current = null;
    const items = wall.current;
    const holder = frame.current;
    const overlay = exitLayer.current;
    if (!start || !items || !holder || !overlay) return;
    const nextTiles = [...items.querySelectorAll<HTMLButtonElement>(tileSelector)];
    const end = holder.getBoundingClientRect().height;
    const animation = gsap.timeline({ onComplete: () => { overlay.replaceChildren(); } });
    animation.add(Flip.from(start.layout, {
      targets: nextTiles, duration: 0.63, ease: "power3.inOut", scale: false,
      onEnter: (elements) => gsap.fromTo(elements, { clipPath: "inset(100% 0% 0% 0%)", y: 13 }, {
        clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.49, stagger: 0.032, ease: "power3.out", clearProps: clearTile,
      }),
    }), 0);
    animation.fromTo(holder, { height: start.height }, { height: end, duration: 0.63, ease: "power3.inOut", clearProps: "height" }, 0);
    if (overlay.children.length) animation.to([...overlay.children], {
      clipPath: "inset(0% 0% 100% 0%)", y: -12, duration: 0.38, stagger: 0.022, ease: "power2.inOut",
    }, 0);
    rearrange.current = animation;
  }, [category, layout]);

  useLayoutEffect(() => {
    const root = area.current;
    const rail = wall.current;
    if (!root || !rail) return;
    const motion = gsap.matchMedia(root);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const first = [...rail.querySelectorAll<HTMLElement>("[data-exhibition-mask]")].slice(0, 5);
      entrance.current = gsap.fromTo(first, { clipPath: "inset(100% 0% 0% 0%)", y: 16 }, {
        clipPath: "inset(0% 0% 0% 0%)", y: 0, duration: 0.6, stagger: 0.06,
        ease: "power3.out", clearProps: clearTile,
        scrollTrigger: { trigger: rail, start: "top 94%", once: true },
      });
    });
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => { if (preference.matches) rearrange.current?.progress(1).kill(); };
    preference.addEventListener("change", settle);
    let previousWidth = root.clientWidth;
    const resize = new ResizeObserver(() => {
      if (previousWidth === root.clientWidth) return;
      previousWidth = root.clientWidth;
      rearrange.current?.progress(1).kill();
    });
    resize.observe(root);
    return () => {
      preference.removeEventListener("change", settle);
      resize.disconnect();
      rearrange.current?.kill();
      motion.revert();
    };
  }, []);

  return (
    <>
      <FeaturedExhibition />
      <section ref={area} className={styles.rail} aria-label="Photographic exhibition">
        <div className={styles.toolbar}>
          <div className={styles.categories} role="group" aria-label="Filter photographs">
            {exhibitionCategories.map((name) => (
              <button type="button" key={name} aria-pressed={category === name} onClick={() => update(name, layout)}>{name}</button>
            ))}
          </div>
          <button type="button" className={styles.layoutToggle} aria-label="Structured grid" aria-pressed={layout === "grid"}
            title={layout === "grid" ? "Switch to editorial layout" : "Switch to structured grid"}
            onClick={() => update(category, layout === "editorial" ? "grid" : "editorial")}>
            {layout === "editorial" ? <LayoutGrid aria-hidden="true" /> : <Grid2X2 aria-hidden="true" />}
          </button>
        </div>
        <p className="sr-only" role="status">{visible.length} photographs · {category} · {layout === "editorial" ? "Editorial layout" : "Structured grid"}</p>
        <div ref={frame}>
          <div ref={wall} className={styles.wall} data-gallery-layout={layout} data-gallery-category={category}>
            {exhibitionPhotos.map((photo) => {
              const at = visibleIndexes.get(photo.id);
              return <button key={photo.id} ref={(node) => {
                if (node) tileRefs.current.set(photo.id, node);
                else tileRefs.current.delete(photo.id);
              }} className={styles.tile} data-exhibition-photo={photo.id} data-flip-id={photo.id} data-collection={photo.collection}
                data-position={at} hidden={at === undefined} type="button"
                aria-label={`View ${photo.title}${photo.source === "illustrative" ? " (illustrative imagery)" : ""}`}
                onClick={(event) => { if (at !== undefined) { opener.current = event.currentTarget; setViewer(at); } }}>
                <span className={styles.tileMask} data-exhibition-mask="">
                  <Image src={photo.src} alt={photo.alt} fill draggable={false}
                    sizes={layout === "editorial" && category === "All" && at !== undefined && [0, 5, 10].includes(at)
                      ? "(max-width: 625px) 92vw, 53vw"
                      : "(max-width: 625px) 47vw, (max-width: 820px) 33vw, 25vw"}
                    style={{ objectPosition: photo.position }} />
                </span>
              </button>;
            })}
          </div>
          {!visible.length && <p className={styles.empty}>Photographs for this collection will be added when they are available.</p>}
        </div>
        <div ref={exitLayer} aria-hidden="true" />
        <p className={styles.credit}>The collection includes Nandanam Stay property photographs and illustrative imagery. Image details are identified in the viewer.</p>
      </section>
      {viewer !== null && <GalleryLightbox photos={visible} initial={viewer} findSource={(at) => tileRefs.current.get(visible[at].id) ?? null}
        onDismiss={() => { setViewer(null); opener.current?.focus({ preventScroll: true }); }} />}
    </>
  );
}
