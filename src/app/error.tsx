"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Replace with structured logging once the logger exists (stage 16).
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 py-16 sm:px-6 lg:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-500">
        Something went wrong
      </p>
      <h1 className="mt-4 max-w-2xl text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
        This page could not be loaded.
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-600">
        The problem is on our side. Try again, and if it keeps happening please get in
        touch.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex min-h-11 w-fit items-center border border-zinc-950 px-5 text-sm font-medium text-zinc-950 transition-colors hover:bg-zinc-950 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
      >
        Try again
      </button>
      {error.digest ? (
        <p className="mt-6 font-mono text-xs text-zinc-500">Reference: {error.digest}</p>
      ) : null}
    </main>
  );
}
