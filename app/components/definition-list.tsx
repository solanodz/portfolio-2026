/** Label on the left, values on the right; stacks on narrow screens. */
export function DefinitionList({
  items,
}: {
  items: { term: string; detail: string }[];
}) {
  return (
    <dl className="grid grid-cols-1 gap-y-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-x-6 sm:gap-y-3">
      {items.map((item) => (
        <div key={item.term} className="contents">
          <dt className="text-text">{item.term}</dt>
          <dd className="-mt-3 leading-[1.65] text-muted sm:mt-0">
            {item.detail}
          </dd>
        </div>
      ))}
    </dl>
  );
}
