import CtaStrip from '../components/CtaStrip';
import HeroCarousel from '../components/HeroCarousel';
import type { HomeContent } from '../types/content';

type IconName = HomeContent['points']['items'][number]['icon'];

/** Simple line icons for the selling-point cards (24px grid, currentColor). */
function Icon({ name }: { name: IconName }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className: 'h-7 w-7',
    'aria-hidden': true,
  };
  switch (name) {
    case 'ownership': // clipboard with a tick: clear roles and goals
      return (
        <svg {...common}>
          <rect x="5" y="4" width="14" height="17" rx="2" />
          <path d="M9 4.5V3h6v1.5" />
          <path d="M8.5 12.5l2.2 2.2 4.8-4.8" />
        </svg>
      );
    case 'repeatable': // two arrows in a loop: repeatable practice
      return (
        <svg {...common}>
          <path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5" />
          <path d="M20 4v4.5h-4.5" />
          <path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5" />
          <path d="M4 20v-4.5h4.5" />
        </svg>
      );
    case 'leaders': // person with a rising arrow: next line of leaders
      return (
        <svg {...common}>
          <circle cx="9" cy="7" r="3" />
          <path d="M3.5 20v-1.5A4.5 4.5 0 0 1 8 14h2a4.5 4.5 0 0 1 4.5 4.5V20" />
          <path d="M16 11l3-3 3 3" />
          <path d="M19 8v8" />
        </svg>
      );
  }
}

export default function Home({ home }: { home: HomeContent }) {
  const { hero, points, approach } = home;
  return (
    // pt-20: the hero starts below the fixed header, so none of it is covered
    <section id="home" aria-labelledby="home-title" className="bg-white pt-20">
      {/* Banner carousel: photos with HTML headlines (never cropped), on a timer and swipeable */}
      <HeroCarousel slides={hero.slides} interval={hero.interval} id="home-title" />

      {/* Key selling points */}
      <div className="container-site pt-16 sm:pt-24">
        <h2 className="display-lg max-w-3xl text-brand-green" data-reveal="mask">
          {points.title}
        </h2>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {points.items.map((item, i) => (
            <article
              key={item.title}
              data-reveal
              data-d={i}
              className="group relative flex flex-col overflow-hidden bg-brand-cream p-7 sm:p-8 lg:p-9"
            >
              {/* Green fill rises from the bottom on hover or keyboard focus */}
              <span
                aria-hidden="true"
                className="absolute inset-0 origin-bottom scale-y-0 bg-brand-green transition-transform duration-700 ease-[cubic-bezier(.76,0,.24,1)] group-focus-within:scale-y-100 group-hover:scale-y-100"
              />
              {/* Sand rule on the left edge, as on the green call-to-action boxes */}
              <span aria-hidden="true" className="reveal-grow-y absolute bottom-8 left-0 top-8 w-[3px] bg-brand-sand" />
              <span className="relative flex items-center justify-between">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-green text-white transition-colors duration-500 group-focus-within:bg-brand-sand group-focus-within:text-brand-night group-hover:bg-brand-sand group-hover:text-brand-night">
                  <Icon name={item.icon} />
                </span>
                <span
                  aria-hidden="true"
                  className="font-display text-sm font-semibold tracking-[0.2em] text-brand-bronze transition-colors duration-500 group-focus-within:text-brand-sand group-hover:text-brand-sand"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </span>
              <h3 className="relative mt-7 font-display text-2xl font-semibold tracking-tight text-brand-green transition-colors duration-500 group-focus-within:text-white group-hover:text-white">
                {item.title}
              </h3>
              <p className="relative mt-3 font-serif text-lg leading-relaxed text-muted transition-colors duration-500 group-focus-within:text-white/85 group-hover:text-white/85">
                {item.copy}
              </p>
              <span className="relative mt-auto block pt-8">
                <a
                  href={item.link.href}
                  className="flex items-center justify-between gap-4 border-t border-brand-green/15 pt-5 font-display text-sm font-semibold text-brand-green transition-colors duration-500 group-focus-within:border-white/25 group-focus-within:text-white group-hover:border-white/25 group-hover:text-white"
                >
                  {item.link.label}
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </a>
              </span>
            </article>
          ))}
        </div>

        {/* Approach: Assess → Align → Engage */}
        <div className="mt-16 bg-brand-mint px-5 py-7 sm:p-10 lg:p-12" data-reveal>
          <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2 min-[360px]:flex-nowrap sm:gap-x-3" aria-label="Our approach">
            {approach.steps.map((step, i) => (
              <li key={step} className="flex items-center gap-1.5 sm:gap-3">
                <span className="rounded-md bg-white px-2.5 py-1.5 font-display text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-brand-green sm:px-4 sm:py-2 sm:text-sm sm:tracking-[0.12em]">
                  {step}
                </span>
                {i < approach.steps.length - 1 && (
                  <span className="text-brand-bronze" aria-hidden="true">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-8 grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-10">
            <h2 className="display-md text-brand-green lg:col-span-6">{approach.title}</h2>
            <div className="lg:col-span-6">
              <p className="font-serif text-lg leading-relaxed text-muted">{approach.copy}</p>
              <a href={approach.link.href} className="link-underline mt-4 inline-block font-display text-sm font-semibold text-brand-green">
                {approach.link.label} <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Who we are: the two divisions */}
      <div className="container-site py-20 sm:py-24">
        <div className="grid gap-8 lg:grid-cols-12">
          <p className="eyebrow-rule lg:col-span-4" data-reveal>
            {home.eyebrow}
          </p>
          <p className="font-serif text-xl leading-snug text-ink sm:text-2xl lg:text-[1.75rem] lg:col-span-8" data-reveal="mask">
            {home.intro}
          </p>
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
              <span className="relative mt-6 block font-serif text-lg text-muted transition-colors duration-500 group-hover:text-white/85">{d.summary}</span>
              <span className="relative mt-6 flex flex-wrap gap-2">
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
