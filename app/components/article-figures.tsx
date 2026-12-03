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
                        ? "text-xs font-normal text-celeste-ink"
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
                  <span className="mr-2 inline-block size-1.5 -translate-y-px rounded-full bg-celeste align-middle" />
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
            <span className="text-celeste-ink">## Done</span>
            {"\npnpm test exits 0\n\n"}
            <span className="text-celeste-ink">## Scope</span>
            {"\nsrc/billing/** only\n\n"}
            <span className="text-celeste-ink">## Verify</span>
            {"\npnpm test billing\n\n"}
            <span className="text-celeste-ink">## When blocked</span>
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
      <span className="text-celeste-ink">pass</span>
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

const figures: Record<string, () => React.ReactElement> = {
  "taste-gap": TasteGap,
  "translator-scope": TranslatorScope,
  "blast-radius": BlastRadius,
  "skill-contract": SkillContract,
  "regression-sheet": RegressionSheet,
};

export function ArticleFigure({ name }: { name: string }) {
  const Figure = figures[name.trim()];
  return Figure ? <Figure /> : null;
}
