import { resolveClients, type Client } from "@/content/clients";

/**
 * The client strip (reworked 29 Dec 2026).
 *
 * White, with a hairline above and below that fades out at both ends, and the
 * "Trusted by — industry giants" label sitting on the top rule with its own
 * solid background, as in the reference. Each mark sits in a cell sized so that
 * exactly five are in view on desktop (2.6 on a phone), which is why the marks
 * read as logos now rather than as a line of small print.
 *
 * The track is two identical groups wide, so translating it by half its own
 * width lands exactly on the start of the second group: the loop has no seam.
 * Hover and keyboard focus pause it (CSS only, no listener), and reduced motion
 * turns it into a plain horizontally scrollable strip with the same content.
 *
 * Duration is proportional to the number of marks — six seconds each — so the
 * strip keeps one pace as clients are added rather than speeding up.
 */
function ClientMark({ client }: { client: Client }) {
  if (client.logoPath) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element -- supplied client mark, served as-is */
      <img
        src={client.logoPath}
        alt={client.name}
        height={44}
        loading="lazy"
        decoding="async"
        className="h-9 w-auto max-w-[82%] object-contain md:h-11"
      />
    );
  }

  return (
    <span className="text-[15px] font-medium tracking-[-0.01em] whitespace-nowrap text-d-ink/70 md:text-[17px]">
      {client.name}
    </span>
  );
}

function Group({ clients, hidden }: { clients: Client[]; hidden: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {clients.map((client) => (
        <li
          key={client.key}
          className="marquee-cell flex h-14 shrink-0 items-center justify-center px-3 md:h-16"
        >
          <ClientMark client={client} />
        </li>
      ))}
    </ul>
  );
}

const hairline =
  "pointer-events-none absolute inset-x-0 h-px bg-[linear-gradient(90deg,transparent_0%,rgba(16,17,20,0.16)_14%,rgba(16,17,20,0.16)_86%,transparent_100%)]";

export function ClientMarquee() {
  const clients = resolveClients();
  if (clients.length === 0) return null;

  return (
    <section aria-labelledby="clients-heading" className="relative bg-white">
      <div aria-hidden className={`${hairline} top-0`} />
      <div aria-hidden className={`${hairline} bottom-0`} />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 pt-11 pb-10 md:px-8 md:pt-12 md:pb-11">
        <h2
          id="clients-heading"
          className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 font-mono text-[10px] tracking-[0.22em] whitespace-nowrap uppercase"
        >
          <span className="bg-d-wash px-1.5 py-[0.2em] text-d-ink">Trusted by</span>{" "}
          <span className="text-d-muted">industry giants</span>
        </h2>

        <div
          data-marquee=""
          className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]"
        >
          <div className="marquee-track" style={{ animationDuration: `${clients.length * 6}s` }}>
            <Group clients={clients} hidden={false} />
            <Group clients={clients} hidden />
          </div>
        </div>
      </div>
    </section>
  );
}
