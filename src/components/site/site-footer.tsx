import Link from "next/link";
import { Container } from "@/components/ui/container";
import { FooterWordmark, WordmarkLink } from "@/components/site/wordmark";
import { footerColumns } from "@/lib/nav";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-line bg-paper-2">
      <Container className="py-14 lg:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-8">
          <div className="max-w-xs">
            <WordmarkLink />
            <p className="mt-4 text-small text-muted">{site.tagline}</p>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={`Footer — ${column.title}`}>
              <p className="font-mono text-label uppercase text-muted">{column.title}</p>
              <ul className="mt-3">
                {column.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 items-center text-small text-ink underline-offset-4 hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Container>

      <Container className="flex flex-col gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-small text-muted">
          © {site.copyrightYear} {site.legalName}. All rights reserved.
        </p>
      </Container>

      <FooterWordmark />
    </footer>
  );
}
