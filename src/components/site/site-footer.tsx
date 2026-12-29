import Image from "next/image";
import Link from "next/link";
import { ContactIconLinks } from "@/components/ui/contact-icons";
import { contact, mailtoHref } from "@/lib/contact";
import { footerColumns } from "@/lib/nav";
import { site } from "@/lib/site";

/**
 * Footer, reworked 29 Dec 2026. The oversized decorative lockup is gone: the
 * mark is now 132px, sitting with the line it belongs to, and the space it used
 * to take holds the three ways to contact the company. The tagline, the second
 * invitation to start a project and the "business technology studio" label were
 * removed because the contact panel directly above the footer already says all
 * three. Navigation, contact details and the copyright line remain.
 */
export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-d-line bg-d-surface">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-12 md:px-8 md:py-14">
        <div className="grid gap-10 md:grid-cols-12 md:gap-6">
          <div className="md:col-span-4">
            <Image
              src={site.logoPath}
              alt={site.legalName}
              width={720}
              height={283}
              sizes="140px"
              className="h-auto w-[132px] select-none"
            />
            <p className="mt-4 max-w-[26ch] text-[13px] leading-relaxed text-d-muted">
              Business growth, design and technology. Websites, digital products and the systems
              behind them.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-12 gap-y-8 md:col-span-5">
            {footerColumns.map((column) => (
              <nav key={column.title} aria-label={`Footer — ${column.title}`}>
                <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
                  {column.title}
                </p>
                <ul className="mt-3 flex flex-col gap-2">
                  {column.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="text-[13px] text-d-ink underline-offset-4 transition-colors hover:text-signal hover:underline"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
              Contact
            </p>
            <ul className="mt-3 flex flex-col gap-3 text-[13px]">
              <li>
                <a
                  href={mailtoHref()}
                  className="break-all underline-offset-4 transition-colors hover:text-signal hover:underline"
                >
                  {contact.email}
                </a>
              </li>
              <li>
                <ContactIconLinks />
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-d-line pt-5 text-[11px] text-d-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.copyrightYear} {site.legalName}
          </p>
          <p>Website content is written by AGA Media.</p>
        </div>
      </div>
    </footer>
  );
}
