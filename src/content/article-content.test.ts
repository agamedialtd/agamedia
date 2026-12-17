import { describe, expect, it } from "vitest";
import { parseArticleContent, parseInline } from "./article-content";

describe("parseInline", () => {
  it("keeps plain text as one segment", () => {
    expect(parseInline("Plain sentence.")).toEqual([{ text: "Plain sentence.", emphasis: "none" }]);
  });

  it("reads bold and code without exposing the syntax", () => {
    expect(parseInline("A **strong** word and `code`.")).toEqual([
      { text: "A ", emphasis: "none" },
      { text: "strong", emphasis: "bold" },
      { text: " word and ", emphasis: "none" },
      { text: "code", emphasis: "code" },
      { text: ".", emphasis: "none" },
    ]);
  });
});

describe("parseArticleContent", () => {
  it("groups consecutive lines into one paragraph", () => {
    expect(parseArticleContent("One line\nand a second.")).toEqual([
      {
        type: "paragraph",
        segments: [{ text: "One line and a second.", emphasis: "none" }],
      },
    ]);
  });

  it("reads headings, bullet lists and ordered lists", () => {
    const blocks = parseArticleContent(
      "## A heading\n\nA paragraph.\n\n- first\n- second\n\n1. one\n2. two\n\n### A subheading",
    );
    expect(blocks.map((block) => block.type)).toEqual([
      "heading",
      "paragraph",
      "list",
      "list",
      "heading",
    ]);
    expect(blocks[0]).toMatchObject({ type: "heading", level: 2 });
    expect(blocks[4]).toMatchObject({ type: "heading", level: 3 });
    expect(blocks[2]).toMatchObject({ type: "list", ordered: false });
    expect(blocks[3]).toMatchObject({ type: "list", ordered: true });
  });

  it("ends a list when prose starts", () => {
    const blocks = parseArticleContent("- item\nBack to prose.");
    expect(blocks).toHaveLength(2);
    expect(blocks[0]).toMatchObject({ type: "list" });
    expect(blocks[1]).toMatchObject({ type: "paragraph" });
  });

  it("treats an unsupported heading marker as prose", () => {
    expect(parseArticleContent("# Not a heading")).toEqual([
      { type: "paragraph", segments: [{ text: "# Not a heading", emphasis: "none" }] },
    ]);
  });
});

describe("raw HTML in an article body", () => {
  const payloads = [
    "<script>alert('xss')</script>",
    "<img src=x onerror=alert(1)>",
    "<a href=\"javascript:alert(1)\">click</a>",
    "## <script>alert(1)</script>",
    "[link](javascript:alert(1))",
  ];

  it("never produces an HTML block; every payload stays text", () => {
    for (const payload of payloads) {
      const blocks = parseArticleContent(payload);
      // The union has no HTML member, and the runtime check pins the allowlist.
      expect(
        blocks.every((block) => ["heading", "paragraph", "list"].includes(block.type)),
      ).toBe(true);
      const rendered = blocks
        .flatMap((block) =>
          block.type === "list" ? block.items.flat() : block.segments,
        )
        .map((segment) => segment.text)
        .join("");
      // Heading syntax is stripped; every remaining character is the typed text.
      expect(rendered).toBe(payload.replace(/^###?\s+/, ""));
    }
  });

  it("keeps script tags inside a heading as heading text", () => {
    const blocks = parseArticleContent("## <script>alert(1)</script>");
    expect(blocks[0]).toMatchObject({
      type: "heading",
      segments: [{ text: "<script>alert(1)</script>", emphasis: "none" }],
    });
  });

  it("does not invent a link block from markdown link syntax", () => {
    const blocks = parseArticleContent("[link](javascript:alert(1))");
    expect(blocks).toEqual([
      {
        type: "paragraph",
        segments: [{ text: "[link](javascript:alert(1))", emphasis: "none" }],
      },
    ]);
  });
});
