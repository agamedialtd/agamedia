import Link from "next/link";
import { serviceCategories } from "@/content/services";

/**
 * Direction D home sections: the completed-project strip, the three patterns,
 * and the four solution cards. All copy is the approved Stage 4 copy; only the
 * presentation changes.
 */

const patterns = [
  {
    name: "Visibility",
    body: "People cannot find the business, or cannot see what it is worth to them.",
    href: "/solutions/market-visibility",
  },
  {
    name: "Conversion",
    body: "Prospects arrive, look around and leave without taking the next step.",
    href: "/solutions/market-entry",
  },
  {
    name: "Operations",
    body: "Manual processes and disconnected tools make ordinary work harder than it should be.",
    href: "/solutions/business-systems",
  },
];

export function HomePattern() {
  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 pt-4 pb-16 md:px-8 md:pb-24">
      <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
        The pattern
      </p>
      <h2 data-reveal="" className="mx-auto mt-4 max-w-[20ch] text-center text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.05] font-medium tracking-[-0.03em] text-balance">
        Growth creates new demands. The infrastructure should keep up.
      </h2>

      <div data-reveal-group="" className="mt-10 grid gap-4 md:grid-cols-3">
        {patterns.map((pattern, index) => (
          <Link
            key={pattern.name}
            data-reveal=""
            href={pattern.href}
            className="group rounded-2xl border border-d-line bg-d-surface p-6 transition-[transform,border-color,box-shadow] duration-200 ease-brand hover:-translate-y-1 hover:border-signal/40 hover:shadow-[0_10px_30px_rgba(16,17,20,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] tracking-[0.16em] text-d-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span aria-hidden className="text-[13px] text-signal transition-transform group-hover:translate-x-0.5">
                â†’
              </span>
            </div>
            <h3 className="mt-6 text-[20px] font-medium tracking-[-0.01em]">{pattern.name}</h3>
            <p className="mt-2 max-w-[38ch] text-[14px] leading-relaxed text-d-muted">{pattern.body}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HomeSolutions() {
  return (
    <section className="bg-d-wash">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <p className="text-center font-mono text-[10px] tracking-[0.2em] text-d-muted uppercase">
          Solutions
        </p>
        <h2 data-reveal="" className="mx-auto mt-4 max-w-[22ch] text-center text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.05] font-medium tracking-[-0.03em] text-balance">
          Four categories of work. One question behind them.
        </h2>
        <p className="mx-auto mt-4 max-w-[52ch] text-center text-[15px] leading-relaxed text-d-muted">
          The category follows the problem, not the other way round.
        </p>

        <div data-reveal-group="" className="mt-10 grid gap-4 sm:grid-cols-2">
          {serviceCategories.map((category, index) => (
            <Link
              key={category.id}
              href={`/solutions/${category.id}`}
              data-reveal=""
              className="group flex flex-col justify-between gap-8 rounded-2xl border border-d-line bg-d-surface p-6 transition-[transform,border-color,box-shadow] duration-200 ease-brand hover:-translate-y-1 hover:border-signal/40 hover:shadow-[0_10px_30px_rgba(16,17,20,0.08)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 md:p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-d-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span aria-hidden className="text-[13px] text-signal transition-transform group-hover:translate-x-0.5">
                    â†’
                  </span>
                </div>
                <h3 className="mt-6 text-[22px] font-medium tracking-[-0.015em]">{category.name}</h3>
                <p className="mt-2 max-w-[46ch] text-[14px] leading-relaxed text-d-muted">
                  {category.purpose}
                </p>
              </div>
              <p className="font-mono text-[10px] tracking-[0.14em] text-d-muted uppercase">
                {category.services.length} services
              </p>
            </Link>
          ))}
        </div>

        <p className="mt-8 text-center">
          <Link href="/solutions" className="rounded-full border border-d-line bg-white px-5 py-2.5 text-[12px] font-medium">
            Explore solutions <span aria-hidden>â†’</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
