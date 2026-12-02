"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger } from "@/components/motion/gsap";

const compactQuery = "(max-width: 680px)";

export function ExperienceMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const page = root.current;
    const journey = page?.querySelector<HTMLElement>("[data-living-path]");
    const svg = journey?.querySelector<SVGSVGElement>("[data-path-svg]");
    if (!page || !journey || !svg) return;

    const chapters = Array.from(journey.querySelectorAll<HTMLElement>("[data-experience-chapter]"));
    const figures = chapters.map((section) => section.querySelector<HTMLElement>("[data-path-figure]")!);
    const bases = Array.from(svg.querySelectorAll<SVGPathElement>("[data-path-base]"));
    const lines = Array.from(svg.querySelectorAll<SVGPathElement>("[data-path-active]"));
    const markers = Array.from(svg.querySelectorAll<SVGGElement>("[data-path-marker]"));
    const clearance = svg.querySelector<SVGPathElement>("[data-trail-clearance]");
    const lengths = lines.map(() => 0);
    const progress = lines.map(() => 1);
    const lastDot = lines.map(() => -1);
    const compact = window.matchMedia(compactQuery);
    const triggers = new Set<ScrollTrigger>();
    let frame = 0;

    function draw(index: number, amount: number) {
      const line = lines[index];
      const count = amount >= 1 ? -2 : Math.floor(amount * lengths[index] / 5);
      progress[index] = amount;
      line.dataset.progress = String(amount);
      if (count !== lastDot[index]) {
        lastDot[index] = count;
        line.setAttribute("visibility", count === 0 ? "hidden" : "visible");
        line.setAttribute("stroke-dasharray", count <= 0 ? "1 4" : `${"1 4 ".repeat(count - 1)}1 ${lengths[index] + 5}`);
      }
      markers[index].lastElementChild?.setAttribute("opacity", String(Math.max(0, Math.min(1, (amount - 0.45) * 7))));
    }

    function measure() {
      if (!journey || !svg) return;
      const bounds = journey.getBoundingClientRect();
      const mobile = compact.matches;
      const anchors = figures.map((figure) => {
        const box = figure.getBoundingClientRect();
        return {
          x: box.left - bounds.left + (mobile ? -12 : box.width * 0.56),
          y: box.top - bounds.top + box.height * (mobile ? 0.53 : 0.81),
        };
      });
      const copyBounds = chapters.map((chapter) => chapter.querySelector("[data-chapter-copy]")!.getBoundingClientRect());
      svg.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
      const cutouts = copyBounds.map((copy) => {
        const padding = mobile ? 4 : 9;
        const width = copy.width + padding * 2;
        return `M ${copy.left - bounds.left - padding} ${copy.top - bounds.top - padding} h ${width} v ${copy.height + padding * 2} h ${-width} Z`;
      });
      clearance?.setAttribute("d", `M 0 0 H ${bounds.width} V ${bounds.height} H 0 Z ${cutouts.join(" ")}`);
      bases.forEach((base, index) => {
        const a = anchors[index];
        const b = anchors[index + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        let curve: string;
        if (mobile) {
          curve = `C ${a.x - 8} ${a.y + dy * 0.31} ${b.x + 8} ${a.y + dy * 0.7} ${b.x} ${b.y}`;
        } else if (dx < 0) {
          const middle = a.x + dx * 0.43;
          const underCopy = Math.max(b.y + 22, copyBounds[index + 1].bottom - bounds.top + 19);
          curve = `C ${a.x - dx * 0.23} ${a.y + dy * 0.63} ${middle - dx * 0.21} ${underCopy} ${middle} ${underCopy} S ${b.x - dx * 0.13} ${underCopy + 9} ${b.x} ${b.y}`;
        } else {
          curve = `C ${a.x + dx * 0.31} ${a.y + dy * 0.78} ${b.x - dx * 0.28} ${b.y - dy * 0.4} ${b.x} ${b.y}`;
        }
        const d = `M ${a.x} ${a.y} ${curve}`;
        base.setAttribute("d", d);
        lines[index].setAttribute("d", d);
        lengths[index] = base.getTotalLength();
        lastDot[index] = -1;
        draw(index, progress[index]);
        const dot = base.getPointAtLength(lengths[index] * 0.51);
        markers[index].setAttribute("transform", `translate(${dot.x} ${dot.y})`);
      });
    }

    const update = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        measure();
        triggers.forEach((trigger) => trigger.refresh());
      });
    };

    measure();
    const observer = new ResizeObserver(update);
    observer.observe(journey);
    figures.forEach((figure) => observer.observe(figure));
    compact.addEventListener("change", update);

    const motion = gsap.matchMedia(page);
    motion.add(
      { active: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 681px)" },
      ({ conditions }) => {
        if (!conditions?.active) return;
        const desktop = Boolean(conditions.desktop);
        const remember = <T extends gsap.core.Tween | gsap.core.Timeline>(animation: T): T => {
          if (animation.scrollTrigger) triggers.add(animation.scrollTrigger);
          return animation;
        };

        chapters.slice(0, -1).forEach((section, index) => {
          const state = { amount: 0 };
          draw(index, 0);
          remember(gsap.to(state, {
            amount: 1, ease: "none", onUpdate: () => draw(index, state.amount),
            scrollTrigger: {
              trigger: section, start: "center 78%",
              endTrigger: chapters[index + 1], end: "center 72%",
              scrub: true,
            },
          }));
        });

        const hero = page.querySelector("[data-experience-hero]");
        const heroPhoto = page.querySelector("[data-experience-hero-photo]");
        if (hero && heroPhoto) {
          gsap.fromTo(heroPhoto, { scale: 1.045 }, { scale: 1.095, duration: 4.8, ease: "power1.out" });
          if (desktop) remember(gsap.to(heroPhoto, {
            yPercent: 4, ease: "none",
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
          }));
        }

        chapters.forEach((section) => {
          const id = section.dataset.experienceChapter;
          const mask = section.querySelector("[data-photo-mask]");
          const photoLayers = section.querySelectorAll("[data-photo-layer]");
          const number = section.querySelector("[data-experience-number]");
          const separateHeading = section.querySelector("[data-path-heading-motion]");
          const lede = section.querySelector("[data-experience-lede]");
          const opening = id === "craft" ? 0.88 : id === "evening" ? 0.72 : 0.62;

          if (mask) remember(gsap.fromTo(mask, { scale: desktop ? 0.9 : 0.96 }, {
            scale: 1, ease: "power2.out", duration: opening,
            scrollTrigger: { trigger: section, start: "top 89%", once: true },
          }));

          if (number && lede) {
            const copy = remember(gsap.timeline({ scrollTrigger: { trigger: section, start: "top 86%", once: true } }));
            copy.from(number, { y: 6, duration: 0.48, ease: "power2.out", clearProps: "transform" }, 0)
              .from(lede, { y: id === "flavours" ? 10 : 5, duration: 0.56, ease: "power2.out", clearProps: "transform" }, 0.1);
          }

          if (desktop) {
            remember(gsap.fromTo(photoLayers, { yPercent: id === "evening" ? -1 : -2 }, {
              yPercent: id === "evening" ? 1 : 2.5, ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
            }));
            if (separateHeading) remember(gsap.fromTo(separateHeading, { y: 7 }, {
              y: -4, ease: "none",
              scrollTrigger: { trigger: section, start: "top 88%", end: "top 38%", scrub: true },
            }));
          }
        });

        const palakkad = page.querySelector<HTMLElement>("[data-experience-chapter='palakkad']");
        const viewport = palakkad?.querySelector<HTMLElement>("[data-photo-viewport]");
        if (desktop && palakkad && viewport) {
          let distance = 0;
          const paint = (trigger: ScrollTrigger) => { viewport.scrollLeft = trigger.progress * distance; };
          triggers.add(ScrollTrigger.create({
            trigger: palakkad, start: "top 62%", end: "bottom 46%",
            onUpdate: paint,
            onRefresh(trigger) {
              distance = viewport.scrollWidth - viewport.clientWidth;
              paint(trigger);
            },
          }));
        }

        const evening = page.querySelector("[data-experience-chapter='evening']");
        const wash = page.querySelector("[data-evening-wash]");
        if (evening && wash) remember(gsap.fromTo(wash, { opacity: 0 }, {
          opacity: 1, ease: "none",
          scrollTrigger: { trigger: evening, start: "top 86%", end: "bottom 60%", scrub: true },
        }));

        const invitation = page.querySelector("[data-experience-invitation]");
        const invitationPhoto = page.querySelector("[data-invitation-photo]");
        if (invitation && invitationPhoto) remember(gsap.fromTo(invitationPhoto, {
          scale: 0.96, opacity: 0.85,
        }, {
          scale: 1, opacity: 1, ease: "power2.out", duration: 0.78,
          scrollTrigger: { trigger: invitation, start: "top 94%", once: true },
        }));

        return () => {
          triggers.clear();
          lines.forEach((_, index) => draw(index, 1));
          if (viewport) viewport.scrollLeft = 0;
        };
      },
    );

    return () => {
      cancelAnimationFrame(frame);
      compact.removeEventListener("change", update);
      observer.disconnect();
      motion.revert();
    };
  }, []);

  return <main ref={root} id="main" tabIndex={-1}>{children}</main>;
}
