"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { gsap, type ScrollTrigger } from "@/components/motion/gsap";
import styles from "./open-door.module.css";

const imagePath = "/images/illustrative/contact";

export function OpenDoorScene({ children }: { children: ReactNode }) {
  const experience = useRef<HTMLDivElement>(null);
  const runway = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const scroll = useRef<ScrollTrigger | null>(null);

  useLayoutEffect(() => {
    const root = experience.current;
    const track = runway.current;
    const anchor = stage.current;
    const sheet = panel.current;
    const page = root?.closest<HTMLElement>("[data-contact-page]");
    const navbar = page?.querySelector<HTMLElement>("[data-contact-nav]");
    if (!root || !track || !anchor || !sheet || !page || !navbar) return;
    const camera = root.querySelector("[data-door-camera]");
    const left = root.querySelector("[data-door-leaf=left]");
    const right = root.querySelector("[data-door-leaf=right]");
    const inside = root.querySelector("[data-door-interior]");
    const copy = root.querySelector("[data-door-copy]");
    const media = gsap.matchMedia(root);
    let navHeight = 0;
    let heroHeight = 0;
    let distance = 0;

    const measure = () => {
      navHeight = navbar.offsetHeight;
      heroHeight = anchor.offsetHeight;
      page.style.setProperty("--contact-nav-height", `${navHeight}px`);
    };

    measure();
    let refreshScene = measure;
    const resize = new ResizeObserver(() => refreshScene());
    resize.observe(navbar);
    resize.observe(anchor);

    media.add({
      motion: "(prefers-reduced-motion: no-preference)",
      wide: "(min-width: 900px)",
    }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const wide = conditions.wide;
      const startingAngle = wide ? 31 : 53;
      const endingAngle = wide ? 77 : 72;
      const movement = { scroll: 0, sheet: 0 };
      const layout = () => {
        measure();
        distance = Math.round(Math.max(160, (heroHeight - navHeight) * (wide ? 0.87 : 0.56)));
        root.style.setProperty("--contact-hero-height", `${heroHeight}px`);
        root.style.setProperty("--contact-travel", `${distance}px`);
      };
      const paint = () => {
        // Cancel the sheet's normal scroll displacement, then apply its eased reveal.
        const shift = heroHeight - navHeight - distance + distance * movement.scroll
          - (heroHeight - navHeight) * movement.sheet;
        sheet.style.setProperty("--contact-shift", `${shift}px`);
        navbar.style.setProperty("--contact-nav-fill", String(Math.max(0, (movement.sheet - 0.8) * 5)));
      };
      layout();
      root.dataset.doorMotion = "";
      paint();
      const timeline = gsap.timeline({
        defaults: { ease: "sine.inOut" },
        onUpdate: paint,
        scrollTrigger: {
          trigger: track, start: "top top", end: () => `+=${distance}`,
          scrub: true, onRefreshInit: layout,
        },
      });
      const rise = wide ? 0.31 : 0.27;
      const doorTime = wide ? 0.92 : 0.75;
      timeline
        .to(movement, { scroll: 1, duration: 1, ease: "none" }, 0)
        .to(movement, { sheet: 1, duration: 1 - rise, ease: "sine.inOut" }, rise)
        .fromTo(left, { rotationY: startingAngle }, { rotationY: endingAngle, duration: doorTime }, 0)
        .fromTo(right, { rotationY: -startingAngle }, { rotationY: -endingAngle, duration: doorTime }, 0);
      if (wide) {
        timeline.to(camera, { scale: 1.045, duration: 0.89 }, 0)
          .fromTo(inside, { scale: 1.025 }, { scale: 1.006, duration: 0.89 }, 0)
          .to(copy, { y: -10, duration: 0.58 }, 0.26);
      }
      scroll.current = timeline.scrollTrigger ?? null;
      refreshScene = () => {
        layout();
        scroll.current?.refresh();
        paint();
      };
      return () => {
        refreshScene = measure;
        scroll.current = null;
        delete root.dataset.doorMotion;
        root.style.removeProperty("--contact-hero-height");
        root.style.removeProperty("--contact-travel");
        sheet.style.removeProperty("--contact-shift");
        navbar.style.removeProperty("--contact-nav-fill");
      };
    });

    const linkedPanel = location.hash === "#contact-details" ? requestAnimationFrame(() => {
      if (scroll.current) window.scrollTo({ top: Math.ceil(scroll.current.end), behavior: "instant" });
    }) : null;

    return () => {
      if (linkedPanel !== null) cancelAnimationFrame(linkedPanel);
      resize.disconnect();
      media.revert();
      page.style.removeProperty("--contact-nav-height");
    };
  }, []);

  function skipScene(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !panel.current) return;
    event.preventDefault();
    if (location.hash !== "#contact-details") history.pushState(null, "", "#contact-details");
    panel.current.focus({ preventScroll: true });
    if (scroll.current) window.scrollTo({ top: Math.ceil(scroll.current.end), behavior: "instant" });
    else panel.current.scrollIntoView({ block: "start", behavior: "instant" });
  }

  return (
    <div ref={experience} className={styles.experience}>
      <section ref={runway} className={styles.runway} data-door-runway="" aria-labelledby="contact-title">
        <div ref={stage} className={styles.stage} data-door-stage="">
          <div className={styles.scene} aria-hidden="true">
            <div className={styles.camera} data-door-camera="">
              <Image src={`${imagePath}/verandah.webp`} alt="" fill sizes="(max-width: 650px) 650px, 100vw" preload />
              <div className={styles.aperture}>
                <div className={styles.courtyard}>
                  <Image data-door-interior="" src={`${imagePath}/courtyard.webp`} alt="" fill sizes="(max-width: 650px) 230px, 30vw" />
                </div>
                <div className={styles.doorway}>
                  {(["left", "right"] as const).map((side) => (
                    <div key={side} className={styles.door} data-door-leaf={side}>
                      <Image src={`${imagePath}/door-${side}.webp`} alt="" fill sizes="(max-width: 650px) 115px, 15vw" />
                      <span className={styles.edge} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className={styles.heroCopy} data-door-copy="">
            <p className={styles.kicker}>Get in touch</p>
            <CurtainText as="h1" id="contact-title" lines={["Our door", "is always open."]} trigger="entrance" />
            <p>Have a question, a special request or a stay in mind? We&apos;d be happy to help.</p>
          </div>
          <div className={styles.sceneLinks}>
            <a href="#contact-details" className={styles.skip} onClick={skipScene}
              aria-label="Scroll to explore. Skip the doorway animation and go to contact details.">
              Scroll to explore
              <span aria-hidden="true" />
            </a>
            <span className={styles.disclosure}>Illustrative imagery</span>
          </div>
        </div>
      </section>
      <div ref={panel} className={styles.contact} id="contact-details" tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}
