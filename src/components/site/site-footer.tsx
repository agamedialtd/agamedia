import Image from "next/image";
import Link from "next/link";
import { footerColumns } from "@/lib/nav";
import { site } from "@/lib/site";

/**
 * Direction D footer: a CTA line, the link columns, then the lockup (D18) as a
 * decorative sign-off — hidden from assistive technology and never a link.
 * `data-wordmark` is the 8 percent parallax target for the motion system;
 * without it the lockup simply sits still.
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
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 text-[12px] font-medium text-white transition-colors hover:bg-signal-ink"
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
        <div data-wordmark="" className="px-5 pb-10 md:px-8">
          <Image
            src={site.logoPath}
            alt=""
            width={720}
            height={283}
            sizes="(max-width: 768px) 70vw, 420px"
            data-footer-rise=""
            className="mx-auto h-auto w-full max-w-[420px] select-none"
          />
        </div>
      </div>
    </footer>
  );
}
