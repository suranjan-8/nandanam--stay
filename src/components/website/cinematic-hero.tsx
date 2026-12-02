"use client";

import { ArrowDown, ArrowDownRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { gsap } from "@/components/motion/gsap";
import { CurtainText } from "@/components/motion/curtain-text";
import { Button } from "@/components/ui/button";
import { StayNavigation } from "./stay-navigation";
import styles from "./cinematic-hero.module.css";

const slides = [
  {
    name: "The Residence",
  image: "/images/property/nandanam-hero.webp.png",
    description: "A tiled Kerala residence framed by tropical foliage",
    position: "66% center",
    portraitPosition: "64% center",
  },
  {
    name: "The Verandah",
    image: "/images/illustrative/hero/verandah.webp",
    description: "A timber verandah looking out over a shaded courtyard",
    position: "63% center",
    portraitPosition: "62% center",
  },
  {
    name: "The Garden",
    image: "/images/illustrative/hero/garden.webp",
    description: "A garden path winding past ferns toward a timber pavilion",
    position: "65% center",
    portraitPosition: "59% center",
  },
];

export function CinematicHero() {
  const [{ active: activeSlide, previous: previousSlide }, setSlide] = useState({
    active: 0,
    previous: -1,
  });
  const [mountedSlides, setMountedSlides] = useState([0]);
  const requestedSlide = useRef(0);
  const loadedSlides = useRef(new Set([0]));
  const stage = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const indicators = useRef<(HTMLButtonElement | null)[]>([]);
  const slide = slides[activeSlide];

  function activateSlide(index: number) {
    setSlide((current) => current.active === index ? current : { active: index, previous: current.active });
  }

  function selectSlide(index: number, focus = false) {
    requestedSlide.current = index;
    if (loadedSlides.current.has(index)) activateSlide(index);
    else setMountedSlides((current) => current.includes(index) ? current : [...current, index]);
    if (focus) indicators.current[index]?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const stageNode = stage.current;
    const backdropNode = backdrop.current;
    if (!stageNode || !backdropNode) return;

    const motion = gsap.matchMedia(stageNode);

    motion.add("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)", () => {
      const moveX = gsap.quickTo(backdropNode, "x", { duration: 0.9, ease: "power3.out" });
      const moveY = gsap.quickTo(backdropNode, "y", { duration: 0.9, ease: "power3.out" });

      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const bounds = stageNode.getBoundingClientRect();
        moveX(((event.clientX - bounds.left) / bounds.width - 0.5) * -16);
        moveY(((event.clientY - bounds.top) / bounds.height - 0.5) * -12);
      };

      function reset() {
        moveX(0);
        moveY(0);
      }

      stageNode.addEventListener("pointermove", move);
      stageNode.addEventListener("pointerleave", reset);
      return () => {
        stageNode.removeEventListener("pointermove", move);
        stageNode.removeEventListener("pointerleave", reset);
      };
    });

    return () => motion.revert();
  }, []);

  return (
    <div className={styles.stage} ref={stage}>
      <div className={styles.media} aria-hidden="true">
        <div className={styles.backdrop} ref={backdrop}>
          {mountedSlides.map((index) => {
            const { image, position, portraitPosition, name } = slides[index];
            return (
              <div
                className={styles.frame}
                data-active={index === activeSlide}
                data-previous={index === previousSlide}
                key={name}
                style={{ "--photo-position": position, "--portrait-position": portraitPosition } as CSSProperties}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="(max-aspect-ratio: 1/1) 178vh, 104vw"
                  preload={index === 0}
                  loading={index === 0 ? undefined : "eager"}
                  onLoad={() => {
                    loadedSlides.current.add(index);
                    if (requestedSlide.current === index) activateSlide(index);
                  }}
                  onError={() => {
                    if (index !== 0) setMountedSlides((current) => current.filter((item) => item !== index));
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.shade} aria-hidden="true" />

      <StayNavigation onHome={() => selectSlide(0)} />

      <div id="main" tabIndex={-1} className={`page-container ${styles.main}`}>
        <div className={styles.content}>
          <p className={styles.eyebrow}>The Living Residence</p>
          <CurtainText
            as="h1"
            id="hero-title"
            className={styles.title}
            lines={["Space to", { text: "simply be.", italic: true }]}
            trigger="entrance"
            splitBy="words"
          />
          <p className={styles.description}>
            A private five-bedroom residence in Palakkad, where architecture, nature and quieter living come together.
          </p>
          <div className={styles.actions}>
            <Button asChild className={styles.primary}>
              <Link href="/booking">Book a Stay <ArrowUpRight size={16} aria-hidden="true" /></Link>
            </Button>
            <Button asChild variant="outline" className={styles.explore}>
              <a href="#property-story">Explore the Residence <ArrowDownRight size={16} aria-hidden="true" /></a>
            </Button>
          </div>
        </div>

        <div className={styles.controls} role="group" aria-label="Residence gallery slides">
          <span className={styles.counter} aria-hidden="true">
            {String(activeSlide + 1).padStart(2, "0")}
            <span> / {String(slides.length).padStart(2, "0")}</span>
          </span>
          {slides.map(({ name }, index) => (
            <button
              key={name}
              ref={(button) => { indicators.current[index] = button; }}
              type="button"
              aria-label={`Show ${name.toLowerCase()}, slide ${index + 1} of ${slides.length}`}
              aria-pressed={activeSlide === index}
              className={styles.indicator}
              onClick={() => selectSlide(index)}
              onKeyDown={(event) => {
                const offset = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
                if (!offset) return;
                event.preventDefault();
                selectSlide((index + offset + slides.length) % slides.length, true);
              }}
            >
              <span aria-hidden="true" />
            </button>
          ))}
          <span className="sr-only" role="status">{slide.name}. {slide.description}.</span>
        </div>

        <div className={styles.footer}>
          <div id="hero-details" className={styles.details} tabIndex={-1}>
            <span className={styles.location}>Palakkad, Kerala, India</span>
            <span className={styles.illustrative}>Illustrative imagery</span>
          </div>
          <a className={styles.scrollCue} href="#property-story" aria-label="Scroll to the property story">
            <ArrowDown size={19} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
