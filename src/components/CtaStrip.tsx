import type { Cta } from '../types/content';

/** Green call-to-action band that sends visitors to the Reach Us page. */
export default function CtaStrip({ cta, headingLevel = 'h2' }: { cta: Cta; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  return (
    <div data-reveal="wipe" className="relative overflow-hidden bg-brand-green px-6 py-9 text-white sm:px-12 sm:py-14">
      <span aria-hidden="true" className="reveal-grow-y absolute left-0 top-10 h-[calc(100%-5rem)] w-[3px] bg-brand-sand" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-white/5"
      />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        {cta.title ? (
          <div className="max-w-2xl">
            <Heading className="font-display text-xl font-normal leading-snug text-white sm:text-3xl">{cta.title}</Heading>
            <p className="mt-3 font-serif text-lg text-white/80">{cta.text}</p>
          </div>
        ) : (
          <p className="max-w-2xl font-display text-xl font-normal leading-snug sm:text-3xl">{cta.text}</p>
        )}
        <a href={cta.href ?? 'reach-us.html'} className="btn-sand shrink-0 self-start max-sm:w-full max-sm:justify-between lg:self-auto">
          {cta.label}
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </a>
      </div>
    </div>
  );
}
