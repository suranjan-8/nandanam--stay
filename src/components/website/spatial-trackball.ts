import { MathUtils, Quaternion, Vector2, Vector3, type Camera } from "three";
import { gsap } from "@/components/motion/gsap";

export type RotationAxis = "pitch" | "yaw" | "roll";

const axes = { pitch: new Vector3(1, 0, 0), yaw: new Vector3(0, 1, 0), roll: new Vector3(0, 0, 1) };
const zoomLimits = { min: 0.64, max: 1.9 };
const returnDuration = 1.35;

export function createTrackball(
  surface: HTMLElement,
  camera: Camera,
  reducedMotion: MediaQueryList,
  invalidate: () => void,
) {
  const orientation = new Quaternion();
  const originalOrientation = new Quaternion();
  const view = { fit: 0, zoom: 1 };
  const pointers = new Map<number, Vector2>();
  const previousBall = new Vector3();
  const nextBall = new Vector3();
  const lastStep = new Quaternion();
  const inverseCamera = new Quaternion();
  const pinchBefore = new Vector2();
  const pinchAfter = new Vector2();
  let viewAnimation: gsap.core.Tween | undefined;
  let returning = false;
  let targetOrientation: Quaternion | undefined;
  let targetZoom: number | undefined;
  let targetFit: number | undefined;

  function cancelViewAnimation() {
    viewAnimation?.kill();
    finishViewAnimation();
  }

  function finishViewAnimation() {
    viewAnimation = undefined;
    returning = false;
    targetOrientation = undefined;
    targetZoom = undefined;
    targetFit = undefined;
  }

  function fitFor(pose: Quaternion) {
    const needed = MathUtils.smoothstep(pose.angleTo(originalOrientation), 0.06, Math.PI / 3);
    return Math.max(targetFit ?? view.fit, needed);
  }

  function projectToBall(x: number, y: number, target: Vector3) {
    const size = surface.getBoundingClientRect();
    const radius = Math.min(size.width, size.height) * 0.46;
    const horizontal = (x - size.left - size.width / 2) / radius;
    const vertical = (size.top + size.height / 2 - y) / radius;
    const distanceSquared = horizontal ** 2 + vertical ** 2;
    const depth = distanceSquared < 0.5 ? Math.sqrt(1 - distanceSquared) : 0.5 / Math.sqrt(distanceSquared);
    return target.set(horizontal, vertical, depth).normalize();
  }

  function screenRotation(rotation: Quaternion) {
    inverseCamera.copy(camera.quaternion).invert();
    return rotation.premultiply(camera.quaternion).multiply(inverseCamera);
  }

  function applyStep(rotation: Quaternion) {
    orientation.premultiply(screenRotation(rotation)).normalize();
    view.fit = fitFor(orientation);
    invalidate();
  }

  function setZoom(next: number) {
    view.zoom = MathUtils.clamp(next, zoomLimits.min, zoomLimits.max);
    invalidate();
  }

  function animateView(nextOrientation: Quaternion, nextZoom: number | undefined, nextFit: number, duration: number) {
    cancelViewAnimation();
    const from = orientation.clone();
    const fromZoom = view.zoom;
    const fromFit = view.fit;
    const tween = { progress: 0 };
    returning = nextZoom === undefined;
    targetOrientation = nextOrientation;
    targetZoom = nextZoom;
    targetFit = nextFit;
    const update = (progress: number) => {
      orientation.slerpQuaternions(from, nextOrientation, progress);
      if (nextZoom !== undefined) view.zoom = MathUtils.lerp(fromZoom, nextZoom, progress);
      view.fit = MathUtils.lerp(fromFit, nextFit, progress);
      invalidate();
    };
    if (reducedMotion.matches) {
      update(1);
      cancelViewAnimation();
      return;
    }
    viewAnimation = gsap.to(tween, {
      progress: 1,
      duration,
      ease: returning ? "power2.out" : "power3.out",
      onUpdate: () => update(tween.progress),
      onComplete: finishViewAnimation,
    });
  }

  function rotate(axis: RotationAxis, direction: number) {
    if (returning) cancelViewAnimation();
    const delta = screenRotation(new Quaternion().setFromAxisAngle(axes[axis], direction * Math.PI / 10));
    const next = delta.multiply(targetOrientation ?? orientation).normalize();
    animateView(next, targetZoom ?? view.zoom, fitFor(next), 0.24);
  }

  function zoom(direction: number) {
    const next = (targetZoom ?? view.zoom) * 1.14 ** direction;
    if (returning) {
      setZoom(next);
      return;
    }
    animateView((targetOrientation ?? orientation).clone(), MathUtils.clamp(next, zoomLimits.min, zoomLimits.max), targetFit ?? view.fit, 0.22);
  }

  function returnToOriginal() {
    if (orientation.angleTo(originalOrientation) < 0.00001 && view.fit === 0) {
      invalidate();
      return;
    }
    // The release animation restores presentation only. The user's zoom is independent.
    animateView(originalOrientation, undefined, 0, returnDuration);
  }

  function reset() {
    clearPointers();
    animateView(new Quaternion(), 1, 0, 0.66);
  }

  function start(event: PointerEvent) {
    if (event.button !== 0) return;
    if (pointers.size >= 2) return;
    cancelViewAnimation();
    surface.dataset.pointerFocus = "";
    surface.focus({ preventScroll: true });
    surface.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, new Vector2(event.clientX, event.clientY));
    surface.dataset.dragging = "";
    invalidate();
  }

  function move(event: PointerEvent) {
    const prior = pointers.get(event.pointerId);
    if (!prior || (prior.x === event.clientX && prior.y === event.clientY)) return;
    if (pointers.size === 2) {
      const pair = [...pointers.values()];
      pinchBefore.subVectors(pair[1], pair[0]);
      prior.set(event.clientX, event.clientY);
      pinchAfter.subVectors(pair[1], pair[0]);
      const distance = pinchBefore.length();
      const nextDistance = pinchAfter.length();
      if (distance > 5 && nextDistance > 5) {
        setZoom(view.zoom * nextDistance / distance);
        const angle = Math.atan2(pinchAfter.cross(pinchBefore), pinchBefore.dot(pinchAfter));
        if (Math.abs(angle) > 0.0001) applyStep(lastStep.setFromAxisAngle(axes.roll, angle));
      }
      return;
    }

    projectToBall(prior.x, prior.y, previousBall);
    projectToBall(event.clientX, event.clientY, nextBall);
    prior.set(event.clientX, event.clientY);
    applyStep(lastStep.setFromUnitVectors(previousBall, nextBall));
  }

  function end(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) return;
    delete surface.dataset.dragging;
    returnToOriginal();
  }

  function onWheel(event: WheelEvent) {
    if (document.activeElement !== surface && !event.ctrlKey) return;
    event.preventDefault();
    if (!returning) cancelViewAnimation();
    const delta = event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? surface.clientHeight : 1);
    setZoom(view.zoom * Math.exp(-MathUtils.clamp(delta, -180, 180) * 0.0026));
  }

  function onKey(event: KeyboardEvent) {
    delete surface.dataset.pointerFocus;
    if (event.key === "ArrowLeft") rotate("yaw", -1);
    else if (event.key === "ArrowRight") rotate("yaw", 1);
    else if (event.key === "ArrowUp") rotate("pitch", -1);
    else if (event.key === "ArrowDown") rotate("pitch", 1);
    else if (event.key.toLowerCase() === "q") rotate("roll", 1);
    else if (event.key.toLowerCase() === "e") rotate("roll", -1);
    else if (event.key === "+" || event.key === "=") zoom(1);
    else if (event.key === "-" || event.key === "−") zoom(-1);
    else return;
    event.preventDefault();
  }

  function onBlur() {
    delete surface.dataset.pointerFocus;
  }

  function clearPointers() {
    const captured = [...pointers.keys()];
    pointers.clear();
    for (const pointer of captured) {
      if (surface.hasPointerCapture(pointer)) surface.releasePointerCapture(pointer);
    }
    delete surface.dataset.dragging;
    invalidate();
  }

  function windowBlurred() {
    if (!pointers.size) return;
    clearPointers();
    returnToOriginal();
  }

  function motionChanged() {
    if (!reducedMotion.matches) return;
    viewAnimation?.progress(1);
    invalidate();
  }

  surface.addEventListener("pointerdown", start);
  surface.addEventListener("pointermove", move);
  surface.addEventListener("pointerup", end);
  surface.addEventListener("pointercancel", end);
  surface.addEventListener("lostpointercapture", end);
  surface.addEventListener("wheel", onWheel, { passive: false });
  surface.addEventListener("keydown", onKey);
  surface.addEventListener("blur", onBlur);
  window.addEventListener("blur", windowBlurred);
  reducedMotion.addEventListener("change", motionChanged);

  return {
    orientation,
    view,
    rotate,
    zoom,
    reset,
    isMoving() {
      return pointers.size > 0 || !!viewAnimation?.isActive();
    },
    dispose() {
      surface.removeEventListener("pointerdown", start);
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerup", end);
      surface.removeEventListener("pointercancel", end);
      surface.removeEventListener("lostpointercapture", end);
      surface.removeEventListener("wheel", onWheel);
      surface.removeEventListener("keydown", onKey);
      surface.removeEventListener("blur", onBlur);
      window.removeEventListener("blur", windowBlurred);
      reducedMotion.removeEventListener("change", motionChanged);
      clearPointers();
      onBlur();
      cancelViewAnimation();
    },
  };
}
