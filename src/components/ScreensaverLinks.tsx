import Link from "next/link";
import ToolCard from "@/components/ToolCard";
import { SCREENSAVER_EFFECTS } from "@/lib/screensavers";
import { getTool } from "@/lib/tools";
import { getGuide } from "@/lib/guides";

// Links shared by the screensaver hub (/screensaver/) and the effect pages
// (/screensaver/<effect>/). English only, like the pages themselves.

/** The effect pages as thumbnail rows; `current` leaves the page's own effect out. */
export function ScreensaverEffectList({
  heading,
  intro,
  current,
}: {
  heading: string;
  intro: string;
  current?: string;
}) {
  const effects = SCREENSAVER_EFFECTS.filter((e) => e.slug !== current);
  return (
    <section>
      <h2 className="mb-2 text-[1.375rem] font-semibold tracking-tight">{heading}</h2>
      <p className="mb-2 text-sm text-foreground/60">{intro}</p>
      {/* Two columns at most: this sits in the main column, beside the sidebar. */}
      <div className="grid gap-x-8 sm:grid-cols-2">
        {effects.map((e) => (
          <ToolCard
            key={e.slug}
            tool={{ slug: e.slug, name: e.name, tagline: e.tagline }}
            link={`/screensaver/${e.slug}`}
            image={`/previews/screensaver/${e.slug}.png`}
          />
        ))}
      </div>
      {current && (
        <p className="mt-4">
          <Link href="/screensaver" className="font-medium text-accent-soft hover:underline">
            All six on one page, switched with ← / → →
          </Link>
        </p>
      )}
    </section>
  );
}

// Screensaver visitors are the site's biggest search audience and never see a test
// otherwise. These three suit a screen that's about to sit idle: burn-in (the reason
// screensavers exist), dead pixels and backlight bleed (both easiest to spot on black).
const CHECKS = ["burn-in-test", "dead-pixel-test", "backlight-bleed-test"];
const GUIDE = "do-you-still-need-a-screensaver";

/** Sidebar panel pointing screensaver visitors at the screen tests. */
export function CheckYourScreen() {
  const guide = getGuide(GUIDE);
  return (
    <section className="panel px-5 pt-4">
      <h2 className="eyebrow pb-1">Check your screen</h2>
      <p className="pb-1 text-sm leading-relaxed text-foreground/70">
        These run the same way, full-screen in this tab, and take a minute or two each.
      </p>
      <div className="[&>a:last-child]:border-b-0">
        {CHECKS.map((slug) => {
          const tool = getTool(slug)!;
          return <ToolCard key={slug} tool={tool} compact />;
        })}
      </div>
      {guide && (
        <p className="border-t border-border py-3 text-sm">
          <Link href={`/blog/${guide.slug}`} className="font-medium text-accent-soft hover:underline">
            {guide.title} →
          </Link>
        </p>
      )}
    </section>
  );
}
