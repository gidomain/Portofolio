import { subscribeScroll } from '../lib/scroll';
import {
  isThemeTransitionActive,
  subscribeThemeTransition,
} from './themeReveal';
import type {
  CachedRect,
  PresenceController,
  PresenceEngineConfig,
} from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_BUSY = 2;
const MAX_STROKES = 4;
const MAX_NOTES = 2;
const MAX_WANDER_RADIUS = 7;
const POINTER_REPEL_RADIUS = 115;
const POINTER_REPEL_FORCE = 26;
const INTRO_TYPE_SPEED = 13; // ms per character
const CLICKABLE_SELECTOR = 'a[href], button, [role="button"], input, select, textarea, summary, label[for], .nav-link, .nav-control, .nav-lang button';

const AMBIENT_SELECTOR = [
  '.section-title',
  '.section-lead',
  '.about-lead',
  '.sframe',
  '.sthread',
  '.work-card',
  '.work-chip',
  '.pstep',
  '.service-row',
  '.skills-heading',
  '.skill-card',
  '.career-row',
  '.insight-card',
  '.contact-headline',
  '.contact-lead',
  '.contact-card',
  '.cta-btn',
  '.site-footer__brand',
  '.site-footer__name',
  '.site-footer__copy',
  '.site-footer__lang',
  '.site-footer__top',
  '.ftr-brand',
  '.ftr-col a',
  '.ftr-sticker',
  'footer a',
  'footer p',
].join(',');

const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));
const rand = (a: number, b: number): number => a + Math.random() * (b - a);
const pick = <T>(list: readonly T[]): T =>
  list[Math.floor(Math.random() * list.length)]!;

type CursorTarget =
  | { kind: 'free'; fx: number; fy: number }
  | { kind: 'el'; el: Element; fx: number; fy: number; rect: CachedRect };

type AmbientAction = 'box' | 'circle' | 'arrow' | 'check' | 'note' | 'click';

interface ActiveStroke {
  group: SVGGElement;
  baseScrollY: number;
  fadeTimer: number;
}

interface ActiveDraw {
  stroke: ActiveStroke;
  path: SVGPathElement;
  head: SVGPathElement | null;
  headLen: number;
  len: number;
  pts: readonly [number, number][];
  elapsed: number;
  duration: number;
  done: boolean;
  resolve: () => void;
}

interface ActiveNote {
  el: HTMLDivElement;
  text: string;
  baseLeft: number;
  baseTop: number;
  width: number;
  height: number;
  baseScrollY: number;
}

interface CursorState {
  id: string;
  name: string;
  slot: number;
  cur: HTMLDivElement;
  chip: HTMLSpanElement;
  status: HTMLSpanElement;
  box: HTMLDivElement;
  dims: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  at: CursorTarget | null;
  boxOn: Element | null;
  boxRect: CachedRect | null;
  bw: number;
  bh: number;
  claim: Element | null;
  draw: ActiveDraw | null;
  busy: boolean;
  pen: boolean;
  rest: number;
  wander: number;
  seed: number;
  cw: number;
  flip: boolean;
  flipY: boolean;
  claimToken: number;
}

function rectOf(el: Element): CachedRect {
  const r = el.getBoundingClientRect();
  return {
    left: r.left,
    top: r.top,
    width: r.width,
    height: r.height,
    right: r.right,
    bottom: r.bottom,
  };
}

function visibleRect(rect: CachedRect): boolean {
  const maxW = Math.min(window.innerWidth * 0.68, 920);
  const maxH = Math.min(window.innerHeight * 0.46, 360);
  return (
    rect.width > 18 &&
    rect.height > 12 &&
    rect.top > window.innerHeight * 0.1 &&
    rect.bottom <= window.innerHeight - 8 &&
    rect.right > 20 &&
    rect.left < window.innerWidth - 20 &&
    rect.width <= maxW &&
    rect.height <= maxH
  );
}

function makeEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  parent: HTMLElement
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  parent.appendChild(node);
  return node;
}

function smoothPathFromPoints(pts: readonly [number, number][]): string {
  if (pts.length < 2) return '';
  const first = pts[0]!;
  let d = `M ${first[0].toFixed(1)} ${first[1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const curr = pts[i]!;
    const next = pts[i + 1]!;
    const mx = (curr[0] + next[0]) * 0.5;
    const my = (curr[1] + next[1]) * 0.5;
    d += ` Q ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const last = pts[pts.length - 1]!;
  d += ` L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`;
  return d;
}

function buildCircleGeometry(rect: CachedRect): {
  d: string;
  pts: [number, number][];
} {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const rx = rect.width * 0.5 + clamp(rect.width * 0.08, 12, 24);
  const ry = rect.height * 0.5 + clamp(rect.height * 0.24, 10, 22);
  const startA = -Math.PI * 0.46 + rand(-0.22, 0.22);
  const sweep = Math.PI * 2 + rand(0.18, 0.38);
  const tilt = rand(-0.045, 0.045);
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const phase = rand(0, Math.PI * 2);
  const steps = 32;
  const pts: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + t * sweep;
    const wobble =
      1 + Math.sin(a * 2 + phase) * 0.025 + Math.cos(a * 3 - phase) * 0.014;
    const lx = Math.cos(a) * rx * wobble;
    const ly = Math.sin(a) * ry * (wobble + (t - 0.5) * 0.035);
    const px = clamp(cx + lx * cosT - ly * sinT, 8, vw - 8);
    const py = clamp(cy + lx * sinT + ly * cosT, 8, vh - 8);
    pts.push([px, py]);
  }
  return { d: smoothPathFromPoints(pts), pts };
}

function buildArrowGeometry(rect: CachedRect): {
  d: string;
  headD: string;
  pts: [number, number][];
} {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fromLeft = rect.left > 112 || rect.left >= vw - rect.right;
  const ex = clamp(fromLeft ? rect.left - 8 : rect.right + 8, 18, vw - 18);
  const ey = clamp(rect.top + rect.height * rand(0.32, 0.68), 24, vh - 24);

  const dx = (fromLeft ? -1 : 1) * rand(68, 108);
  const dy = rand(24, 52) * (ey > vh * 0.68 ? -1 : 1);
  const sx = clamp(ex + dx, 14, vw - 14);
  const sy = clamp(ey + dy, 20, vh - 20);

  const midX = (sx + ex) * 0.5;
  const midY = (sy + ey) * 0.5;
  const bow = rand(18, 32) * (dy > 0 ? 1 : -1);
  const qx = clamp(midX + (fromLeft ? 8 : -8), 14, vw - 14);
  const qy = clamp(midY + bow, 18, vh - 18);

  const pts: [number, number][] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const px = u * u * sx + 2 * u * t * qx + t * t * ex;
    const py = u * u * sy + 2 * u * t * qy + t * t * ey;
    pts.push([px, py]);
  }

  const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${qx.toFixed(1)} ${qy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  const angle = Math.atan2(ey - qy, ex - qx);
  const wing = 12.5;
  const spread = 0.48;
  const w1x = ex - Math.cos(angle - spread) * wing;
  const w1y = ey - Math.sin(angle - spread) * wing;
  const w2x = ex - Math.cos(angle + spread) * wing;
  const w2y = ey - Math.sin(angle + spread) * wing;
  const headD = `M ${w1x.toFixed(1)} ${w1y.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)} L ${w2x.toFixed(1)} ${w2y.toFixed(1)}`;
  return { d, headD, pts };
}

function buildCheckGeometry(rect: CachedRect): {
  d: string;
  pts: [number, number][];
} {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const s = rand(18, 24);
  const rightRoom = vw - rect.right;
  const ox =
    rightRoom > s + 24
      ? rect.right + 14
      : clamp(rect.left - s - 14, 14, vw - s - 14);
  const oy = clamp(
    rect.top + clamp(rect.height * 0.34, 4, 26) - s * 0.3,
    20,
    vh - s - 20
  );

  const p0: [number, number] = [ox, oy + s * 0.54];
  const p1: [number, number] = [ox + s * 0.37, oy + s * 0.94];
  const p2: [number, number] = [ox + s * 1.06, oy + s * 0.05];

  const pts: [number, number][] = [];
  for (let i = 0; i <= 5; i++) {
    const t = i / 5;
    pts.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]);
  }
  for (let i = 1; i <= 9; i++) {
    const t = i / 9;
    const arch = Math.sin(t * Math.PI) * 1.1;
    pts.push([
      p1[0] + (p2[0] - p1[0]) * t,
      p1[1] + (p2[1] - p1[1]) * t - arch,
    ]);
  }
  const d = `M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} L ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  return { d, pts };
}

function samplePolyline(
  pts: readonly [number, number][],
  progress: number
): [number, number] {
  if (!pts.length) return [0, 0];
  if (pts.length === 1 || progress <= 0) return pts[0]!;
  if (progress >= 1) return pts[pts.length - 1]!;
  const scaled = progress * (pts.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = pts[idx]!;
  const b = pts[Math.min(idx + 1, pts.length - 1)]!;
  return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
}

function chooseAction(canNote: boolean): AmbientAction {
  const r = Math.random();
  if (r < 0.28) return 'box';
  if (r < 0.5) return 'circle';
  if (r < 0.68) return 'arrow';
  if (r < 0.82) return 'check';
  if (r < 0.96) return canNote ? 'note' : 'box';
  return 'click';
}

/**
 * Live collaborator cursors + SVG annotations across the full page:
 * imperative DOM + rAF physics. Never reads DOM layout inside the rAF loop.
 */
export function createPresenceEngine({
  container,
  intro,
  hero: _hero,
  crew,
  getScrubProgress,
  messages,
}: PresenceEngineConfig): PresenceController {
  void _hero;
  const introChars = intro
    ? Array.from(intro.querySelectorAll<HTMLElement>('.vh-char'))
    : [];

  const cursors: CursorState[] = [];
  const activeStrokes: ActiveStroke[] = [];
  const activeNotes: ActiveNote[] = [];
  const timers = new Set<number>();
  const waitPauses = new Set<() => void>();
  let enabled = false;
  let destroyed = false;
  let gen = 0;
  let rafId = 0;
  let lastT = 0;
  let time = 0;
  let nextClaim = 0;
  let pageVisible = true;
  let cachedScrollY = 0;
  let pointerX = -9999;
  let pointerY = -9999;
  let youX = -9999;
  let youY = -9999;
  let youVisible = false;
  let youFlip = false;
  let youFlipY = false;
  let youCw = 48;
  const youChipWidths = new Map<string, number>();
  let unsubscribeScroll: (() => void) | null = null;
  let unsubscribeThemeTransition: (() => void) | null = null;
  let visibilityListener: (() => void) | null = null;
  let pointerListener: ((event: PointerEvent) => void) | null = null;
  let pointerLeaveListener: (() => void) | null = null;
  let dialogObserver: MutationObserver | null = null;

  container.style.display = 'none';

  /* ---- build SVG annotation canvas + overlay nodes once ---------- */
  const canvas = document.createElementNS(SVG_NS, 'svg');
  canvas.setAttribute('class', 'presence__canvas');
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  function syncCanvasSize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.setAttribute('width', String(w));
    canvas.setAttribute('height', String(h));
    canvas.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }
  syncCanvasSize();

  crew.forEach((person, slot) => {
    const box = makeEl('div', 'pbox', container);
    box.dataset.crewSlot = String(slot);
    for (const corner of ['tl', 'tr', 'bl', 'br']) {
      makeEl('i', `pbox__h pbox__h--${corner}`, box);
    }
    const dims = makeEl('span', 'pbox__dims', box);

    const cur = makeEl('div', 'pcur', container);
    cur.dataset.crewSlot = String(slot);
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 18 20');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '20');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M1.5 1.5 16 9.4l-6.6 1.5-3.1 6.6z');
    svg.appendChild(path);
    cur.appendChild(svg);

    const chip = makeEl('span', 'pcur__chip', cur);
    chip.appendChild(document.createTextNode(person.name));
    const status = makeEl('span', 'pcur__status', chip);

    const state: CursorState = {
      id: person.id,
      name: person.name,
      slot,
      cur,
      chip,
      status,
      box,
      dims,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      at: null,
      boxOn: null,
      boxRect: null,
      bw: 0,
      bh: 0,
      claim: null,
      draw: null,
      busy: false,
      pen: false,
      rest: 0,
      wander: 0,
      seed: cursors.length * 17.3,
      cw: 72,
      flip: false,
      flipY: false,
      claimToken: 0,
    };
    cursors.push(state);
    const start = randomPoint();
    state.x = start.fx * window.innerWidth;
    state.y = start.fy * window.innerHeight;
    state.at = freeTarget(start.fx, start.fy);
    state.rest = 0.5 + cursors.length * 0.22;
    state.wander = rand(2, 5);
    cur.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;
  });

  /* ---- top-layer cursor layer + visitor "Kamu / You" badge -------- */
  const pcurLayer = document.createElement('div');
  pcurLayer.className = 'pcur-layer';
  pcurLayer.setAttribute('popover', 'manual');
  pcurLayer.setAttribute('aria-hidden', 'true');
  pcurLayer.setAttribute('inert', '');
  pcurLayer.style.display = 'none';
  document.body.appendChild(pcurLayer);

  const youCur = makeEl('div', 'pcur pcur--you', pcurLayer);
  const youSvg = document.createElementNS(SVG_NS, 'svg');
  youSvg.setAttribute('viewBox', '0 0 18 20');
  youSvg.setAttribute('width', '18');
  youSvg.setAttribute('height', '20');
  const youArrow = document.createElementNS(SVG_NS, 'path');
  youArrow.setAttribute('d', 'M1.5 1.5 16 9.4l-6.6 1.5-3.1 6.6z');
  youSvg.appendChild(youArrow);
  youCur.appendChild(youSvg);
  const youChip = makeEl('span', 'pcur__chip', youCur);
  youChip.textContent = messages.you;
  let lastYouLabel = messages.you;

  type PopoverCapable = HTMLElement & {
    showPopover?: () => void;
    hidePopover?: () => void;
  };

  function canUsePopover(): boolean {
    const candidate = pcurLayer as PopoverCapable;
    return (
      typeof candidate.showPopover === 'function' &&
      typeof candidate.hidePopover === 'function'
    );
  }

  function isCursorLayerOpen(): boolean {
    try {
      return pcurLayer.matches(':popover-open');
    } catch {
      return false;
    }
  }

  function showCursorLayer(): void {
    if (!pcurLayer.isConnected) return;
    pcurLayer.style.display = '';
    if (!canUsePopover()) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const candidate = pcurLayer as PopoverCapable;
    try {
      if (isCursorLayerOpen()) candidate.hidePopover?.();
      candidate.showPopover?.();
    } catch {
      try {
        candidate.hidePopover?.();
      } catch {
        /* already hidden */
      }
      try {
        candidate.showPopover?.();
      } catch {
        /* fall back to the fixed layer */
      }
    }
    if (
      previousFocus &&
      previousFocus !== pcurLayer &&
      document.activeElement !== previousFocus &&
      previousFocus.isConnected
    ) {
      try {
        previousFocus.focus({ preventScroll: true });
      } catch {
        /* focus restoration is best effort */
      }
    }
  }

  function hideCursorLayer(): void {
    if (canUsePopover()) {
      const candidate = pcurLayer as PopoverCapable;
      try {
        if (isCursorLayerOpen()) candidate.hidePopover?.();
      } catch {
        /* already hidden */
      }
    }
    pcurLayer.style.display = 'none';
  }

  function promoteCursorAboveDialog(): void {
    if (!enabled || destroyed || !pcurLayer.isConnected) return;
    showCursorLayer();
  }

  function startDialogObserver(): void {
    if (dialogObserver || typeof MutationObserver === 'undefined') return;
    dialogObserver = new MutationObserver((records) => {
      if (!enabled || destroyed) return;
      let dialogOpened = false;
      for (const record of records) {
        if (record.type === 'attributes') {
          const target = record.target;
          if (target instanceof HTMLDialogElement && target.open) {
            dialogOpened = true;
            break;
          }
        } else if (record.type === 'childList') {
          for (const node of record.addedNodes) {
            if (!(node instanceof Element)) continue;
            if (node instanceof HTMLDialogElement && node.open) {
              dialogOpened = true;
              break;
            }
            if (node.querySelector('dialog[open]')) {
              dialogOpened = true;
              break;
            }
          }
          if (dialogOpened) break;
        }
      }
      if (dialogOpened) promoteCursorAboveDialog();
    });
    dialogObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open'],
    });
  }

  function stopDialogObserver(): void {
    dialogObserver?.disconnect();
    dialogObserver = null;
  }

  function freeTarget(fx: number, fy: number): CursorTarget {
    return { kind: 'free', fx, fy };
  }

  function elementTarget(el: Element, fx: number, fy: number): CursorTarget {
    return { kind: 'el', el, fx, fy, rect: rectOf(el) };
  }

  function wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      let settled = false;
      let unsub: (() => void) | null = null;
      const finish = (): void => {
        if (settled) return;
        settled = true;
        unsub?.();
        unsub = null;
        waitPauses.delete(cancel);
        resolve();
      };
      const cancel = (): void => finish();
      const schedule = (): void => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          if (settled) return;
          if (isThemeTransitionActive()) {
            waitPauses.add(cancel);
            unsub = subscribeThemeTransition((active) => {
              if (active) return;
              finish();
            });
            return;
          }
          finish();
        }, ms);
        timers.add(id);
      };
      schedule();
    });
  }

  function clearTimers(): void {
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
    for (const cancel of [...waitPauses]) cancel();
    waitPauses.clear();
  }

  function revealIntroChars(): void {
    for (const span of introChars) span.style.opacity = '1';
  }

  function measureChipWidth(cur: CursorState): void {
    if (enabled && !destroyed && cur.chip.isConnected) {
      cur.cw = Math.max(48, cur.chip.getBoundingClientRect().width);
    }
  }

  function measureYouChip(): void {
    if (enabled && !destroyed && youChip.isConnected) {
      youCw = Math.max(40, youChip.getBoundingClientRect().width);
    }
  }

  function setStatus(cur: CursorState, text: string): void {
    cur.status.textContent = text;
    // Measured here on text change, never inside rAF tick.
    measureChipWidth(cur);
  }

  function removeStroke(entry: ActiveStroke): void {
    if (entry.fadeTimer) {
      window.clearTimeout(entry.fadeTimer);
      timers.delete(entry.fadeTimer);
      entry.fadeTimer = 0;
    }
    const idx = activeStrokes.indexOf(entry);
    if (idx !== -1) activeStrokes.splice(idx, 1);
    try {
      for (const anim of entry.group.getAnimations()) anim.cancel();
    } catch {
      /* detached */
    }
    entry.group.remove();
  }

  function clearAllStrokes(): void {
    while (activeStrokes.length) {
      removeStroke(activeStrokes[0]!);
    }
  }

  function removeNoteEntry(entry: ActiveNote): void {
    const idx = activeNotes.indexOf(entry);
    if (idx !== -1) activeNotes.splice(idx, 1);
    try {
      for (const anim of entry.el.getAnimations()) anim.cancel();
    } catch {
      /* detached */
    }
    entry.el.remove();
  }

  function clearAllNotes(): void {
    while (activeNotes.length) {
      removeNoteEntry(activeNotes[0]!);
    }
  }

  function scheduleStrokeFade(entry: ActiveStroke): void {
    if (!enabled || destroyed || !entry.group.isConnected) {
      removeStroke(entry);
      return;
    }
    const myGen = gen;
    const holdMs = rand(3600, 5200);
    const id = window.setTimeout(() => {
      timers.delete(id);
      entry.fadeTimer = 0;
      if (myGen !== gen || destroyed || !entry.group.isConnected) {
        removeStroke(entry);
        return;
      }
      const fade = entry.group.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 650,
        easing: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
        fill: 'forwards',
      });
      void fade.finished
        .catch(() => {})
        .finally(() => {
          removeStroke(entry);
        });
    }, holdMs);
    entry.fadeTimer = id;
    timers.add(id);
  }

  function pointFromAt(at: CursorTarget | null): [number, number] | null {
    if (!at) return null;
    if (at.kind === 'free') {
      return [at.fx * window.innerWidth, at.fy * window.innerHeight];
    }
    if (!at.el.isConnected) return null;
    const r = at.rect;
    if (
      r.bottom < -80 ||
      r.top > window.innerHeight + 80 ||
      r.right < -80 ||
      r.left > window.innerWidth + 80 ||
      (!r.width && !r.height)
    ) {
      return null;
    }
    return [r.left + r.width * at.fx, r.top + r.height * at.fy];
  }

  // Edge-biased random point clear of navbar, other cursors, and text blocks.
  function randomPoint(): { fx: number; fy: number } {
    const heroInView = getScrubProgress() < 0.72;
    let best = { fx: 0.1, fy: heroInView ? 0.28 : 0.5 };
    let bestScore = -Infinity;
    for (let n = 0; n < 8; n++) {
      let fx = Math.random() < 0.5 ? rand(0.03, 0.17) : rand(0.83, 0.96);
      fx = Math.min(fx, 1 - 96 / window.innerWidth);
      const fy = heroInView ? rand(0.16, 0.44) : rand(0.18, 0.88);
      const px = fx * window.innerWidth;
      const py = fy * window.innerHeight;
      let score = Infinity;
      for (const other of cursors) {
        score = Math.min(score, Math.hypot(other.x - px, other.y - py));
      }
      if (!Number.isFinite(score)) score = 500;
      const under = document.elementFromPoint(px + 30, py + 24);
      if (
        under &&
        under.closest('.vh-copy, .vh-meta, .vh-portrait, .vh-btns')
      ) {
        score *= 0.05;
      } else if (
        under &&
        under.closest(
          'header, h1, h2, h3, p, a, button, input, textarea, label, blockquote'
        )
      ) {
        score *= 0.25;
      }
      if (score > bestScore) {
        bestScore = score;
        best = { fx, fy };
      }
    }
    return best;
  }

  function pickTarget(): Element | null {
    const claimed = new Set<Element>();
    for (const c of cursors) {
      if (c.busy && c.claim) claimed.add(c.claim);
    }
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(AMBIENT_SELECTOR)
    ).filter(
      (node) =>
        !claimed.has(node) &&
        !node.closest(
          '.presence, .site-header, .nav-orb, dialog, [inert], .vh-copy, .vh-meta'
        ) &&
        visibleRect(rectOf(node))
    );
    if (!nodes.length) return null;
    return pick(nodes);
  }

  function clearBox(cur: CursorState): void {
    cur.boxOn = null;
    cur.boxRect = null;
    cur.bw = 0;
    cur.bh = 0;
    cur.box.style.opacity = '';
    cur.box.classList.remove('is-hover');
  }

  function cancelDraw(cur: CursorState, removeImmediately: boolean): void {
    if (!cur.draw) return;
    const draw = cur.draw;
    cur.draw = null;
    draw.done = true;
    if (removeImmediately) {
      removeStroke(draw.stroke);
    } else if (enabled && !destroyed) {
      scheduleStrokeFade(draw.stroke);
    }
    draw.resolve();
  }

  function releaseCursor(cur: CursorState): void {
    cur.claimToken++;
    cancelDraw(cur, false);
    if (cur.boxOn) clearBox(cur);
    cur.box.style.opacity = '';
    cur.box.classList.remove('is-hover');
    cur.cur.classList.remove('is-press');
    cur.busy = false;
    cur.pen = false;
    cur.claim = null;
    setStatus(cur, '');
    const pt = randomPoint();
    cur.at = freeTarget(pt.fx, pt.fy);
    cur.rest = time + rand(0.9, 2.1);
    cur.wander = time + rand(3, 6);
  }

  function refreshScrollLayout(): void {
    cachedScrollY = window.scrollY;
    const vh = window.innerHeight;
    for (let i = activeStrokes.length - 1; i >= 0; i--) {
      const stroke = activeStrokes[i]!;
      const dy = stroke.baseScrollY - cachedScrollY;
      if (Math.abs(dy) > vh * 0.9) {
        removeStroke(stroke);
        continue;
      }
      stroke.group.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
    }
    for (let i = activeNotes.length - 1; i >= 0; i--) {
      const note = activeNotes[i]!;
      const dy = note.baseScrollY - cachedScrollY;
      const topPx = note.baseTop + dy;
      if (topPx < -note.height - 24 || topPx > vh + 24) {
        removeNoteEntry(note);
        continue;
      }
      note.el.style.top = `${topPx.toFixed(1)}px`;
    }    for (const cur of cursors) {
      if (cur.at && cur.at.kind === 'el' && cur.at.el.isConnected) {
        cur.at.rect = rectOf(cur.at.el);
      }
      if (cur.boxOn) {
        if (!cur.boxOn.isConnected) clearBox(cur);
        else cur.boxRect = rectOf(cur.boxOn);
      }
    }
  }

  function refreshResizeLayout(): void {
    syncCanvasSize();
    refreshScrollLayout();
    for (const cur of cursors) measureChipWidth(cur);
    youChipWidths.clear();
    if (youVisible) measureYouChip();
  }

  // shortcut: rAF stays active across all sections and pauses on document.hidden / reduced motion.
  function prefersReducedMotion(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function canAnimate(): boolean {
    return (
      enabled &&
      !destroyed &&
      pageVisible &&
      !prefersReducedMotion() &&
      !isThemeTransitionActive()
    );
  }

  function startLoop(): void {
    if (!canAnimate() || rafId) return;
    lastT = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop(): void {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function syncLoop(): void {
    if (canAnimate()) startLoop();
    else stopLoop();
  }

  function tick(now: number): void {
    if (!canAnimate()) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(tick);
    let dt = (now - lastT) / 1000;
    lastT = now;
    if (!Number.isFinite(dt) || dt < 0) dt = 0;
    dt = Math.min(dt, 0.05);
    time += dt;

    scheduleClaim(dt);

    const scrubP = getScrubProgress();
    if (scrubP > 0.08) {
      for (const cur of cursors) {
        if (cur.boxOn && cur.boxOn.closest('.vh-copy, .vh-meta')) clearBox(cur);
      }
    }

    if (youVisible && pointerX > -1000) {
      // Track the latest pointer position directly on each animation frame.
      // Keep RAF synchronization without introducing cursor-follow lag.
      youX = pointerX;
      youY = pointerY;
      const clampedYouY = clamp(youY, 4, window.innerHeight - 28);
      // Cursor position is updated directly by pointermove.
      const yRoom = window.innerWidth - youX - 24 - youCw;
      if (!youFlip && yRoom < 28) {
        youFlip = true;
        youCur.classList.add('is-flip');
      } else if (youFlip && yRoom > 56) {
        youFlip = false;
        youCur.classList.remove('is-flip');
      }
      const yBottom = window.innerHeight - clampedYouY;
      let wantFlipY = youFlipY;
      if (clampedYouY < 84 || yBottom < 48) {
        wantFlipY = true;
      } else if (clampedYouY > 108 && yBottom > 72) {
        wantFlipY = false;
      }
      if (wantFlipY !== youFlipY) {
        youFlipY = wantFlipY;
        youCur.classList.toggle('is-flip-y', youFlipY);
      }
    }

    for (const cur of cursors) {
      let tx: number;
      let ty: number;

      if (cur.draw && !cur.draw.done) {
        const draw = cur.draw;
        draw.elapsed += dt;
        const rawP = clamp(draw.elapsed / draw.duration, 0, 1);
        const eased = 1 - Math.pow(1 - rawP, 2.1);
        draw.path.style.strokeDashoffset = ((1 - eased) * draw.len).toFixed(1);
        const pt = samplePolyline(draw.pts, eased);
        const scrollDy = draw.stroke.baseScrollY - cachedScrollY;
        tx = pt[0];
        ty = pt[1] + scrollDy;

        if (rawP >= 1) {
          draw.path.style.strokeDashoffset = '0';
          if (draw.head && draw.headLen > 0) {
            draw.head.animate(
              [
                { strokeDashoffset: String(draw.headLen) },
                { strokeDashoffset: '0' },
              ],
              { duration: 150, easing: 'ease-out', fill: 'forwards' }
            );
          }
          draw.done = true;
          cur.draw = null;
          scheduleStrokeFade(draw.stroke);
          draw.resolve();
        }
      } else {
        let point = pointFromAt(cur.at);
        if (!point) {
          releaseCursor(cur);
          point = pointFromAt(cur.at) ?? [0, 0];
        }
        const wobble = cur.busy ? 0 : MAX_WANDER_RADIUS;
        tx = point[0] + Math.sin(time * 0.8 + cur.seed) * wobble;
        ty = point[1] + Math.cos(time * 0.6 + cur.seed) * wobble;

        if (!cur.busy && pointerX > -1000) {
          const dx = cur.x - pointerX;
          const dy = cur.y - pointerY;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < POINTER_REPEL_RADIUS) {
            const push =
              (1 - dist / POINTER_REPEL_RADIUS) * POINTER_REPEL_FORCE;
            tx += (dx / dist) * push;
            ty += (dy / dist) * push;
          }
        }
      }

      const stiff = cur.pen ? 380 : 62;
      const damp = cur.pen ? 34 : 12.8;
      cur.vx += ((tx - cur.x) * stiff - cur.vx * damp) * dt;
      cur.vy += ((ty - cur.y) * stiff - cur.vy * damp) * dt;
      cur.x += cur.vx * dt;
      cur.y += cur.vy * dt;
      const rotation = cur.pen ? 0 : clamp(cur.vx * 0.012, -14, 14);
      cur.cur.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(
        1
      )}px, 0) rotate(${rotation.toFixed(2)}deg)`;

      const room = window.innerWidth - cur.x - 13 - cur.cw;
      if (!cur.flip && room < 8) {
        cur.flip = true;
        cur.cur.classList.add('is-flip');
      } else if (cur.flip && room > 28) {
        cur.flip = false;
        cur.cur.classList.remove('is-flip');
      }
      const bottomRoom = window.innerHeight - cur.y;
      if (!cur.flipY && bottomRoom < 52) {
        cur.flipY = true;
        cur.cur.classList.add('is-flip-y');
      } else if (cur.flipY && bottomRoom > 72) {
        cur.flipY = false;
        cur.cur.classList.remove('is-flip-y');
      }

      if (cur.boxOn) {
        if (!cur.boxOn.isConnected) {
          clearBox(cur);
        } else if (cur.boxRect) {
          const bw = Math.round(cur.boxRect.width + 12);
          const bh = Math.round(cur.boxRect.height + 12);
          if (Math.abs(bw - cur.bw) > 1 || Math.abs(bh - cur.bh) > 1) {
            cur.bw = bw;
            cur.bh = bh;
            cur.box.style.width = `${bw}px`;
            cur.box.style.height = `${bh}px`;
          }
          cur.box.style.transform = `translate3d(${(cur.boxRect.left - 6).toFixed(
            1
          )}px, ${(cur.boxRect.top - 6).toFixed(1)}px, 0)`;
        }
      }

      if (!cur.busy && time > cur.wander) {
        const pt = randomPoint();
        cur.at = freeTarget(pt.fx, pt.fy);
        cur.wander = time + rand(3, 6);
      }
    }
  }

  function scheduleClaim(dt: number): void {
    if (!enabled || destroyed || time < nextClaim) return;
    const busyCount = cursors.filter((c) => c.busy).length;
    if (
      busyCount < MAX_BUSY ||
      (busyCount < MAX_BUSY + 1 && Math.random() < dt * 0.45)
    ) {
      const idle = cursors.filter((c) => !c.busy && time > c.rest);
      if (idle.length) {
        void startAmbientClaim(pick(idle));
        nextClaim = time + rand(0.75, 1.45);
      }
    }
  }

  function runLiveStroke(
    cur: CursorState,
    d: string,
    pts: readonly [number, number][],
    durationSec: number,
    headD: string | null,
    isCheck: boolean
  ): Promise<void> {
    if (activeStrokes.length >= MAX_STROKES) {
      removeStroke(activeStrokes[0]!);
    }

    const group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('class', 'pstroke-group');
    group.dataset.crewSlot = String(cur.slot);

    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('class', isCheck ? 'pstroke pstroke--check' : 'pstroke');
    path.setAttribute('d', d);
    group.appendChild(path);

    let head: SVGPathElement | null = null;
    let headLen = 0;
    if (headD) {
      head = document.createElementNS(SVG_NS, 'path');
      head.setAttribute('class', 'pstroke pstroke--head');
      head.setAttribute('d', headD);
      group.appendChild(head);
    }

    canvas.appendChild(group);

    const len = Math.max(1, path.getTotalLength());
    path.style.strokeDasharray = `${len.toFixed(1)}`;
    path.style.strokeDashoffset = `${len.toFixed(1)}`;

    if (head) {
      headLen = Math.max(1, head.getTotalLength());
      head.style.strokeDasharray = `${headLen.toFixed(1)}`;
      head.style.strokeDashoffset = `${headLen.toFixed(1)}`;
    }

    const stroke: ActiveStroke = {
      group,
      baseScrollY: cachedScrollY,
      fadeTimer: 0,
    };
    activeStrokes.push(stroke);

    return new Promise((resolve) => {
      cur.draw = {
        stroke,
        path,
        head,
        headLen,
        len,
        pts,
        elapsed: 0,
        duration: durationSec,
        done: false,
        resolve,
      };
    });
  }

  function pickAmbientNoteText(): string {
    const pool = messages.ambientNotes;
    if (!pool.length) return messages.note;
    const used = new Set(activeNotes.map((n) => n.text));
    const available = pool.filter((item) => !used.has(item));
    return pick(available.length ? available : pool);
  }

  async function showNote(
    cur: CursorState,
    text: string,
    myGen: number,
    anchorEl: Element,
    preferAbove: boolean
  ): Promise<void> {
    while (activeNotes.length >= MAX_NOTES) {
      removeNoteEntry(activeNotes[0]!);
    }

    const note = makeEl('div', 'pnote', container);
    note.dataset.crewSlot = String(cur.slot);
    const avatar = document.createElement('b');
    const body = document.createElement('span');
    body.className = 'pnote__t';
    const caret = document.createElement('i');
    caret.className = 'pnote__caret';
    note.append(avatar, body, caret);
    avatar.textContent = cur.name[0] ?? '';

    body.textContent = text;
    note.style.visibility = 'hidden';
    note.style.left = '0px';
    note.style.top = '0px';
    const rect = note.getBoundingClientRect();
    const w = Math.ceil(rect.width);
    const h = Math.ceil(rect.height);
    note.style.minWidth = `${w}px`;
    body.textContent = '';

    const anchor = anchorEl.getBoundingClientRect();
    let nx: number;
    let ny: number;
    let origin = '0 0';

    if (anchor.width) {
      if (preferAbove) {
        nx = anchor.right - w;
        ny = anchor.top - h - 12;
        origin = '100% 100%';
      } else {
        nx = anchor.left + clamp(anchor.width * 0.25, 0, 120);
        const belowY = anchor.bottom + 10;
        if (belowY + h < window.innerHeight - 16) {
          ny = belowY;
          origin = '0 0';
        } else {
          ny = anchor.top - h - 10;
          origin = '0 100%';
        }
      }
    } else {
      nx = cur.x + 20;
      if (nx + w > window.innerWidth - 12) nx = cur.x - w - 20;
      ny = cur.y + 30;
      if (ny + h > window.innerHeight - 56) ny = cur.y - h - 18;
    }

    nx = clamp(nx, 12, window.innerWidth - w - 12);
    ny = clamp(ny, 82, window.innerHeight - h - 12);

    // Avoid direct overlap with an existing comment bubble.
    for (const existing of activeNotes) {
      const exTop = existing.baseTop + (existing.baseScrollY - cachedScrollY);
      const overlapX =
        nx < existing.baseLeft + existing.width + 10 &&
        nx + w + 10 > existing.baseLeft;
      const overlapY = ny < exTop + existing.height + 8 && ny + h + 8 > exTop;
      if (overlapX && overlapY) {
        const shifted = exTop + existing.height + 10;
        ny =
          shifted + h < window.innerHeight - 12
            ? shifted
            : Math.max(82, exTop - h - 10);
      }
    }

    note.style.left = `${nx.toFixed(1)}px`;
    note.style.top = `${ny.toFixed(1)}px`;
    note.style.transformOrigin = origin;
    note.style.visibility = '';

    const entry: ActiveNote = {
      el: note,
      text,
      baseLeft: nx,
      baseTop: ny,
      width: w,
      height: h,
      baseScrollY: cachedScrollY,
    };
    activeNotes.push(entry);

    note.animate(
      [
        { opacity: 0, transform: 'scale(.5)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      {
        duration: 420,
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        fill: 'both',
      }
    );

    await wait(110);
    for (let i = 1; i <= text.length; i++) {
      if (myGen !== gen || !enabled || destroyed) {
        removeNoteEntry(entry);
        return;
      }
      body.textContent = text.slice(0, i);
      const ch = text[i - 1];
      await wait(ch === ' ' ? rand(75, 130) : rand(32, 68));
    }
    if (myGen !== gen || !enabled || destroyed) {
      removeNoteEntry(entry);
      return;
    }

    note.classList.add('is-sent');
    cur.cur.classList.remove('is-press');
    await wait(rand(2900, 4100));
    if (myGen !== gen || !enabled || destroyed) {
      removeNoteEntry(entry);
      return;
    }

    const fade = note.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 720,
      easing: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
      fill: 'forwards',
    });
    try {
      await fade.finished;
    } catch {
      /* removed early */
    }
    removeNoteEntry(entry);
  }

  async function startAmbientClaim(cur: CursorState): Promise<void> {
    const target = pickTarget();
    if (!target) {
      cur.rest = time + 1;
      return;
    }
    const myGen = gen;
    const token = ++cur.claimToken;
    cur.busy = true;
    cur.claim = target;

    const action = chooseAction(activeNotes.length < MAX_NOTES);

    if (action === 'circle' || action === 'arrow' || action === 'check') {
      const preRect = rectOf(target);
      if (!visibleRect(preRect)) {
        releaseCursor(cur);
        return;
      }
      const geom =
        action === 'circle'
          ? { ...buildCircleGeometry(preRect), headD: null as string | null }
          : action === 'arrow'
            ? buildArrowGeometry(preRect)
            : { ...buildCheckGeometry(preRect), headD: null as string | null };

      const startPt = geom.pts[0]!;
      cur.at = freeTarget(
        clamp(startPt[0] / window.innerWidth, 0.02, 0.98),
        clamp(startPt[1] / window.innerHeight, 0.04, 0.96)
      );
      await wait(rand(420, 580));
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;

      // Re-sample geometry right before drawing in case the user scrolled during approach.
      const freshRect = rectOf(target);
      if (!target.isConnected || !visibleRect(freshRect)) {
        releaseCursor(cur);
        return;
      }
      const liveGeom =
        action === 'circle'
          ? { ...buildCircleGeometry(freshRect), headD: null as string | null }
          : action === 'arrow'
            ? buildArrowGeometry(freshRect)
            : { ...buildCheckGeometry(freshRect), headD: null as string | null };

      cur.pen = true;
      cur.cur.classList.add('is-press');
      setStatus(cur, action === 'check' ? messages.click : messages.drawing);
      const duration =
        action === 'circle'
          ? rand(0.95, 1.35)
          : action === 'arrow'
            ? rand(0.55, 0.8)
            : rand(0.36, 0.5);

      await runLiveStroke(
        cur,
        liveGeom.d,
        liveGeom.pts,
        duration,
        liveGeom.headD,
        action === 'check'
      );
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;

      cur.pen = false;
      cur.cur.classList.remove('is-press');
      setStatus(cur, '');
      await wait(rand(260, 480));
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
      releaseCursor(cur);
      return;
    }

    if (action === 'note') {
      cur.at = elementTarget(target, rand(0.35, 0.72), rand(0.55, 0.85));
      await wait(rand(420, 620));
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
      if (!target.isConnected || !visibleRect(rectOf(target))) {
        releaseCursor(cur);
        return;
      }
      cur.cur.classList.add('is-press');
      setStatus(cur, messages.commenting);
      await showNote(cur, pickAmbientNoteText(), myGen, target, false);
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
      releaseCursor(cur);
      return;
    }

    cur.at = elementTarget(target, rand(0.3, 0.7), rand(0.35, 0.65));
    await wait(rand(400, 580));
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;

    if (action === 'click') {
      cur.cur.classList.add('is-press');
      setStatus(cur, messages.click);
      await wait(240);
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
      cur.cur.classList.remove('is-press');
      setStatus(cur, '');
      await wait(360);
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
      releaseCursor(cur);
      return;
    }

    const rect = rectOf(target);
    if (!target.isConnected || !visibleRect(rect)) {
      releaseCursor(cur);
      return;
    }
    cur.boxOn = target;
    cur.boxRect = rect;
    cur.box.classList.add('is-hover');
    cur.dims.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
    cur.bw = Math.round(rect.width + 12);
    cur.bh = Math.round(rect.height + 12);
    cur.box.style.width = `${cur.bw}px`;
    cur.box.style.height = `${cur.bh}px`;
    cur.box.style.transform = `translate3d(${(rect.left - 6).toFixed(
      1
    )}px, ${(rect.top - 6).toFixed(1)}px, 0)`;
    cur.box.style.opacity = '1';
    cur.cur.classList.add('is-press');
    const nearPointer =
      pointerX > -1000 &&
      Math.hypot(
        rect.left + rect.width * 0.5 - pointerX,
        rect.top + rect.height * 0.5 - pointerY
      ) < 220;
    setStatus(cur, nearPointer ? '' : messages.viewing);
    await wait(rand(220, 520));
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
    cur.cur.classList.remove('is-press');

    await wait(rand(1100, 1700));
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
    cur.box.style.opacity = '';
    await wait(260);
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
    releaseCursor(cur);
  }

  /* ---- hero intro typing + first comment note ---------------------- */
  async function runIntroSequence(myGen: number): Promise<void> {
    if (!introChars.length || !intro) return;
    await wait(950);
    if (myGen !== gen || !enabled || destroyed) {
      revealIntroChars();
      return;
    }
    if (intro.getBoundingClientRect().bottom < 0) {
      revealIntroChars();
      return;
    }
    const cur =
      cursors.find((c) => c.id === 'rafi' && !c.busy) ??
      cursors.find((c) => !c.busy);
    if (!cur) {
      revealIntroChars();
      return;
    }

    const token = ++cur.claimToken;
    cur.busy = true;
    cur.pen = true;
    cur.claim = intro;
    cur.at = elementTarget(intro, 0.12, 0.4);
    cur.cur.classList.add('is-press');
    setStatus(cur, messages.typing);

    await wait(480);
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) {
      revealIntroChars();
      return;
    }

    for (const span of introChars) {
      const delay =
        INTRO_TYPE_SPEED *
        (span.textContent === ' ' ? 2.1 : rand(0.6, 1.45));
      await wait(delay);
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) {
        revealIntroChars();
        return;
      }
      span.style.opacity = '1';
      if (span.textContent !== ' ') {
        cur.at = elementTarget(span, 1, 0.6);
      }
    }

    await wait(340);
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) {
      revealIntroChars();
      return;
    }

    cur.pen = false;
    setStatus(cur, messages.commenting);
    await showNote(cur, messages.note, myGen, intro, true);
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
    releaseCursor(cur);
  }

  /* ---- enable / disable / destroy ---------------------------------- */
  function onVisibilityChange(): void {
    pageVisible = !document.hidden;
    syncLoop();
  }

  function attachListeners(): void {
    if (visibilityListener) return;
    if (!unsubscribeScroll) {
      unsubscribeScroll = subscribeScroll(refreshScrollLayout);
    }
    if (!unsubscribeThemeTransition) {
      unsubscribeThemeTransition = subscribeThemeTransition(() => {
        lastT = performance.now();
        syncLoop();
      });
    }
    window.addEventListener('resize', refreshResizeLayout);
    document.addEventListener('visibilitychange', onVisibilityChange);
    visibilityListener = onVisibilityChange;
    pageVisible = !document.hidden;

    pointerListener = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        pointerX = event.clientX;
        pointerY = event.clientY;

        // LOCAL CURSOR: DIRECT POINTER EVENT TRACKING
        // Do not wait for the shared collaborator animation loop.
        youX = pointerX;
        youY = pointerY;

        const cursorY = clamp(
          pointerY,
          4,
          window.innerHeight - 28
        );

        youCur.style.transform =
          `translate3d(${(pointerX + 4).toFixed(1)}px, ${(cursorY + 4).toFixed(1)}px, 0)`;
        // Use the event target from the browser's own hit test instead of
        // calling elementFromPoint() here: a synchronous hit test after the
        // transform write forces style/layout work on every pointer move.
        const targetEl = event.target instanceof Element ? event.target : null;
        const isClickable = Boolean(targetEl && targetEl.closest(CLICKABLE_SELECTOR));
        const nextLabel = isClickable ? messages.clickHint : messages.you;
        if (nextLabel !== lastYouLabel) {
          lastYouLabel = nextLabel;
          youChip.textContent = nextLabel;
          const cachedWidth = youChipWidths.get(nextLabel);
          if (cachedWidth !== undefined) {
            youCw = cachedWidth;
          } else {
            measureYouChip();
            if (youChip.isConnected) youChipWidths.set(nextLabel, youCw);
          }
        }
        if (!youVisible) {
          youX = pointerX;
          youY = pointerY;
          youVisible = true;
          youCur.classList.add('is-visible');
          document.body.classList.add('has-you-cursor');
          measureYouChip();
          youChipWidths.set(lastYouLabel, youCw);
        }
      }
    };
    pointerLeaveListener = () => {
      pointerX = -9999;
      pointerY = -9999;
      youVisible = false;
      youCur.classList.remove('is-visible', 'is-flip', 'is-flip-y');
      document.body.classList.remove('has-you-cursor');
      youFlip = false;
      youFlipY = false;
    };
    window.addEventListener('pointermove', pointerListener, { passive: true });
    window.addEventListener('blur', pointerLeaveListener);
  }

  function detachListeners(): void {
    if (unsubscribeScroll) {
      unsubscribeScroll();
      unsubscribeScroll = null;
    }
    if (unsubscribeThemeTransition) {
      unsubscribeThemeTransition();
      unsubscribeThemeTransition = null;
    }
    window.removeEventListener('resize', refreshResizeLayout);
    if (visibilityListener) {
      document.removeEventListener('visibilitychange', visibilityListener);
      visibilityListener = null;
    }
    if (pointerListener) {
      window.removeEventListener('pointermove', pointerListener);
      pointerListener = null;
    }
    if (pointerLeaveListener) {
      window.removeEventListener('blur', pointerLeaveListener);
      pointerLeaveListener = null;
    }
    pointerX = -9999;
    pointerY = -9999;
    youVisible = false;
    youCur.classList.remove('is-visible', 'is-flip', 'is-flip-y'); document.body.classList.remove('has-you-cursor');
    youFlip = false;
    youFlipY = false;
  }

  function enable(playIntro: boolean): void {
    if (destroyed) return;
    gen++;
    enabled = true;
    container.style.display = '';
    cachedScrollY = window.scrollY;
    syncCanvasSize();
    time = 0;

    for (const cur of cursors) {
      cur.claimToken++;
      cancelDraw(cur, true);
      cur.busy = false;
      cur.pen = false;
      cur.claim = null;
      cur.boxOn = null;
      cur.boxRect = null;
      cur.box.style.opacity = '';
      cur.box.classList.remove('is-hover');
      cur.cur.classList.remove('is-press', 'is-flip', 'is-flip-y');
      cur.flip = false;
      cur.flipY = false;
      setStatus(cur, '');
      const start = randomPoint();
      cur.x = start.fx * window.innerWidth;
      cur.y = start.fy * window.innerHeight;
      cur.vx = 0;
      cur.vy = 0;
      cur.at = freeTarget(start.fx, start.fy);
      cur.rest = 0.5 + cursors.indexOf(cur) * 0.22;
      cur.wander = rand(2, 5);
      cur.cur.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(
        1
      )}px, 0)`;
    }

    if (playIntro && introChars.length) {
      for (const span of introChars) span.style.opacity = '0';
    } else {
      revealIntroChars();
    }

    nextClaim = time + rand(0.9, 1.4);
    document.body.classList.remove('has-you-cursor');
    youVisible = false;
    youCur.classList.remove('is-visible', 'is-flip', 'is-flip-y');
    youFlip = false;
    youFlipY = false;
    showCursorLayer();
    startDialogObserver();
    attachListeners();
    syncLoop();
    if (playIntro && introChars.length && intro) {
      void runIntroSequence(gen);
    }
  }

  function disable(): void {
    gen++;
    enabled = false;
    stopLoop();
    stopDialogObserver();
    detachListeners();
    hideCursorLayer();
    for (const cur of cursors) {
      cur.claimToken++;
      cancelDraw(cur, true);
      cur.busy = false;
      cur.pen = false;
      cur.claim = null;
      cur.boxOn = null;
      cur.boxRect = null;
      cur.box.style.opacity = '';
      cur.box.classList.remove('is-hover');
      cur.cur.classList.remove('is-press', 'is-flip', 'is-flip-y');
      cur.flip = false;
      cur.flipY = false;
      setStatus(cur, '');
    }
    clearTimers();
    clearAllStrokes();
    clearAllNotes();
    container.style.display = 'none';
    revealIntroChars();
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;
    gen++;
    enabled = false;
    stopLoop();
    stopDialogObserver();
    detachListeners();
    hideCursorLayer();
    youCur.remove();
    pcurLayer.remove();
    document.body.classList.remove('has-you-cursor');
    for (const cur of cursors) {
      cur.claimToken++;
      cancelDraw(cur, true);
    }
    clearTimers();
    clearAllStrokes();
    clearAllNotes();
    container.replaceChildren();
    container.style.display = 'none';
    cursors.length = 0;
    revealIntroChars();
  }

  return { enable, disable, destroy };
}
