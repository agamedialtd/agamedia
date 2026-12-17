/**
 * Restricted markdown-lite (DECISIONS D11). The allowlist is deliberately
 * small: `##` and `###` headings, `-` bullet lists, `1.` ordered lists,
 * paragraphs, `**bold**` and `code`. There is no raw HTML branch, no link
 * syntax and no inline component injection; every string reaches React as text,
 * so a `<script>` tag in an article body renders as the characters typed.
 */

export type InlineSegment = {
  text: string;
  emphasis: "none" | "bold" | "code";
};

export type ArticleBlock =
  | { type: "heading"; level: 2 | 3; segments: InlineSegment[] }
  | { type: "paragraph"; segments: InlineSegment[] }
  | { type: "list"; ordered: boolean; items: InlineSegment[][] };

const inlinePattern = /(\*\*[^*]+\*\*|`[^`]+`)/g;

export function parseInline(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(inlinePattern)) {
    const token = match[0];
    const index = match.index ?? 0;
    if (index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, index), emphasis: "none" });
    }
    if (token.startsWith("**")) {
      segments.push({ text: token.slice(2, -2), emphasis: "bold" });
    } else {
      segments.push({ text: token.slice(1, -1), emphasis: "code" });
    }
    lastIndex = index + token.length;
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), emphasis: "none" });
  }

  return segments;
}

export function parseArticleContent(content: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  let paragraph: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    blocks.push({ type: "paragraph", segments: parseInline(paragraph.join(" ")) });
    paragraph = [];
  };

  const flushList = () => {
    if (!list) return;
    blocks.push({
      type: "list",
      ordered: list.ordered,
      items: list.items.map((item) => parseInline(item)),
    });
    list = null;
  };

  const flushAll = () => {
    flushParagraph();
    flushList();
  };

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (line.length === 0) {
      flushAll();
      continue;
    }

    const heading = /^(##|###)\s+(.+)$/.exec(line);
    if (heading) {
      flushAll();
      blocks.push({
        type: "heading",
        level: heading[1] === "###" ? 3 : 2,
        segments: parseInline(heading[2]),
      });
      continue;
    }

    const bullet = /^-\s+(.+)$/.exec(line);
    const numbered = /^\d+\.\s+(.+)$/.exec(line);
    if (bullet || numbered) {
      flushParagraph();
      const ordered = numbered !== null;
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push((bullet ?? numbered)?.[1] ?? "");
      continue;
    }

    // Any other line is prose, including anything that looks like HTML.
    flushList();
    paragraph.push(line);
  }

  flushAll();
  return blocks;
}
