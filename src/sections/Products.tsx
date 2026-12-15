import PhotoBanner from '../components/PhotoBanner';
import OfferingGrid from '../components/OfferingGrid';
import CtaStrip from '../components/CtaStrip';
import type { Offering, ProductsContent } from '../types/content';

function OfferingBlock({ offering }: { offering: Offering }) {
  return (
    <article id={offering.id} aria-labelledby={`${offering.id}-title`} className="scroll-mt-20 py-20 sm:py-28">
      <div className="container-site">
        <div className="grid gap-10 lg:grid-cols-12">
          <header className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow-rule" data-reveal>
                {offering.eyebrow}
              </p>
              <h2 id={`${offering.id}-title`} className="display-lg mt-6 text-brand-green" data-reveal="mask">
                {offering.name}
              </h2>
              <p className="mt-5 font-display text-xl font-normal leading-snug text-ink sm:text-2xl" data-reveal>
                {offering.tagline}
              </p>
              <ul className="mt-6 flex flex-wrap gap-2" data-reveal aria-label="Focus">
                {offering.tags.map((t) => (
                  <li key={t} className="rounded-md bg-brand-mint px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-green">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </header>
          <div className="space-y-5 lg:col-span-6 lg:col-start-7">
            {offering.description.map((p, i) => (
              <p key={p} data-reveal data-d={Math.min(i, 11)} className={i === 0 ? 'lead text-ink' : 'prose-serif'}>
                {p}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-20">
          <h3 className="display-md mb-10" data-reveal="mask">
            {offering.coversTitle}
          </h3>
          <OfferingGrid items={offering.covers} />
        </div>

        <div className="mt-20 grid gap-8 border-t hairline pt-12 lg:grid-cols-12">
          <h3 className="display-md lg:col-span-4" data-reveal="mask">
            {offering.valueTitle}
          </h3>
          <ul className="lg:col-span-7 lg:col-start-6">
            {offering.values.map((v, i) => (
              <li
                key={v}
                data-reveal
                data-d={Math.min(i, 11)}
                className="flex items-start gap-5 border-b hairline py-5 font-serif text-lg text-ink"
              >
                <span className="reveal-pop mt-1.5 h-3 w-3 shrink-0 rounded-full bg-brand-sand" aria-hidden="true" />
                {v}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-16">
          <CtaStrip cta={offering.cta} />
        </div>
      </div>
    </article>
  );
}

export default function Products({ products }: { products: ProductsContent }) {
  const { overview, comparison } = products;
  return (
    // pt-20: the banner starts below the fixed header, so none of it is covered
    <section id="products" aria-labelledby="products-title" className="bg-white pt-20">
      <PhotoBanner hero={products.hero} id="products-title" variant={products.hero.variant} />

      <div className="container-site py-20 sm:py-28">
        <div className="grid gap-8 lg:grid-cols-12">
          <p className="eyebrow-rule lg:col-span-4" data-reveal>
            {products.eyebrow}
          </p>
          <p className="font-serif text-xl leading-snug text-ink sm:text-2xl lg:text-[1.75rem] lg:col-span-8" data-reveal="mask">
            {products.intro}
          </p>
        </div>

        {/* Overview */}
        <div className="mt-24">
          <p className="eyebrow" data-reveal>
            {overview.eyebrow}
          </p>
          <h2 className="display-lg mt-4 max-w-3xl" data-reveal="mask">
            {overview.title}
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {overview.cards.map((card, i) => (
              <div
                key={card.name}
                data-reveal
                data-d={Math.min(i, 11)}
                className="group flex flex-col bg-brand-cream p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(28,68,48,0.35)] sm:p-10"
              >
                <span className="eyebrow">{card.tag}</span>
                <span className="mt-4 font-display text-3xl font-semibold tracking-tight text-brand-green sm:text-4xl">{card.name}</span>
                <p className="prose-serif mt-4 flex-1 text-lg">{card.description}</p>
                <a href={`#${card.target}`} className="btn-ghost mt-8 self-start text-brand-green">
                  {card.cta}
                  <span className="arrow" aria-hidden="true">
                    ↓
                  </span>
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Comparison */}
        <div className="mt-24" data-reveal>
          <h2 className="display-md">{comparison.title}</h2>
          {/* Small screens: one card per offering */}
          <div className="mt-8 space-y-4 md:hidden">
            {comparison.rows.map(([name, ...cells]) => (
              <div key={name} className="border hairline p-6">
                <h3 className="font-display text-xl font-semibold text-brand-green">{name}</h3>
                <dl>
                  {cells.map((c, i) => (
                    <div key={c} className="mt-4">
                      <dt className="eyebrow">{comparison.columns[i + 1]}</dt>
                      <dd className="mt-1 font-serif text-lg text-muted">{c}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <div className="mt-8 hidden md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-brand-green">
                  {comparison.columns.map((c) => (
                    <th key={c} scope="col" className="eyebrow py-4 pr-6 text-brand-green">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.rows.map(([name, ...cells]) => (
                  <tr key={name} className="border-b hairline transition-colors hover:bg-brand-mint/50">
                    <th scope="row" className="py-6 pr-6 font-display text-lg font-semibold text-ink">
                      {name}
                    </th>
                    {cells.map((c) => (
                      <td key={c} className="py-6 pr-6 font-serif text-lg text-muted">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {products.offerings.map((o, i) => (
        <div key={o.id} className={i % 2 ? 'bg-brand-cream/60' : 'border-t hairline'}>
          <OfferingBlock offering={o} />
        </div>
      ))}
    </section>
  );
}
