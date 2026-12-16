import { site } from "@/lib/site";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 py-16 sm:px-6 lg:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-500">
        Stage 1 of 17 — scaffold
      </p>
      <h1 className="mt-4 max-w-3xl text-4xl font-medium tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl">
        {site.name} — the website is being built in stages.
      </h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-600">
        This is the application scaffold. The design system arrives in stage 2 and the
        homepage in stage 4. Nothing here is final copy.
      </p>
    </main>
  );
}