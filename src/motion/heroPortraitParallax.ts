import { subscribeScroll } from '../lib/scroll';
import {
  isThemeTransitionActive,
  subscribeThemeTransition,
} from './themeReveal';
import type { DestroyFn } from './types';

interface HeroPortraitParallaxOptions {
  reduced: boolean;
}

const POINTER_QUERY = '(hover: hover) and (pointer: fine)';
/** Total duration (s) from direct body hover to 3 expanding turns + center lock. */
const SEQUENCE_DURATION = 3.2;
const FULL_TURNS_RAD = Math.PI * 6; // exactly 3 full rotations (1080 deg)
/** Brief hold (ms) once portrait center reaches viewport midpoint before rewinding. */
const REWIND_HOLD_MS = 260;
/** Smooth ramp duration (ms) for scrollAllow 1 -> 0 after the hold expires. */
const REWIND_RAMP_MS = 420;
const TAP_MAX_MOVE_PX = 12;
const TAP_MAX_DURATION_MS = 450;

const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Multi-layer 3D pop-out parallax + solid foreground 3-turn orb orbit:
 *   - Idle: user-idle photo only (rAF auto-sleeps).
 *   - Approach halo near body: gradual partial transition (env + partial pose 2, no Gojo yet).
 *   - Directly on body: completes full transition to Gojo by end of 2nd orbit turn,
 *     finishes 3rd expanding turn, then converges to center with solid orbs (opacity: 1).
 *   - Page scroll / pointer leave: smoothly rewinds orbit & depth back to idle.
 */
export function createHeroPortraitParallax(
  hero: HTMLElement,
  { reduced }: HeroPortraitParallaxOptions
): DestroyFn {
  if (reduced) return () => {};

  const stage = hero.querySelector<HTMLElement>('.vh-stage');
  const portrait = hero.querySelector<HTMLElement>('.vh-portrait');
  const root = hero.querySelector<HTMLElement>('.vh-px');
  const backdrop = root?.querySelector<HTMLElement>('.vh-px__backdrop') ?? null;
  const sky = root?.querySelector<HTMLElement>('.vh-px__sky') ?? null;
  const clouds = root?.querySelector<HTMLElement>('.vh-px__clouds') ?? null;
  const orbRed = root?.querySelector<HTMLElement>('.vh-px__orb--red') ?? null;
  const orbBlue = root?.querySelector<HTMLElement>('.vh-px__orb--blue') ?? null;
  const flash = root?.querySelector<HTMLElement>('.vh-px__flash') ?? null;
  const userIdle = root?.querySelector<HTMLElement>('.vh-px__user-idle') ?? null;
  const userPose = root?.querySelector<HTMLElement>('.vh-px__user-pose') ?? null;
  const gojoPose = root?.querySelector<HTMLElement>('.vh-px__gojo-pose') ?? null;
  const debris = root?.querySelector<HTMLElement>('.vh-px__debris') ?? null;

  if (!stage || !portrait || !root || !userIdle) return () => {};
  const stageEl = stage;
  const portraitEl = portrait;
  const rootEl = root;
  const userIdleEl = userIdle;

  const pointerQuery = window.matchMedia(POINTER_QUERY);

  let destroyed = false;
  let rafId = 0;
  let lastTime = 0;
  let pageVisible = !document.hidden;
  let portraitRect: DOMRect | null = null;

  let scrollAllow = 1; // 1 until portrait center crosses viewport midpoint + brief hold
  let rewindArmedAt = 0; // timestamp (ms) when actual image center reached viewport midpoint
  let rewindHolding = false; // true while waiting through REWIND_HOLD_MS
  let targetProximity = 0; // 0 idle, 0.14..0.58 approach halo, 1 directly over body
  let targetSeq = 0; // 0 idle, <=0.24 approach halo, 1 directly over body
  let env = 0; // smoothed visual intensity 0..1
  let seq = 0; // staged progress 0..1 (rewinds smoothly on scroll/leave)
  let pulseTime = 0;
  let targetX = 0;
  let targetY = 0;
  let px = 0;
  let py = 0;
  let lastParallaxAttr = '';
  let lastPhaseAttr = '';
  let touchActive = false;
  let touchTime = 0;
  let tapPointerId = -1;
  let tapStartX = 0;
  let tapStartY = 0;
  let tapStartAt = 0;

  function setRootState(parallaxVal: string, phaseVal: string): void {
    if (lastParallaxAttr !== parallaxVal) {
      lastParallaxAttr = parallaxVal;
      rootEl.dataset.parallax = parallaxVal;
    }
    if (lastPhaseAttr !== phaseVal) {
      lastPhaseAttr = phaseVal;
      rootEl.dataset.phase = phaseVal;
    }
  }

  function updateScrollFactor(now: number = performance.now()): void {
    const rect = rootEl.getBoundingClientRect();
    const vh = Math.max(window.innerHeight, 1);
    const imgCenterY = rect.top + rect.height * 0.5;
    const pastMidPx = vh * 0.5 - imgCenterY;

    if (window.scrollY <= 4 || pastMidPx < 0) {
      rewindArmedAt = 0;
      rewindHolding = false;
      scrollAllow = 1;
      return;
    }

    if (rewindArmedAt === 0) {
      rewindArmedAt = now;
    }

    const elapsed = now - rewindArmedAt;
    if (elapsed < REWIND_HOLD_MS) {
      rewindHolding = true;
      scrollAllow = 1;
      return;
    }

    rewindHolding = false;
    const timeProgress = clamp((elapsed - REWIND_HOLD_MS) / REWIND_RAMP_MS, 0, 1);
    const distRange = Math.max(vh * 0.35, 180);
    const distProgress = clamp(pastMidPx / distRange, 0, 1);
    const rewindProgress = Math.max(timeProgress, distProgress);
    scrollAllow = 1 - smoothstep(0, 1, rewindProgress);
  }

  function measure(): void {
    portraitRect = portraitEl.getBoundingClientRect();
    updateScrollFactor(performance.now());
    if (env > 0.002 || seq > 0.002 || targetProximity > 0) {
      schedule();
    }
  }

  function applyState(): void {
    const e = env;
    const s = seq;
    const x = px;
    const y = py;

    // 1. Deep sky backdrop (gradual during approach, full on body)
    const skyAlpha = smoothstep(0.02, 0.56, e);
    if (backdrop) {
      backdrop.style.opacity = skyAlpha.toFixed(3);
    }
    if (sky) {
      sky.style.transform =
        `translate3d(${(-7 * x).toFixed(2)}px, ${(-5 * y).toFixed(2)}px, 0) ` +
        `scale(${(1.06 + 0.03 * e).toFixed(4)})`;
    }

    // 2. Clouds: always strictly behind all subjects (-48px -> -28px)
    const cloudReveal = smoothstep(0.05, 0.62, e);
    const cloudZ = (-48 + 20 * cloudReveal).toFixed(1);
    const cloudScale = 1.04 + 0.14 * cloudReveal + 0.05 * smoothstep(0.25, 0.96, s);
    if (clouds) {
      clouds.style.opacity = cloudReveal.toFixed(3);
      clouds.style.transform =
        `translate3d(${(-26 * x).toFixed(2)}px, ${(-20 * y).toFixed(2)}px, ${cloudZ}px) ` +
        `scale(${cloudScale.toFixed(4)})`;
    }

    // 3. Orbit progress: 3 full turns across s in [0.08, 0.80]
    const orbitU = clamp((s - 0.08) / 0.72, 0, 1);
    const turns = orbitU * 3; // 0..3.0 full rotations
    const mergeU = smoothstep(0.8, 0.96, s); // center convergence after 3rd turn

    // 4. Subject progression:
    //    - Approach halo: partial user-idle -> user-pose (turns < 1, Gojo stays 0)
    //    - Direct body hover: Gojo begins at Turn 2 start (turns = 1.0) & finishes by Turn 2 end (turns = 1.95)
    const poseMix = smoothstep(0.08, 0.17, s);
    const gojoMix = smoothstep(1.0, 1.95, turns);
    const idleAlpha = 1 - poseMix;
    const userPoseAlpha = poseMix * (1 - gojoMix);
    const gojoAlpha = gojoMix;

    const levitateY = (-10 * poseMix).toFixed(2);
    const userZ = (20 * poseMix).toFixed(1);
    const userScale = 1 + 0.22 * poseMix;
    const userTransform =
      `translate3d(${(10 * x * e).toFixed(2)}px, calc(${(7 * y * e).toFixed(2)}px + ${levitateY}px), ${userZ}px) ` +
      `scale(${userScale.toFixed(4)})`;

    const gojoZ = (36 + 20 * poseMix).toFixed(1);
    const gojoScale = 1 + 0.22 * poseMix + 0.03 * gojoMix;
    const gojoTransform =
      `translate3d(${(12 * x * e).toFixed(2)}px, calc(${(9 * y * e).toFixed(2)}px + ${levitateY}px), ${gojoZ}px) ` +
      `scale(${gojoScale.toFixed(4)})`;

    userIdleEl.style.opacity = idleAlpha.toFixed(3);
    userIdleEl.style.transform = userTransform;

    if (userPose) {
      userPose.style.opacity = userPoseAlpha.toFixed(3);
      userPose.style.transform = userTransform;
    }
    if (gojoPose) {
      gojoPose.style.opacity = gojoAlpha.toFixed(3);
      gojoPose.style.transform = gojoTransform;
    }

    // 5. Foreground rock debris: always strictly in front of Gojo & clouds (+90px -> +120px)
    const debrisReveal = smoothstep(0.08, 0.66, e);
    const debrisZ = (90 + 30 * debrisReveal).toFixed(1);
    const debrisScale = 1.02 + 0.14 * debrisReveal + 0.03 * smoothstep(0.45, 1.0, s);
    if (debris) {
      debris.style.opacity = debrisReveal.toFixed(3);
      debris.style.transform =
        `translate3d(${(36 * x).toFixed(2)}px, ${(22 * y + (1 - debrisReveal) * 34).toFixed(2)}px, ${debrisZ}px) ` +
        `scale(${debrisScale.toFixed(4)})`;
    }

    // 6. Solid foreground cosmic orbs: spin strictly around solid-sphere center (50%, 50%)
    const RED_SIZE_COMP = 1.24; // matched visual orb size: red vs blue
    const orbIn = smoothstep(0.08, 0.56, e);
    const expandCurve = smoothstep(0, 1, orbitU);
    const spiralShrink = 1 - 0.14 * expandCurve;
    const rx = 96 * spiralShrink * (1 - mergeU);
    const ry = 86 * spiralShrink * (1 - mergeU);
    // Start wide diagonal upper-left/lower-right; settle higher on waist/chest below chin
    const orbitCenterY = -26 + 14 * mergeU;

    const idleSwirl = mergeU * pulseTime * 1.4;
    const angle = -Math.PI * 0.75 + orbitU * FULL_TURNS_RAD + mergeU * Math.PI * 0.75 + idleSwirl;
    const redOx = Math.cos(angle) * rx;
    const redOy = Math.sin(angle) * ry + orbitCenterY;
    const blueOx = Math.cos(angle + Math.PI) * rx;
    const blueOy = Math.sin(angle + Math.PI) * ry + orbitCenterY;

    const depthWeight = smoothstep(0.05, 0.28, orbitU) * (1 - mergeU);
    const redDepth = Math.sin(angle);
    const blueDepth = Math.sin(angle + Math.PI);
    const redZ = (154 + 28 * redDepth * depthWeight + 10 * mergeU).toFixed(1);
    const blueZ = (154 + 28 * blueDepth * depthWeight + 6 * mergeU).toFixed(1);

    const postPulse = mergeU * (0.5 + 0.5 * Math.sin(pulseTime * 2.2));
    const spinDeg = ((orbitU * 1080 + mergeU * 180 + pulseTime * 36) % 360).toFixed(1);
    const orbScaleBase =
      0.86 + 0.22 * orbIn + 0.14 * expandCurve * (1 - mergeU) + 0.28 * mergeU + 0.03 * postPulse;
    const redScale =
      Math.max(0.76 * orbIn, orbScaleBase + 0.08 * redDepth * depthWeight) * RED_SIZE_COMP;
    const blueScale =
      Math.max(0.76 * orbIn, orbScaleBase + 0.08 * blueDepth * depthWeight);
    const orbAlpha = orbIn; // remains 1.0 solid at end of animation

    const orbPx = (10 * x).toFixed(2);
    const orbPy = (8 * y).toFixed(2);

    if (orbRed) {
      orbRed.style.transformOrigin = '50% 50%';
      orbRed.style.opacity = orbAlpha.toFixed(3);
      orbRed.style.transform =
        `translate3d(calc(-50% + ${redOx.toFixed(2)}% + ${orbPx}px), ` +
        `calc(-50% + ${redOy.toFixed(2)}% + ${orbPy}px), ${redZ}px) ` +
        `scale(${redScale.toFixed(3)}) rotate(${spinDeg}deg)`;
    }
    if (orbBlue) {
      orbBlue.style.transformOrigin = '50% 50%';
      orbBlue.style.opacity = orbAlpha.toFixed(3);
      orbBlue.style.transform =
        `translate3d(calc(-50% + ${blueOx.toFixed(2)}% + ${orbPx}px), ` +
        `calc(-50% + ${blueOy.toFixed(2)}% + ${orbPy}px), ${blueZ}px) ` +
        `scale(${blueScale.toFixed(3)}) rotate(-${spinDeg}deg)`;
    }

    // Subtle energy glow behind the solid merged orbs (z=138px < orb z=160px)
    if (flash) {
      const glowStrength =
        smoothstep(0.78, 0.92, s) * (0.54 - 0.26 * smoothstep(0.92, 1.0, s)) * e;
      const flashScale = 0.56 + 0.72 * mergeU + 0.06 * postPulse;
      // Convert orb height % (42% container width) to flash height % (62% container width)
      const flashShiftY = orbitCenterY * (42 / 62);
      flash.style.opacity = glowStrength.toFixed(3);
      flash.style.transform =
        `translate3d(calc(-50% + ${(10 * x).toFixed(2)}px), ` +
        `calc(-50% + ${flashShiftY.toFixed(2)}% + ${(8 * y).toFixed(2)}px), 138px) scale(${flashScale.toFixed(3)})`;
    }

    const nextParallax = e > 0.02 || s > 0.01 ? 'active' : 'idle';
    const nextPhase =
      e <= 0.02 && s <= 0.01
        ? 'idle'
        : targetProximity < 0.95 && turns < 1 && gojoAlpha < 0.05
          ? 'approach'
          : turns < 1
            ? 'orbit-1'
            : turns < 2
              ? 'orbit-2'
              : s < 0.94
                ? 'orbit-3'
                : 'gojo';
    setRootState(nextParallax, nextPhase);
  }

  function resetToIdle(): void {
    env = 0;
    seq = 0;
    pulseTime = 0;
    touchTime = 0;
    px = 0;
    py = 0;
    if (backdrop) backdrop.style.opacity = '0';
    if (sky) sky.style.transform = '';
    if (clouds) {
      clouds.style.opacity = '0';
      clouds.style.transform = '';
    }
    if (orbRed) {
      orbRed.style.opacity = '0';
      orbRed.style.transform = '';
      orbRed.style.transformOrigin = '';
    }
    if (orbBlue) {
      orbBlue.style.opacity = '0';
      orbBlue.style.transform = '';
      orbBlue.style.transformOrigin = '';
    }
    if (flash) {
      flash.style.opacity = '0';
      flash.style.transform = '';
    }
    userIdleEl.style.opacity = '1';
    userIdleEl.style.transform = '';
    if (userPose) {
      userPose.style.opacity = '0';
      userPose.style.transform = '';
    }
    if (gojoPose) {
      gojoPose.style.opacity = '0';
      gojoPose.style.transform = '';
    }
    if (debris) {
      debris.style.opacity = '0';
      debris.style.transform = '';
    }
    setRootState('idle', 'idle');
  }

  function tick(now: number): void {
    rafId = 0;
    if (destroyed || !pageVisible || isThemeTransitionActive()) {
      lastTime = 0;
      return;
    }

    const dt = lastTime
      ? clamp((now - lastTime) / 1000, 0.001, 0.05)
      : 1 / 60;
    lastTime = now;

    updateScrollFactor(now);

    if (touchActive) {
      if (scrollAllow < 0.15) {
        touchActive = false;
        targetProximity = 0;
        targetSeq = 0;
        targetX = 0;
        targetY = 0;
      } else {
        touchTime += dt;
        targetX = Math.sin(touchTime * 1.15) * 0.42;
        targetY = Math.cos(touchTime * 0.85) * 0.28;
      }
    }

    const effectiveEnv = targetProximity * scrollAllow;
    const effectiveSeq = targetSeq * scrollAllow;
    const effectiveX = targetX * scrollAllow;
    const effectiveY = targetY * scrollAllow;

    const envRate = effectiveEnv > env ? 4.4 : 3.4;
    const envAlpha = 1 - Math.exp(-envRate * dt);
    const ptrAlpha = 1 - Math.exp(-9 * dt);

    env += (effectiveEnv - env) * envAlpha;
    px += (effectiveX - px) * ptrAlpha;
    py += (effectiveY - py) * ptrAlpha;

    if (effectiveSeq > seq) {
      // Forward progression along the staged 3-turn sequence
      const step = dt / SEQUENCE_DURATION;
      seq = Math.min(effectiveSeq, seq + step);
    } else if (effectiveSeq < seq) {
      // Smooth reverse rewind (on scroll down, leaving body, or leaving hero)
      const rewindAlpha = 1 - Math.exp(-3.6 * dt);
      seq += (effectiveSeq - seq) * rewindAlpha;
      if (seq - effectiveSeq < 0.0015) seq = effectiveSeq;
    }

    if (seq >= 0.8 && effectiveSeq >= 0.8) {
      pulseTime += dt;
    } else if (pulseTime > 0 && effectiveSeq < 0.1) {
      pulseTime *= Math.exp(-3 * dt);
    }

    const settledIdle =
      effectiveEnv < 0.002 &&
      effectiveSeq < 0.002 &&
      env < 0.002 &&
      seq < 0.002 &&
      Math.abs(px) < 0.002 &&
      Math.abs(py) < 0.002;

    if (settledIdle) {
      resetToIdle();
      lastTime = 0;
      return;
    }

    const rewindPending =
      rewindHolding || (rewindArmedAt > 0 && scrollAllow > 0.001);

    const settledHold =
      !rewindPending &&
      effectiveSeq < 0.8 &&
      Math.abs(effectiveEnv - env) < 0.0015 &&
      Math.abs(effectiveSeq - seq) < 0.0015 &&
      Math.abs(effectiveX - px) < 0.0015 &&
      Math.abs(effectiveY - py) < 0.0015;

    applyState();
    if (!settledHold) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastTime = 0;
    }
  }

  function schedule(): void {
    if (
      !rafId &&
      !destroyed &&
      pageVisible &&
      !isThemeTransitionActive()
    ) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  function onPointerEnter(): void {
    if (!pointerQuery.matches) return;
    measure();
  }

  function onPointerMove(event: PointerEvent): void {
    if (
      touchActive ||
      !pointerQuery.matches ||
      (event.pointerType !== 'mouse' && event.pointerType !== 'pen')
    ) {
      return;
    }
    if (!portraitRect || !portraitRect.width || !portraitRect.height) {
      portraitRect = portraitEl.getBoundingClientRect();
    }
    const r = portraitRect;
    if (!r.width || !r.height) return;

    // Never interfere when visitor targets CTA buttons or social links
    const targetEl = event.target instanceof Element ? event.target : null;
    if (targetEl && targetEl.closest('.vh-btns, .vh-socials, a, button')) {
      if (targetProximity !== 0 || targetSeq !== 0) {
        targetProximity = 0;
        targetSeq = 0;
        targetX = 0;
        targetY = 0;
        schedule();
      }
      return;
    }

    // Core body silhouette box (22%..78% width, 8%..94% height) + outer approach halo
    const bodyLeft = r.left + r.width * 0.22;
    const bodyRight = r.left + r.width * 0.78;
    const bodyTop = r.top + r.height * 0.08;
    const bodyBottom = r.top + r.height * 0.94;

    const dx =
      event.clientX < bodyLeft
        ? bodyLeft - event.clientX
        : event.clientX > bodyRight
          ? event.clientX - bodyRight
          : 0;
    const dy =
      event.clientY < bodyTop
        ? bodyTop - event.clientY
        : event.clientY > bodyBottom
          ? event.clientY - bodyBottom
          : 0;
    const dist = Math.hypot(dx, dy);
    const halo = Math.max(r.width * 0.36, 140);

    if (dist === 0) {
      // Cursor directly on body -> unlock full transition to Gojo & 3-turn orbit
      targetProximity = 1;
      targetSeq = 1;
      targetX = clamp(((event.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      targetY = clamp(((event.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      schedule();
    } else if (dist < halo) {
      // Approaching body -> gradual partial transition, held before Turn 2 (no Gojo yet)
      const approach = smoothstep(0, 1, 1 - dist / halo);
      targetProximity = 0.14 + approach * 0.44;
      targetSeq = 0.02 + approach * 0.055;
      targetX = clamp(((event.clientX - r.left) / r.width - 0.5) * 2, -1, 1) * (0.45 + 0.4 * approach);
      targetY = clamp(((event.clientY - r.top) / r.height - 0.5) * 2, -1, 1) * (0.45 + 0.4 * approach);
      schedule();
    } else if (targetProximity !== 0 || targetSeq !== 0) {
      targetProximity = 0;
      targetSeq = 0;
      targetX = 0;
      targetY = 0;
      schedule();
    }
  }

  function isPointOnPortrait(clientX: number, clientY: number): boolean {
    const r = portraitEl.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const padX = 18;
    const padY = 14;
    return (
      clientX >= r.left - padX &&
      clientX <= r.right + padX &&
      clientY >= r.top - padY &&
      clientY <= r.bottom + padY
    );
  }

  function isInteractiveTarget(target: EventTarget | null): boolean {
    const targetEl = target instanceof Element ? target : null;
    return Boolean(targetEl && targetEl.closest('.vh-btns, .vh-socials, a, button'));
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'touch' && pointerQuery.matches) return;
    if (isInteractiveTarget(event.target)) {
      tapPointerId = -1;
      return;
    }
    if (!isPointOnPortrait(event.clientX, event.clientY)) {
      tapPointerId = -1;
      return;
    }
    tapPointerId = event.pointerId;
    tapStartX = event.clientX;
    tapStartY = event.clientY;
    tapStartAt = performance.now();
  }

  function onPointerUp(event: PointerEvent): void {
    if (event.pointerId !== tapPointerId) return;
    tapPointerId = -1;
    if (isInteractiveTarget(event.target)) return;
    const moved = Math.hypot(event.clientX - tapStartX, event.clientY - tapStartY);
    const elapsed = performance.now() - tapStartAt;
    if (moved > TAP_MAX_MOVE_PX || elapsed > TAP_MAX_DURATION_MS) return;
    portraitRect = portraitEl.getBoundingClientRect();
    updateScrollFactor(performance.now());
    if (touchActive) {
      touchActive = false;
      targetProximity = 0;
      targetSeq = 0;
      targetX = 0;
      targetY = 0;
    } else {
      touchActive = true;
      touchTime = 0;
      targetProximity = 1;
      targetSeq = 1;
      targetX = 0;
      targetY = 0;
    }
    schedule();
  }

  function onPointerCancel(): void {
    tapPointerId = -1;
  }

  function onPointerLeave(event: PointerEvent): void {
    if (touchActive || event.pointerType === 'touch') return;
    if (targetProximity !== 0 || targetSeq !== 0 || env > 0 || seq > 0) {
      targetProximity = 0;
      targetSeq = 0;
      targetX = 0;
      targetY = 0;
      schedule();
    }
  }

  function onVisibilityChange(): void {
    pageVisible = !document.hidden;
    if (!pageVisible && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
    } else if (pageVisible && (targetProximity > 0 || env > 0.002 || seq > 0.002)) {
      schedule();
    }
  }

  function onPointerQueryChange(): void {
    if (!pointerQuery.matches && !touchActive) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      targetProximity = 0;
      targetSeq = 0;
      targetX = 0;
      targetY = 0;
      resetToIdle();
    }
  }

  const unsubscribeScroll = subscribeScroll(measure);
  const unsubscribeTheme = subscribeThemeTransition((active) => {
    if (active) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    } else if (targetProximity > 0 || env > 0.002 || seq > 0.002) {
      schedule();
    }
  });
  window.addEventListener('resize', measure, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  pointerQuery.addEventListener('change', onPointerQueryChange);
  stageEl.addEventListener('pointerenter', onPointerEnter, { passive: true });
  stageEl.addEventListener('pointermove', onPointerMove, { passive: true });
  stageEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
  stageEl.addEventListener('pointerdown', onPointerDown, { passive: true });
  stageEl.addEventListener('pointerup', onPointerUp, { passive: true });
  stageEl.addEventListener('pointercancel', onPointerCancel, { passive: true });

  resetToIdle();
  measure();

  return () => {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    unsubscribeTheme();
    unsubscribeScroll();
    window.removeEventListener('resize', measure);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    pointerQuery.removeEventListener('change', onPointerQueryChange);
    stageEl.removeEventListener('pointerenter', onPointerEnter);
    stageEl.removeEventListener('pointermove', onPointerMove);
    stageEl.removeEventListener('pointerleave', onPointerLeave);
    stageEl.removeEventListener('pointerdown', onPointerDown);
    stageEl.removeEventListener('pointerup', onPointerUp);
    stageEl.removeEventListener('pointercancel', onPointerCancel);
    touchActive = false;
    tapPointerId = -1;
    resetToIdle();
  };
}
