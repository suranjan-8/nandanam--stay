type GalleryViewport = { width: number; height: number };

export const galleryPerspective = (width: number) => width * (width < 600 ? 1.8 : 0.74);

export function positionGallery(mounts: HTMLElement[], position: number, { width, height }: GalleryViewport) {
  const compact = width < 600;
  const perspective = galleryPerspective(width);
  const knots = compact ? [0, 0.35, 0.63, 0.92] : [0, 0.181, 0.334, 0.496];
  const gap = compact ? 7 : Math.max(4, width * 0.003);
  const visibilityLimit = compact ? 1.72 : 2.68;

  function edge(slot: number) {
    const value = Math.abs(slot);
    const segment = Math.min(2, Math.floor(value + 0.5));
    const start = segment === 0 ? 0 : segment - 0.5;
    const end = segment + 0.5;
    const progress = (value - start) / (end - start);
    return Math.sign(slot) * width * (knots[segment] + (knots[segment + 1] - knots[segment]) * progress);
  }

  mounts.forEach((mount, index) => {
    const slot = index - position;
    const distance = Math.abs(slot);
    const visible = distance < visibilityLimit;
    mount.style.visibility = visible ? "visible" : "hidden";
    mount.tabIndex = distance < (compact ? 1.35 : 2.35) ? 0 : -1;
    if (!visible) return;

    const left = edge(slot - 0.5) + gap / 2;
    const right = edge(slot + 0.5) - gap / 2;
    const angle = -Math.atan(slot * 2.1) * (compact ? 0.62 : 0.94);
    const depth = width * Math.min(distance, 2.5) ** 1.45 * (compact ? 0.031 : 0.037);
    const ratio = 1 - depth / perspective;
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);

    // Solve the two projected edge coordinates for the plane's width and centre.
    // Adjacent planes share the same edge function, so their gaps persist in motion.
    const half = (right - left) * ratio / (2 * cosine - (left + right) * sine / perspective);
    const x = left * (ratio - sine * half / perspective) + cosine * half;
    const y = height * (0.005 - Math.min(distance, 2) * 0.022) * ratio;
    const panelHeight = height * (0.83 - Math.min(distance, 1) * 0.15 + Math.max(0, Math.min(distance - 1, 1)) * 0.085) * ratio;
    mount.style.width = `${half * 2}px`;
    mount.style.height = `${panelHeight}px`;
    mount.style.transform = `translate3d(${x}px,${y}px,${depth}px) translate(-50%,-50%) rotateY(${angle}rad)`;
    mount.style.opacity = String(Math.min(1, (visibilityLimit - distance) / 0.33));
  });
}
