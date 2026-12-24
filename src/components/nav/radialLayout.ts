/**
 * Pure, DOM-free radial / fallback layout for the orb navigation.
 * Every node is clamped inside the safe viewport box and never overlaps the trigger.
 *
 * shortcut: radial fan assumes the trigger sits in the top-right corner and falls
 * back to a vertical list on narrow screens; revisit if the orb trigger moves.
 */
export const RADIAL_SAFE_MARGIN = 16;
export const RADIAL_MIN_TARGET = 44;

export interface LayoutRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface LayoutNodeInput {
  id: string;
  width: number;
  height: number;
}

export interface RadialLayoutInput {
  viewportWidth: number;
  viewportHeight: number;
  trigger: LayoutRect;
  nodes: readonly LayoutNodeInput[];
  margin?: number;
  gap?: number;
}

export interface PlacedNode extends LayoutRect {
  id: string;
}

export interface RadialLayoutResult {
  mode: 'radial' | 'stack';
  nodes: PlacedNode[];
}

const EPS = 0.01;
const HALF_PI = Math.PI / 2;
const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const normalizedSize = (node: LayoutNodeInput): { width: number; height: number } => ({
  width: Math.max(RADIAL_MIN_TARGET, node.width),
  height: Math.max(RADIAL_MIN_TARGET, node.height),
});

function overlaps(a: LayoutRect, b: LayoutRect, gap: number): boolean {
  return (
    a.left < b.left + b.width + gap - EPS &&
    a.left + a.width + gap - EPS > b.left &&
    a.top < b.top + b.height + gap - EPS &&
    a.top + a.height + gap - EPS > b.top
  );
}

function insideViewport(
  rect: LayoutRect,
  viewportWidth: number,
  viewportHeight: number,
  margin: number
): boolean {
  return (
    rect.left >= margin - EPS &&
    rect.top >= margin - EPS &&
    rect.left + rect.width <= viewportWidth - margin + EPS &&
    rect.top + rect.height <= viewportHeight - margin + EPS
  );
}

function radialLayout(input: RadialLayoutInput, margin: number, gap: number): PlacedNode[] | null {
  const { viewportWidth: width, viewportHeight: height, trigger, nodes } = input;
  if (!nodes.length) return [];

  const sizes = nodes.map(normalizedSize);
  const halfW = Math.max(...sizes.map((size) => size.width / 2));
  const halfH = Math.max(...sizes.map((size) => size.height / 2));
  const cx = trigger.left + trigger.width / 2;
  const cy = trigger.top + trigger.height / 2;

  const rightCenterLimit = width - margin - halfW;
  const leftCenterLimit = margin + halfW;
  const bottomCenterLimit = height - margin - halfH;
  const topCenterLimit = margin + halfH;
  const maxRadius = Math.hypot(width, height);

  for (let radius = RADIAL_MIN_TARGET + 28; radius <= maxRadius; radius += 4) {
    // Fan angles live in [π/2, π]: from straight down to straight left.
    let start = HALF_PI;
    let end = Math.PI;

    // Right edge is closest to the trigger at the smallest angle (cos maximum).
    if (cx > rightCenterLimit) {
      const cosLimit = (rightCenterLimit - cx) / radius;
      if (cosLimit < -1) continue;
      start = Math.max(start, Math.acos(clamp(cosLimit, -1, 1)));
    }

    // Left edge is closest at the largest angle (cos minimum).
    if (cx - radius < leftCenterLimit) {
      const cosLimit = (leftCenterLimit - cx) / radius;
      if (cosLimit < -1) continue;
      end = Math.min(end, Math.acos(clamp(cosLimit, -1, 1)));
    }

    // Bottom edge: sin(start) must stay inside the limit; pushes start further left.
    const bottomSinLimit = (bottomCenterLimit - cy) / radius;
    if (bottomSinLimit < 1) {
      if (bottomSinLimit <= 0) continue;
      start = Math.max(start, Math.PI - Math.asin(bottomSinLimit));
    }

    // Top edge: sin(end) must stay above the limit; pushes end back from π.
    const topSinLimit = (topCenterLimit - cy) / radius;
    if (topSinLimit > 0) {
      if (topSinLimit > 1) continue;
      end = Math.min(end, Math.PI - Math.asin(topSinLimit));
    }

    if (start > end + EPS) continue;
    const fan = Math.max(0, end - start);
    const angleAt = (index: number): number =>
      nodes.length === 1 ? (start + end) / 2 : start + (fan * index) / (nodes.length - 1);

    const placed: PlacedNode[] = [];
    let valid = true;
    for (let index = 0; index < nodes.length; index += 1) {
      const size = sizes[index]!;
      const angle = angleAt(index);
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;
      const rect: PlacedNode = {
        id: nodes[index]!.id,
        left: px - size.width / 2,
        top: py - size.height / 2,
        width: size.width,
        height: size.height,
      };
      if (!insideViewport(rect, width, height, margin) || overlaps(rect, trigger, gap + 2)) {
        valid = false;
        break;
      }
      for (const previous of placed) {
        if (overlaps(rect, previous, gap)) {
          valid = false;
          break;
        }
      }
      if (!valid) break;
      placed.push(rect);
    }
    if (valid) return placed;
  }
  return null;
}

function stackLayout(input: RadialLayoutInput, margin: number, gap: number): PlacedNode[] {
  const { viewportWidth: width, viewportHeight: height, trigger, nodes } = input;
  if (!nodes.length) return [];

  const sizes = nodes.map(normalizedSize);
  const maxNodeWidth = Math.max(...sizes.map((size) => size.width));
  const rowHeight = Math.max(...sizes.map((size) => size.height));
  const build = (columns: number) => {
    const rows = Math.ceil(nodes.length / columns);
    return {
      columns,
      rows,
      rowHeight,
      panelWidth: columns * maxNodeWidth + (columns - 1) * gap,
      panelHeight: rows * rowHeight + (rows - 1) * gap,
    };
  };

  const belowTrigger = trigger.top + trigger.height + gap + 4;
  const canTwoColumns =
    nodes.length > 1 && maxNodeWidth * 2 + gap <= width - margin * 2;
  let grid = build(1);
  // Prefer a vertical stack; only use two columns when height is too tight.
  if (canTwoColumns && belowTrigger + grid.panelHeight > height - margin) {
    grid = build(2);
  }
  const { columns, panelWidth, panelHeight } = grid;

  const leftStart = clamp(
    trigger.left + trigger.width - panelWidth,
    margin,
    Math.max(margin, width - margin - panelWidth)
  );
  let topStart = belowTrigger;
  if (topStart + panelHeight > height - margin) {
    topStart = Math.max(margin, height - margin - panelHeight);
  }
  const topLimit = trigger.top + trigger.height + gap;
  if (topStart < topLimit && topStart + panelHeight > trigger.top - gap) {
    topStart = Math.max(margin, Math.min(topLimit, height - margin - panelHeight));
  }

  const placed: PlacedNode[] = [];
  for (let index = 0; index < nodes.length; index += 1) {
    const size = sizes[index]!;
    const row = Math.floor(index / columns);
    const column = index % columns;
    placed.push({
      id: nodes[index]!.id,
      left: clamp(
        leftStart + column * (maxNodeWidth + gap) + (maxNodeWidth - size.width) / 2,
        margin,
        Math.max(margin, width - margin - size.width)
      ),
      top: clamp(
        topStart + row * (rowHeight + gap) + (rowHeight - size.height) / 2,
        margin,
        Math.max(margin, height - margin - size.height)
      ),
      width: size.width,
      height: size.height,
    });
  }
  return placed;
}

/**
 * Deterministic layout: try the radial fan first, fall back to a clamped
 * grid panel when the viewport is too narrow for a collision-free arc.
 */
export function computeRadialLayout(input: RadialLayoutInput): RadialLayoutResult {
  const margin = Math.max(RADIAL_SAFE_MARGIN, input.margin ?? RADIAL_SAFE_MARGIN);
  const gap = Math.max(4, input.gap ?? 8);
  const radial = radialLayout(input, margin, gap);
  if (radial) return { mode: 'radial', nodes: radial };
  return { mode: 'stack', nodes: stackLayout(input, margin, gap) };
}
