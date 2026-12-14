import type { CoverItem } from '../types/content';

/** Hairline grid of services: numbered sand circle, title, serif description. */
export default function OfferingGrid({ items }: { items: CoverItem[] }) {
  return (
    <div className="hair-grid">
      <div className="sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, i) => (
          <article
            key={item.title}
            data-reveal
            data-d={i % 4}
            className="hair-cell group flex flex-col pb-8 pt-6 sm:pb-10 sm:pt-7 transition-colors duration-500 hover:bg-brand-cream sm:px-6 lg:px-7"
          >
            <span className="num-dot reveal-pop" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h4 className="mt-5 font-display text-lg font-semibold leading-snug tracking-tight text-ink sm:mt-8 sm:text-xl">{item.title}</h4>
            <p className="prose-serif mt-3">{item.description}</p>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-brand-green transition-transform duration-500 group-hover:scale-x-100"
            />
          </article>
        ))}
      </div>
    </div>
  );
}
