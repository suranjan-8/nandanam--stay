"use client";

import Image from "next/image";
import { ArrowRight, ArrowUpRight, MapPin } from "lucide-react";
import { useLayoutEffect, useRef, useState, type SyntheticEvent } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { allowsMotion, gsap } from "@/components/motion/gsap";
import { atlasCategories, atlasDestinations, destinationImage, destinationMap, destinationNumber, type AtlasCategory, type Destination } from "@/data/property/palakkad-destinations";
import { initialAtlasView, PalakkadMap, revealAtlasMarker } from "./palakkad-map";
import styles from "./local-atlas.module.css";

const heading = ["A little further."] as const;
const atlasOrder = [...atlasDestinations.slice(1), atlasDestinations[0]];

function FeaturedPhoto({ destination }: { destination: Destination }) {
  const [visible, setVisible] = useState(destination);
  const transition = useRef<gsap.core.Tween | null>(null);
  const layers = destination === visible ? [visible] : [visible, destination];

  useLayoutEffect(() => () => { transition.current?.kill(); }, [destination]);

  function blend(event: SyntheticEvent<HTMLImageElement>, layer: Destination) {
    if (layer !== destination || layer === visible) return;
    if (!allowsMotion()) {
      setVisible(layer);
      return;
    }
    transition.current?.kill();
    transition.current = gsap.to(event.currentTarget, {
      opacity: 1,
      duration: 0.56,
      ease: "power2.out",
      onComplete: () => setVisible(layer),
    });
  }

  return (
    <div className={styles.photoLayers}>
      {layers.map((layer) => (
        <Image
          key={layer.id}
          src={destinationImage(layer)}
          sizes="(max-width: 820px) 94vw, 53vw"
          alt={layer === destination ? layer.photo.alt : ""}
          fill
          style={{ objectPosition: layer.objectPosition, opacity: layer === visible ? 1 : 0 }}
          onLoad={(event) => blend(event, layer)}
        />
      ))}
    </div>
  );
}

export function LocalAtlas() {
  const [category, setCategory] = useState<AtlasCategory>("All Destinations");
  const [selection, setSelection] = useState(atlasDestinations[0].id);
  const [view, setView] = useState(initialAtlasView);
  const map = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const previews = useRef<HTMLDivElement>(null);
  const previousSelection = useRef(selection);
  const previousCategory = useRef(category);
  const matches = atlasDestinations.filter((destination) => category === atlasCategories[0] || destination.category === category);
  const featured = matches.find(({ id }) => id === selection);
  const collection = atlasOrder.filter((destination) => matches.includes(destination));

  useLayoutEffect(() => {
    const frame = map.current;
    if (!frame) return;
    const motion = gsap.matchMedia(frame);
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(frame, { y: 16, opacity: 0 }, {
        y: 0, opacity: 1, ease: "power2.out", duration: 0.72, clearProps: "transform,opacity",
        scrollTrigger: { trigger: frame, start: "top 88%", once: true },
      });
    });
    return () => motion.revert();
  }, []);

  useLayoutEffect(() => {
    const changed = previousSelection.current !== selection;
    previousSelection.current = selection;
    if (!changed || !content.current || !allowsMotion()) return;
    const animation = gsap.fromTo(content.current, { opacity: 0.62, y: 7 }, {
      opacity: 1, y: 0, duration: 0.33, ease: "power2.out", clearProps: "transform,opacity",
    });
    return () => { animation.revert(); };
  }, [selection]);

  useLayoutEffect(() => {
    const changed = previousCategory.current !== category;
    previousCategory.current = category;
    if (!changed) return;
    const strip = previews.current;
    strip?.scrollTo({ left: 0, behavior: "instant" });
    if (!strip || !allowsMotion()) return;
    const animation = gsap.fromTo(strip, { opacity: 0.4, y: 5 }, {
      opacity: 1, y: 0, duration: 0.36, ease: "power2.out", clearProps: "transform,opacity",
    });
    return () => { animation.revert(); };
  }, [category]);

  function filter(next: AtlasCategory) {
    if (next === category) return;
    const available = atlasDestinations.filter((item) => next === atlasCategories[0] || item.category === next);
    setCategory(next);
    setSelection(available.find(({ id }) => id === selection)?.id ?? available[0]?.id ?? "");
    setView(initialAtlasView);
  }

  function select(destination: Destination) {
    setSelection(destination.id);
    setView((current) => revealAtlasMarker(current, destination));
  }

  return (
    <section id="explore-palakkad" aria-labelledby="local-atlas-title" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.kicker}>
          <span>06 / Beyond Nandanam</span>
          <span aria-hidden="true" />
          <span>Palakkad, Kerala</span>
        </div>
        <div className={styles.composition}>
          <div className={styles.explorer}>
            <header className={styles.intro}>
              <CurtainText as="h2" id="local-atlas-title" lines={heading} className={styles.heading} />
              <p>Discover the landscapes, culture and everyday life of Palakkad.</p>
            </header>
            <div className={styles.categories} role="group" aria-label="Destination categories">
              {atlasCategories.map((item) => (
                <button type="button" key={item} aria-pressed={item === category} onClick={() => filter(item)}>
                  <span aria-hidden="true" />{item}
                </button>
              ))}
            </div>
            <div className={styles.mapMount} ref={map}>
              <PalakkadMap destinations={matches} active={featured} view={view} onView={setView} onSelect={select} />
            </div>
          </div>
          <article className={styles.feature} aria-label="Featured destination">
            {featured ? (
              <>
                <FeaturedPhoto destination={featured} />
                <div className={styles.featureContent} ref={content}>
                  <p className={styles.featureCategory}>{destinationNumber(featured)} / {featured.category}</p>
                  <h3>{featured.name}</h3>
                  <p className={styles.featureDescription}>{featured.description}</p>
                  <a className={styles.localArea} href={featured.source} target="_blank" rel="noopener noreferrer">
                    <MapPin aria-hidden="true" />{featured.localArea}
                  </a>
                  <a className={styles.explore} href={destinationMap(featured)} target="_blank" rel="noopener noreferrer" aria-label={`Explore location for ${featured.name} on OpenStreetMap, opens in a new tab`}>
                    Explore Location <ArrowUpRight aria-hidden="true" />
                  </a>
                </div>
              </>
            ) : (
              <div className={styles.empty} ref={content}>
                <p>{category}</p>
                <h3>No destinations listed yet.</h3>
                <button type="button" onClick={() => filter(atlasCategories[0])}>View all destinations <ArrowRight aria-hidden="true" /></button>
              </div>
            )}
          </article>
        </div>
        {collection.length > 0 && (
          <div className={styles.previews} role="group" aria-label="Destination previews" ref={previews}>
            {collection.map((destination) => (
              <button
                key={destination.id}
                type="button"
                aria-pressed={featured?.id === destination.id}
                aria-label={`Show ${destination.name}`}
                onClick={() => select(destination)}
              >
                <span className={styles.thumbnail}>
                  <Image src={destinationImage(destination)} alt="" fill sizes="(max-width: 820px) 115px, 13vw" style={{ objectPosition: destination.objectPosition }} />
                </span>
                <span className={styles.previewContent}>
                  <span>{destinationNumber(destination)} / {destination.category}</span>
                  <strong>{destination.name}</strong>
                  <span className={styles.previewArrow}><ArrowRight aria-hidden="true" /></span>
                </span>
              </button>
            ))}
          </div>
        )}
        <div className={styles.credits}>
          <p>
            District boundary © <a href="https://www.geoboundaries.org/api/current/gbOpen/IND/ADM2/" target="_blank" rel="noopener noreferrer">geoBoundaries · Pathways Data · LGD</a>
            {" ("}<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL</a>{")"}
            {" · "}Terrain <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener noreferrer">Mapzen · USGS SRTM</a>
            {" · "}<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>
          </p>
          <details>
            <summary>Photo credits</summary>
            <ul>
              {atlasDestinations.map(({ id, name, photo }) => (
                <li key={id}>
                  <a href={`https://commons.wikimedia.org/wiki/File:${photo.file}`} target="_blank" rel="noopener noreferrer">{name} · {photo.author}</a>
                  {" · "}<a href={`https://creativecommons.org/licenses/${photo.license}/`} target="_blank" rel="noopener noreferrer">CC {photo.license.replace("/", " ").toUpperCase()}</a>
                </li>
              ))}
            </ul>
            <p>Photographs resized and cropped for display.</p>
          </details>
        </div>
        <p className="sr-only" role="status">{featured ? `${featured.name}, ${featured.category}. ${matches.length} destinations.` : `No ${category.toLowerCase()} destinations listed yet.`}</p>
      </div>
    </section>
  );
}
