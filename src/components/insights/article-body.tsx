import type { ArticleBlock, InlineSegment } from "@/content/article-content";

function Inline({ segments }: { segments: InlineSegment[] }) {
  return segments.map((segment, index) => {
    if (segment.emphasis === "bold") {
      return <strong key={index} className="font-semibold">{segment.text}</strong>;
    }
    if (segment.emphasis === "code") {
      return (
        <code key={index} className="rounded-xs border border-line bg-paper-2 px-1.5 py-0.5 font-mono text-small">
          {segment.text}
        </code>
      );
    }
    return segment.text;
  });
}

/**
 * Renders the allowlisted blocks from `parseArticleContent`. Every string is
 * React text: there is no dangerouslySetInnerHTML and no HTML block type.
 */
export function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="mt-8 flex flex-col gap-5">
      {blocks.map((block, index) => {
        if (block.type === "heading") {
          return block.level === 2 ? (
            <h2 key={index} className="mt-8 text-h3">
              <Inline segments={block.segments} />
            </h2>
          ) : (
            <h3 key={index} className="mt-6 text-body font-medium">
              <Inline segments={block.segments} />
            </h3>
          );
        }

        if (block.type === "list") {
          const items = block.items.map((item, itemIndex) => (
            <li key={itemIndex} className="text-body-lg text-muted">
              <Inline segments={item} />
            </li>
          ));

          return block.ordered ? (
            <ol key={index} className="flex flex-col gap-2">
              {items}
            </ol>
          ) : (
            <ul key={index} className="flex flex-col gap-2">
              {items}
            </ul>
          );
        }

        return (
          <p key={index} className="max-w-2xl text-body-lg text-muted">
            <Inline segments={block.segments} />
          </p>
        );
      })}
    </div>
  );
}
