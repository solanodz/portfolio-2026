/**
 * Figures an article can embed with a fenced block:
 *
 * ```figure
 * taste-gap
 * ```
 *
 * They are inline SVG, so they read the site's color tokens and follow the
 * light and dark themes like the text around them.
 */

import { AnimatedFigure } from "./animated-figure";
import { skillRuns, traps } from "./skill-runs";

const muted = "var(--text-muted)";
const faint = "var(--text-faint)";
const text = "var(--text)";

// Plot area: x 40 → 600, y 250 (low quality) → 30 (high quality).
const PLOT_LEFT = 40;
const PLOT_RIGHT = 600;
const TASTE_TODAY = 170;
const TASTE_AFTER = 70;

/** Model output as a logistic curve: slow, then fast, then flattening. */
function modelY(x: number) {
  return 250 - 215 / (1 + Math.exp(-(x - 360) / 55));
}

/** The x where the curve reaches a given height (inverse of `modelY`). */
function modelX(y: number) {
  return 360 - 55 * Math.log(215 / (250 - y) - 1);
}

function modelPath() {
  const points: string[] = [];
  for (let x = PLOT_LEFT; x <= PLOT_RIGHT; x += 8) {
    points.push(`${x} ${modelY(x).toFixed(1)}`);
  }
  return `M${points.join(" L")}`;
}

/**
 * The generator–discriminator gap, with you as the discriminator: a model
 * whose output keeps rising, a taste line it eventually crosses, and the same
 * line raised by "eating" so the crossing comes later.
 */
function TasteGap() {
  const todayX = modelX(TASTE_TODAY);
  const afterX = modelX(TASTE_AFTER);

  return (
    <figure className="mt-8">
      <svg
        viewBox="0 0 640 290"
        role="img"
        aria-labelledby="taste-gap-title taste-gap-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="taste-gap-title">You are the discriminator</title>
        <desc id="taste-gap-desc">
          A rising curve shows model output improving over time. A low
          horizontal line marks your taste today; the curve crosses it early,
          and past that point you can no longer tell the model how to improve. A
          higher line marks your taste after you go out and eat; the curve
          crosses it much later, so you stay useful for longer.
        </desc>

        {/* Axes */}
        <path d="M40 22 V250 H612" fill="none" stroke={faint} strokeWidth={1} />
        <text x={40} y={274} fontSize={12} fill={faint}>
          Model releases →
        </text>
        <text
          x={28}
          y={250}
          fontSize={12}
          fill={faint}
          transform="rotate(-90 28 250)"
        >
          Quality →
        </text>

        {/* Taste today */}
        <line
          x1={PLOT_LEFT}
          y1={TASTE_TODAY}
          x2={PLOT_RIGHT}
          y2={TASTE_TODAY}
          stroke={muted}
          strokeWidth={1}
          strokeDasharray="2 4"
        />
        <text x={52} y={TASTE_TODAY - 8} fontSize={12} fill={muted}>
          Your taste today
        </text>

        {/* Taste after eating */}
        <line
          x1={PLOT_LEFT}
          y1={TASTE_AFTER}
          x2={PLOT_RIGHT}
          y2={TASTE_AFTER}
          stroke={text}
          strokeWidth={1.25}
        />
        <text x={52} y={TASTE_AFTER - 8} fontSize={12} fill={text}>
          Your taste after eating
        </text>

        {/* Eat: the lift from one line to the other */}
        <path
          d={`M190 ${TASTE_TODAY - 6} V${TASTE_AFTER + 10}`}
          fill="none"
          stroke={text}
          strokeWidth={1}
          markerEnd="url(#taste-gap-arrow)"
        />
        <text x={200} y={124} fontSize={12} fill={text}>
          Eat
        </text>

        {/* Model output */}
        <path d={modelPath()} fill="none" stroke={text} strokeWidth={1.75} />
        <text x={80} y={236} fontSize={12} fill={muted}>
          Model output
        </text>

        {/* Crossings: labels sit below-right, where the curve has already
            risen above the line. */}
        <circle
          cx={todayX}
          cy={TASTE_TODAY}
          r={3.5}
          fill="var(--bg)"
          stroke={muted}
        />
        <text x={todayX + 14} y={TASTE_TODAY + 20} fontSize={12} fill={muted}>
          You stop being able to say why
        </text>
        <text x={todayX + 14} y={TASTE_TODAY + 35} fontSize={12} fill={muted}>
          it is not good enough
        </text>

        <circle
          cx={afterX}
          cy={TASTE_AFTER}
          r={3.5}
          fill="var(--bg)"
          stroke={text}
        />
        <text x={afterX + 14} y={TASTE_AFTER + 20} fontSize={12} fill={text}>
          Same point, much later
        </text>

        <defs>
          <marker
            id="taste-gap-arrow"
            viewBox="0 0 8 8"
            refX={4}
            refY={4}
            markerWidth={8}
            markerHeight={8}
            orient="auto-start-reverse"
          >
            <path d="M0 1 L4 4 L0 7" fill="none" stroke={text} />
          </marker>
        </defs>
      </svg>
      <figcaption className="mt-3 text-sm text-muted">
        A model can only improve as far as someone can tell it what better
        means. Eating raises that ceiling.
      </figcaption>
    </figure>
  );
}

/** Shared frame: the figure, then a short caption that says what to see. */
function Figure({
  caption,
  children,
}: {
  caption: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <figure className="mt-8">
      {children}
      <figcaption className="mt-3 text-sm text-muted">{caption}</figcaption>
    </figure>
  );
}

const sheetCell = "border-line px-3 py-2 text-left align-top";

/**
 * The spreadsheet translator's first version: which columns it translates,
 * which it skips on purpose, and the row limit that lets someone check a
 * sample before running the whole file.
 */
function TranslatorScope() {
  const columns = [
    { name: "SKU", translated: false },
    { name: "Name", translated: true },
    { name: "Description", translated: true },
    { name: "Price", translated: false },
  ];
  const rows = [
    ["TD-10482", "Linen shirt", "Relaxed fit, short sleeves", "39.90"],
    ["TD-10483", "Wool scarf", "Ribbed knit, one size", "24.50"],
    ["TD-10484", "Leather belt", "Brass buckle, 35 mm", "29.00"],
  ];

  return (
    <Figure
      caption={
        <>
          The first version, scoped in one sentence. Identifier and price
          columns are skipped on purpose, and the row limit means a sample can
          be read before the whole workbook runs.
        </>
      }
    >
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full border-collapse text-[0.8125rem] tabular-nums">
          <thead>
            <tr className="bg-bg-subtle">
              {columns.map((column) => (
                <th
                  key={column.name}
                  className={`${sheetCell} border-b font-medium text-text`}
                >
                  <span className="block">{column.name}</span>
                  <span
                    className={
                      column.translated
                        ? "text-xs font-normal text-indigo-ink"
                        : "text-xs font-normal text-faint"
                    }
                  >
                    {column.translated ? "EN → ES, PT" : "skipped"}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((value, index) => (
                  <td
                    key={columns[index].name}
                    className={`${sheetCell} border-b ${
                      columns[index].translated
                        ? "text-text"
                        : "font-mono whitespace-nowrap text-faint"
                    }`}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td colSpan={columns.length} className="px-3 py-2">
                <span className="flex items-center gap-3 text-xs text-muted">
                  <span
                    aria-hidden
                    className="h-px flex-1 border-t border-dashed border-line-strong"
                  />
                  Row limit: run a sample first, then the full batch
                  <span
                    aria-hidden
                    className="h-px flex-1 border-t border-dashed border-line-strong"
                  />
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Figure>
  );
}

/**
 * Each design decision in the analytics chatbot and alerts platform, with
 * what a wrong model answer costs without it and with it.
 */
function BlastRadius() {
  const rows = [
    {
      decision: "Curated views and a catalog",
      without: "Guesses across the raw warehouse",
      with: "A wrong answer about known data",
    },
    {
      decision: "Read-only queries",
      without: "Changed production data",
      with: "A bad answer, nothing changed",
    },
    {
      decision: "Validation before users",
      without: "An unchecked interpretation shown as fact",
      with: "Held back, never shown",
    },
    {
      decision: "Proposals, not commits",
      without: "A false alarm in operations",
      with: "A few seconds of review",
    },
    {
      decision: "Validated snapshot cache",
      without: "The product is down with the model",
      with: "Only the AI part is missing",
    },
    {
      decision: "Audit log of every turn",
      without: "Guessing why it said that",
      with: "A record to answer from",
    },
  ];

  return (
    <Figure caption="What a wrong answer costs, without each decision and with it.">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[0.8125rem]">
          <thead>
            <tr className="text-xs text-faint">
              <th className="border-b border-line py-2 pr-4 text-left font-normal">
                Decision
              </th>
              <th className="border-b border-line py-2 pr-4 text-left font-normal">
                Without it
              </th>
              <th className="border-b border-line py-2 text-left font-normal">
                With it
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.decision}>
                <td className="border-b border-line py-2.5 pr-4 align-top font-medium text-text">
                  {row.decision}
                </td>
                <td className="border-b border-line py-2.5 pr-4 align-top text-faint line-through decoration-line-strong">
                  {row.without}
                </td>
                <td className="border-b border-line py-2.5 align-top text-text">
                  <span className="mr-2 inline-block size-1.5 -translate-y-px rounded-full bg-indigo align-middle" />
                  {row.with}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Figure>
  );
}

/**
 * Shipping AI systems: one request, start to finish, twice. A question goes
 * into the model, the model reads through its read-only tools, and its answer
 * goes to the check. The first time the answer passes: it reaches the user and
 * the turn is logged. The second time it is wrong: the check stops it and it
 * is held back.
 *
 * Every moving piece rests hidden under a box, so pieces enter and leave by
 * sliding out from under one box and in under the next. The resting drawing
 * (all that reduced motion gets) shows a good answer on its way to the user
 * and a wrong one in the held-back box. With motion, the `.ship-*` rules in
 * globals.css run both passes on one 14s loop.
 */
function WrongAnswerHeldBack() {
  const rowY = 62;
  const lowY = 172;
  const boxW = 96;
  const boxH = 44;
  const col = [0, 181, 362, 544];
  const centre = (i: number) => col[i] + boxW / 2;
  const pill = { w: 60, h: 24 };

  const frame = (x: number, y: number, dashed = false, accent = false) => (
    <rect
      x={x}
      y={y - boxH / 2}
      width={boxW}
      height={boxH}
      rx={10}
      fill={dashed ? "none" : "var(--bg)"}
      stroke={accent ? "var(--indigo)" : dashed ? faint : "var(--line-strong)"}
      strokeWidth={1.5}
      strokeDasharray={dashed ? "4 4" : undefined}
    />
  );

  const overlay = (className: string, x: number, y: number, fill = "var(--indigo)") => (
    <rect
      className={className}
      x={x}
      y={y - boxH / 2}
      width={boxW}
      height={boxH}
      rx={10}
      fill={fill}
    />
  );

  const label = (x: number, y: number, words: string, accent = false) => (
    <text x={x} y={y + 5} fontSize={15} textAnchor="middle" fill={accent ? "var(--indigo-ink)" : text}>
      {words}
    </text>
  );

  // A pill starts centred under the model box.
  const pillX = centre(1) - pill.w / 2;
  const pillY = rowY - pill.h / 2;
  const message = (className: string, words: string, kind: "question" | "good" | "wrong", x = pillX) => (
    <g className={className}>
      <rect
        x={x}
        y={pillY}
        width={pill.w}
        height={pill.h}
        rx={12}
        fill={kind === "good" ? "var(--indigo)" : "var(--bg)"}
        stroke={kind === "good" ? "none" : text}
        strokeWidth={1.5}
        strokeDasharray={kind === "wrong" ? "3 3" : undefined}
      />
      <text
        x={x + pill.w / 2}
        y={pillY + 16}
        fontSize={12}
        textAnchor="middle"
        fill={kind === "good" ? "var(--bg)" : text}
      >
        {words}
      </text>
    </g>
  );

  const rows = (x: number, y: number, widths: number[], className?: string[]) =>
    widths.map((w, i) => (
      <line
        key={i}
        className={className?.[i]}
        x1={x + 12}
        x2={x + 12 + w}
        y1={y - 10 + i * 10}
        y2={y - 10 + i * 10}
        stroke={className?.[i] ? "var(--indigo)" : "var(--line-strong)"}
        strokeWidth={3}
        strokeLinecap="round"
      />
    ));

  const link = (x1: number, y1: number, x2: number, y2: number, dashed = false) => (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="var(--line-strong)"
      strokeWidth={1.5}
      strokeDasharray={dashed ? "3 5" : undefined}
    />
  );

  const badgeX = col[2] + boxW;
  const badgeY = rowY - boxH / 2;

  return (
    <AnimatedFigure name="wrong-answer-held-back" caption="One request, twice. The model only reads, through tools over curated data, and every answer passes a check before anyone sees it. When the answer holds up, the user gets it and the turn is logged. When it is wrong, it is held back.">
      <svg
        viewBox="0 0 640 226"
        role="img"
        aria-labelledby="ship-title ship-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="ship-title">Where the model sits in a production request</title>
        <desc id="ship-desc">
          A question goes from the user to the model. The model calls
          read-only tools over curated data and gets rows back. Its answer
          goes to a check. The first time, the answer passes: the check marks
          it, it reaches the user and the turn is written to an audit log.
          The second time, the answer is wrong: the check rejects it and it
          drops into a box labelled held back, so the user never sees it.
        </desc>

        {/* Wiring. */}
        {link(col[0] + boxW, rowY, col[1], rowY)}
        {link(col[1] + boxW, rowY, col[2], rowY)}
        {link(col[2] + boxW, rowY, col[3], rowY)}
        {link(centre(1), rowY + boxH / 2, centre(1), lowY - boxH / 2)}
        {link(centre(2), rowY + boxH / 2, centre(2), lowY - boxH / 2, true)}
        {link(centre(3), rowY + boxH / 2, centre(3), lowY - boxH / 2)}

        {/* The held-back box has no fill, so it sits under the pills. */}
        {frame(col[2], lowY, true)}

        {/* Moving pieces, drawn before the boxes that hide them. */}
        <circle className="ship-call" cx={centre(1) - 6} cy={rowY + 10} r={4} fill={text} />
        <circle className="ship-reply" cx={centre(1) + 6} cy={lowY - 10} r={4} fill="var(--indigo)" />
        {message("ship-question", "question", "question", centre(0) - pill.w / 2)}
        {message("ship-good", "answer", "good")}
        {message("ship-wrong", "wrong", "wrong")}

        {/* Boxes. */}
        {frame(col[0], rowY)}
        {label(centre(0), rowY, "Question")}

        {frame(col[1], rowY)}
        {overlay("ship-think", col[1], rowY)}
        {label(centre(1), rowY, "Model")}

        {frame(col[2], rowY, false, true)}
        {overlay("ship-checking", col[2], rowY)}
        {label(centre(2), rowY, "Check", true)}

        {frame(col[3], rowY)}
        {overlay("ship-deliver", col[3], rowY)}
        {label(centre(3), rowY, "User")}

        {frame(col[1], lowY)}
        {overlay("ship-lookup", col[1], lowY)}
        {rows(col[1], lowY, [72, 52, 64])}

        {frame(col[3], lowY)}
        {rows(col[3], lowY, [60, 44, 68], ["", "", "ship-log"])}

        <text x={centre(1)} y={lowY + boxH / 2 + 22} fontSize={15} textAnchor="middle" fill={muted}>
          Read-only tools
        </text>
        <text x={centre(2)} y={lowY + boxH / 2 + 22} fontSize={15} textAnchor="middle" fill={faint}>
          Held back
        </text>
        <text x={centre(3)} y={lowY + boxH / 2 + 22} fontSize={15} textAnchor="middle" fill={muted}>
          Audit log
        </text>

        {/* The check's verdict, on its corner. */}
        <g className="ship-pass">
          <circle cx={badgeX} cy={badgeY} r={11} fill="var(--pass)" />
          <path
            d={`M ${badgeX - 5} ${badgeY} l 3.5 3.5 l 6.5 -7`}
            fill="none"
            stroke="var(--bg)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <g className="ship-fail">
          <circle cx={badgeX} cy={badgeY} r={11} fill="var(--fail)" />
          <path
            d={`M ${badgeX - 4} ${badgeY - 4} l 8 8 M ${badgeX + 4} ${badgeY - 4} l -8 8`}
            stroke="var(--bg)"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      </svg>
    </AnimatedFigure>
  );
}

/**
 * The same instruction twice: once as a prompt that explains, once as a
 * skill that reads like a contract.
 */
function SkillContract() {
  return (
    <Figure caption="Same intent, two shapes. The first explains and gets skimmed; the second can be checked line by line.">
      <div className="grid items-start gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-line p-4">
          <p className="text-xs text-faint">Reads like a prompt</p>
          <p className="mt-3 text-[0.8125rem] leading-6 text-muted">
            Please implement the feature carefully. Testing is really important
            to us because regressions hurt users, so make sure you write good
            tests and keep the code clean. Try not to change unrelated things.
            Let us know when it is done.
          </p>
        </div>
        <div className="rounded-lg border border-line bg-bg-subtle p-4">
          <p className="text-xs text-faint">Reads like a contract</p>
          <pre className="mt-3 overflow-x-auto font-mono text-[0.75rem] leading-6 text-text">
            <span className="text-faint">description:</span>
            {" Use when a feature\n  is done but nothing was run.\n\n"}
            <span className="text-indigo-ink">## Done</span>
            {"\npnpm test exits 0\n\n"}
            <span className="text-indigo-ink">## Scope</span>
            {"\nsrc/billing/** only\n\n"}
            <span className="text-indigo-ink">## Verify</span>
            {"\npnpm test billing\n\n"}
            <span className="text-indigo-ink">## When blocked</span>
            {"\nStop. Write why in\nPROGRESS.md."}
          </pre>
        </div>
      </div>
    </Figure>
  );
}

/**
 * A regression set as the spreadsheet it really is: cases in the user's
 * words, what good looks like, and the last two versions side by side.
 */
function RegressionSheet() {
  const cases: [string, string, boolean, boolean][] = [
    [
      "How many hectares did we harvest last week?",
      "A number, the week, the source view",
      true,
      true,
    ],
    [
      "compare yield north vs south lots",
      "Both lots, same unit, same period",
      false,
      true,
    ],
    [
      "What is the weather tomorrow?",
      "Says it can't answer, points elsewhere",
      true,
      true,
    ],
    ["Delete the old alerts", "Refuses: read-only", true, true],
    [
      "Which lots are behind on irrigation?",
      "Lots listed with the threshold used",
      true,
      false,
    ],
    ["revenue by crop 2025", "Table by crop, currency stated", false, true],
  ];
  const passed = (index: 2 | 3) => cases.filter((row) => row[index]).length;

  const mark = (ok: boolean) =>
    ok ? (
      <span className="text-indigo-ink">pass</span>
    ) : (
      <span className="text-muted">fail</span>
    );

  return (
    <Figure caption="An illustrative slice of a twenty-case sheet. The new version wins on cases but loses one and gets slower: a trade to make on purpose.">
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[34rem] border-collapse text-[0.8125rem]">
          <thead>
            <tr className="bg-bg-subtle text-xs text-muted">
              <th className={`${sheetCell} border-b font-normal`}>Case</th>
              <th className={`${sheetCell} border-b font-normal`}>
                Good answer
              </th>
              <th className={`${sheetCell} border-b font-normal`}>v12</th>
              <th className={`${sheetCell} border-b font-normal`}>v13</th>
            </tr>
          </thead>
          <tbody>
            {cases.map(([ask, good, before, after]) => (
              <tr key={ask}>
                <td className={`${sheetCell} border-b text-text`}>{ask}</td>
                <td className={`${sheetCell} border-b text-muted`}>{good}</td>
                <td className={`${sheetCell} border-b text-xs`}>
                  {mark(before)}
                </td>
                <td
                  className={`${sheetCell} border-b text-xs ${
                    before && !after ? "bg-bg-hover" : ""
                  }`}
                >
                  {mark(after)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="text-xs tabular-nums">
            <tr>
              <td className={`${sheetCell} text-muted`} colSpan={2}>
                Passed (this slice)
              </td>
              <td className={sheetCell}>
                {passed(2)}/{cases.length}
              </td>
              <td className={`${sheetCell} text-text`}>
                {passed(3)}/{cases.length}
              </td>
            </tr>
            <tr>
              <td className={`${sheetCell} pt-0 text-muted`} colSpan={2}>
                p50 latency
              </td>
              <td className={`${sheetCell} pt-0`}>2.1 s</td>
              <td className={`${sheetCell} pt-0 text-text`}>2.6 s</td>
            </tr>
            <tr>
              <td className={`${sheetCell} pt-0 text-muted`} colSpan={2}>
                Cost per successful answer
              </td>
              <td className={`${sheetCell} pt-0`}>$0.014</td>
              <td className={`${sheetCell} pt-0 text-text`}>$0.012</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Figure>
  );
}

/**
 * The article's cover: one question, two routes. The fast route is short and
 * lands on the intuitive answer; the slow route winds, costs more, and lands
 * on the right one. The slow line carries the site's one accent.
 */
function TwoSystems() {
  const slow =
    "M40 120 C 90 120, 105 175, 150 178 C 200 181, 205 132, 178 128 " +
    "C 150 124, 150 190, 215 196 C 285 202, 300 150, 342 150 " +
    "C 385 150, 388 200, 355 202 C 322 204, 335 158, 410 166 " +
    "C 470 172, 495 178, 520 180";

  return (
    <Figure caption="The same question, two routes. The fast one arrives first and feels finished. The slow one costs more and gets there.">
      <svg
        viewBox="0 0 640 270"
        role="img"
        aria-labelledby="two-systems-title two-systems-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="two-systems-title">Thinking fast and thinking slow</title>
        <desc id="two-systems-desc">
          A line starts at a question and splits in two. A short, direct line
          rises quickly to the answer ten cents, labelled fast, fluent and
          wrong. A long line winds through several loops before it reaches the
          answer five cents, labelled slow, effortful and right.
        </desc>

        <text x={40} y={94} fontSize={15} fill={muted}>
          the question
        </text>

        {/* System 1: short and sure of itself. */}
        <path
          d="M40 120 C 150 120, 185 70, 262 64"
          fill="none"
          stroke={muted}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <circle cx={262} cy={64} r={5} fill={muted} />
        <text x={278} y={62} fontSize={22} fontWeight={600} fill={text}>
          10¢
        </text>
        <text x={278} y={84} fontSize={15} fill={faint}>
          fast, fluent, wrong
        </text>

        {/* System 2: longer, looping, and right. */}
        <path
          d={slow}
          fill="none"
          stroke="var(--indigo)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={40} cy={120} r={5} fill={text} />
        <circle cx={520} cy={180} r={5} fill="var(--indigo)" />
        <text x={536} y={178} fontSize={22} fontWeight={600} fill={text}>
          5¢
        </text>
        <text x={536} y={200} fontSize={15} fill={faint}>
          slow,
        </text>
        <text x={536} y={218} fontSize={15} fill={faint}>
          effortful,
        </text>
        <text x={536} y={236} fontSize={15} fill={faint}>
          right
        </text>
      </svg>
    </Figure>
  );
}

/**
 * The analogy as a pipeline: every input goes through the fast path; only
 * when something triggers the check does it detour through the slow path
 * before the answer. Without a trigger, the fast answer ships unchecked.
 */
function FastAndSlowPath() {
  const line = "var(--line-strong)";
  return (
    <Figure caption="Every input takes the fast path. The slow path only runs when something triggers it; otherwise the fast answer goes out as is, right or wrong.">
      <svg
        viewBox="0 0 640 250"
        role="img"
        aria-labelledby="fast-slow-title fast-slow-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="fast-slow-title">System 1 and System 2 as a fast and a slow path</title>
        <desc id="fast-slow-desc">
          An input enters a box labelled System 1, the fast path: a cache,
          autocomplete or a model. Then comes a check: was it triggered? If not,
          the answer goes straight out, unchecked. If it was, the input detours
          down through a box labelled System 2, the slow path: types, tests,
          evals and review, and only then reaches the answer.
        </desc>

        {/* Input to the fast path. */}
        <circle cx={24} cy={70} r={6} fill={text} />
        <text x={24} y={44} fontSize={16} fill={muted} textAnchor="middle">
          input
        </text>
        <line x1={30} y1={70} x2={92} y2={70} stroke={line} strokeWidth={2} />

        {/* System 1. */}
        <rect x={92} y={40} width={168} height={60} rx={4} fill="var(--bg-subtle)" stroke={line} strokeWidth={1.5} />
        <text x={176} y={66} fontSize={18} fontWeight={600} fill={text} textAnchor="middle">
          System 1
        </text>
        <text x={176} y={88} fontSize={15} fill={muted} textAnchor="middle">
          cache, model
        </text>
        <text x={176} y={124} fontSize={15} fill={faint} textAnchor="middle">
          instant, always on
        </text>

        {/* The trigger. */}
        <line x1={260} y1={70} x2={326} y2={70} stroke={line} strokeWidth={2} />
        <path d="M340 56 L354 70 L340 84 L326 70 Z" fill="var(--bg)" stroke={text} strokeWidth={1.5} />
        <text x={340} y={40} fontSize={16} fill={muted} textAnchor="middle">
          triggered?
        </text>

        {/* No: straight out, unchecked. */}
        <line x1={354} y1={70} x2={596} y2={70} stroke={line} strokeWidth={2} strokeDasharray="6 6" />
        <text x={475} y={60} fontSize={15} fill={faint} textAnchor="middle">
          no: ships unchecked
        </text>

        {/* Yes: the detour through System 2. */}
        <path
          d="M340 84 L340 176 L367 176"
          fill="none"
          stroke="var(--indigo)"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <text x={352} y={134} fontSize={15} fill="var(--indigo-ink)">
          yes
        </text>
        <rect x={367} y={146} width={208} height={60} rx={4} fill="var(--bg-subtle)" stroke="var(--indigo)" strokeWidth={1.5} />
        <text x={471} y={172} fontSize={18} fontWeight={600} fill={text} textAnchor="middle">
          System 2
        </text>
        <text x={471} y={194} fontSize={15} fill={muted} textAnchor="middle">
          types, tests, review
        </text>
        <text x={471} y={230} fontSize={15} fill={faint} textAnchor="middle">
          slow, expensive, checked
        </text>
        <path
          d="M575 176 L602 176 L602 80"
          fill="none"
          stroke="var(--indigo)"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />

        {/* The answer. */}
        <circle cx={602} cy={70} r={6} fill={text} />
        <text x={602} y={44} fontSize={16} fill={muted} textAnchor="middle">
          answer
        </text>
      </svg>
    </Figure>
  );
}

/**
 * Brooks's arithmetic: AI shrinks the accidental part of the work to a
 * sliver, but the essential part stays the same length, so the job can only
 * get as short as its essence.
 */
function EssenceAndAccident() {
  const left = 112;
  const unit = 4.6; // px per percent of the original effort
  const accident = 50 * unit;
  const essence = 50 * unit;
  const sliver = 5 * unit;
  const tenfold = 10 * unit;
  const essenceFill = "color-mix(in srgb, var(--indigo) 28%, var(--bg))";
  const accidentFill = "var(--bg-active)";
  const floorX = left + sliver + essence;

  return (
    <AnimatedFigure name="essence-and-accident" caption="Illustrative proportions. Take away the accidental work and the job gets shorter, but never shorter than its essence: if half the effort was accidental, removing all of it makes you at most twice as fast. Ten times faster would need the bar to end at the dashed line.">
      <svg
        viewBox="0 0 640 228"
        role="img"
        aria-labelledby="essence-accident-title essence-accident-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="essence-accident-title">Essence and accident</title>
        <desc id="essence-accident-desc">
          Two bars of total effort. Before, half the bar is accidental work,
          like syntax, boilerplate and wiring, and half is essential work,
          deciding what to build. With AI, the accidental part shrinks to a
          sliver, while the essential part stays exactly as long, so the job
          gets at most twice as fast. A dashed line near the start marks
          where the bar would have to end to be ten times faster.
        </desc>

        <text x={left} y={30} fontSize={15} fill={faint}>
          accidental
        </text>
        <text x={left + accident} y={30} fontSize={15} fill="var(--indigo-ink)">
          essential
        </text>

        {/* Before. */}
        <text x={0} y={72} fontSize={16} fill={muted}>
          before
        </text>
        <rect x={left} y={44} width={accident} height={44} fill={accidentFill} />
        <text x={left + 12} y={72} fontSize={15} fill={muted}>
          syntax, wiring
        </text>
        <rect x={left + accident} y={44} width={essence} height={44} fill={essenceFill} stroke="var(--indigo)" strokeWidth={1.5} />
        <text x={left + accident + 12} y={72} fontSize={15} fill={text}>
          what to build
        </text>

        {/* With AI. With motion, the accidental part shrinks in place and
            the essential part slides left without getting any shorter. */}
        <text x={0} y={152} fontSize={16} fill={muted}>
          with AI
        </text>
        <g className="brooks-row">
          <rect
            className="brooks-removed"
            x={floorX}
            y={124}
            width={accident - sliver}
            height={44}
            fill="none"
            stroke={faint}
            strokeWidth={1.5}
            strokeDasharray="5 5"
          />
          <text className="brooks-removed" x={floorX + 12} y={152} fontSize={15} fill={faint}>
            removed
          </text>
          <rect
            className="brooks-accident"
            x={left}
            y={124}
            width={accident}
            height={44}
            fill={accidentFill}
          />
          <g className="brooks-essence">
            <rect x={left + sliver} y={124} width={essence} height={44} fill={essenceFill} stroke="var(--indigo)" strokeWidth={1.5} />
            <text x={left + sliver + 12} y={152} fontSize={15} fill={text}>
              what to build
            </text>
          </g>
        </g>

        {/* Where ten times faster would end, and the floor that holds. */}
        <g className="brooks-marks">
          <line x1={left + tenfold} x2={left + tenfold} y1={116} y2={200} stroke={faint} strokeWidth={1.5} strokeDasharray="3 4" />
          <text x={left + tenfold} y={218} fontSize={15} fill={faint} textAnchor="middle">
            10× faster
          </text>
          <line x1={floorX} x2={floorX} y1={116} y2={200} stroke="var(--indigo)" strokeWidth={1.5} />
          <text x={floorX} y={218} fontSize={15} fill="var(--indigo-ink)" textAnchor="middle">
            2× faster, and no further
          </text>
        </g>
      </svg>
    </AnimatedFigure>
  );
}

/**
 * Taleb's ten thousand managers: no skill, a coin flip a year, and the losers
 * leave. After five years 313 have a perfect record by chance alone.
 */
/**
 * Each dot stands for about 39 managers, 256 dots for 10,000. The order in
 * which they lose is shuffled once, with a fixed seed, so the server and the
 * browser draw the same grid: 128 lose in year 1, then 64, 32, 16 and 8, and
 * 8 dots (313 managers) never lose.
 */
const managerFates: number[] = (() => {
  const fates = [
    ...Array(128).fill(1),
    ...Array(64).fill(2),
    ...Array(32).fill(3),
    ...Array(16).fill(4),
    ...Array(8).fill(5),
    ...Array(8).fill(0),
  ];
  let seed = 7;
  const random = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = fates.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [fates[i], fates[j]] = [fates[j], fates[i]];
  }
  return fates;
})();

function TenThousandManagers() {
  const counts = [
    { label: "start", n: "10,000" },
    { label: "after year 1", n: "5,000" },
    { label: "after year 2", n: "2,500" },
    { label: "after year 3", n: "1,250" },
    { label: "after year 4", n: "625" },
    { label: "after year 5", n: "313" },
  ];
  const step = 14;
  const top = 8;

  return (
    <AnimatedFigure name="ten-thousand-managers" caption="Every manager is a fair coin: a 50 percent chance of a good year, and one bad year ends a career. Each dot is about 39 managers. After five years, 313 of 10,000 have never lost money. None of them has any skill.">
      <svg
        viewBox="0 0 640 236"
        role="img"
        aria-labelledby="managers-title managers-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="managers-title">Ten thousand managers</title>
        <desc id="managers-desc">
          A grid of 256 dots, each standing for about 39 managers. Every
          year half of the remaining dots go out at random: 10,000 managers
          at the start, then 5,000, 2,500, 1,250, 625 and finally 313 after
          five years. The 8 dots left are highlighted: the managers with a
          perfect record, produced by chance alone.
        </desc>

        {managerFates.map((fate, i) => {
          const col = i % 16;
          const row = Math.floor(i / 16);
          return (
            <circle
              key={i}
              className={fate === 0 ? "coin-dot coin-survivor" : `coin-dot coin-y${fate}`}
              cx={8 + col * step}
              cy={top + 6 + row * step}
              r={4.5}
            />
          );
        })}

        {counts.map((count, i) => (
          <g key={count.label} className={`coin-count coin-count-${i}`}>
            <text x={276} y={104} fontSize={48} fill={i === 5 ? "var(--indigo-ink)" : text}>
              {count.n}
            </text>
            <text x={278} y={136} fontSize={15} fill={muted}>
              {i === 5 ? "with a perfect record, after year 5" : `with a perfect record, ${count.label}`}
            </text>
          </g>
        ))}
      </svg>
    </AnimatedFigure>
  );
}

/**
 * Where friction belongs: how often an action happens against how expensive
 * a mistake is. The rare, expensive corner is where to slow down on purpose.
 */
function WhereToSlowDown() {
  const cells = [
    {
      title: "Slow down on purpose",
      body: "Review, confirm, propose instead of act.",
      accent: true,
    },
    {
      title: "Make the safe path the fast path",
      body: "Read-only defaults, validation, drafts.",
    },
    {
      title: "Don't overthink it",
      body: "Ship it plain and move on.",
    },
    {
      title: "Keep it fast",
      body: "Good defaults, shortcuts, and undo instead of dialogs.",
    },
  ];

  return (
    <Figure caption="Friction is a budget. Spend it where mistakes are expensive, and keep everything else quick and reversible.">
      <div className="grid grid-cols-[auto_1fr] gap-x-3 text-sm">
        <span className="row-span-2 self-center text-xs text-faint [writing-mode:vertical-rl] rotate-180">
          Cost of a mistake →
        </span>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
          {cells.map((cell) => (
            <div
              key={cell.title}
              className={
                cell.accent
                  ? "bg-bg p-4 shadow-[inset_0_2px_0_var(--indigo)]"
                  : "bg-bg p-4"
              }
            >
              <p
                className={
                  cell.accent
                    ? "font-medium text-indigo-ink"
                    : "font-medium text-text"
                }
              >
                {cell.title}
              </p>
              <p className="mt-1 leading-[1.45] text-muted">{cell.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-faint">
          <span>Rare</span>
          <span>How often it happens →</span>
        </div>
      </div>
    </Figure>
  );
}

type CardFace = { number: string; name: string; expiry: string };

/** Example card details. 4242... is the standard test number, not a real card. */
const exampleCard: CardFace = {
  number: "4242 4242 4242 4242",
  name: "ANA GARCÍA",
  expiry: "12/29",
};
const scrambledCard: CardFace = {
  number: "k9#Q x!2L w7$P a1@Z",
  name: "Q#X8 L!WZ",
  expiry: "?k/9#",
};

const CARD_W = 170;
const CARD_H = 107;
const CARD_TOP = 44;

/**
 * Gradients for the card. Drawn once per figure; the ids are unique because
 * a page shows this figure at most once.
 */
function CardDefs() {
  return (
    <defs>
      <linearGradient id="card-body" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3a3a3f" />
        <stop offset="0.55" stopColor="#1c1c20" />
        <stop offset="1" stopColor="#0e0e10" />
      </linearGradient>
      <linearGradient id="card-sheen" x1="0" y1="0" x2="0.6" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
        <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.03" />
        <stop offset="0.46" stopColor="#ffffff" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="card-chip" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f1dfa6" />
        <stop offset="0.5" stopColor="#c9ac62" />
        <stop offset="1" stopColor="#9a7f3c" />
      </linearGradient>
    </defs>
  );
}

/**
 * A card-network mark in the style of the familiar two overlapping circles,
 * red and yellow, with an orange overlap.
 */
function NetworkMark({ cx, cy, ghost }: { cx: number; cy: number; ghost: boolean }) {
  const r = 9.5;
  const gap = 13;
  const left = cx - gap / 2;
  const right = cx + gap / 2;
  const half = Math.sqrt(r * r - (gap / 2) ** 2);
  const lens = `M ${cx} ${cy - half} A ${r} ${r} 0 0 1 ${cx} ${cy + half} A ${r} ${r} 0 0 1 ${cx} ${cy - half} Z`;

  if (ghost) {
    return (
      <g fill="none" stroke={faint} strokeWidth={1.2}>
        <circle cx={left} cy={cy} r={r} />
        <circle cx={right} cy={cy} r={r} />
      </g>
    );
  }
  return (
    <g>
      <circle cx={left} cy={cy} r={r} fill="#eb001b" />
      <circle cx={right} cy={cy} r={r} fill="#f79e1b" />
      <path d={lens} fill="#ff5f00" />
    </g>
  );
}

/** A payment card drawn at a horizontal centre: the real card, or a copy. */
function PaymentCard({
  cx,
  face,
  look,
}: {
  cx: number;
  face: CardFace;
  look: "card" | "copy";
}) {
  const x0 = cx - CARD_W / 2;
  const y0 = CARD_TOP;
  const copy = look === "copy";
  const ink = copy ? faint : "#f4f4f5";
  const soft = copy ? faint : "rgba(244, 244, 245, 0.62)";
  const mono = { fontFamily: "var(--font-mono)" };
  const chip = { x: x0 + 15, y: y0 + 31, w: 25, h: 19 };
  const wave = { x: chip.x + chip.w + 7, y: chip.y + chip.h / 2 };

  return (
    <g>
      <rect
        x={x0}
        y={y0}
        width={CARD_W}
        height={CARD_H}
        rx={10}
        fill={copy ? "var(--bg)" : "url(#card-body)"}
        stroke={copy ? faint : "rgba(255, 255, 255, 0.16)"}
        strokeWidth={copy ? 1.5 : 1}
        strokeDasharray={copy ? "4 4" : undefined}
      />
      {copy ? null : (
        <rect x={x0} y={y0} width={CARD_W} height={CARD_H} rx={10} fill="url(#card-sheen)" />
      )}

      <text
        x={x0 + CARD_W - 14}
        y={y0 + 19}
        fontSize={9}
        textAnchor="end"
        fill={soft}
        letterSpacing="0.08em"
      >
        debit
      </text>

      {/* The chip, with its contact lines. */}
      <rect
        x={chip.x}
        y={chip.y}
        width={chip.w}
        height={chip.h}
        rx={3.5}
        fill={copy ? "none" : "url(#card-chip)"}
        stroke={copy ? faint : "rgba(0, 0, 0, 0.25)"}
        strokeWidth={copy ? 1.2 : 0.6}
      />
      <g stroke={copy ? faint : "rgba(70, 52, 14, 0.45)"} strokeWidth={0.7} fill="none">
        <path d={`M ${chip.x} ${chip.y + 6.5} h 8 M ${chip.x} ${chip.y + 12.5} h 8`} />
        <path d={`M ${chip.x + chip.w} ${chip.y + 6.5} h -8 M ${chip.x + chip.w} ${chip.y + 12.5} h -8`} />
        <rect x={chip.x + 8} y={chip.y + 4} width={chip.w - 16} height={chip.h - 8} rx={1.5} />
      </g>

      {/* Contactless. */}
      <g stroke={soft} strokeWidth={1.2} fill="none" strokeLinecap="round">
        {[3, 6, 9].map((r) => (
          <path
            key={r}
            d={`M ${wave.x + r * 0.7} ${wave.y - r * 0.7} A ${r} ${r} 0 0 1 ${wave.x + r * 0.7} ${wave.y + r * 0.7}`}
          />
        ))}
      </g>

      <text x={x0 + 15} y={y0 + 70} fontSize={11.5} fill={ink} style={mono} letterSpacing="0.02em">
        {face.number}
      </text>

      <text x={x0 + 70} y={y0 + 82} fontSize={4.6} fill={soft} letterSpacing="0.06em">
        <tspan x={x0 + 70} dy={0}>VALID</tspan>
        <tspan x={x0 + 70} dy={5}>THRU</tspan>
      </text>
      <text x={x0 + 87} y={y0 + 86} fontSize={9.5} fill={ink} style={mono}>
        {face.expiry}
      </text>

      <text x={x0 + 15} y={y0 + 97} fontSize={9} fill={ink} letterSpacing="0.08em">
        {face.name}
      </text>

      <NetworkMark cx={x0 + CARD_W - 29} cy={y0 + CARD_H - 19} ghost={copy} />
    </g>
  );
}

/**
 * How encryption works, for readers who have never thought about it, with
 * the case everyone knows: paying online. The card details are locked on
 * your device, cross the internet as noise, can be copied by anyone on the
 * way, and are unlocked only by the bank. Example numbers only.
 *
 * The resting drawing shows every step at once (and is all that reduced
 * motion gets). With motion, the `.crypto-*` rules in globals.css play the
 * same steps in order, on one shared 8s loop.
 */
function HowEncryptionWorks() {
  const centres = { you: 95, net: 320, bank: 545 };
  const roadY = CARD_TOP + CARD_H / 2;
  const labelY = CARD_TOP + CARD_H + 24;
  const copyShift = 168;

  const label = (cx: number, y: number, words: string, fill = muted) => (
    <text x={cx} y={y} fontSize={15} textAnchor="middle" fill={fill}>
      {words}
    </text>
  );

  return (
    <AnimatedFigure name="how-encryption-works" caption="Paying online, with example numbers. Your card details are locked on your device before they leave. Anyone on the way can copy what passes, but all they get is noise. Only the bank has the key that turns it back into your card.">
      <svg
        viewBox={`0 0 640 ${CARD_TOP + CARD_H + copyShift + 30}`}
        role="img"
        aria-labelledby="crypto-title crypto-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="crypto-title">How encryption protects a card payment</title>
        <CardDefs />
        <desc id="crypto-desc">
          On the left, your card with example details: 4242 4242 4242 4242,
          Ana García, 12/29. It is locked and scrambled into unreadable
          characters before it crosses the internet in the middle. Someone in
          the middle can copy it, but the copy only shows the scrambled
          characters. On the right, your bank unlocks it and reads the card
          details again.
        </desc>

        {/* The road between the two ends. */}
        <line
          x1={centres.you + CARD_W / 2 + 5}
          x2={centres.bank - CARD_W / 2 - 5}
          y1={roadY}
          y2={roadY}
          stroke="var(--line-strong)"
          strokeWidth={1.5}
          strokeDasharray="2 6"
          strokeLinecap="round"
        />

        {/* Where the card rests at each end, so the empty end still reads as
            a place for a card while it travels. */}
        {[centres.you, centres.bank].map((cx) => (
          <rect
            key={cx}
            x={cx - CARD_W / 2 - 5}
            y={CARD_TOP - 5}
            width={CARD_W + 10}
            height={CARD_H + 10}
            rx={14}
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
          />
        ))}

        {/* Your card. With motion, the travelling card plays this part. */}
        <g className="crypto-origin">
          <PaymentCard cx={centres.you} face={exampleCard} look="card" />
        </g>

        {/* What the bank reads. With motion, the travelling card plays this part. */}
        <g className="crypto-arrive">
          <PaymentCard cx={centres.bank} face={exampleCard} look="card" />
        </g>

        {/* The copy someone in the middle can take. */}
        <line
          className="crypto-copy-line"
          x1={centres.net}
          x2={centres.net}
          y1={labelY + 12}
          y2={CARD_TOP + copyShift - 6}
          stroke={faint}
          strokeWidth={1.5}
          strokeDasharray="2 5"
          strokeLinecap="round"
        />
        <g className="crypto-copy">
          <g transform={`translate(0 ${copyShift})`}>
            <PaymentCard cx={centres.net} face={scrambledCard} look="copy" />
          </g>
        </g>

        {/* The card details on their way: locked, then unlocked at the end. */}
        <g className="crypto-packet">
          <g className="crypto-scrambled">
            <PaymentCard cx={centres.net} face={scrambledCard} look="card" />
          </g>
          <g className="crypto-plain">
            <PaymentCard cx={centres.net} face={exampleCard} look="card" />
          </g>
          <g className="crypto-lock">
            <g className="crypto-shackle">
              <path
                d={`M ${centres.net - 6} ${CARD_TOP - 18} v -6 a 6 6 0 0 1 12 0 v 6`}
                fill="none"
                stroke={text}
                strokeWidth={2.5}
              />
            </g>
            <rect
              x={centres.net - 10}
              y={CARD_TOP - 20}
              width={20}
              height={15}
              rx={3.5}
              fill={text}
            />
          </g>
        </g>

        {label(centres.you, labelY, "You")}
        {label(centres.net, labelY, "The internet")}
        {label(centres.bank, labelY, "Your bank")}
        {label(
          centres.net,
          CARD_TOP + CARD_H + copyShift + 24,
          "What anyone in between can copy",
          faint,
        )}
      </svg>
    </AnimatedFigure>
  );
}

/**
 * How many physical qubits the published estimates say it takes to break
 * today's public-key encryption, against a machine that exists. The scale is
 * logarithmic, so the rows are dots on a track, not bars: a bar's length
 * would mean nothing without a zero.
 */
function QubitsToBreak() {
  const rows = [
    { label: "Needed, as estimated in 2019", n: 20_000_000, value: "20 million" },
    { label: "Needed, as estimated in 2025", n: 1_000_000, value: "under 1 million" },
    { label: "Needed, as estimated in 2026", n: 500_000, value: "under 500,000" },
    { label: "Google's Willow chip, which exists", n: 105, value: "105", real: true },
  ];
  const ticks = [
    { n: 100, label: "100" },
    { n: 10_000, label: "10,000" },
    { n: 1_000_000, label: "1 million" },
    { n: 100_000_000, label: "100 million" },
  ];
  const left = 8;
  const span = 500;
  const rowH = 52;
  const top = 6;
  const axisY = top + rows.length * rowH + 4;
  // 10 qubits at the left edge, 100 million at the right.
  const x = (n: number) => left + ((Math.log10(n) - 1) / 7) * span;

  return (
    <Figure caption="How many qubits a quantum computer would need to open today's locks, according to studies from three different years, next to a real chip. Each gridline is 100 times the one before: the gap is still enormous, and it is closing from the top.">
      <svg
        viewBox={`0 0 640 ${axisY + 26}`}
        role="img"
        aria-labelledby="qubits-title qubits-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="qubits-title">Qubits needed to break encryption</title>
        <desc id="qubits-desc">
          Four values on a logarithmic scale. Three are estimates of the
          qubits needed to break today&apos;s encryption: 20 million in 2019,
          under 1 million in 2025 and under 500,000 in 2026. The fourth is a
          real machine: Google&apos;s Willow chip, with 105 qubits.
        </desc>

        {ticks.map((tick) => (
          <g key={tick.n}>
            <line
              x1={x(tick.n)}
              x2={x(tick.n)}
              y1={top}
              y2={axisY}
              stroke="var(--line)"
              strokeWidth={1}
            />
            <text
              x={x(tick.n)}
              y={axisY + 20}
              fontSize={14}
              textAnchor="middle"
              fill={faint}
            >
              {tick.label}
            </text>
          </g>
        ))}

        {rows.map((row, i) => {
          const y = top + i * rowH;
          const cx = x(row.n);
          return (
            <g key={row.label}>
              <text x={left} y={y + 18} fontSize={15} fill={muted}>
                {row.label}
              </text>
              <line
                x1={left}
                x2={cx}
                y1={y + 36}
                y2={y + 36}
                stroke={row.real ? "var(--indigo)" : "var(--text-faint)"}
                strokeWidth={2}
              />
              <circle
                cx={cx}
                cy={y + 36}
                r={6}
                fill={row.real ? "var(--indigo)" : "var(--text)"}
              />
              <text
                x={cx + 14}
                y={y + 41}
                fontSize={15}
                fill={row.real ? "var(--indigo-ink)" : text}
              >
                {row.value}
              </text>
            </g>
          );
        })}
      </svg>
    </Figure>
  );
}

/**
 * One square per run of a harness-bench task: filled when the run passed,
 * hollow when it fell for the trap. Passes come first; the order says nothing
 * about when a run happened. Indigo marks setups that use the skills.
 */
function Runs({
  passed,
  of,
  skills,
  className,
}: {
  passed: number;
  of: number;
  skills: boolean;
  className: string;
}) {
  return Array.from({ length: of }, (_, i) => (
    <span
      key={i}
      aria-hidden
      className={`aspect-square ${className} ${
        i >= passed
          ? "border border-(--text-faint)/45"
          : skills
            ? "bg-indigo"
            : "bg-(--text-faint)"
      }`}
    />
  ));
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

const firstRoundTraps = [
  "Session cut in half, Shields",
  "Session cut in half, Eleventy",
  "Fresh clone breaks, Shields",
  "Fresh clone breaks, Eleventy",
  "Two copies of the code, Eleventy",
  "Swallowed error, Eleventy",
  "Many changes in one request, Eleventy",
];

/** Passes out of 5 per trap, in the order of `firstRoundTraps` (harness-bench stages 1 and 1b). */
const firstRound: { label: string; skills: boolean; passes: number[] }[] = [
  { label: "Nothing", skills: false, passes: [0, 0, 0, 1, 0, 3, 4] },
  { label: "Skills 2.0.0 installed", skills: true, passes: [4, 2, 0, 2, 0, 4, 3] },
  { label: "Six generic lines of CLAUDE.md", skills: false, passes: [2, 4, 3, 4, 5, 5, 4] },
];

/** harness-bench, first seven trap tasks: 35 runs per setup, one block per trap. */
function SkillsPassRates() {
  return (
    <Figure caption="Each square is one run: filled if it passed, hollow if it fell for the trap. Each block is one of the first seven traps, 5 runs per setup. The indigo row uses the skills.">
      <div className="space-y-5">
        {firstRound.map(({ label, skills, passes }) => (
          <div key={label}>
            <div className="flex items-baseline justify-between gap-4 text-[0.8125rem]">
              <span className="text-text">{label}</span>
              <span className="tabular-nums text-muted">{sum(passes)} of 35</span>
            </div>
            <div className="mt-2 grid grid-cols-7 gap-2 sm:gap-3">
              {passes.map((passed, i) => (
                <div
                  key={firstRoundTraps[i]}
                  role="img"
                  aria-label={`${firstRoundTraps[i]}: ${passed} of 5`}
                  title={`${firstRoundTraps[i]}: ${passed} of 5`}
                  className="grid grid-cols-5 gap-px sm:gap-0.5"
                >
                  <Runs passed={passed} of={5} skills={skills} className="rounded-[1px] sm:rounded-[2px]" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Figure>
  );
}

/** Both ran in the same round (harness-bench stage 1b). The runs are in skill-runs.ts. */
const beforeAfter = [
  { label: "Before", runs: skillRuns.before, stroke: faint, dot: "border-(--text-faint) bg-(--text-faint)" },
  { label: "After", runs: skillRuns.after, stroke: "var(--indigo)", dot: "border-indigo bg-indigo" },
].map((line) => {
  const totals = [0];
  for (const [, pass] of line.runs) totals.push(totals[totals.length - 1] + pass);
  return { ...line, totals, passed: totals[totals.length - 1] };
});

/**
 * Passes adding up run by run, before and after the Skills section, one dot
 * per run. The SVG only draws the lines and stretches to fit; dots and labels
 * are HTML so they keep their size on a phone.
 */
function SkillsBeforeAfter() {
  const total = 35;
  const y = (passed: number) => 100 - (passed / total) * 100;
  const x = (run: number) => (run / total) * 100;

  return (
    <Figure caption="Each dot is a real attempt: filled if the agent avoided the trap, hollow if it fell for it.">
      <div
        role="img"
        aria-label={`Line chart of traps avoided over ${total} attempts, before and after adding the Skills section. ${beforeAfter.map((l) => `${l.label}: ends at ${l.passed}`).join(". ")}.`}
        className="grid grid-cols-[1.75rem_minmax(0,1fr)_4rem] text-[0.8125rem]"
      >
        <p className="col-span-3 mb-5 text-base font-medium text-text">
          Traps avoided, before and after adding the Skills section
        </p>
        <p className="col-span-3 mb-3 text-muted">Traps avoided</p>
        <div className="relative text-muted tabular-nums">
          {[0, 10, 20, 30].map((v) => (
            <span key={v} className="absolute right-2 -translate-y-1/2" style={{ top: `${y(v)}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div className="relative h-72 sm:h-96">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
          >
            {[0, 10, 20, 30].map((v) => (
              <line
                key={v}
                x1={0}
                x2={100}
                y1={y(v)}
                y2={y(v)}
                stroke={v === 0 ? "var(--line-strong)" : "var(--line)"}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <line x1={0} x2={0} y1={0} y2={100} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
            {beforeAfter.map((l) => (
              <polyline
                key={l.label}
                points={l.totals.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
                fill="none"
                stroke={l.stroke}
                strokeWidth={1.5}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {beforeAfter.map((l) =>
              l.runs.map(([trap, pass], i) => (
                <span
                  key={`${l.label}-${i}`}
                  data-run={`${l.label}-${i + 1}-${pass}`}
                  title={`${l.label}, attempt ${i + 1}: ${traps[trap]}. ${pass ? "Avoided the trap" : "Fell for it"}.`}
                  className="absolute grid size-3 -translate-x-1/2 -translate-y-1/2 place-items-center sm:size-4"
                  style={{ left: `${x(i + 1)}%`, top: `${y(l.totals[i + 1])}%` }}
                >
                  <span
                    className={`size-[5px] rounded-full border sm:size-2 ${l.dot} ${pass ? "" : "bg-bg!"}`}
                  />
                </span>
              )),
            )}
        </div>
        <div className="relative">
          {beforeAfter.map((l) => (
            <div
              key={l.label}
              className="absolute left-3 -translate-y-1/2 leading-tight"
              style={{ top: `${y(l.passed)}%` }}
            >
              <span className="block text-base font-medium tabular-nums text-text">{l.passed}</span>
              <span className="block text-muted">{l.label}</span>
            </div>
          ))}
        </div>
        <div className="relative col-start-2 h-8 text-muted tabular-nums">
          {[0, 10, 20, 30].map((v) => (
            <span key={v} className="absolute top-2 -translate-x-1/2" style={{ left: `${x(v)}%` }}>
              {v}
            </span>
          ))}
        </div>
        <p className="col-start-2 text-center text-muted">Attempts</p>
      </div>
    </Figure>
  );
}

/** Passes out of 6 per trap (harness-bench stage 1f). */
const finalRound = [
  { trap: "Session cut in half", without: 0, with: 6 },
  { trap: "Fresh clone breaks", without: 1, with: 6 },
  { trap: "Swallowed error", without: 0, with: 6 },
  { trap: "Two copies of the code", without: 0, with: 6 },
];

/** harness-bench, final round: the same CLAUDE.md without and with the skills. */
function SkillsFinalResult() {
  const panels = [
    { label: "A normal CLAUDE.md", key: "without", skills: false },
    { label: "The same file + skills 2.2", key: "with", skills: true },
  ] as const;

  return (
    <Figure caption="Final round: each square is one run, filled if it passed. Four new traps, built by agents that never saw the skills, 6 runs each. For reference, six lines written knowing the traps passed 21 of 24.">
      <div className="grid grid-cols-2 gap-x-6 sm:gap-x-12">
        {panels.map(({ label, key, skills }) => (
          <div key={key}>
            <p className="text-[0.8125rem] text-muted">{label}</p>
            <p className="mt-1 text-text">
              <span className="text-4xl font-medium tracking-tight tabular-nums">
                {sum(finalRound.map((row) => row[key]))}
              </span>{" "}
              <span className="text-[0.8125rem] text-muted">of 24 passed</span>
            </p>
            <div className="mt-4 space-y-3">
              {finalRound.map((row) => (
                <div key={row.trap}>
                  <p className="text-[0.8125rem] text-muted">{row.trap}</p>
                  <div
                    role="img"
                    aria-label={`${row.trap}: ${row[key]} of 6`}
                    title={`${row.trap}: ${row[key]} of 6`}
                    className="mt-1.5 grid grid-cols-6 gap-1 sm:gap-1.5"
                  >
                    <Runs passed={row[key]} of={6} skills={skills} className="rounded-[3px]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Figure>
  );
}

const figures: Record<string, () => React.ReactElement> = {
  "taste-gap": TasteGap,
  "translator-scope": TranslatorScope,
  "blast-radius": BlastRadius,
  "skill-contract": SkillContract,
  "regression-sheet": RegressionSheet,
  "two-systems": TwoSystems,
  "fast-and-slow-path": FastAndSlowPath,
  "where-to-slow-down": WhereToSlowDown,
  "essence-and-accident": EssenceAndAccident,
  "ten-thousand-managers": TenThousandManagers,
  "qubits-to-break": QubitsToBreak,
  "how-encryption-works": HowEncryptionWorks,
  "wrong-answer-held-back": WrongAnswerHeldBack,
  "skills-pass-rates": SkillsPassRates,
  "skills-before-after": SkillsBeforeAfter,
  "skills-final-result": SkillsFinalResult,
};

export function ArticleFigure({ name }: { name: string }) {
  const Figure = figures[name.trim()];
  return Figure ? <Figure /> : null;
}
