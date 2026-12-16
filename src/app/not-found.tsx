import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 py-16 sm:px-6 lg:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-500">404</p>
      <h1 className="mt-4 max-w-2xl text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
        That page does not exist.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-600">
        The link may be out of date, or the page may not be published yet.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center text-sm font-medium text-zinc-950 underline underline-offset-4"
      >
        Return to the homepage
      </Link>
    </main>
  );
}