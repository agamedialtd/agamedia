import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SkipLink } from "@/components/site/skip-link";
import { Container } from "@/components/ui/container";
import { mainContentId } from "@/lib/nav";

/**
 * The global 404 sits above the route groups, so it carries the public chrome
 * itself. It uses the design tokens rather than a second colour system.
 */
export default function NotFound() {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main
        id={mainContentId}
        tabIndex={-1}
        className="flex flex-1 flex-col justify-center focus:outline-none"
      >
        <Container className="py-20 lg:py-32">
          <p className="font-mono text-label uppercase text-muted">404</p>
          <h1 className="mt-6 max-w-2xl text-h1 text-balance">That page does not exist.</h1>
          <p className="mt-6 max-w-md text-body text-muted">
            The link may be out of date, or the page may not be published yet.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex min-h-11 items-center text-small font-medium text-ink underline underline-offset-4"
          >
            Return to the homepage
          </Link>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
