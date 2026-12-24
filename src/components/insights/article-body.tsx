import type { ArticleBlock, InlineSegment } from "@/content/article-content";

function Inline({ segments }: { segments: InlineSegment[] }) {
  return segments.map((segment, index) => {
    if (segment.emphasis === "bold") {
      return <strong key={index} className="font-semibold">{segment.text}</strong>;
    }
    if (segment.emphasis === "code") {
      return (
        <code
          key={index}
          className="rounded-xs border border-d-line bg-white px-1.5 py-0.5 font-mono text-[13px]"
        >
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
            <h2
              key={index}
              className="mt-10 text-[clamp(1.4rem,2.4vw,1.8rem)] leading-[1.15] font-medium tracking-[-0.02em] text-balance"
            >
              <Inline segments={block.segments} />
            </h2>
          ) : (
            <h3 key={index} className="mt-6 text-[16px] leading-snug font-medium">
              <Inline segments={block.segments} />
            </h3>
          );
        }

        if (block.type === "list") {
          const items = block.items.map((item, itemIndex) => (
            <li key={itemIndex} className="text-[16px] leading-relaxed text-d-muted">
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
          <p key={index} className="max-w-[68ch] text-[16px] leading-relaxed text-d-muted">
            <Inline segments={block.segments} />
          </p>
        );
      })}
    </div>
  );
}
