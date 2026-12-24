import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/site/wordmark";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/session";
import { signOutAction } from "@/app/admin/actions";

export const metadata = {
  robots: { index: false, follow: false },
};

/**
 * The gate. Nothing inside `AdminChrome` — including `children` — renders until
 * `requireAdmin()` has resolved, so an unauthenticated request never receives
 * admin markup or admin data (D83). The `Suspense` boundary is what
 * `cacheComponents` requires for a session read; the proxy in front of it only
 * saves the round trip.
 */
async function AdminChrome({ children }: { children: ReactNode }) {
  const viewer = await requireAdmin();

  return (
    <>
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2 focus:text-small focus:text-paper"
      >
        Skip to admin content
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-2 px-5 py-2 sm:px-6 xl:px-8">
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center gap-2 text-ink"
            aria-label="AGA Media admin — dashboard"
          >
            <Logo height={20} />
            <span className="font-mono text-label uppercase text-muted">Admin</span>
          </Link>

          <AdminNav />

          <div className="ml-auto flex items-center gap-3">
            <p className="hidden text-small text-muted sm:block">{viewer.name}</p>
            <form action={signOutAction}>
              <Button type="submit" variant="secondary">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main
        id="admin-main"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-8 focus:outline-none sm:px-6 lg:py-12 xl:px-8"
      >
        {children}
      </main>

      <footer className="border-t border-line bg-paper">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-6 xl:px-8">
          <p className="font-mono text-label uppercase text-muted">Private area</p>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-small text-muted underline underline-offset-4 hover:text-ink"
          >
            View the site
          </Link>
        </div>
      </footer>
    </>
  );
}

/** A hairline skeleton: the shell appears immediately, without inventing data. */
function AdminChromeFallback() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-[1280px] px-5 py-8 sm:px-6 xl:px-8">
      <div className="h-11 w-40 rounded-sm bg-paper" />
      <div className="mt-8 h-px w-full bg-line" />
      <div className="mt-8 h-px w-2/3 bg-line" />
    </div>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper-2">
      <Suspense fallback={<AdminChromeFallback />}>
        <AdminChrome>{children}</AdminChrome>
      </Suspense>
    </div>
  );
}
