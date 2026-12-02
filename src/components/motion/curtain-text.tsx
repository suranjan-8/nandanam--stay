"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import { SplitText } from "gsap/SplitText";
import { gsap } from "./gsap";
import { curtainUp } from "./curtain-up";
import styles from "./curtain-text.module.css";

type TextPart = string | { text: string; italic?: boolean };
type TextLine = TextPart | readonly TextPart[];
const isPart = (line: TextLine): line is TextPart => typeof line === "string" || "text" in line;
const partText = (part: TextPart) => typeof part === "string" ? part : part.text;

type CurtainTextProps = {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";
  lines: readonly TextLine[];
  id?: string;
  className?: string;
  splitBy?: "lines" | "words";
  trigger?: "entrance" | "scroll";
  duration?: number;
  stagger?: number;
  ease?: string | ((progress: number) => number);
  start?: string;
  once?: boolean;
};

gsap.registerPlugin(SplitText);

export function CurtainText({
  as: Tag = "h2",
  lines,
  id,
  className,
  splitBy = "lines",
  trigger = "scroll",
  duration = curtainUp.duration,
  stagger = splitBy === "lines" ? curtainUp.lineStagger : curtainUp.wordStagger,
  ease = curtainUp.ease,
  start = curtainUp.start,
  once = true,
}: CurtainTextProps) {
  const element = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const contentKey = JSON.stringify(lines);
  const accessibleText = lines.map((line) => isPart(line) ? partText(line) : line.map(partText).join("")).join(" ");

  useLayoutEffect(() => {
    const root = element.current;
    if (!root) return;
    const motion = gsap.matchMedia(root);
    let revealed = false;

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      if (revealed) return;

      const text = SplitText.create(root.querySelectorAll<HTMLElement>("[data-curtain-source]"), {
        type: splitBy,
        mask: splitBy,
        tag: "span",
        aria: "none",
        linesClass: "curtain-unit-line",
        wordsClass: "curtain-unit-word",
        autoSplit: splitBy === "lines",
        onSplit(split) {
          const units = split[splitBy];
          if (revealed || units.length === 0) return;

          root.dataset.curtainMasked = "";
          return gsap.fromTo(units, {
            yPercent: curtainUp.offset,
            y: (_index, unit: HTMLElement) => parseFloat(getComputedStyle(unit).fontSize) * curtainUp.inkClearance,
          }, {
            yPercent: 0,
            y: 0,
            duration,
            stagger,
            ease,
            onStart: () => { root.dataset.curtainMasked = ""; },
            onComplete: () => {
              revealed = trigger === "entrance" || once;
              delete root.dataset.curtainMasked;
              if (revealed) queueMicrotask(() => split.revert());
            },
            scrollTrigger: trigger === "scroll" ? {
              trigger: root,
              start,
              once,
              toggleActions: once ? "play none none none" : "play none none reset",
              onLeaveBack: once ? undefined : () => { root.dataset.curtainMasked = ""; },
            } : undefined,
          });
        },
      });

      return () => {
        text.revert();
        delete root.dataset.curtainMasked;
      };
    });

    return () => motion.revert();
  }, [Tag, contentKey, duration, ease, once, splitBy, stagger, start, trigger]);

  return (
    <Tag
      key={contentKey}
      id={id}
      ref={element}
      className={className}
      aria-label={Tag === "p" ? undefined : accessibleText}
      data-curtain-text=""
    >
      {lines.map((line, index) => {
        const Source = isPart(line) && typeof line !== "string" && line.italic ? "em" : "span";
        return (
          <Fragment key={index}>
            {index > 0 && " "}
            <Source className={styles.source} data-curtain-source>
              {isPart(line) ? partText(line) : line.map((part, partIndex) => (
                <Fragment key={partIndex}>
                  {typeof part !== "string" && part.italic ? <em>{part.text}</em> : partText(part)}
                </Fragment>
              ))}
            </Source>
          </Fragment>
        );
      })}
    </Tag>
  );
}
