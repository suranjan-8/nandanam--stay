"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import styles from "./residence.module.css";

export function ResidenceMotion({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = main.current;
    if (!root) return;
    const motion = gsap.matchMedia(root);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const arrival = root.querySelector("[data-residence-arrival]");
      gsap.from(arrival, { clipPath: "inset(0% 10% 0% 0%)", opacity: 0.7, duration: 0.87, ease: "power3.out", clearProps: "clipPath,opacity" });

      root.querySelectorAll<HTMLElement>("[data-residence-reveal]").forEach((frame) => {
        gsap.from(frame, {
          opacity: 0.75, y: 12, duration: 0.72, ease: "power2.out", clearProps: "opacity,transform",
          scrollTrigger: { trigger: frame, start: "top 92%", once: true },
        });
      });

      root.querySelectorAll<HTMLElement>("[data-residence-parallax]").forEach((image) => {
        gsap.fromTo(image, { yPercent: -1.4 }, {
          yPercent: 1.4, ease: "none",
          scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      const elevation = root.querySelector("[data-residence-elevation]");
      if (elevation) gsap.fromTo(elevation.querySelectorAll("path"), { strokeDashoffset: 1 }, {
        strokeDashoffset: 0, duration: 0.69, stagger: 0.029, ease: "power2.out", clearProps: "strokeDashoffset",
        scrollTrigger: { trigger: elevation, start: "top 91%", once: true },
      });
    });
    return () => motion.revert();
  }, []);

  function discover(event: MouseEvent<HTMLElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (!(event.target instanceof Element) || !event.target.closest("a[data-discover-spaces]")) return;
    const spaces = document.getElementById("residence-spaces");
    if (!spaces) return;
    event.preventDefault();
    if (location.hash !== "#residence-spaces") history.pushState(null, "", "#residence-spaces");
    spaces.focus({ preventScroll: true });
    spaces.scrollIntoView({ behavior: allowsMotion() ? "smooth" : "instant" });
  }

  return <main className={styles.page} id="main" tabIndex={-1} ref={main} onClick={discover}>{children}</main>;
}
