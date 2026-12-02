"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import styles from "./rooms.module.css";

export function RoomsMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const motion = gsap.matchMedia(root);

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const arrival = root.querySelector("[data-rooms-arrival]");
      if (arrival) gsap.from(arrival, {
        clipPath: "inset(0% 8% 0% 0%)", duration: 0.86, ease: "power3.out", clearProps: "clipPath",
      });

      const exterior = root.querySelector("[data-rooms-exterior]");
      if (exterior) gsap.from(exterior, {
        clipPath: "inset(8% 0% 0% 0%)", duration: 0.78, ease: "power3.out", clearProps: "clipPath",
        scrollTrigger: { trigger: exterior, start: "top 93%", once: true },
      });

      root.querySelectorAll("[data-rooms-parallax]").forEach((image) => {
        gsap.fromTo(image, { yPercent: -1.5 }, {
          yPercent: 1.5, ease: "none",
          scrollTrigger: { trigger: image.parentElement, start: "top bottom", end: "bottom top", scrub: 0.35 },
        });
      });
    });

    return () => motion.revert();
  }, []);

  function navigateSection(event: MouseEvent<HTMLElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (!(event.target instanceof Element)) return;
    const anchor = event.target.closest<HTMLAnchorElement>("a[data-rooms-jump]");
    const target = anchor && document.getElementById(anchor.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (location.hash !== anchor.hash) history.pushState(null, "", anchor.hash);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: allowsMotion() ? "smooth" : "instant" });
  }

  return <main id="main" className={styles.page} tabIndex={-1} ref={scope} onClick={navigateSection}>{children}</main>;
}
