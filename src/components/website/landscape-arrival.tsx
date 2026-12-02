"use client";

import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { gsap } from "@/components/motion/gsap";
import { countryside, expeditionPlaces } from "@/data/property/palakkad-journey";
import { destinationImage } from "@/data/property/palakkad-destinations";
import styles from "./explore-palakkad.module.css";

const full = "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
const slant = "polygon(18% 3%, 100% 0%, 83% 100%, 0% 96%)";
const collage = [0, 1, 2, 3, 4].map((i) => expeditionPlaces[i]);

export function LandscapeArrival() {
  const section = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const poster = useRef<HTMLDivElement>(null);
  const landing = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = section.current;
    const photo = media.current;
    const frame = poster.current;
    const geometry = landing.current;
    const end = ghost.current;
    if (!root || !photo || !frame || !geometry || !end) return;
    const motion = gsap.matchMedia(root);
    motion.add("(min-width: 801px) and (prefers-reduced-motion: no-preference)", () => {
      const startRect = () => frame.getBoundingClientRect();
      const target = () => end.getBoundingClientRect();
      const entrance = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root, start: "top top", end: () => `+=${Math.round(frame.offsetHeight * 0.76)}`, scrub: true, invalidateOnRefresh: true },
      });
      entrance.fromTo(photo, {
        x: 0, y: 0, width: () => startRect().width, height: () => startRect().height, clipPath: full,
      }, {
        x: () => target().left - startRect().left,
        y: () => target().top - startRect().top,
        width: () => target().width, height: () => target().height,
        clipPath: slant, duration: 1,
      }, 0);
      entrance.fromTo(photo.querySelector("img"), { scale: 1 }, { scale: 1.13, duration: 0.46 }, 0)
        .to(photo.querySelector("img"), { scale: 1, duration: 0.54 }, 0.46);
      entrance.to(frame.querySelector("[data-arrival-text]"), { y: -30, opacity: 0, duration: 0.32 }, 0);
      entrance.to(frame.querySelector("[data-arrival-foot]"), { color: "#20382D", duration: 0.25 }, 0.19);
      entrance.to(frame.querySelector("[data-arrival-overlay]"), { opacity: 0, duration: 0.32 }, 0.09);
      entrance.fromTo(geometry.querySelectorAll("[data-collage-panel]"), { y: 23, scale: 0.93 }, {
        y: 0, scale: 1, duration: 0.42, stagger: 0.055, ease: "power2.out",
      }, 0.36);
      gsap.set(end, { visibility: "hidden" });
      const navigation = document.querySelector("[data-explore-navigation]");
      if (navigation) gsap.from(navigation, { y: -6, duration: 0.55, ease: "power2.out", clearProps: "transform" });
      const observer = new ResizeObserver(() => entrance.scrollTrigger?.refresh());
      observer.observe(frame);
      observer.observe(geometry);
      return () => observer.disconnect();
    });
    return () => motion.revert();
  }, []);

  return (
    <div ref={section} className={styles.arrival}>
      <div className={styles.arrivalImage} data-hero-frame="" ref={media}>
        <Image src={destinationImage(countryside)} alt={countryside.photo.alt} fill sizes="100vw" preload style={{ objectPosition: "center 56%" }} />
      </div>
      <section ref={poster} className={styles.hero} aria-labelledby="explore-title">
        <div className={styles.heroShade} data-arrival-overlay="" aria-hidden="true" />
        <div className={`${styles.container} ${styles.heroCopy}`} data-arrival-text="">
          <p className={styles.label}>Explore</p>
          <CurtainText as="h1" id="explore-title" className={styles.heroTitle} lines={["Palakkad"]} trigger="entrance" />
          <p className={styles.heroLede}>Fort walls, temple streets, waterfalls and wide-open countryside — a journey through Palakkad.</p>
        </div>
        <div className={`${styles.container} ${styles.heroFoot}`} data-arrival-foot="">
          <a href="#landscapes" className={styles.scrollLink}><ArrowDown size={23} aria-hidden="true" /><span>Scroll to explore</span></a>
          <p>Kollengode, Palakkad</p>
        </div>
      </section>

      <section ref={landing} className={`${styles.container} ${styles.geometry}`} id="landscapes" aria-labelledby="landscapes-title">
        <div className={styles.geometryCopy}>
          <CurtainText id="landscapes-title" className={styles.heading} lines={["Landscapes,", "heritage and", "everyday life."]} />
          <p>Discover the places and traditions that shape Palakkad, from the plains to the foothills.</p>
        </div>
        <div className={styles.collage} aria-hidden="true">
          {collage.map((place, index) => (
            <div key={place.id} className={styles.collageTile} data-collage-panel={index < collage.length - 1 ? "" : undefined}
              ref={index === collage.length - 1 ? ghost : undefined}>
              <Image src={destinationImage(place)} alt="" fill sizes="(max-width: 800px) 20vw, 18vw" style={{ objectPosition: place.objectPosition }} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
