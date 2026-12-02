"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { gsap } from "@/components/motion/gsap";
import { CurtainText } from "@/components/motion/curtain-text";
import { demoRooms } from "@/data/demo/rooms";
import { property } from "@/data/property";
import styles from "./accommodation-showcase.module.css";

const modes = [
  { id: "rooms", label: "Individual Rooms" },
  { id: "residence", label: "Entire Residence" },
] as const;

type Mode = (typeof modes)[number]["id"];

const roomImageDescriptions = [
  "Warm light falls across a linen-covered bed beside an open timber window",
  "Sunlight filters through timber doors into a bedroom facing a leafy courtyard",
  "An ivory bedroom with wide timber shutters and a woven chair",
  "A linen-covered bed beneath a sloping timber ceiling beside a balcony",
  "A quiet timber bedroom with shuttered windows overlooking the canopy",
];

const rooms = demoRooms.map(({ id, label, floor }, index) => ({
  id,
  label,
  detail: floor === "ground" ? "Ground Floor" : "First Floor",
  number: String(index + 1).padStart(2, "0"),
  image: index === 0
    ? "/images/illustrative/accommodation/bedroom-doorway.webp"
    : `/images/illustrative/accommodation/bedroom-${index + 1}.webp`,
  alt: roomImageDescriptions[index],
}));

const residence = {
  id: "entire-residence",
  label: "Entire Residence",
  detail: `${property.bedrooms} Bedrooms · Two Floors`,
  image: "/images/illustrative/hero/residence.webp",
  alt: "A traditional Kerala residence, with tiled roofs and a timber verandah framed by trees",
};
const photographs = [...rooms, residence];

function nextIndex(event: KeyboardEvent, index: number, count: number) {
  switch (event.key) {
    case "ArrowRight": return (index + 1) % count;
    case "ArrowLeft": return (index + count - 1) % count;
    case "Home": return 0;
    case "End": return count - 1;
    default: return null;
  }
}

export function AccommodationShowcase() {
  const [{ mode, room, previous }, setSelection] = useState({ mode: "rooms" as Mode, room: 0, previous: -1 });
  const section = useRef<HTMLElement>(null);
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const roomButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const photoIndex = mode === "rooms" ? room : rooms.length;
  const active = photographs[photoIndex];

  function select(nextMode: Mode, nextRoom: number) {
    setSelection((current) => {
      if (current.mode === nextMode && current.room === nextRoom) return current;
      return { mode: nextMode, room: nextRoom, previous: current.mode === "rooms" ? current.room : rooms.length };
    });
  }

  useEffect(() => {
    const node = section.current;
    if (!node) return;
    const motion = gsap.matchMedia(node);

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const image = node.querySelector("[data-accommodation-reveal]");
      const parallax = node.querySelector("[data-accommodation-parallax]");

      gsap.from(image, {
        clipPath: "inset(16% 0% 0% 7%)",
        opacity: 0.72,
        duration: 1.15,
        ease: "power3.out",
        scrollTrigger: { trigger: image, start: "top 90%", once: true },
      });

      gsap.fromTo(parallax, { yPercent: -2.3 }, {
        yPercent: 2.3,
        ease: "none",
        scrollTrigger: { trigger: image, start: "top bottom", end: "bottom top", scrub: 0.7 },
      });
    });

    return () => motion.revert();
  }, []);

  return (
    <section className={styles.section} ref={section} id="accommodation" aria-labelledby="accommodation-title">
      <svg className={styles.definitions} aria-hidden="true">
        <defs>
          <clipPath id="accommodation-opening" clipPathUnits="objectBoundingBox">
            <path d="M 0 1 C .037 .48 .29 0 .682 0 H 1 V 1 Z" />
          </clipPath>
          <clipPath id="accommodation-opening-compact" clipPathUnits="objectBoundingBox">
            <path d="M 0 1 L 0 .83 C 0 .38 .197 0 .50 0 H 1 V 1 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className={styles.kicker}>
        <span>02 / The Accommodation</span>
        <span className={styles.rule} aria-hidden="true" />
        <span>Nandanam Stay</span>
      </div>

      <div className={styles.composition}>
        <div className={styles.copy}>
          <CurtainText
            id="accommodation-title"
            className={styles.heading}
            lines={["Spaces to call", { text: "your own.", italic: true }]}
          />
          <p className={styles.description}>A room for yourself,<br />or a residence to share.</p>
          <div className={styles.tabs} role="tablist" aria-label="Accommodation type">
            {modes.map(({ id, label }, index) => (
              <button
                className={styles.tab}
                type="button"
                role="tab"
                id={`accommodation-tab-${id}`}
                aria-controls={`accommodation-panel-${id}`}
                aria-selected={mode === id}
                tabIndex={mode === id ? 0 : -1}
                ref={(button) => { tabButtons.current[index] = button; }}
                key={id}
                onClick={() => select(id, room)}
                onKeyDown={(event) => {
                  const next = nextIndex(event, index, modes.length);
                  if (next === null) return;
                  event.preventDefault();
                  select(modes[next].id, room);
                  tabButtons.current[next]?.focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.visual}>
          <div
            id={`accommodation-panel-${mode}`}
            role="tabpanel"
            aria-labelledby={`accommodation-tab-${mode}`}
            aria-describedby="accommodation-imagery"
            tabIndex={0}
            className={styles.opening}
          >
            <div className={styles.reveal} data-accommodation-reveal>
              <div
                className={styles.parallax}
                data-accommodation-parallax
                data-has-selection={previous >= 0}
              >
                {photographs.map(({ id, image, alt }, index) => (
                  <div
                    key={id}
                    className={styles.frame}
                    data-active={photoIndex === index}
                    data-previous={previous === index}
                    aria-hidden={photoIndex !== index}
                  >
                    <Image src={image} alt={alt} fill sizes="(max-width: 760px) 100vw, 65vw" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div id={`accommodation-panel-${mode === "rooms" ? "residence" : "rooms"}`} role="tabpanel" hidden />
          <p className={styles.disclosure} id="accommodation-imagery">Illustrative imagery</p>
        </div>
      </div>

      <div className={styles.footer}>
        <div aria-live="polite" aria-atomic="true">
          <div className={styles.details} key={active.id}>
            <h3>
              {mode === "rooms" && <span className={styles.roomPrefix} aria-hidden="true">{rooms[room].number} —</span>}
              <span>{active.label}</span>
            </h3>
            <p>{active.detail}</p>
          </div>
        </div>

        {mode === "rooms" && (
          <div className={styles.roomSelectors} role="group" aria-label="Select a bedroom">
            {rooms.map(({ id, label, number, detail }, index) => (
              <button
                key={id}
                ref={(button) => { roomButtons.current[index] = button; }}
                type="button"
                className={styles.roomButton}
                aria-label={`${label}, ${detail}`}
                aria-pressed={room === index}
                onClick={() => select("rooms", index)}
                onKeyDown={(event) => {
                  const next = nextIndex(event, index, rooms.length);
                  if (next === null) return;
                  event.preventDefault();
                  select("rooms", next);
                  roomButtons.current[next]?.focus();
                }}
              >
                {number}
              </button>
            ))}
          </div>
        )}

        <Link href={mode === "rooms" ? "/rooms" : "/residence"} className={styles.link}>
          {mode === "rooms" ? "Explore Accommodation" : "Explore the Residence"}
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
