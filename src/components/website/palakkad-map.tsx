"use client";

import { LocateFixed, Minus, Plus } from "lucide-react";
import { useId, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { palakkadOutline } from "@/data/property/palakkad-boundary";
import { destinationNumber, type Coordinates, type Destination } from "@/data/property/palakkad-destinations";
import styles from "./local-atlas.module.css";

const width = 500;
const height = 480;
const unitsPerDegree = 460;
const longitudeFactor = Math.cos(10.79 * Math.PI / 180);
const maxZoom = 2.5;

export type AtlasView = { x: number; y: number; zoom: number };
export const initialAtlasView: AtlasView = { x: 0, y: 0, zoom: 1 };

function project([longitude, latitude]: Coordinates) {
  return [
    width / 2 + (longitude - 76.47) * unitsPerDegree * longitudeFactor,
    height / 2 - (latitude - 10.79) * unitsPerDegree,
  ] as const;
}

function screen([x, y]: readonly [number, number], view: AtlasView) {
  return [
    (x - width / 2) * view.zoom + width / 2 + view.x,
    (y - height / 2) * view.zoom + height / 2 + view.y,
  ] as const;
}

function clamp(value: number, bound: number) {
  return Math.max(-bound, Math.min(bound, value));
}

function clampView(view: AtlasView): AtlasView {
  return {
    zoom: view.zoom,
    x: clamp(view.x, (view.zoom - 1) * width / 2),
    y: clamp(view.y, (view.zoom - 1) * height / 2),
  };
}

export function revealAtlasMarker(view: AtlasView, destination: Destination): AtlasView {
  const [x, y] = screen(project(destination.coordinates), view);
  const [dx, dy] = destination.markerOffset;
  const labelX = x + dx;
  const labelY = y + dy;
  if (labelX >= 42 && labelX <= width - 42 && labelY >= 42 && labelY <= height - 62) return view;
  return clampView({ ...view, x: view.x + width * 0.52 - x, y: view.y + height * 0.48 - y });
}

export function focusAtlasView(destination: Destination): AtlasView {
  const zoom = 1.45;
  const [x, y] = project(destination.coordinates);
  return clampView({ zoom, x: (width / 2 - x) * zoom, y: (height / 2 - y) * zoom });
}

type Props = {
  destinations: readonly Destination[];
  active?: Destination;
  view: AtlasView;
  onView: (view: AtlasView) => void;
  onSelect: (destination: Destination) => void;
  numberFor?: (destination: Destination) => string;
};

export function PalakkadMap({ destinations, active, view, onView, onSelect, numberFor = destinationNumber }: Props) {
  const clipId = `atlas-outline-${useId()}`;
  const gesture = useRef<{ id: number; x: number; y: number; unitX: number; unitY: number; view: AtlasView } | null>(null);
  const originX = width / 2;
  const originY = height / 2;
  const scale = view.zoom < 1.65 ? 20 : 10;
  const scaleWidth = scale / 111.195 * unitsPerDegree * view.zoom;
  const markers = destinations.map((destination) => {
    const [x, y] = screen(project(destination.coordinates), view);
    const [dx, dy] = destination.markerOffset;
    const offsetScale = Math.max(1, view.zoom * 0.75);
    const labelX = x + dx / offsetScale;
    const labelY = y + dy / offsetScale;
    return { destination, x, y, labelX, labelY, visible: labelX >= 20 && labelX <= width - 20 && labelY >= 20 && labelY <= height - 40 };
  });

  function zoomBy(amount: number) {
    const zoom = Math.max(1, Math.min(maxZoom, Math.round((view.zoom + amount) * 100) / 100));
    const [x, y] = active ? project(active.coordinates) : [originX, originY];
    onView(clampView({ zoom, x: view.x + (view.zoom - zoom) * (x - originX), y: view.y + (view.zoom - zoom) * (y - originY) }));
  }

  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const step = 32;
    const pan: Record<string, readonly [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (event.key in pan && view.zoom > 1) {
      const [x, y] = pan[event.key];
      event.preventDefault();
      onView(clampView({ ...view, x: view.x + x, y: view.y + y }));
    } else if (["+", "=", "-", "Home"].includes(event.key)) {
      event.preventDefault();
      if (event.key === "Home") onView(initialAtlasView);
      else zoomBy(event.key === "-" ? -0.5 : 0.5);
    }
  }

  function startPan(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || view.zoom === 1 || (event.target as Element).closest("button")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.panning = "";
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, unitX: width / rect.width, unitY: height / rect.height, view };
  }

  function pan(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    onView(clampView({ ...start.view, x: start.view.x + (event.clientX - start.x) * start.unitX, y: start.view.y + (event.clientY - start.y) * start.unitY }));
  }

  function endPan(event: PointerEvent<HTMLDivElement>) {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    delete event.currentTarget.dataset.panning;
  }

  return (
    <div className={styles.map} data-zoomed={view.zoom > 1}>
      <div
        className={styles.mapSurface}
        tabIndex={0}
        role="group"
        aria-label="Palakkad district map. Plus and minus zoom. Arrow keys pan when zoomed. Home resets the map."
        onKeyDown={keyboard}
        onPointerDown={startPan}
        onPointerMove={pan}
        onPointerUp={endPan}
        onPointerCancel={endPan}
        onLostPointerCapture={endPan}
      >
        <svg viewBox={`0 0 ${width} ${height}`} className={styles.mapDrawing} aria-hidden="true">
          <defs><clipPath id={clipId}><path d={palakkadOutline} /></clipPath></defs>
          <g transform={`translate(${view.x + originX * (1 - view.zoom)} ${view.y + originY * (1 - view.zoom)}) scale(${view.zoom})`} data-atlas-camera="">
            <path d={palakkadOutline} className={styles.district} />
            <image href="/images/destinations/palakkad/terrain.webp" width={width} height={height} clipPath={`url(#${clipId})`} />
            <path d={palakkadOutline} className={styles.boundary} />
            {view.zoom < 1.65 && <text className={styles.mapLabel} x="176" y="239" textAnchor="middle">PALAKKAD</text>}
          </g>
          <g className={styles.leaders}>
            {markers.filter((marker) => marker.visible).map(({ destination, x, y, labelX, labelY }) => (
              <g key={destination.id} data-active={active?.id === destination.id}>
                <path d={`M${x} ${y}L${labelX} ${labelY}`} />
                <circle cx={x} cy={y} r="3" />
              </g>
            ))}
          </g>
          <g className={styles.legend} transform="translate(31 419)">
            <text textAnchor="middle" x="7" y="0">N</text>
            <path d="M7 7L0 25L7 20L14 25Z" />
            <g transform="translate(35 21)">
              <path d={`M0 -6V0H${scaleWidth}V-6M${scaleWidth / 2} 0V-4`} />
              <text x={scaleWidth / 2} y="-10" textAnchor="middle">{scale} km</text>
            </g>
          </g>
        </svg>
        {markers.filter((marker) => marker.visible).map(({ destination, labelX, labelY }) => (
          <button
            key={destination.id}
            type="button"
            className={styles.pin}
            style={{ left: `${labelX / width * 100}%`, top: `${labelY / height * 100}%` }}
            title={destination.name}
            aria-label={`${numberFor(destination)}. ${destination.name}`}
            aria-pressed={active?.id === destination.id}
            onClick={() => onSelect(destination)}
          ><span>{numberFor(destination)}</span></button>
        ))}
      </div>
      <div className={styles.mapControls} role="group" aria-label="Map controls">
        <button type="button" onClick={() => zoomBy(0.5)} disabled={view.zoom >= maxZoom} aria-label="Zoom in"><Plus aria-hidden="true" /></button>
        <button type="button" onClick={() => zoomBy(-0.5)} disabled={view.zoom <= 1} aria-label="Zoom out"><Minus aria-hidden="true" /></button>
        <button type="button" onClick={() => onView(initialAtlasView)} disabled={view.zoom === 1} aria-label="Reset map view"><LocateFixed aria-hidden="true" /></button>
      </div>
    </div>
  );
}
