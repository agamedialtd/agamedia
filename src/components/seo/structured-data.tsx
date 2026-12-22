/**
 * Renders one JSON-LD object. `JSON.stringify` cannot emit a closing tag, and
 * `<` is escaped so a future quoted value can never break out of the script.
 */
export function StructuredData({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
