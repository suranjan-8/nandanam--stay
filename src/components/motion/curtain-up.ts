const referenceSpeed = 0.7;
const settleTime = 0.84;
const stiffness = Math.round(220 * referenceSpeed ** 2);
const damping = Math.round(24 * referenceSpeed);
const decay = damping / 2;
const frequency = Math.sqrt(stiffness - decay ** 2);

// GSAP samples the unit-mass spring response over its visible settling window.
function curtainEase(progress: number) {
  if (progress === 1) return 1;
  const time = progress * settleTime;
  return 1 - Math.exp(-decay * time) * (
    Math.cos(frequency * time) + decay / frequency * Math.sin(frequency * time)
  );
}

export const curtainUp = {
  duration: settleTime,
  lineStagger: 0.096,
  wordStagger: Math.round(45 / referenceSpeed) / 1000,
  ease: curtainEase,
  start: "top 90%",
  offset: 110,
  inkClearance: 0.24,
} as const;
