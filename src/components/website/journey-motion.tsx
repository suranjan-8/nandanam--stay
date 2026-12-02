"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/components/motion/gsap";

const flowerWindPlaybackRate = 1.08;

function playVisibleFlowers(root: HTMLElement) {
  const flowers = Array.from(root.querySelectorAll<HTMLVideoElement>("[data-journey-footage]"));
  const visible = new Set<HTMLVideoElement>();
  let mounted = true;

  const sync = () => {
    for (const flower of flowers) {
      if (!visible.has(flower) || document.hidden) {
        flower.pause();
        continue;
      }
      if (!flower.hasAttribute("src")) flower.src = flower.dataset.journeyFootage!;
      void flower.play().then(() => {
        if (!mounted || !visible.has(flower) || document.hidden) flower.pause();
      }).catch(() => {
        // Restrictive playback settings retain the still artwork.
      });
    }
  };
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      const video = target as HTMLVideoElement;
      if (isIntersecting) visible.add(video);
      else visible.delete(video);
    }
    sync();
  }, { threshold: .025 });

  for (const flower of flowers) {
    flower.defaultPlaybackRate = flowerWindPlaybackRate;
    flower.playbackRate = flowerWindPlaybackRate;
    observer.observe(flower);
  }
  document.addEventListener("visibilitychange", sync);
  return () => {
    mounted = false;
    observer.disconnect();
    document.removeEventListener("visibilitychange", sync);
    for (const video of flowers) {
      video.pause();
      if (video.hasAttribute("src")) {
        video.removeAttribute("src");
        video.load();
      }
    }
  };
}

export function JourneyMotion({ children, className }: { children: ReactNode; className: string }) {
  const element = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = element.current;
    if (!root) return;

    const motion = gsap.matchMedia(root);
    const one = (part: string) => root.querySelector<HTMLElement>(`[data-journey-${part}]`)!;
    const all = (part: string) => gsap.utils.toArray<HTMLElement>(`[data-journey-${part}]`, root);

    const number = one("number");
    const progress = one("progress");
    const updateProgress = ({ progress: value }: ScrollTrigger) => {
      number.textContent = String(Math.round(value * 100)).padStart(2, "0");
      progress.style.transform = "scaleY(" + value + ")";
    };
    const pageProgress = ScrollTrigger.create({
      trigger: root, start: "top top", end: () => ScrollTrigger.maxScroll(window), refreshPriority: -1,
      onUpdate: updateProgress, onRefresh: updateProgress,
    });

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(one("aperture"), { clipPath: "inset(63% 29% 0 29% round 40% 40% 0 0)", scale: 1.07 }, {
        clipPath: "inset(0% 0% 0% 0% round 0% 0% 0% 0%)", scale: 1,
        duration: 1.35, ease: "power3.out", clearProps: "clipPath,transform",
      });

      const firstCanopy = root.querySelector('[data-journey-frame="canopy"]');
      const canopyEntrance = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: one("passage"), start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
      });
      // Keep the canopy's top attachment outside the viewport as the passage rises.
      canopyEntrance
        .fromTo(firstCanopy, { y: () => -window.innerHeight }, { y: 0, duration: 1 }, 0)
        .fromTo(firstCanopy, { opacity: 0 }, { opacity: 1, duration: .28 }, .72);

      for (const frame of all("frame")) {
        const id = frame.dataset.journeyFrame;
        if (!id || ["opening", "canopy", "sharedSprig", "locationCanopy", "verandah", "groundRoom", "firstRoom", "residence"].includes(id)) continue;
        const surface = frame.querySelector("[data-journey-surface]");
        const isAtmosphere = id.startsWith("cloud");
        const isBotanical = frame.hasAttribute("data-botanical");
        const isInset = ["approachDetail", "garden", "library"].includes(id);
        const depth = id === "cloudNear" ? 34 : id === "cloudMiddle" ? 22 : 12;
        const trigger = frame.closest("[data-journey-botanical-boundary], section");
        if (!trigger || !surface) continue;

        const reveal = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { id: "journey-frame-" + id, trigger, start: "top bottom", end: "bottom top", scrub: .28 },
        });
        if (!isBotanical && !isAtmosphere) {
          reveal.fromTo(frame, { clipPath: "inset(13% 5% 18% 5%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .54 }, 0);
          reveal.fromTo(surface, { scale: 1.18 }, { scale: 1.03, duration: 1 }, 0);
        }
        reveal.fromTo(frame, {
          yPercent: isAtmosphere ? depth : isBotanical ? 14 : 5,
          xPercent: isAtmosphere ? -depth : 0,
          rotation: isInset ? -3 : 0,
        }, {
          yPercent: isAtmosphere ? -depth : -4, xPercent: isAtmosphere ? depth : 0,
          rotation: isInset ? 1.5 : 0, duration: 1,
        }, 0);
      }

      gsap.fromTo(one("reveal"), { clipPath: "inset(14% 8% 15% 8%)", scale: .94 }, {
        clipPath: "inset(0% 0% 0% 0%)", scale: 1, ease: "none",
        scrollTrigger: { trigger: one("reveal"), start: "top 92%", end: "top 42%", scrub: .25 },
      });
      return playVisibleFlowers(root);
    });

    motion.add("(min-width: 901px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)", () => {
      const stage = one("stage");
      const track = one("track");
      const measure = () => stage.style.setProperty("--stage-width", `${stage.clientWidth}px`);
      stage.dataset.horizontal = "";
      measure();
      const distance = () => Math.max(0, track.offsetWidth - stage.clientWidth);
      const type = all("drift");
      const notes = all("note");

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "journey-editorial-canvas",
          trigger: stage,
          pin: true,
          start: "top top",
          end: () => `+=${distance()}`,
          scrub: .35,
          invalidateOnRefresh: true,
          onRefreshInit: measure,
        },
      });

      timeline
        .to(track, { x: () => -distance(), duration: 1 }, 0)
        .to(type[0], { xPercent: 11, yPercent: -7, duration: .43 }, 0)
        .fromTo(one("portrait"), { xPercent: 11, yPercent: 5 }, { xPercent: -9, yPercent: -2, duration: .59 }, .17)
        .fromTo(one("portrait").querySelector("[data-journey-surface]"), { xPercent: -4, scale: 1.17 }, { xPercent: 3, scale: 1.07, duration: .59 }, .17)
        .fromTo(type[1], { xPercent: 14 }, { xPercent: -11, duration: .60 }, .19)
        .fromTo(notes[0], { xPercent: 14 }, { xPercent: -5, duration: .44 }, .34)
        .fromTo(type[2], { xPercent: 16, yPercent: 7 }, { xPercent: 0, yPercent: 0, duration: .33 }, .67)
        .fromTo(notes[1], { xPercent: 7 }, { xPercent: 0, duration: .26 }, .74);

      // The location canopy stays on the same track as the stage releases into the landscape.
      gsap.to(track.querySelector('[data-journey-frame="locationCanopy"]'), {
        y: () => stage.clientHeight * .64,
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: () => timeline.scrollTrigger!.end,
          end: () => timeline.scrollTrigger!.end + stage.clientHeight * .72,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      // Focus can reach the portrait link before a keyboard visitor scrolls to it.
      const showFocusedLink = (event: FocusEvent) => {
        if (!(event.target instanceof HTMLElement) || !track.contains(event.target)) return;
        const frame = stage.getBoundingClientRect();
        const item = event.target.getBoundingClientRect();
        if (item.left >= frame.left + 10 && item.right <= frame.right - 10 && item.top >= 0 && item.bottom <= innerHeight) return;
        const position = item.left - frame.left - Number(gsap.getProperty(track, "x"));
        window.scrollTo({ top: timeline.scrollTrigger!.start + gsap.utils.clamp(0, distance(), position - frame.width * .60), behavior: "instant" });
      };
      stage.addEventListener("focusin", showFocusedLink);

      return () => {
        stage.removeEventListener("focusin", showFocusedLink);
        delete stage.dataset.horizontal;
        stage.style.removeProperty("--stage-width");
      };
    });

    let mounted = true;
    void document.fonts.ready.then(() => { if (mounted) ScrollTrigger.refresh(); });
    return () => {
      mounted = false;
      pageProgress.kill();
      motion.revert();
    };
  }, []);

  return <div ref={element} className={className}>{children}</div>;
}
