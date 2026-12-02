"use client";

import {
  Armchair, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BedDouble, BookOpen,
  ChefHat, ChevronRight, DoorOpen, House, Layers3, RotateCcw, RotateCw, Utensils, X, ZoomIn, ZoomOut,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CurtainText } from "@/components/motion/curtain-text";
import { SpatialDiagram } from "./spatial-diagram";
import { markers, spaces, type Floor, type Space } from "./spatial-spaces";
import type { mountResidence } from "./spatial-renderer";
import styles from "./spatial-explorer.module.css";

const floors = [{ id: "ground", label: "Ground Floor" }, { id: "first", label: "First Floor" }] as const;
const icons = { entry: DoorOpen, bed: BedDouble, living: Armchair, dining: Utensils, porch: House, kitchen: ChefHat, library: BookOpen };
const diagramPoints: Record<string, readonly [number, number]> = {
  entrance: [51, 72], "room-1": [35, 67], "room-2": [68, 70], "room-3": [73, 62],
  "room-4": [36, 42], "room-5": [63, 41],
};
const rotationButtons = [
  { axis: "yaw", direction: -1, label: "Rotate left", icon: ArrowLeft },
  { axis: "yaw", direction: 1, label: "Rotate right", icon: ArrowRight },
  { axis: "pitch", direction: -1, label: "Tilt up", icon: ArrowUp },
  { axis: "pitch", direction: 1, label: "Tilt down", icon: ArrowDown },
  { axis: "roll", direction: 1, label: "Roll counterclockwise", icon: RotateCcw },
  { axis: "roll", direction: -1, label: "Roll clockwise", icon: RotateCw },
] as const;

type Controller = NonNullable<ReturnType<typeof mountResidence>>;

export function SpatialExplorer({ presentation = "home" }: { presentation?: "home" | "residence" }) {
  const residence = presentation === "residence";
  const [current, setCurrent] = useState(spaces[0]);
  const [floor, setFloor] = useState<Floor>("ground");
  const [assembled, setAssembled] = useState(residence);
  const [expanded, setExpanded] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [modelStatus, setModelStatus] = useState<"pending" | "webgl" | "diagram">("pending");
  const model = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const controller = useRef<Controller | null>(null);
  const latestView = useRef({ floor, assembled });
  const selectedIndex = spaces.indexOf(current);
  const photo = current.photos?.[photoIndex];
  const photoCount = current.photos?.length ?? 0;

  useEffect(() => {
    const node = model.current;
    const canvas = surface.current;
    if (!node || !canvas) return;
    let live = true;
    function fallBack() {
      controller.current?.dispose();
      controller.current = null;
      if (live) setModelStatus("diagram");
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("./spatial-renderer").then(({ mountResidence }) => {
        if (!live) return;
        controller.current = mountResidence(canvas, node, fallBack, () => {
          if (live) setModelStatus("webgl");
        });
        if (!controller.current) {
          fallBack();
          return;
        }
        controller.current.setView(latestView.current);
      }).catch((error: unknown) => {
        console.warn("Spatial model unavailable", error);
        fallBack();
      });
    }, { rootMargin: "180px" });
    observer.observe(node);
    return () => {
      live = false;
      observer.disconnect();
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  useEffect(() => {
    latestView.current = { floor, assembled };
    controller.current?.setView(latestView.current);
  }, [floor, assembled]);

  useEffect(() => {
    const strip = rail.current;
    const item = strip?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!strip || !item) return;
    const visible = strip.getBoundingClientRect();
    const bounds = item.getBoundingClientRect();
    if (bounds.left >= visible.left && bounds.right <= visible.right) return;
    strip.scrollTo({
      left: strip.scrollLeft + bounds.left - visible.left - (strip.clientWidth - bounds.width) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [current, expanded]);

  function select(space: Space) {
    setCurrent(space);
    setPhotoIndex(0);
    if (space.floor || space.id === "entrance") setFloor(space.floor ?? "ground");
    if (space.point) setAssembled(false);
  }

  function selectFloor(nextFloor: Floor) {
    setFloor(nextFloor);
    setAssembled(false);
    if (nextFloor === "first" && current.floor !== "first") select(spaces.find((space) => space.floor === "first")!);
    if (nextFloor === "ground" && current.floor !== "ground" && current.id !== "entrance") select(spaces[0]);
  }

  function advance(by: number) {
    const next = (selectedIndex + by + spaces.length) % spaces.length;
    select(spaces[next]);
  }

  const floorControls = (
    <div className={styles.floorControls} role="group" aria-label="Explore floor">
      {residence ? (
        <button type="button" aria-pressed={assembled} onClick={() => setAssembled(true)}><i aria-hidden="true" />All Floors</button>
      ) : <span>Explore floor</span>}
      {floors.map(({ id, label }) => (
        <button key={id} type="button" aria-pressed={(!residence || !assembled) && floor === id} onClick={() => selectFloor(id)}>
          <i aria-hidden="true" />{label}
        </button>
      ))}
    </div>
  );

  return (
    <section className={styles.section} id="spatial-explorer" aria-labelledby="spatial-explorer-title" data-presentation={presentation} data-expanded={expanded}>
      <div className={styles.container}>
        <div className={styles.kicker}>
          <span>03 / The Spatial Explorer</span>
          <span aria-hidden="true" />
          <span>Nandanam Stay</span>
        </div>

        <div className={styles.exhibition}>
          <div className={styles.intro}>
            {residence && <p className={styles.residenceLabel}>Explore the residence</p>}
            <CurtainText id="spatial-explorer-title" className={styles.heading} lines={residence ? ["A closer look", "at the home."] : ["Beyond", { text: "the walls.", italic: true }]} />
            <p className={styles.lede}>{residence ? "Explore the floors and key spaces in the interactive 3D model at your own pace." : "A closer look at the residence, its spaces and the stories they hold."}</p>
            {residence ? (
              <button type="button" className={styles.openExplorer} aria-controls="residence-explorer-details" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                {expanded ? "Close Spatial Explorer" : "Open Spatial Explorer"} <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            ) : floorControls}
          </div>

          <div className={styles.modelColumn}>
            <div className={styles.model} ref={model} data-renderer={modelStatus} data-assembled={assembled} data-floor={floor} role="group" aria-label="Conceptual architectural model">
              <SpatialDiagram />
              <div
                className={styles.surface}
                ref={surface}
                role={modelStatus === "webgl" ? "group" : undefined}
                tabIndex={modelStatus === "webgl" ? 0 : undefined}
                aria-label={modelStatus === "webgl" ? "Rotate and zoom the architectural model" : undefined}
                aria-describedby={modelStatus === "webgl" ? "spatial-trackball-help" : undefined}
              />
              <span className={styles.floorLabel} data-floor-label="first" data-selected={floor === "first"}><span>First Floor</span></span>
              <span className={styles.floorLabel} data-floor-label="ground" data-selected={floor === "ground"}><span>Ground Floor</span></span>
              {markers.map((space) => {
                const [x, y] = diagramPoints[space.id];
                return (
                  <button
                    key={space.id}
                    type="button"
                    className={styles.hotspot}
                    style={{ "--diagram-x": `${x}%`, "--diagram-y": `${y}%` } as CSSProperties}
                    data-hotspot={space.id}
                    data-floor={space.floor ?? "ground"}
                    aria-label={`Explore ${space.name}`}
                    aria-pressed={current.id === space.id}
                    hidden={assembled}
                    onClick={() => { select(space); if (residence) setExpanded(true); }}
                  ><span /></button>
                );
              })}
            </div>
            <div className={styles.modelTools}>
              <p>Conceptual layout <span>·</span> {modelStatus === "diagram" ? "Interactive diagram" : "Space positions are illustrative"}</p>
              <div className={styles.modelActions}>
                {modelStatus !== "diagram" && (
                  <details className={styles.trackballControls} data-ready={modelStatus === "webgl"} inert={modelStatus !== "webgl"}>
                    <summary>Rotate &amp; zoom</summary>
                    <div className={styles.trackballPanel}>
                      <p id="spatial-trackball-help">
                        Drag to rotate, or use two fingers to pinch and twist. The model returns to its original angle when you release. With the model focused, use arrows to rotate, Q or E to roll, and + or − to zoom.
                      </p>
                      <div className={styles.trackballButtons} role="group" aria-label="Model rotation and zoom">
                        {rotationButtons.map(({ axis, direction, label, icon: Icon }) => (
                          <button key={label} type="button" aria-label={label} title={label} onClick={() => controller.current?.rotate(axis, direction)}>
                            <Icon size={17} aria-hidden="true" />
                          </button>
                        ))}
                        <button type="button" aria-label="Zoom in" title="Zoom in" onClick={() => controller.current?.zoom(1)}><ZoomIn size={17} aria-hidden="true" /></button>
                        <button type="button" aria-label="Zoom out" title="Zoom out" onClick={() => controller.current?.zoom(-1)}><ZoomOut size={17} aria-hidden="true" /></button>
                      </div>
                    </div>
                  </details>
                )}
                <button type="button" onClick={() => setAssembled(!assembled)}>
                  <Layers3 size={15} aria-hidden="true" />{assembled ? "Explode view" : "Assemble view"}
                </button>
                <button type="button" onClick={() => { controller.current?.resetOrientation(); select(spaces[0]); setAssembled(residence); }}>
                  <RotateCcw size={14} aria-hidden="true" />Reset View
                </button>
              </div>
            </div>
          </div>

          {residence && floorControls}
          <aside className={styles.panel} id={residence ? "residence-explorer-details" : undefined} aria-label="Selected space">
            <div className={styles.photoFrame}>
              {photo ? (
                <Image
                  className={styles.photo}
                  key={photo.src}
                  fill
                  src={photo.src}
                  alt={photo.alt}
                  sizes="(max-width: 640px) 92vw, (max-width: 1080px) 48vw, 28vw"
                  style={{ objectPosition: photo.position ?? "center" }}
                />
              ) : (
                <div className={styles.photoPlaceholder}>
                  <span>Property photograph pending</span>
                </div>
              )}
              {photoCount > 1 && (
                <button className={styles.photoNext} type="button" aria-label={`Next photograph, ${photoIndex + 1} of ${photoCount}`} onClick={() => setPhotoIndex((value) => (value + 1) % photoCount)}>
                  {photoIndex + 1}/{photoCount}<ChevronRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className={styles.panelCopy}>
              <div className={styles.panelText} aria-live="polite" aria-atomic="true">
                <p className={styles.spaceLabel}>{current.id === "entrance" ? "Main Entrance & Living Hall" : current.floor ? `${current.name} · ${current.floor} floor` : current.name}</p>
                <h3>{current.title}</h3>
                <p className={styles.description}>{current.description}</p>
              </div>
              <p className={styles.photoCredit}>{photo?.caption ?? "Documentation pending"}</p>
              <div className={styles.panelAction}>
                <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
                  View Details <ArrowUpRight size={19} aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>
        </div>

        <nav className={styles.navigation} aria-label="Explore spaces">
          <button type="button" className={styles.previous} aria-label="Previous space" onClick={() => advance(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
          <div className={styles.rail} ref={rail}>
            {spaces.map((space) => {
              const Icon = icons[space.icon];
              return (
                <button
                  key={space.id}
                  type="button"
                  aria-pressed={current.id === space.id}
                  onClick={() => select(space)}
                  onKeyDown={(event) => {
                    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                    event.preventDefault();
                    const next = (spaces.indexOf(space) + (event.key === "ArrowRight" ? 1 : -1) + spaces.length) % spaces.length;
                    select(spaces[next]);
                    rail.current?.querySelectorAll("button")[next]?.focus({ preventScroll: true });
                  }}
                >
                  <Icon size={29} strokeWidth={1.15} aria-hidden="true" />
                  <span>{space.name}</span>
                </button>
              );
            })}
          </div>
          <button type="button" className={styles.next} aria-label="Next space" onClick={() => advance(1)}><ArrowRight size={18} aria-hidden="true" /></button>
        </nav>
      </div>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="explorer-details-title">
        <div className={styles.dialogInner}>
          <button type="button" className={styles.dialogClose} aria-label="Close details" onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true" /></button>
          <p className={styles.spaceLabel}>The Spatial Explorer</p>
          <h3 id="explorer-details-title">{current.title}</h3>
          <p>{current.description}</p>
          <p className={styles.photoCredit}>Interior geometry and marker positions are conceptual.</p>
          <Link href={current.href} onClick={() => dialog.current?.close()}>
            {current.floor ? "Explore accommodation" : "Explore the residence"} <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </dialog>
    </section>
  );
}
