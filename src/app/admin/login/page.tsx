import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { readAdminViewer } from "@/lib/admin/session";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

/** A signed-in admin never needs the form; a signed-in non-admin still does. */
async function AlreadySignedIn() {
  const viewer = await readAdminViewer();
  if (viewer) redirect("/admin");
  return null;
}

async function DeniedNotice({
  searchParams,
}: {
  searchParams: PageProps<"/admin/login">["searchParams"];
}) {
  const params = await searchParams;
  if (params.denied !== "1") return null;

  return (
    <p role="status" className="mt-4 rounded-sm border border-line bg-signal-wash px-4 py-3 text-small text-ink">
      This account does not have admin access. Sign in with an authorised account.
    </p>
  );
}

export default function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex min-h-dvh flex-col justify-center bg-paper-2 px-5 py-12 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <p className="font-mono text-label uppercase text-muted">AGA Media · private area</p>
        <h1 className="mt-4 text-h2">Sign in.</h1>
        <p className="mt-3 text-body text-muted">
          Authorised personnel only. Sessions end after eight hours.
        </p>

        <div className="mt-8 rounded-md border border-line bg-paper p-6">
          <LoginForm />
        </div>

        <Suspense fallback={null}>
          <DeniedNotice searchParams={searchParams} />
        </Suspense>

        <Suspense fallback={null}>
          <AlreadySignedIn />
        </Suspense>

        <p className="mt-8 text-small text-muted">
          <Link href="/" className="underline underline-offset-4 hover:text-ink">
            Back to the site
          </Link>
        </p>
      </div>
    </main>
  );
}
