"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Plus, X } from "lucide-react";
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { allowsMotion, gsap, ScrollTrigger } from "@/components/motion/gsap";
import { destinationImage, destinationMap, type Destination } from "@/data/property/palakkad-destinations";
import { directionsFor, expeditionNumber, expeditionPlaces } from "@/data/property/palakkad-journey";
import { focusAtlasView, initialAtlasView, PalakkadMap, type AtlasView } from "./palakkad-map";
import styles from "./explore-palakkad.module.css";

const filters = ["All", "Heritage", "Nature"] as const;
type Filter = typeof filters[number];
const full = "inset(0% 0% 0% 0%)";

function DestinationPhoto({ place }: { place: Destination }) {
  const [visible, setVisible] = useState(place);
  const incoming = useRef<HTMLDivElement>(null);
  const pending = visible.id !== place.id;
  useLayoutEffect(() => {
    const layer = incoming.current;
    const image = layer?.querySelector("img");
    if (!layer || !image || !pending) return;
    let cancelled = false;
    let tween: gsap.core.Tween | undefined;
    const from = expeditionNumber(place) > expeditionNumber(visible) ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
    gsap.set(layer, { clipPath: from });
    const reveal = () => {
      if (cancelled || !image.naturalWidth) return;
      if (!allowsMotion()) {
        setVisible(place);
        return;
      }
      tween = gsap.fromTo(layer, { clipPath: from }, {
        clipPath: full, duration: 0.64, ease: "power3.inOut", onComplete: () => setVisible(place),
      });
    };
    image.decode().then(reveal, reveal);
    return () => { cancelled = true; tween?.kill(); };
  }, [place, pending, visible]);

  return <div className={styles.featureMedia} aria-hidden="true">
    {[visible, ...(pending ? [place] : [])].map((item) => (
      <div key={item.id} ref={item === visible ? undefined : incoming} className={styles.featureLayer}
        data-feature-layer={item.id} style={item === visible ? { clipPath: full } : undefined}>
        <Image src={destinationImage(item)} alt="" fill sizes="100vw" style={{ objectPosition: item.objectPosition }} loading="eager" />
      </div>
    ))}
  </div>;
}

function DistrictMap({ items, active, select }: { items: readonly Destination[]; active: Destination; select: (place: Destination) => void }) {
  const [view, setView] = useState(initialAtlasView);
  const current = useRef<AtlasView>(initialAtlasView);
  const movement = useRef<gsap.core.Tween>(null);
  const previous = useRef(active);

  useLayoutEffect(() => {
    if (active === previous.current) return;
    previous.current = active;
    const next = focusAtlasView(active);
    const position = { ...current.current };
    movement.current = gsap.to(position, {
      ...next, ease: "power2.out", duration: allowsMotion() ? 0.48 : 0,
      onUpdate: () => {
        const frame = { x: position.x, y: position.y, zoom: position.zoom };
        current.current = frame;
        setView(frame);
      },
    });
    return () => { movement.current?.kill(); };
  }, [active]);

  return <PalakkadMap destinations={items} active={active} view={view} numberFor={expeditionNumber} onSelect={select}
    onView={(next) => { movement.current?.kill(); current.current = next; setView(next); }} />;
}

type Props = {
  request: { place: Destination; version: number } | null;
  add: (place: Destination) => void;
  draft: readonly string[];
};

export function DestinationAtlas({ request, add, draft }: Props) {
  const runway = useRef<HTMLElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger>(null);
  const mapDialog = useRef<HTMLDialogElement>(null);
  const mapButton = useRef<HTMLButtonElement>(null);
  const modalClose = useRef<HTMLButtonElement>(null);
  const framedSelection = useRef(expeditionPlaces[0]);
  const framedFilter = useRef<Filter>("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [{ category, active }, setScene] = useState({ category: "All" as Filter, active: expeditionPlaces[0] });
  const items = expeditionPlaces.filter((place) => category === "All" || category === place.category);
  const order = items.indexOf(active);
  const counter = String(order + 1).padStart(2, "0");
  const total = String(items.length).padStart(2, "0");

  const apply = useCallback((nextFilter: Filter, next: Destination) => {
    if (next === framedSelection.current && nextFilter === framedFilter.current) return;
    framedSelection.current = next;
    framedFilter.current = nextFilter;
    setScene({ category: nextFilter, active: next });
  }, []);

  const align = useCallback((place: Destination, filter: Filter, force = false) => {
    const current = trigger.current;
    if (!current || (!force && !current.isActive)) {
      if (force) runway.current?.scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    const options = expeditionPlaces.filter((item) => filter === "All" || item.category === filter);
    const fraction = (options.indexOf(place) + 0.5) / options.length;
    window.scrollTo({ top: current.start + (current.end - current.start) * fraction, behavior: "instant" });
    runway.current?.style.setProperty("--atlas-progress", String(fraction));
  }, []);

  useLayoutEffect(() => {
    const root = runway.current;
    if (!root) return;
    const motion = gsap.matchMedia(root);
    motion.add("(min-width: 1000px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)", () => {
      const control = ScrollTrigger.create({
        trigger: root, start: "top top",
        end: () => `+=${root.offsetHeight - (dock.current?.offsetHeight ?? 0)}`,
        onUpdate(self) {
          if (mapDialog.current?.open) return;
          const nextFilter = framedFilter.current;
          const options = expeditionPlaces.filter((item) => nextFilter === "All" || item.category === nextFilter);
          const index = Math.min(options.length - 1, Math.floor(self.progress * options.length));
          apply(nextFilter, options[index]);
          root.style.setProperty("--atlas-progress", String(self.progress));
        },
      });
      trigger.current = control;
      return () => { trigger.current = null; root.style.removeProperty("--atlas-progress"); };
    });
    return () => motion.revert();
  }, [apply]);

  useLayoutEffect(() => {
    if (!request) return;
    // This navigation starts in another scene. Move to the corresponding stop after the atlas mounts.
    const frame = requestAnimationFrame(() => {
      apply("All", request.place);
      align(request.place, "All", true);
      dock.current?.querySelector<HTMLElement>("#district-atlas-title")?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [request, apply, align]);

  function select(place: Destination, sync = true) {
    apply(category, place);
    if (sync) align(place, category);
  }

  function filter(next: Filter) {
    const options = expeditionPlaces.filter((item) => next === "All" || item.category === next);
    const place = options.includes(active) ? active : options[0];
    apply(next, place);
    align(place, next);
  }

  function step(by: number) {
    select(items[(order + by + items.length) % items.length]);
  }

  function indexKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
      : event.key in steps ? (index + steps[event.key] + items.length) % items.length : -1;
    if (next < 0) return;
    event.preventDefault();
    select(items[next]);
    event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus({ preventScroll: true });
  }

  function openMap() {
    setDialogOpen(true);
    mapDialog.current?.showModal();
    modalClose.current?.focus({ preventScroll: true });
  }

  return (
    <section ref={runway} className={styles.atlasRunway} id="district-atlas" aria-labelledby="district-atlas-title" data-atlas-runway="">
      <div className={styles.atlasDock} ref={dock}>
        <article className={styles.feature} data-feature={active.id}>
          <DestinationPhoto place={active} />
          <div className={styles.featureShade} aria-hidden="true" />
          <div className={`${styles.container} ${styles.featureInner}`}>
            <div className={styles.featureCopy}>
              <h2 tabIndex={-1} id="district-atlas-title" className={styles.label}>Living Atlas</h2>
              <p className={styles.label}>{expeditionNumber(active)} / {active.category}</p>
              <CurtainText key={active.id} as="h3" className={styles.featureTitle} lines={[active.name]} trigger="entrance" duration={0.52} />
              <p className={styles.featureDescription}>{active.description}</p>
              <a href={directionsFor(active)} target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
            <div className={styles.featureActions}>
              <div className={styles.arrows}>
                <button type="button" onClick={() => step(-1)} aria-label="Previous destination"><ArrowLeft size={18} aria-hidden="true" /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next destination"><ArrowRight size={18} aria-hidden="true" /></button>
              </div>
              <span>{counter} — {total}</span>
            </div>
          </div>
        </article>

        <div className={`${styles.container} ${styles.atlasTools}`}>
          <div className={styles.atlasIndex} role="group" aria-label="Destination index">
            {items.map((place, index) => (
              <button key={place.id} type="button" aria-pressed={active === place} onClick={() => select(place)}
                data-atlas-index={place.id} onKeyDown={(event) => indexKeys(event, index)}>
                <span className={styles.indexDot} aria-hidden="true" /><small>{expeditionNumber(place)}</small>{place.name}
              </button>
            ))}
          </div>
          <div className={styles.atlasMini}>
            <div>
              <div className={styles.filters} role="group" aria-label="Filter destinations">
                {filters.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => filter(item)}>{item}</button>)}
              </div>
              <p className={styles.area}>{active.localArea}</p>
              <div className={styles.atlasLinks}>
                <a href={active.source}>Visitor information <ArrowUpRight size={14} aria-hidden="true" /></a>
                <a href={destinationMap(active)} target="_blank" rel="noopener noreferrer">OpenStreetMap <ArrowUpRight size={14} aria-hidden="true" /></a>
                <button type="button" onClick={() => add(active)} disabled={draft.includes(active.id)}><Plus size={16} aria-hidden="true" /> {draft.includes(active.id) ? "Added to itinerary" : "Add to itinerary"}</button>
                {!!draft.length && <a href="#itinerary">View itinerary ({draft.length})</a>}
              </div>
              <button className={styles.mapExpand} type="button" ref={mapButton} onClick={openMap}>
                Expand map <Maximize2 size={15} aria-hidden="true" />
              </button>
            </div>
            <div className={styles.mapFrame}>
              <DistrictMap items={items} active={active} select={select} />
              <a className={styles.mapCredit} href="#explore-credits">Map and terrain credits</a>
            </div>
          </div>
          <div className={styles.atlasProgress} style={{ "--atlas-selected": (order + 1) / items.length } as CSSProperties} aria-hidden="true"><span /></div>
        </div>
      </div>
      <dialog className={styles.mapDialog} aria-labelledby="district-map-title" ref={mapDialog}
        onClose={() => {
          setDialogOpen(false);
          align(framedSelection.current, framedFilter.current);
          mapButton.current?.focus({ preventScroll: true });
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const options = [...event.currentTarget.querySelectorAll<HTMLElement>("button:not([disabled]), [tabindex='0']")];
          const first = options[0];
          const last = options.at(-1);
          if (event.shiftKey ? document.activeElement === first : document.activeElement === last) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }}>
        <div className={styles.dialogTop}>
          <h2 id="district-map-title">Map of Palakkad</h2>
          <button type="button" ref={modalClose} aria-label="Close map" onClick={() => mapDialog.current?.close()}><X size={21} aria-hidden="true" /></button>
        </div>
        {dialogOpen && <div className={styles.dialogMap}><DistrictMap items={items} active={active} select={(p) => select(p, false)} /></div>}
        <p>{active.name} · {active.localArea}</p>
      </dialog>
    </section>
  );
}
