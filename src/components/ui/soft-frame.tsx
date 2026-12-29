import Image from "next/image";
import { AutoVideo } from "@/components/media/auto-video";
import { FrameLight } from "@/components/ui/frame-light";
import { cn } from "@/lib/cn";
import type { PublishedProjectMedia } from "@/content/visibility";

const ratios = {
  "16/9": "aspect-[16/9]",
  "4/3": "aspect-[4/3]",
  "1/1": "aspect-square",
} as const;

/** `natural` keeps a phone screenshot at its own shape instead of cropping it. */
type FrameRatio = keyof typeof ratios | "natural";

/**
 * Direction D soft frame (DESIGN_DIRECTION_V2 section 3): a sand shell with a
 * 20px inner clip holding one real screenshot, metadata and title over it.
 *
 * A frame never ships empty (section 4, rule 3). With no published media it
 * renders a labelled skeleton — no stock photo, no generated mockup — so the
 * absence is stated rather than dressed up.
 *
 * A video cover autoplays muted on loop once it is in view, with no player
 * controls, and falls back to its poster still for reduced-motion and data-saver
 * visitors (D114). `playable` marks the frame as the page's own media rather
 * than a listing thumbnail; it no longer changes playback.
 */
export function SoftFrame({
  media,
  meta,
  title,
  label = "Screenshot pending",
  ratio = "16/9",
  sizes = "100vw",
  eager = false,
  playable = false,
  className,
}: {
  media?: PublishedProjectMedia | null;
  meta?: string | null;
  title?: string | null;
  label?: string;
  ratio?: FrameRatio;
  sizes?: string;
  eager?: boolean;
  playable?: boolean;
  className?: string;
}) {
  const isVideo = media?.mediaType === "video";
  const still = isVideo ? media?.posterPath ?? null : media?.filePath ?? null;
  const showPlayer = isVideo && playable && media !== null && media !== undefined;
  const natural = ratio === "natural";

  return (
    <div
      className={cn(
        "group/frame rounded-[28px] border border-d-line bg-d-sand p-2.5 transition-[border-color,box-shadow] duration-200 ease-brand md:p-3",
        "hover:border-d-ink/20 hover:shadow-[0_18px_40px_rgba(16,17,20,0.10)]",
        className,
      )}
    >
      <div
        className={cn(
          "relative isolate overflow-hidden rounded-[20px]",
          natural ? null : ratios[ratio],
          still ? "bg-d-ink" : "border border-d-line bg-white",
        )}
        style={
          natural && media?.width && media.height
            ? { aspectRatio: `${media.width} / ${media.height}` }
            : undefined
        }
      >
        {isVideo && media ? (
          <AutoVideo
            media={media}
            sizes={sizes}
            intent={!playable}
            className={cn(
              "absolute inset-0 h-full w-full object-cover",
              !playable && "pointer-events-none",
            )}
          />
        ) : still && media ? (
          <Image
            src={still}
            alt={media.altText}
            width={media.width}
            height={media.height}
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-brand group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div aria-hidden className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full border border-d-line bg-white px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-d-muted uppercase">
              {label}
            </span>
          </div>
        )}

        {isVideo && !showPlayer ? (
          <span className="absolute top-4 right-4 rounded-full bg-d-ink/85 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-white uppercase">
            Video
          </span>
        ) : null}

        <FrameLight />

        {meta || title ? (
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 flex flex-col justify-end p-5",
              still
                ? "min-h-[38%] bg-[linear-gradient(to_top,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.72)_45%,rgba(0,0,0,0)_100%)] text-white"
                : "text-d-ink",
            )}
          >
            {meta ? (
              <p
                className={cn(
                  "truncate font-mono text-[10px] tracking-[0.16em] uppercase",
                  still ? "text-white/85" : "text-d-muted",
                )}
              >
                {meta}
              </p>
            ) : null}
            {title ? (
              <p className="mt-2 text-[22px] leading-tight font-medium tracking-[-0.01em]">{title}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
