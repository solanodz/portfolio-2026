import type { ProjectDetailBlock } from "../data";

export function ProjectDetail({
  detail,
}: {
  detail: string | ProjectDetailBlock[];
}) {
  if (typeof detail === "string") {
    return <p className="leading-[1.65] text-muted">{detail}</p>;
  }

  return (
    <div className="space-y-3 leading-[1.65] text-muted">
      {detail.map((block, index) => {
        switch (block.type) {
          case "p":
            return <p key={index}>{block.text}</p>;
          case "ul":
            return (
              <ul
                key={index}
                className="list-disc space-y-1.5 pl-5 marker:text-muted"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol
                key={index}
                className="list-decimal space-y-1.5 pl-5 marker:text-muted"
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ol>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
