import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getTool } from "@/lib/tools";
import { getScreensaverEffect, SCREENSAVER_EFFECTS, type ScreensaverEffect } from "@/lib/screensavers";
import { pageMetadata, faqJsonLd, howToJsonLd, breadcrumbJsonLd, webAppJsonLd } from "@/lib/seo";
import ScreensaverTool from "@/components/tools/ScreensaverTool";
import { ScreensaverEffectList, CheckYourScreen } from "@/components/ScreensaverLinks";
import { getSite } from "@/i18n";

// One screensaver effect on its own page: /screensaver/<effect>/ (route in
// src/app/(en)/screensaver/[effect]/page.tsx). English only, indexed, no ads. The page
// runs the hub's ScreensaverTool opened on its effect; ← / → still reach the others.

type Params = { params: Promise<{ effect: string }> };

export const screensaverRoute = {
  generateStaticParams: () => SCREENSAVER_EFFECTS.map((e) => ({ effect: e.slug })),

  async generateMetadata({ params }: Params): Promise<Metadata> {
    const effect = getScreensaverEffect((await params).effect);
    if (!effect) return {};
    return pageMetadata({
      title: effect.title,
      description: effect.description,
      path: `/screensaver/${effect.slug}`,
      keywords: effect.keywords,
      images: [`/og/screensaver/${effect.slug}.png`],
    });
  },

  async Page({ params }: Params) {
    const effect = getScreensaverEffect((await params).effect);
    if (!effect) notFound();
    return <ScreensaverPage effect={effect} />;
  },
};

function ScreensaverPage({ effect }: { effect: ScreensaverEffect }) {
  const hub = getTool("screensaver")!;
  const site = getSite("en");
  const t = site.toolPage;
  const path = `/screensaver/${effect.slug}`;

  return (
    <article className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd(effect.title, effect.howTo)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(effect.faq)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: site.common.home, path: "/" },
              { name: site.common.tools, path: "/tools" },
              { name: hub.name, path: "/screensaver" },
              { name: effect.name, path },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            webAppJsonLd({
              name: effect.title,
              description: effect.description,
              path,
              category: "EntertainmentApplication",
              image: `/og/screensaver/${effect.slug}.png`,
            }),
          ),
        }}
      />

      <nav className="mb-5 text-[13px] text-foreground/50">
        <Link href="/" className="hover:text-foreground">
          {site.common.home}
        </Link>{" "}
        /{" "}
        <Link href="/tools" className="hover:text-foreground">
          {site.common.tools}
        </Link>{" "}
        /{" "}
        <Link href="/screensaver" className="hover:text-foreground">
          {hub.name}
        </Link>{" "}
        / <span className="text-foreground/75">{effect.name}</span>
      </nav>

      <header className="mb-6">
        <div className="eyebrow">{hub.name}</div>
        <h1 className="mt-2 text-[clamp(1.625rem,8.5vw,1.875rem)] leading-[1.2] font-bold tracking-tight wrap-break-word sm:text-[2.5rem] sm:leading-tight">
          {effect.title}
        </h1>
        <p className="mt-2 text-lg text-foreground/65">{effect.tagline}</p>
      </header>

      {/* The launcher's label and aria-label name this effect, not the hub. */}
      <ScreensaverTool tool={{ ...hub, name: effect.name }} initialFrame={effect.frame} />

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-12">
          <section>
            <h2 className="mb-4 text-[1.375rem] font-semibold tracking-tight">{t.howTo}</h2>
            <ol className="border-b border-border">
              {effect.howTo.map((step, i) => (
                <li key={i} className="grid grid-cols-[2rem_1fr] gap-2 border-t border-border py-3.5 text-foreground/85">
                  <span aria-hidden className="eyebrow leading-6!">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="mb-4 text-[1.375rem] font-semibold tracking-tight">
              About the {effect.name} screensaver
            </h2>
            <div className="space-y-4 leading-relaxed text-foreground/80">
              {effect.about.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {effect.sources && (
              <p className="mt-5 text-sm text-foreground/55">
                Sources:{" "}
                {effect.sources.map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && " · "}
                    <a href={s.url} rel="noopener" className="underline hover:text-foreground">
                      {s.label}
                    </a>
                  </span>
                ))}
              </p>
            )}
          </section>

          <ScreensaverEffectList
            heading="More screensavers"
            intro="Every effect runs in the same player: the arrows switch between them once it's going."
            current={effect.slug}
          />
        </div>

        <aside className="space-y-4">
          <section className="panel px-5 pb-2 pt-4">
            <h2 className="eyebrow pb-1">{t.faq}</h2>
            <div className="divide-y divide-border">
              {effect.faq.map((f, i) => (
                <details key={i} className="group py-3">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="text-foreground/40 transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/70">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <CheckYourScreen />
        </aside>
      </div>
    </article>
  );
}
