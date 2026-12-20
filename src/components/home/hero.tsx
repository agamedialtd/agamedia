import { ArrowLink } from "@/components/ui/arrow-link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { HeroVisual } from "@/components/home/hero-visual";
import { site } from "@/lib/site";

/**
 * The hero is server-rendered text. The poster beside it is a static SVG: the
 * 3D layer arrives from Stage 14 and fades in over this, never replaces it. The
 * headline stays outside every client component so it remains the LCP element
 * and never animates in (D37, D97).
 */
export function Hero() {
  return (
    <section className="w-full border-b border-line pt-12 pb-14 lg:pt-24 lg:pb-24">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <p className="font-mono text-label uppercase text-muted">Business technology studio</p>
            <h1 className="mt-6 max-w-[22ch] text-display text-balance">{site.tagline}</h1>
            <p className="mt-6 max-w-[46ch] text-body-lg text-muted">{site.description}</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <ButtonLink href="/start-a-project" size="lg" className="w-full sm:w-auto">
                Start a project
              </ButtonLink>
              <ArrowLink href="/work" className="justify-center sm:justify-start">
                Explore our work
              </ArrowLink>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[420px] lg:mx-0 lg:max-w-none">
            <HeroVisual />
          </div>
        </div>
      </Container>
    </section>
  );
}
