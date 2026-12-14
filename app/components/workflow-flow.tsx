"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { workflowStages, type WorkflowStageId } from "../workflow-data";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const CORNER = 10;
/**
 * How far in from the text's left edge the main line runs. Enough for a label
 * centered on the line to stay inside the column.
 */
const SPINE = 32;
/** Air between a connector's end and the text it points at. */
const GAP = 10;
/** Stacked layout: how far past the right edge the return line travels. */
const RAIL = 12;

type Rect = {
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** Right edge and vertical center of the stage name, where side lines attach. */
  labelRight: number;
  labelCy: number;
};
type Point = [number, number];
type Direction = "down" | "left" | "right";
type Edge = {
  id: string;
  points: Point[];
  arrow: Direction;
  /** The outcome that takes this connector, shown on it with its mark. */
  label?: {
    text: string;
    outcome: "pass" | "fail";
    at: Point;
    align: "center" | "start";
  };
};

/** Main line, top to bottom. Diagnose is the branch off Verify. */
const MAIN: WorkflowStageId[] = [
  "request",
  "plan",
  "build",
  "verify",
  "review",
  "ship",
];

function subscribeToReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

/** Snap to the pixel grid so 1px strokes stay crisp. */
const snap = (value: number) => Math.round(value) + 0.5;

/** A polyline through `points` with its corners rounded. */
function roundedPath(route: Point[]) {
  // A repeated point is a zero-length segment, which has no direction to round.
  const points = route.filter(
    (point, i) =>
      i === 0 || point[0] !== route[i - 1][0] || point[1] !== route[i - 1][1],
  );

  if (points.length < 2) return "";

  let d = `M ${points[0][0]} ${points[0][1]}`;

  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];
    const inLength = Math.hypot(cx - px, cy - py);
    const outLength = Math.hypot(nx - cx, ny - cy);
    const radius = Math.min(CORNER, inLength / 2, outLength / 2);

    const ax = cx - ((cx - px) / inLength) * radius;
    const ay = cy - ((cy - py) / inLength) * radius;
    const bx = cx + ((nx - cx) / outLength) * radius;
    const by = cy + ((ny - cy) / outLength) * radius;

    d += ` L ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`;
  }

  const [lastX, lastY] = points[points.length - 1];
  return `${d} L ${lastX} ${lastY}`;
}

/** Length of the straight route through `points`; close enough to size a dash. */
function routeLength(points: Point[]) {
  let total = 0;

  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(
      points[i][0] - points[i - 1][0],
      points[i][1] - points[i - 1][1],
    );
  }

  return total;
}

/** How many stacked strokes draw the fading tail. More is smoother. */
const BEAM_LAYERS = 12;

/**
 * A beam per connector: a dark head with a tail that fades to nothing, like a
 * comet. SVG cannot fade a stroke along a bent path, so the beam is a stack of
 * dashes that all end at the same head and get shorter and more opaque toward
 * it; where they overlap the stroke is darkest.
 *
 * The beam covers about half the connector (between 28 and 130px) and crosses
 * it in 0.9 to 3 seconds. The dash pattern repeats once per connector, so as
 * one beam arrives the next leaves.
 */
function beamLayers(points: Point[], index: number): React.CSSProperties[] {
  const length = routeLength(points);
  if (length < 1) return [];

  const beam = Math.min(130, Math.max(28, length * 0.5)) / length;
  const seconds = Math.min(3, Math.max(0.9, length / 160));

  return Array.from({ length: BEAM_LAYERS }, (_, layer) => {
    // Layer 0 is the whole beam, faint; the last layer is the short, solid head.
    const progress = layer / (BEAM_LAYERS - 1);
    const dash = beam * (1 - progress * 0.92);

    return {
      // A length, not a bare number: CSS will not do calc() on a unitless offset.
      "--beam": `${dash}px`,
      strokeDasharray: `${dash} ${1 - dash}`,
      strokeOpacity: 0.06 + 0.5 * progress * progress,
      animationDuration: `${seconds}s`,
      // A different head start per connector keeps them out of step.
      animationDelay: `${-0.37 * (index + 1)}s`,
    } as React.CSSProperties;
  });
}

function arrowPath([x, y]: Point, direction: Direction) {
  switch (direction) {
    case "down":
      return `M ${x - 4} ${y - 5} L ${x} ${y} L ${x + 4} ${y - 5}`;
    case "left":
      return `M ${x + 5} ${y - 4} L ${x} ${y} L ${x + 5} ${y + 4}`;
    case "right":
      return `M ${x - 5} ${y - 4} L ${x} ${y} L ${x - 5} ${y + 4}`;
  }
}

/** Each stage's place in the wide layout: two rows of three, Diagnose below Verify. */
const WIDE_CELL: Record<WorkflowStageId, string> = {
  request: "sm:col-start-1 sm:row-start-1",
  plan: "sm:col-start-2 sm:row-start-1",
  build: "sm:col-start-3 sm:row-start-1",
  verify: "sm:col-start-1 sm:row-start-2",
  review: "sm:col-start-2 sm:row-start-2",
  ship: "sm:col-start-3 sm:row-start-2",
  diagnose: "sm:col-start-1 sm:row-start-3",
};

/**
 * Connectors, routed from the measured text blocks.
 *
 * Wide layout: the stages read like two lines of text, left to right, with
 * arrows running along the line of the stage names. Build wraps down to
 * Verify through the gap between the rows. Verify drops to Diagnose, and
 * Diagnose returns to Build along the bottom row and up the right side.
 *
 * Stacked layout (phones): one column, the main line drops from stage to
 * stage a little in from the left, Diagnose is indented under Verify, and
 * the return line runs up the right side.
 */
function buildEdges(rects: Record<WorkflowStageId, Rect>, width: number) {
  const { request, plan, build, verify, diagnose } = rects;
  // Side by side, not merely level: every box measures zero while the list is
  // being laid out, and level zeros must not count as a row.
  const wide = plan.left >= request.right;
  const rail = snap(width + RAIL);
  const backY = snap(build.labelCy);
  const backTo: Point = [build.labelRight + GAP, backY];
  const edges: Edge[] = [];

  if (wide) {
    // Along a row: from the end of one name to the start of the next block.
    const across = (
      from: WorkflowStageId,
      to: WorkflowStageId,
      label?: Edge["label"],
    ) => {
      const y = snap(rects[from].labelCy);
      const start = rects[from].labelRight + GAP;
      const end = rects[to].left - GAP;

      edges.push({
        id: `${from}-${to}`,
        points: [
          [start, y],
          [end, y],
        ],
        arrow: "right",
        label: label && { ...label, at: [(start + end) / 2, y] },
      });
    };

    across("request", "plan");
    across("plan", "build");

    // The wrap: down from Build, back across the gap, down into Verify.
    const firstRowBottom = Math.max(request.bottom, plan.bottom, build.bottom);
    const turnY = snap((firstRowBottom + verify.top) / 2);
    const fromX = snap(build.left + SPINE);
    const intoX = snap(verify.left + SPINE);

    edges.push({
      id: "build-verify",
      points: [
        [fromX, build.bottom + GAP],
        [fromX, turnY],
        [intoX, turnY],
        [intoX, verify.top - GAP],
      ],
      arrow: "down",
    });

    across("verify", "review", {
      text: "passes",
      outcome: "pass",
      at: [0, 0],
      align: "center",
    });
    across("review", "ship");

    const failTop = verify.bottom + GAP;
    const failBottom = diagnose.top - GAP;
    const failY = snap(diagnose.labelCy);

    edges.push({
      id: "verify-diagnose",
      points: [
        [intoX, failTop],
        [intoX, failBottom],
      ],
      arrow: "down",
      label: {
        text: "fails",
        outcome: "fail",
        at: [intoX, (failTop + failBottom) / 2],
        align: "center",
      },
    });
    edges.push({
      id: "diagnose-build",
      points: [
        [diagnose.labelRight + GAP, failY],
        [rail, failY],
        [rail, backY],
        backTo,
      ],
      arrow: "left",
    });

    return edges;
  }

  for (let i = 0; i < MAIN.length - 1; i++) {
    const from = rects[MAIN[i]];
    const to = rects[MAIN[i + 1]];
    const x = snap(from.left + SPINE);
    const top = from.bottom + GAP;
    const bottom = to.top - GAP;

    edges.push({
      id: `${MAIN[i]}-${MAIN[i + 1]}`,
      points: [
        [x, top],
        [x, bottom],
      ],
      arrow: "down",
      // On the line, halfway down. Diagnose is indented clear of it.
      label:
        MAIN[i] === "verify"
          ? {
              text: "passes",
              outcome: "pass",
              at: [x, (top + bottom) / 2],
              align: "center",
            }
          : undefined,
    });
  }

  const spine = snap(verify.left + SPINE);
  const failY = snap(diagnose.labelCy);

  edges.push({
    id: "verify-diagnose",
    points: [
      [spine, failY],
      [diagnose.left - GAP, failY],
    ],
    arrow: "right",
    // The branch is too short to hold a label, so it sits just above it.
    label: {
      text: "fails",
      outcome: "fail",
      at: [spine + 12, failY - 24],
      align: "start",
    },
  });
  edges.push({
    id: "diagnose-build",
    points: [
      [diagnose.labelRight + GAP, failY],
      [rail, failY],
      [rail, backY],
      backTo,
    ],
    arrow: "left",
  });

  return edges;
}

/**
 * The workflow as a flowchart with nothing but text and hairlines: each stage
 * is a name, a sentence and its skills; thin arrows connect them. Every
 * connector carries one beam, dark at the head and fading along its tail,
 * that runs its length; the moment it arrives the next one leaves. All connectors run at once and out of step with each
 * other, so the whole chart reads as work in motion. The stage under the
 * pointer darkens. The motion rests while the chart is off screen, and does
 * not run for visitors who ask for reduced motion.
 *
 * Each stage's sentence starts folded away, so the chart first reads as names
 * and skills. One toggle opens every sentence at once: opening them one by one
 * would leave each row uneven and make the connectors jump. The connectors
 * re-route as the text grows, because the list's resize re-measures them.
 */
export function WorkflowFlow() {
  const listRef = useRef<HTMLOListElement>(null);
  const nodeRefs = useRef(new Map<WorkflowStageId, HTMLLIElement>());
  const [geometry, setGeometry] = useState<{
    rects: Record<WorkflowStageId, Rect>;
    width: number;
  } | null>(null);
  const [hovered, setHovered] = useState<WorkflowStageId | null>(null);
  const [inView, setInView] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const reducedMotion = usePrefersReducedMotion();

  const running = inView && !reducedMotion;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const frame = list.getBoundingClientRect();
      const rects = {} as Record<WorkflowStageId, Rect>;

      for (const [id, node] of nodeRefs.current) {
        const box = node.getBoundingClientRect();
        const label = node
          .querySelector("[data-flow-label]")
          ?.getBoundingClientRect();
        const left = box.left - frame.left;
        const top = box.top - frame.top;

        rects[id] = {
          left,
          top,
          right: left + box.width,
          bottom: top + box.height,
          labelRight: label ? label.right - frame.left : left,
          labelCy: label ? label.top - frame.top + label.height / 2 : top,
        };
      }

      setGeometry({ rects, width: frame.width });
    };

    const resize = new ResizeObserver(measure);
    resize.observe(list);

    const visibility = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    visibility.observe(list);

    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);

  const edges = geometry ? buildEdges(geometry.rects, geometry.width) : [];

  return (
    <div>
      <div className="mb-8 flex justify-end">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => {
            setExpanded((open) => {
              const next = !open;
              trackEvent("workflow_details_toggle", { expanded: next });
              return next;
            });
          }}
          className="flow-toggle"
        >
          {expanded ? "Hide details" : "Show details"}
          <ChevronDown aria-hidden className="flow-toggle-icon size-3.5" strokeWidth={2} />
        </button>
      </div>
      <ol
        id={listId}
        ref={listRef}
        aria-label="Workflow, from request to ship"
        className="relative grid grid-cols-1 gap-y-20 sm:grid-cols-3 sm:gap-x-10 sm:gap-y-[5.5rem]"
        onPointerLeave={() => setHovered(null)}
      >
        {workflowStages.map((stage) => {
          const branch = stage.id === "diagnose";

          return (
            <li
              key={stage.id}
              ref={(node) => {
                if (node) {
                  nodeRefs.current.set(stage.id, node);
                } else {
                  nodeRefs.current.delete(stage.id);
                }
              }}
              data-active={stage.id === hovered}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setHovered(stage.id);
              }}
              className={cn(
                "flow-node sm:self-start",
                branch && "ml-20 sm:ml-0",
                stage.id === "ship" && "flow-ship",
                WIDE_CELL[stage.id],
              )}
            >
              <p>
                <span data-flow-label className="font-medium text-text">
                  {stage.label}
                </span>
              </p>
              <div className="flow-fold" data-open={expanded} inert={!expanded}>
                <div>
                  <p className="flow-detail pt-1 leading-[1.6] sm:text-sm sm:leading-[1.6]">
                    {stage.description}
                  </p>
                </div>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {stage.skills.map((skill) => skill.name).join(", ")}
              </p>
            </li>
          );
        })}

        {geometry ? (
          <li aria-hidden className="contents">
            <svg
              data-running={running}
              className="pointer-events-none absolute inset-0 size-full overflow-visible"
            >
              {edges.map((edge, index) => {
                const d = roundedPath(edge.points);
                if (!d) return null;

                return (
                  <g key={edge.id}>
                    <path d={d} className="flow-edge" />
                    <path
                      d={arrowPath(
                        edge.points[edge.points.length - 1],
                        edge.arrow,
                      )}
                      className="flow-edge flow-arrow"
                    />
                    {beamLayers(edge.points, index).map((style, layer) => (
                      <path
                        key={layer}
                        d={d}
                        pathLength={1}
                        className="flow-beam"
                        style={style}
                      />
                    ))}
                  </g>
                );
              })}
            </svg>

            {edges.map((edge) => {
              if (!edge.label) return null;

              const Mark = edge.label.outcome === "pass" ? Check : X;

              return (
                <span
                  key={edge.id}
                  data-outcome={edge.label.outcome}
                  className={cn(
                    "flow-outcome pointer-events-none absolute inline-flex -translate-y-1/2 items-center gap-1 bg-bg text-xs font-medium",
                    edge.label.align === "center"
                      ? "-translate-x-1/2 px-1.5 py-1"
                      : "pr-1.5",
                  )}
                  style={{ left: edge.label.at[0], top: edge.label.at[1] }}
                >
                  <Mark className="size-3" strokeWidth={2.25} />
                  {edge.label.text}
                </span>
              );
            })}
          </li>
        ) : null}
      </ol>
    </div>
  );
}
