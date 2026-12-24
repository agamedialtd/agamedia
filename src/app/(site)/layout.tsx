import { Analytics } from "@vercel/analytics/next";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SkipLink } from "@/components/site/skip-link";
import { MotionRoot } from "@/components/motion/motion-root";
import { StructuredData } from "@/components/seo/structured-data";
import { siteSchema } from "@/lib/structured-data";
import { mainContentId } from "@/lib/nav";

/**
 * The public site chrome. Everything a visitor sees lives under this group, so
 * `/admin` can have its own shell without hiding anything with CSS.
 *
 * `MotionRoot` renders nothing: it runs the Stage 14 capability gate and is the
 * only place the motion system is allowed to load.
 *
 * The organisation and website JSON-LD sit here rather than in the root layout:
 * a private admin page should not describe the studio as its subject.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <StructuredData data={siteSchema()} />
      <SkipLink />
      <SiteHeader />
      <main
        id={mainContentId}
        tabIndex={-1}
        className="flex flex-1 flex-col bg-d-paper focus:outline-none"
      >
        {children}
      </main>
      <SiteFooter />
      <MotionRoot />
      {/* D9: Vercel Web Analytics, cookieless. Vercel serves the script and the
          beacon from this origin; elsewhere it is not rendered, so a local run
          makes no request and logs no error. */}
      {process.env.VERCEL === "1" ? <Analytics /> : null}
    </>
  );
}
