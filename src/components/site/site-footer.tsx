import Link from "next/link";
import { footerColumns } from "@/lib/nav";
import { site } from "@/lib/site";

/**
 * Direction D footer: a CTA line, the link columns, then the cropped wordmark
 * bleeding off both edges. The wordmark is decorative and hidden from
 * assistive technology.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto w-full bg-d-paper text-d-ink">
      <div className="mx-auto w-full max-w-[1280px] px-5 pt-14 md:px-8">
        <div className="flex flex-col gap-10 border-t border-d-line pt-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-[32ch]">
            <p className="text-[20px] font-medium tracking-[-0.01em]">
              {site.tagline}
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-d-muted">
              Tell us what the business is trying to do. We will tell you how we would approach it.
            </p>
            <Link
              href="/start-a-project"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-d-ink px-5 py-2.5 text-[12px] font-medium text-white"
            >
              Start a project <span aria-hidden>→</span>
            </Link>
          </div>

          <div className="flex flex-wrap gap-x-14 gap-y-8">
            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={`Footer — ${column.title}`}>
                <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                  {column.title}
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {column.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="text-[13px] text-d-ink underline-offset-4 hover:underline">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-d-line py-6 text-[11px] text-d-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.copyrightYear} {site.legalName}. All rights reserved.
          </p>
          <p className="font-mono tracking-[0.14em] uppercase">Business technology studio</p>
        </div>
      </div>

      <div aria-hidden className="overflow-hidden">
        <p className="-mb-[3.5vw] text-center text-[21vw] leading-[0.72] font-semibold tracking-[-0.06em] whitespace-nowrap text-d-ink select-none">
          AGAMEDIA
        </p>
      </div>
    </footer>
  );
}
