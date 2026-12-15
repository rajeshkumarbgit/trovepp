import CtaStrip from '../components/CtaStrip';
import PhotoBanner from '../components/PhotoBanner';
import type { HomeContent } from '../types/content';

export default function Home({ home }: { home: HomeContent }) {
  return (
    // pt-20: the hero starts below the fixed header, so none of it is covered
    <section id="home" aria-labelledby="home-title" className="bg-white pt-20">
      {/* The headline sits on the photo's own dark-green wall */}
      <PhotoBanner hero={home.hero} id="home-title" variant={home.hero.variant} wallColour="bg-[#1d2e27]" />

      {/* Who we are: the two divisions */}
      <div className="container-site py-20 sm:py-24">
        <div className="grid gap-8 lg:grid-cols-12">
          <p className="eyebrow-rule lg:col-span-4" data-reveal>
            {home.eyebrow}
          </p>
          <div className="lg:col-span-8">
            <h2 className="font-display text-2xl font-semibold leading-tight tracking-tight text-brand-green sm:text-4xl" data-reveal="mask">
              {home.introTitle}
            </h2>
            <p className="mt-5 font-serif text-xl leading-snug text-ink sm:text-2xl" data-reveal>
              {home.intro}
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2">
          {home.divisions.map((d, i) => (
            <a
              key={d.target}
              href={d.target}
              data-reveal
              data-d={Math.min(i, 11)}
              className="group relative flex flex-col overflow-hidden bg-brand-cream p-8 sm:p-10"
            >
              {/* Green fill rises from the bottom edge on hover */}
              <span
                aria-hidden="true"
                className="absolute inset-0 origin-bottom scale-y-0 bg-brand-green transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)] group-hover:scale-y-100"
              />
              <span className="relative flex items-center justify-between gap-6">
                <span className="font-display text-4xl font-semibold tracking-tight text-brand-green transition-colors duration-500 group-hover:text-white sm:text-5xl">
                  {d.label}
                </span>
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-brand-green/30 text-xl text-brand-green transition-all duration-500 group-hover:-rotate-45 group-hover:border-brand-sand group-hover:bg-brand-sand group-hover:text-brand-night">
                  <span aria-hidden="true">→</span>
                </span>
              </span>
              <span className="relative mt-6 block font-display text-xl font-semibold leading-snug text-ink transition-colors duration-500 group-hover:text-white">
                {d.summary}
              </span>
              <span className="relative mt-3 block font-serif text-lg leading-relaxed text-muted transition-colors duration-500 group-hover:text-white/85">
                {d.copy}
              </span>
              <span className="relative mt-auto flex flex-wrap gap-2 pt-8">
                {d.items.map((item, j) => (
                  <span
                    key={item}
                    className="rounded-md border border-brand-green/20 px-3.5 py-1.5 text-xs text-brand-green transition-all duration-500 [transition-delay:calc(var(--d,0)*60ms)] group-hover:border-white/30 group-hover:text-white"
                    data-d={j}
                  >
                    {item}
                  </span>
                ))}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Closing invitation: leads to the enquiry form on the Reach Us page */}
      <div className="container-site pb-20 sm:pb-28">
        <CtaStrip cta={home.closing} />
      </div>
    </section>
  );
}
