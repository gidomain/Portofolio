import { subscribeScroll } from '../lib/scroll';
import type {
  CachedRect,
  PresenceController,
  PresenceEngineConfig,
} from './types';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_BUSY = 1;
const MAX_WANDER_RADIUS = 7;
const POINTER_REPEL_RADIUS = 115;
const POINTER_REPEL_FORCE = 26;
const INTRO_TYPE_SPEED = 13; // ms per character
const AMBIENT_SELECTOR = [
  '.vh-title',
  '.vh-intro',
  '.vh-btn',
  '.vh-socials a',
  '.section-title',
  '.skills-heading',
  '.work-card',
  '.service-row',
  '.skill-card',
  '.career-row',
  '.contact-headline',
  '.contact-card',
  '.cta-btn',
].join(',');

const clamp = (v: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, v));
const rand = (a: number, b: number): number => a + Math.random() * (b - a);
const pick = <T>(list: readonly T[]): T =>
  list[Math.floor(Math.random() * list.length)]!;

type CursorTarget =
  | { kind: 'free'; fx: number; fy: number }
  | { kind: 'el'; el: Element; fx: number; fy: number; rect: CachedRect };

interface CursorState {
  id: string;
  name: string;
  color: string;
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
  busy: boolean;
  pen: boolean;
  rest: number;
  wander: number;
  seed: number;
  cw: number;
  flip: boolean;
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
  const maxW = Math.min(window.innerWidth * 0.62, 920);
  const maxH = Math.min(window.innerHeight * 0.42, 340);
  return (
    rect.width > 16 &&
    rect.top > window.innerHeight * 0.14 &&
    rect.bottom < window.innerHeight * 0.88 &&
    rect.right > 24 &&
    rect.left < window.innerWidth - 24 &&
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

/**
 * Live collaborator cursors across the full page: imperative DOM + rAF physics.
 * Reads layout only on retarget / claim / viewport changes, never in the rAF loop.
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
  const timers = new Set<number>();
  let enabled = false;
  let destroyed = false;
  let gen = 0;
  let rafId = 0;
  let lastT = 0;
  let time = 0;
  let nextClaim = 0;
  let introDone = false;
  let activeNote: HTMLDivElement | null = null;
  let pageVisible = true;
  let pointerX = -9999;
  let pointerY = -9999;
  let unsubscribeScroll: (() => void) | null = null;
  let visibilityListener: (() => void) | null = null;
  let pointerListener: ((event: PointerEvent) => void) | null = null;
  let pointerLeaveListener: (() => void) | null = null;

  container.style.display = 'none';

  /* ---- build overlay nodes once (DOM API only) ------------------- */
  for (const person of crew) {
    const box = makeEl('div', 'pbox', container);
    box.style.setProperty('--c', person.color);
    for (const corner of ['tl', 'tr', 'bl', 'br']) {
      makeEl('i', `pbox__h pbox__h--${corner}`, box);
    }
    const dims = makeEl('span', 'pbox__dims', box);

    const cur = makeEl('div', 'pcur', container);
    cur.style.setProperty('--c', person.color);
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
      color: person.color,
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
      busy: false,
      pen: false,
      rest: 0,
      wander: 0,
      seed: cursors.length * 17.3,
      cw: 72,
      flip: false,
      claimToken: 0,
    };
    cursors.push(state);
    const start = randomPoint();
    state.x = start.fx * window.innerWidth;
    state.y = start.fy * window.innerHeight;
    state.at = freeTarget(start.fx, start.fy);
    state.rest = 0.6 + cursors.length * 0.25;
    state.wander = rand(2, 5);
    cur.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0)`;
  }

  function freeTarget(fx: number, fy: number): CursorTarget {
    return { kind: 'free', fx, fy };
  }

  function elementTarget(el: Element, fx: number, fy: number): CursorTarget {
    return { kind: 'el', el, fx, fy, rect: rectOf(el) };
  }

  function wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });
  }

  function clearTimers(): void {
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
  }

  function revealIntroChars(): void {
    for (const span of introChars) span.style.opacity = '1';
  }

  function measureChipWidth(cur: CursorState): void {
    if (enabled && !destroyed && cur.chip.isConnected) {
      cur.cw = Math.max(48, cur.chip.getBoundingClientRect().width);
    }
  }

  function setStatus(cur: CursorState, text: string): void {
    cur.status.textContent = text;
    // Width is measured here on text changes, never inside the rAF tick.
    measureChipWidth(cur);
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

  // Edge-biased random point that stays clear of the top navbar, other cursors, and text.
  function randomPoint(): { fx: number; fy: number } {
    let best = { fx: 0.1, fy: 0.5 };
    let bestScore = -Infinity;
    for (let n = 0; n < 8; n++) {
      let fx = Math.random() < 0.5 ? rand(0.03, 0.17) : rand(0.83, 0.96);
      fx = Math.min(fx, 1 - 96 / window.innerWidth);
      const fy = rand(0.2, 0.86);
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
    const scrubP = getScrubProgress();
    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>(AMBIENT_SELECTOR)
    ).filter(
      (node) =>
        !node.closest('.presence, .site-header, .nav-orb, [inert]') &&
        !(scrubP > 0.08 && node.closest('.vh-copy, .vh-meta')) &&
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

  function releaseCursor(cur: CursorState): void {
    cur.claimToken++;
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
    cur.rest = time + rand(0.8, 2.2);
    cur.wander = time + rand(3, 6);
  }

  function removeActiveNote(): void {
    if (!activeNote) return;
    const note = activeNote;
    activeNote = null;
    try {
      for (const animation of note.getAnimations()) animation.cancel();
    } catch {
      /* element already detached */
    }
    note.remove();
  }

  function refreshScrollLayout(): void {
    for (const cur of cursors) {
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
    refreshScrollLayout();
    for (const cur of cursors) measureChipWidth(cur);
  }

  // shortcut: rAF stays active across all page sections (matching venn) and pauses on document.hidden; revisit if a battery-saver toggle is added.
  function prefersReducedMotion(): boolean {
    return typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function canAnimate(): boolean {
    return enabled && !destroyed && pageVisible && !prefersReducedMotion();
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

    for (const cur of cursors) {
      let point = pointFromAt(cur.at);
      if (!point) {
        releaseCursor(cur);
        point = pointFromAt(cur.at) ?? [0, 0];
      }
      const wobble = cur.busy ? 0 : MAX_WANDER_RADIUS;
      let tx = point[0] + Math.sin(time * 0.8 + cur.seed) * wobble;
      let ty = point[1] + Math.cos(time * 0.6 + cur.seed) * wobble;

      // Subtle proximity drift so idle collaborators gently give space to the visitor's pointer.
      if (!cur.busy && pointerX > -1000) {
        const dx = cur.x - pointerX;
        const dy = cur.y - pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < POINTER_REPEL_RADIUS) {
          const push = (1 - dist / POINTER_REPEL_RADIUS) * POINTER_REPEL_FORCE;
          tx += (dx / dist) * push;
          ty += (dy / dist) * push;
        }
      }

      const stiff = cur.pen ? 320 : 58;
      const damp = cur.pen ? 33 : 12.5;
      cur.vx += ((tx - cur.x) * stiff - cur.vx * damp) * dt;
      cur.vy += ((ty - cur.y) * stiff - cur.vy * damp) * dt;
      cur.x += cur.vx * dt;
      cur.y += cur.vy * dt;
      const rotation = cur.pen ? 0 : clamp(cur.vx * 0.012, -14, 14);
      cur.cur.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(
        1
      )}px, 0) rotate(${rotation.toFixed(2)}deg)`;

      // Flip name chip when close to the right edge (cw measured outside tick).
      const room = window.innerWidth - cur.x - 13 - cur.cw;
      if (!cur.flip && room < 8) {
        cur.flip = true;
        cur.cur.classList.add('is-flip');
      } else if (cur.flip && room > 28) {
        cur.flip = false;
        cur.cur.classList.remove('is-flip');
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
    if (!enabled || destroyed || !introDone || time < nextClaim) return;
    const busyCount = cursors.filter((c) => c.busy).length;
    if (
      busyCount < MAX_BUSY ||
      (busyCount < MAX_BUSY + 2 && Math.random() < dt * 0.5)
    ) {
      const idle = cursors.filter((c) => !c.busy && time > c.rest);
      if (idle.length) {
        void startAmbientClaim(pick(idle));
        nextClaim = time + rand(0.7, 1.35);
      }
    }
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
    cur.at = elementTarget(target, rand(0.3, 0.7), rand(0.35, 0.65));
    const isHover = Math.random() < 0.65;

    await wait(rand(420, 620));
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;

    if (!isHover) {
      cur.cur.classList.add('is-press');
      setStatus(cur, messages.click);
      await wait(230);
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
      cur.cur.classList.remove('is-press');
      setStatus(cur, '');
      await wait(420);
      if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
      releaseCursor(cur);
      return;
    }

    const rect = rectOf(target);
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
    await wait(rand(220, 600));
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
    cur.cur.classList.remove('is-press');

    await wait(rand(900, 1400));
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
    cur.box.style.opacity = '';
    await wait(280);
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
    releaseCursor(cur);
  }

  /* ---- intro typing + comment note --------------------------------- */
  async function showNote(
    cur: CursorState,
    text: string,
    myGen: number,
    anchorEl: HTMLElement
  ): Promise<void> {
    const note = makeEl('div', 'pnote', container) as HTMLDivElement;
    note.style.setProperty('--c', cur.color);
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
    let nx: number;
    let ny: number;
    let origin = '0 0';
    const anchor = anchorEl.getBoundingClientRect();
    if (anchor.width) {
      nx = anchor.right - w;
      ny = anchor.top - h - 12;
      origin = '100% 100%';
    } else {
      nx = cur.x + 20;
      if (nx + w > window.innerWidth - 12) nx = cur.x - w - 20;
      ny = cur.y + 32;
      if (ny + h > window.innerHeight - 56) ny = cur.y - h - 18;
    }
    note.style.left = `${clamp(nx, 12, window.innerWidth - w - 12)}px`;
    note.style.top = `${clamp(ny, 88, window.innerHeight - h - 12)}px`;
    note.style.transformOrigin = origin;
    note.style.visibility = '';
    activeNote = note;

    note.animate(
      [
        { opacity: 0, transform: 'scale(.5)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      {
        duration: 450,
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        fill: 'both',
      }
    );

    await wait(120);
    for (let i = 1; i <= text.length; i++) {
      if (myGen !== gen || !enabled || destroyed) return;
      body.textContent = text.slice(0, i);
      const ch = text[i - 1];
      await wait(ch === ' ' ? rand(90, 150) : rand(38, 80));
    }
    if (myGen !== gen || !enabled || destroyed) return;
    note.classList.add('is-sent');
    cur.cur.classList.remove('is-press');
    introDone = true;
    nextClaim = time + rand(0.4, 0.9);
    await wait(2600);
    if (myGen !== gen || !enabled || destroyed) return;
    const fade = note.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 800,
      easing: 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
      fill: 'forwards',
    });
    try {
      await fade.finished;
    } catch {
      /* removed early */
    }
    if (note.isConnected) note.remove();
    if (activeNote === note) activeNote = null;
  }

  async function runIntroSequence(myGen: number): Promise<void> {
    if (!introChars.length || !intro) {
      introDone = true;
      return;
    }
    await wait(1150);
    if (myGen !== gen || !enabled || destroyed) {
      revealIntroChars();
      introDone = true;
      return;
    }
    const cur =
      cursors.find((c) => c.id === 'rafi') ?? cursors.find((c) => !c.busy);
    if (!cur) {
      revealIntroChars();
      introDone = true;
      return;
    }

    const token = ++cur.claimToken;
    cur.busy = true;
    cur.pen = true;
    cur.claim = intro;
    cur.at = elementTarget(intro, 0.12, 0.4);
    cur.cur.classList.add('is-press');
    setStatus(cur, messages.typing);

    await wait(550);
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) {
      revealIntroChars();
      return;
    }

    for (const span of introChars) {
      const delay =
        INTRO_TYPE_SPEED *
        (span.textContent === ' ' ? 2.2 : rand(0.6, 1.5));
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

    await wait(380);
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) {
      revealIntroChars();
      return;
    }

    cur.pen = false;
    setStatus(cur, messages.commenting);
    cur.claim = null;

    await showNote(cur, messages.note, myGen, intro);
    if (myGen !== gen || token !== cur.claimToken || !enabled || destroyed) return;
    removeActiveNote();
    releaseCursor(cur);
    introDone = true;
    nextClaim = time + rand(0.6, 1.2);
  }

  /* ---- enable / disable / destroy ---------------------------------- */
  function onVisibilityChange(): void {
    pageVisible = !document.hidden;
    syncLoop();
  }

  function attachListeners(): void {
    if (visibilityListener) return;
    if (!unsubscribeScroll) unsubscribeScroll = subscribeScroll(refreshScrollLayout);
    window.addEventListener('resize', refreshResizeLayout);
    document.addEventListener('visibilitychange', onVisibilityChange);
    visibilityListener = onVisibilityChange;
    pageVisible = !document.hidden;

    pointerListener = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        pointerX = event.clientX;
        pointerY = event.clientY;
      }
    };
    pointerLeaveListener = () => {
      pointerX = -9999;
      pointerY = -9999;
    };
    window.addEventListener('pointermove', pointerListener, { passive: true });
    document.addEventListener('pointerleave', pointerLeaveListener);
  }

  function detachListeners(): void {
    if (unsubscribeScroll) {
      unsubscribeScroll();
      unsubscribeScroll = null;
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
      document.removeEventListener('pointerleave', pointerLeaveListener);
      pointerLeaveListener = null;
    }
    pointerX = -9999;
    pointerY = -9999;
  }

  function enable(playIntro: boolean): void {
    if (destroyed) return;
    gen++;
    enabled = true;
    container.style.display = '';
    time = 0;
    introDone = !playIntro;

    for (const cur of cursors) {
      cur.claimToken++;
      cur.busy = false;
      cur.pen = false;
      cur.claim = null;
      cur.boxOn = null;
      cur.boxRect = null;
      cur.box.style.opacity = '';
      cur.box.classList.remove('is-hover');
      cur.cur.classList.remove('is-press', 'is-flip');
      cur.flip = false;
      setStatus(cur, '');
      const start = randomPoint();
      cur.x = start.fx * window.innerWidth;
      cur.y = start.fy * window.innerHeight;
      cur.vx = 0;
      cur.vy = 0;
      cur.at = freeTarget(start.fx, start.fy);
      cur.rest = 0.6 + cursors.indexOf(cur) * 0.25;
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

    nextClaim = time + rand(0.8, 1.4);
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
    detachListeners();
    clearTimers();
    removeActiveNote();
    container.style.display = 'none';
    for (const cur of cursors) {
      cur.claimToken++;
      cur.busy = false;
      cur.pen = false;
      cur.claim = null;
      cur.boxOn = null;
      cur.boxRect = null;
      cur.box.style.opacity = '';
      cur.box.classList.remove('is-hover');
      cur.cur.classList.remove('is-press', 'is-flip');
      cur.flip = false;
      setStatus(cur, '');
    }
    revealIntroChars();
    introDone = true;
  }

  function destroy(): void {
    if (destroyed) return;
    destroyed = true;
    gen++;
    enabled = false;
    stopLoop();
    detachListeners();
    clearTimers();
    removeActiveNote();
    container.replaceChildren();
    container.style.display = 'none';
    cursors.length = 0;
    revealIntroChars();
  }

  return { enable, disable, destroy };
}
