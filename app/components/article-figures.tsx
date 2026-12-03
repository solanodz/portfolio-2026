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
          stroke="var(--celeste)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={40} cy={120} r={5} fill={text} />
        <circle cx={520} cy={180} r={5} fill="var(--celeste)" />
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
          d="M340 84 L340 176 L392 176"
          fill="none"
          stroke="var(--celeste)"
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <text x={352} y={134} fontSize={15} fill="var(--celeste-ink)">
          yes
        </text>
        <rect x={392} y={146} width={168} height={60} rx={4} fill="var(--bg-subtle)" stroke="var(--celeste)" strokeWidth={1.5} />
        <text x={476} y={172} fontSize={18} fontWeight={600} fill={text} textAnchor="middle">
          System 2
        </text>
        <text x={476} y={194} fontSize={15} fill={muted} textAnchor="middle">
          types, tests, review
        </text>
        <text x={476} y={230} fontSize={15} fill={faint} textAnchor="middle">
          slow, expensive, checked
        </text>
        <path
          d="M560 176 L602 176 L602 80"
          fill="none"
          stroke="var(--celeste)"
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
  const essenceFill = "color-mix(in srgb, var(--celeste) 28%, var(--bg))";
  const accidentFill = "var(--bg-active)";

  return (
    <Figure caption="Illustrative proportions. Take away the accidental work and the job gets shorter, but never shorter than its essence: if half the effort was accidental, removing all of it makes you at most twice as fast.">
      <svg
        viewBox="0 0 640 220"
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
          sliver, while the essential part stays exactly as long. The removed
          part is shown as an empty outline.
        </desc>

        <text x={left} y={30} fontSize={15} fill={faint}>
          accidental
        </text>
        <text x={left + accident} y={30} fontSize={15} fill="var(--celeste-ink)">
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
        <rect x={left + accident} y={44} width={essence} height={44} fill={essenceFill} stroke="var(--celeste)" strokeWidth={1.5} />
        <text x={left + accident + 12} y={72} fontSize={15} fill={text}>
          what to build
        </text>

        {/* With AI. */}
        <text x={0} y={152} fontSize={16} fill={muted}>
          with AI
        </text>
        <rect x={left} y={124} width={sliver} height={44} fill={accidentFill} />
        <rect x={left + sliver} y={124} width={essence} height={44} fill={essenceFill} stroke="var(--celeste)" strokeWidth={1.5} />
        <text x={left + sliver + 12} y={152} fontSize={15} fill={text}>
          what to build
        </text>
        <rect
          x={left + sliver + essence}
          y={124}
          width={accident + essence - sliver - essence}
          height={44}
          fill="none"
          stroke={faint}
          strokeWidth={1.5}
          strokeDasharray="5 5"
        />
        <text x={left + sliver + essence + 12} y={152} fontSize={15} fill={faint}>
          removed
        </text>

        {/* The floor: the essence does not shrink. */}
        <line
          x1={left + sliver + essence}
          x2={left + sliver + essence}
          y1={116}
          y2={200}
          stroke="var(--celeste)"
          strokeWidth={1.5}
        />
        <text x={left + sliver + essence} y={214} fontSize={15} fill="var(--celeste-ink)" textAnchor="middle">
          never shorter than this
        </text>
      </svg>
    </Figure>
  );
}

/**
 * Taleb's ten thousand managers: no skill, a coin flip a year, and the losers
 * leave. After five years 313 have a perfect record by chance alone.
 */
function TenThousandManagers() {
  const rows = [
    { label: "start", n: 10000 },
    { label: "year 1", n: 5000 },
    { label: "year 2", n: 2500 },
    { label: "year 3", n: 1250 },
    { label: "year 4", n: 625 },
    { label: "year 5", n: 313 },
  ];
  const left = 76;
  const full = 470;
  const rowH = 34;
  const top = 12;
  const survivorFill = "color-mix(in srgb, var(--celeste) 28%, var(--bg))";

  return (
    <Figure caption="Every manager is a fair coin: a 50 percent chance of a good year, and one bad year ends a career. After five years, 313 of 10,000 have never lost money. None of them has any skill.">
      <svg
        viewBox={`0 0 640 ${top + rows.length * rowH + 6}`}
        role="img"
        aria-labelledby="managers-title managers-desc"
        className="h-auto w-full overflow-visible"
        style={{ fontFamily: "inherit" }}
      >
        <title id="managers-title">Ten thousand managers</title>
        <desc id="managers-desc">
          Six bars that halve each year: 10,000 managers at the start, then
          5,000, 2,500, 1,250, 625 and finally 313 after five years. The last
          bar is highlighted: the managers with a perfect record, produced by
          chance alone.
        </desc>

        {rows.map((row, i) => {
          const y = top + i * rowH;
          const width = Math.max(2, (row.n / 10000) * full);
          const last = i === rows.length - 1;
          return (
            <g key={row.label}>
              <text x={0} y={y + 18} fontSize={15} fill={muted}>
                {row.label}
              </text>
              <rect
                x={left}
                y={y + 2}
                width={width}
                height={22}
                fill={last ? survivorFill : "var(--bg-active)"}
                stroke={last ? "var(--celeste)" : "none"}
                strokeWidth={1.5}
              />
              <text
                x={left + width + 10}
                y={y + 18}
                fontSize={15}
                fill={last ? "var(--celeste-ink)" : text}
              >
                {row.n.toLocaleString("en-US")}
                {last ? " with a perfect record" : ""}
              </text>
            </g>
          );
        })}
      </svg>
    </Figure>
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
                  ? "bg-bg p-4 shadow-[inset_0_2px_0_var(--celeste)]"
                  : "bg-bg p-4"
              }
            >
              <p
                className={
                  cell.accent
                    ? "font-medium text-celeste-ink"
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
};

export function ArticleFigure({ name }: { name: string }) {
  const Figure = figures[name.trim()];
  return Figure ? <Figure /> : null;
}
