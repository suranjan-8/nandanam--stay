import * as T from "three";
import { gsap } from "@/components/motion/gsap";
import { buildResidence } from "./spatial-model";
import { markers, type Floor } from "./spatial-spaces";
import { createTrackball } from "./spatial-trackball";

type View = { floor: Floor; assembled: boolean };

export function mountResidence(container: HTMLElement, model: HTMLElement, onContextLost: () => void, onReady: () => void) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
  if (!context) return null;

  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const restingPixelRatio = Math.min(window.devicePixelRatio, 1.5);
  renderer.setPixelRatio(restingPixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  container.append(canvas);

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-8, 8, 7, -7, 0.05, 95);
  const hemisphere = new T.HemisphereLight("#fff4db", "#8d8172", 1.72);
  const sun = new T.DirectionalLight("#fff1db", 2.5);
  sun.position.set(-12, 18, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 45 });
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.0001;
  const fill = new T.DirectionalLight("#fff0df", 0.4);
  fill.position.set(6, 7, -8);
  scene.add(hemisphere, sun, fill);
  const pivot = new T.Group();
  const residence = new T.Group();
  scene.add(pivot);
  pivot.add(residence);
  const groups = buildResidence(residence);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const painter = shadowCanvas.getContext("2d");
  if (painter) {
    const gradient = painter.createRadialGradient(64, 64, 11, 64, 64, 64);
    gradient.addColorStop(0, "rgba(51, 36, 25, 0.35)");
    gradient.addColorStop(0.55, "rgba(51, 36, 25, 0.20)");
    gradient.addColorStop(1, "rgba(51, 36, 25, 0)");
    painter.fillStyle = gradient;
    painter.fillRect(0, 0, 128, 128);
  }
  const shadowTexture = new T.CanvasTexture(shadowCanvas);
  const shadow = new T.Mesh(new T.PlaneGeometry(17.5, 10.4), new T.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, -0.936, 0.88);
  scene.add(shadow);

  const trim = new T.LineLoop(new T.BufferGeometry().setFromPoints([
    new T.Vector3(-1, 0, -1), new T.Vector3(1, 0, -1), new T.Vector3(1, 0, 1), new T.Vector3(-1, 0, 1),
  ]), new T.LineBasicMaterial({ color: "#657d5b", transparent: true, opacity: 0.85 }));
  residence.add(trim);
  const guideMaterial = new T.LineDashedMaterial({ color: "#847665", dashSize: 0.075, gapSize: 0.07, transparent: true, opacity: 0.48 });
  const guides = [-5.1, 5.1].map((x) => {
    const line = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x, 0, 0.25), new T.Vector3(x, 1, 0.25)]), guideMaterial);
    line.computeLineDistances();
    residence.add(line);
    return line;
  });

  const position = new T.Vector3();
  const viewDirection = new T.Vector3();
  const localDirection = new T.Vector3();
  const inverseOrientation = new T.Quaternion();
  const defaultOrientation = new T.Quaternion();
  const roofRay = new T.Raycaster();
  const localRay = new T.Ray();
  const groundDeck = new T.Box3(new T.Vector3(-6.75, -0.92, -3.45), new T.Vector3(6.75, -0.65, 4.77));
  const upperDeck = new T.Box3();
  const floorAnchors = (["ground", "first"] as const).map((floor) => ({
    floor,
    element: model.querySelector<HTMLElement>(`[data-floor-label="${floor}"]`),
  }));
  const hotspotElements = markers.map((marker) => ({
    marker,
    element: model.querySelector<HTMLElement>(`[data-hotspot="${marker.id}"]`),
  }));
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const frame = { first: 3.2, roof: 5.85, aim: 4.15, zoom: 1, x: -3.3 };
  let selection: View = { floor: "ground", assembled: false };
  let animation: gsap.core.Tween | undefined;
  let pending = 0;
  let inView = false;
  let ready = false;
  let destroyed = false;
  let moving = false;
  const trackball = createTrackball(container, camera, motion, invalidate);

  function project(element: HTMLElement | null, x: number, y: number, z: number, width: number, height: number) {
    if (!element) return;
    position.set(x, y, z).applyMatrix4(residence.matrixWorld).project(camera);
    element.toggleAttribute("data-outside-model", Math.abs(position.x) > 1 || Math.abs(position.y) > 1 || Math.abs(position.z) > 1);
    element.style.setProperty("--model-x", `${(position.x / 2 + 0.5) * width}px`);
    element.style.setProperty("--model-y", `${(0.5 - position.y / 2) * height}px`);
  }

  function render() {
    pending = 0;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height || destroyed || !inView) return;
    if (moving !== trackball.isMoving()) {
      moving = trackball.isMoving();
      renderer.setPixelRatio(moving ? Math.min(restingPixelRatio, 0.82) : restingPixelRatio);
      renderer.shadowMap.autoUpdate = !moving;
      sun.shadow.intensity = moving ? 0 : 1;
    }
    const aspect = width / height;
    const pivotHeight = (frame.roof + 2.26 - 0.92) / 2;
    const defaultHeight = Math.max(6.74, 7.92 / aspect) * frame.zoom;
    const rotationHeight = Math.hypot(6.75, pivotHeight + 0.92, 4.7) * Math.max(1, 1 / aspect) * 1.04;
    const aim = T.MathUtils.lerp(frame.aim, pivotHeight, trackball.view.fit);
    const halfHeight = T.MathUtils.lerp(defaultHeight, rotationHeight, trackball.view.fit) / trackball.view.zoom;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.position.set(frame.x, aim + 7.4, 18.3);
    camera.lookAt(0, aim, 0.18);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    groups.first.position.y = frame.first;
    groups.roof.position.y = frame.roof;
    pivot.position.set(0, pivotHeight, 0.18);
    pivot.quaternion.copy(trackball.orientation);
    residence.position.set(0, -pivotHeight, -0.18);
    shadow.material.opacity = 1 - Math.min(1, trackball.view.fit);
    trim.visible = !selection.assembled;
    trim.scale.set(selection.floor === "first" ? 5.03 : 5.98, 1, selection.floor === "first" ? 2.8 : 3.11);
    trim.position.set(0, selection.floor === "first" ? frame.first + 0.115 : 0.07, selection.floor === "first" ? -0.15 : 0);
    guides.forEach((line) => {
      line.visible = !selection.assembled;
      line.position.y = 0.6;
      line.scale.y = frame.roof - 0.53;
      const distances = line.geometry.getAttribute("lineDistance");
      distances.setX(1, line.scale.y);
      distances.needsUpdate = true;
    });
    pivot.updateMatrixWorld(true);

    const inspecting = trackball.orientation.angleTo(defaultOrientation) > 0.29 && !selection.assembled;
    if (inspecting) {
      camera.getWorldDirection(viewDirection).negate();
      localDirection.copy(viewDirection).applyQuaternion(inverseOrientation.copy(trackball.orientation).invert());
      upperDeck.min.set(-5.05, frame.first - 0.15, -2.96);
      upperDeck.max.set(5.05, frame.first + 0.2, 2.66);
    }

    hotspotElements.forEach(({ marker, element }) => {
      if (!marker.point) return;
      const [x, y, z] = marker.point;
      const anchorY = y + (marker.floor === "first" ? frame.first : 0);
      project(element, x, anchorY, z, width, height);
      let occluded = false;
      if (inspecting) {
        localRay.set(position.set(x, anchorY, z), localDirection);
        roofRay.set(position.applyMatrix4(residence.matrixWorld), viewDirection);
        occluded = localRay.intersectsBox(groundDeck) || localRay.intersectsBox(upperDeck) ||
          roofRay.intersectObjects(groups.roofSurfaces, false).some(({ distance }) => distance > 0.06);
      }
      element?.toggleAttribute("data-occluded-model", occluded);
    });
    floorAnchors.forEach(({ floor, element }) => project(element, floor === "first" ? -5.17 : -6.18, floor === "first" ? frame.first + 0.23 : 1.58, 2.55, width, height));
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }

  function invalidate() {
    if (inView && !pending && !destroyed) pending = requestAnimationFrame(render);
  }

  function setView(next: View) {
    selection = next;
    animation?.kill();
    const target = {
      first: next.assembled ? 2.58 : next.floor === "first" ? 4.98 : 4.74,
      roof: next.assembled ? 4.62 : next.floor === "first" ? 9.3 : 8.83,
      aim: next.assembled ? 2.72 : next.floor === "first" ? 4.64 : 4.22,
      zoom: next.assembled ? 0.95 : next.floor === "first" ? 1.025 : 1,
      x: next.assembled ? -4.1 : next.floor === "first" ? -3.75 : -3.38,
    };
    if (!ready || motion.matches) {
      Object.assign(frame, target);
      invalidate();
    } else {
      animation = gsap.to(frame, { ...target, duration: 0.82, ease: "power3.inOut", onUpdate: invalidate });
    }
  }

  const observer = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    invalidate();
  });
  observer.observe(container);
  const visibility = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) invalidate();
    else {
      cancelAnimationFrame(pending);
      pending = 0;
    }
  }, { rootMargin: "48px" });
  visibility.observe(container);
  const resizeForMotion = () => setView(selection);
  motion.addEventListener("change", resizeForMotion);
  canvas.addEventListener("webglcontextlost", onContextLost);
  invalidate();

  return {
    setView,
    rotate: trackball.rotate,
    zoom: trackball.zoom,
    resetOrientation: trackball.reset,
    dispose() {
      destroyed = true;
      animation?.kill();
      trackball.dispose();
      cancelAnimationFrame(pending);
      observer.disconnect();
      visibility.disconnect();
      motion.removeEventListener("change", resizeForMotion);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      const resources = new Set<T.Material | T.BufferGeometry>();
      scene.traverse((node) => {
        if (node instanceof T.InstancedMesh) node.dispose();
        if (node instanceof T.Mesh || node instanceof T.Line) {
          resources.add(node.geometry as T.BufferGeometry);
          resources.add(node.material as T.Material);
        }
      });
      resources.forEach((resource) => resource.dispose());
      shadowTexture.dispose();
      sun.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
