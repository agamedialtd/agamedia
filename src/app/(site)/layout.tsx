import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SkipLink } from "@/components/site/skip-link";
import { MotionRoot } from "@/components/motion/motion-root";
import { mainContentId } from "@/lib/nav";

/**
 * The public site chrome. Everything a visitor sees lives under this group, so
 * `/admin` can have its own shell without hiding anything with CSS.
 *
 * `MotionRoot` renders nothing: it runs the Stage 14 capability gate and is the
 * only place the motion system is allowed to load.
 */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SkipLink />
      <SiteHeader />
      <main id={mainContentId} tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
        {children}
      </main>
      <SiteFooter />
      <MotionRoot />
    </>
  );
}
