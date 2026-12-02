"use client";

import Image from "next/image";
import { Armchair, BookOpen, CookingPot, Flame, House, Sprout } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { gsap } from "@/components/motion/gsap";
import styles from "./day-at-nandanam.module.css";

const imageRoot = "/images/illustrative/experience";
const propertyRoot = "/images/property/spatial-explorer";
const moments = [
  { name: "Morning", label: "Outdoors", image: `${imageRoot}/morning.webp`, position: "44% center" },
  { name: "Afternoon", label: "Unhurried", image: `${imageRoot}/afternoon.webp`, position: "53% center" },
  { name: "Evening", label: "Together", image: `${imageRoot}/evening.webp`, position: "65% center" },
] as const;

const amenities = [
  { name: "Open Garden", line: "A moment outdoors", detail: "Take in the morning light and tropical greenery.", icon: Sprout, moment: 0 },
  { name: "Private Library", line: "A little quiet", detail: "Set aside time for a book and a slower afternoon.", icon: BookOpen, moment: 1 },
  { name: "Cook Facility", line: "Flavours of home", detail: "Ask the owner about cooking arrangements for your stay.", icon: CookingPot, moment: 1 },
  { name: "Verandah", line: "Time to slow down", detail: "Spend a quiet moment on the covered front verandah.", icon: House, moment: 1, image: `${propertyRoot}/verandah.webp`, position: "60% center" },
  { name: "Living & Dining", line: "Spaces to gather", detail: "Come together in the residence’s shared spaces.", icon: Armchair, moment: 2, image: `${propertyRoot}/entrance-hall.webp`, position: "50% center" },
  { name: "Bonfire", line: "Evenings together", detail: "Ask the owner about gathering around a fire after dusk.", icon: Flame, moment: 2 },
] satisfies readonly {
  name: string;
  line: string;
  detail: string;
  icon: typeof Sprout;
  moment: number;
  image?: string;
  position?: string;
}[];

const heading = ["A Day at", { text: "Nandanam.", italic: true }] as const;
const wrap = (index: number) => (index + moments.length) % moments.length;

export function DayAtNandanam() {
  const [selection, setSelection] = useState<{ moment: number; amenity: number | null }>({ moment: 1, amenity: null });
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLDivElement>(null);
  const revealAmenity = useRef(false);
  const pending = useRef<{ element: HTMLElement; bounds: DOMRect }[] | null>(null);
  const rearrangement = useRef<gsap.core.Timeline | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const swipeTime = useRef(0);
  const activeAmenity = selection.amenity === null ? null : amenities[selection.amenity];

  function select(moment: number, amenity: number | null = null) {
    if (moment === selection.moment && amenity === selection.amenity) return;
    if (stage.current && moment !== selection.moment && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pending.current = Array.from(stage.current.querySelectorAll<HTMLElement>("[data-experience-panel]"), (element) => ({
        element,
        bounds: element.getBoundingClientRect(),
      }));
    }
    setSelection({ moment, amenity });
  }

  useLayoutEffect(() => {
    const state = pending.current;
    pending.current = null;
    if (!state) return;

    rearrangement.current?.kill();
    const elements = state.map(({ element }) => element);
    gsap.set(elements, { clearProps: "transform,width,height" });
    const destinations = elements.map((element) => element.getBoundingClientRect());
    const animation = gsap.timeline({
      defaults: { duration: 0.78, ease: "power3.inOut" },
      onComplete: () => { rearrangement.current = null; },
    });
    state.forEach(({ element, bounds }, index) => {
      const end = destinations[index];
      animation.fromTo(element, {
        x: bounds.x - end.x,
        y: bounds.y - end.y,
        width: bounds.width,
        height: bounds.height,
      }, {
        x: 0,
        y: 0,
        width: end.width,
        height: end.height,
        clearProps: "transform,width,height",
      }, 0);
    });
    rearrangement.current = animation;
  }, [selection.moment]);

  useLayoutEffect(() => {
    if (!revealAmenity.current) return;
    revealAmenity.current = false;
    const frame = stage.current;
    if (!frame) return;
    const bottom = frame.getBoundingClientRect().bottom;
    if (bottom >= 80 && bottom <= window.innerHeight) return;
    frame.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [selection.amenity]);

  useEffect(() => {
    const frame = stage.current;
    if (!frame) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(frame.querySelectorAll("[data-experience-media]"), { yPercent: -1.5 }, {
        yPercent: 1.5,
        ease: "none",
        scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
      });
      return () => { rearrangement.current?.progress(1); };
    });
    const observer = new ResizeObserver(() => { rearrangement.current?.progress(1); });
    observer.observe(frame);
    return () => {
      observer.disconnect();
      media.revert();
    };
  }, []);

  function moveWithKeys(event: KeyboardEvent<HTMLElement>, index: number, focusTimeline: boolean) {
    const target = { ArrowLeft: wrap(index - 1), ArrowRight: wrap(index + 1), Home: 0, End: moments.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    select(target);
    if (focusTimeline) timeline.current?.querySelectorAll("button")[target]?.focus();
    else stage.current?.querySelectorAll("button")[target]?.focus({ preventScroll: true });
  }

  function startGesture(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    swipeTime.current = 0;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function endGesture(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    pointer.current = null;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (Math.abs(x) < 42 || Math.abs(x) < Math.abs(y) * 1.3) return;
    swipeTime.current = event.timeStamp;
    select(wrap(selection.moment + (x < 0 ? 1 : -1)));
  }

  return (
    <section className={styles.section} id="a-day-at-nandanam" aria-labelledby="day-at-nandanam-title">
      <div className={styles.container}>
        <div className={styles.kicker}>
          <span>04 / The Experience</span>
          <span aria-hidden="true" />
          <span>Nandanam Stay</span>
        </div>
        <div className={styles.editorial}>
          <div className={styles.intro}>
            <CurtainText id="day-at-nandanam-title" lines={heading} className={styles.heading} />
            <p className={styles.lede}>A quiet rhythm of simple pleasures, through the day at Nandanam Stay.</p>
          </div>
          <div className={styles.gallery}>
            <div
              ref={stage}
              className={styles.stage}
              aria-label="Photographs through the day"
              role="group"
              onPointerDown={startGesture}
              onPointerUp={endGesture}
              onPointerCancel={() => { pointer.current = null; }}
              onClickCapture={(event) => {
                if (!swipeTime.current || event.timeStamp - swipeTime.current > 400 || event.detail === 0) return;
                swipeTime.current = 0;
                event.stopPropagation();
              }}
            >
              {moments.map((moment, index) => {
                const slot = index === selection.moment ? "center" : index === wrap(selection.moment - 1) ? "left" : "right";
                const amenity = slot === "center" ? activeAmenity : null;
                return (
                  <button
                    key={moment.name}
                    type="button"
                    data-experience-panel=""
                    data-slot={slot}
                    className={styles.panel}
                    aria-pressed={slot === "center"}
                    onClick={() => select(index)}
                    onKeyDown={(event) => moveWithKeys(event, index, false)}
                  >
                    <span className={styles.photo} data-experience-media="">
                      <Image src={moment.image} alt="" fill sizes="(max-width: 680px) 76vw, (max-width: 1050px) 45vw, 36vw" style={{ objectPosition: moment.position }} draggable={false} />
                      {amenity?.image && (
                        <Image key={amenity.image} className={styles.replacement} src={amenity.image} alt="" fill sizes="(max-width: 680px) 76vw, (max-width: 1050px) 45vw, 36vw" style={{ objectPosition: amenity.position }} draggable={false} />
                      )}
                    </span>
                    <span className={styles.caption} key={amenity?.name ?? moment.name}>
                      <span>{moment.name}</span>
                      <strong>{amenity?.name ?? moment.label}</strong>
                      {amenity && <small>{amenity.detail}</small>}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className={styles.credit}>{activeAmenity?.image ? "Centre: property photograph · Sides: illustrative imagery" : "Illustrative imagery"}</p>
          </div>
        </div>
        <div ref={timeline} className={styles.timeline} role="group" aria-label="Choose a time of day">
          {moments.map((moment, index) => (
            <button
              key={moment.name}
              type="button"
              aria-pressed={index === selection.moment}
              onClick={() => select(index)}
              onKeyDown={(event) => moveWithKeys(event, index, true)}
            >
              <span aria-hidden="true" />
              {moment.name}
            </button>
          ))}
        </div>
        <div id="stay-amenities" className={styles.amenities} role="group" aria-label="Explore the amenities">
          {amenities.map(({ name, line, icon: Icon, moment }, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={index === selection.amenity}
              onClick={() => {
                revealAmenity.current = index !== selection.amenity;
                select(moment, revealAmenity.current ? index : null);
              }}
            >
              <Icon aria-hidden="true" strokeWidth={1.15} />
              <strong>{name}</strong>
              <span>{line}</span>
            </button>
          ))}
        </div>
        <p className={styles.note}>Facility access, service availability and charges are subject to owner confirmation.</p>
        <p className="sr-only" role="status">
          {activeAmenity ? `${activeAmenity.name}. ${activeAmenity.detail} ${activeAmenity.image ? "Property photograph." : "Illustrative imagery."}` : `${moments[selection.moment].name} — ${moments[selection.moment].label}. Illustrative imagery.`}
        </p>
      </div>
    </section>
  );
}
