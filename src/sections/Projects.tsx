import SectionBanner from '../components/SectionBanner';
import CtaStrip from '../components/CtaStrip';
import type { ProjectsContent } from '../types/content';

export default function Projects({ projects }: { projects: ProjectsContent }) {
  const { introduction, models, areas } = projects;
  return (
    // pt-20: the banner starts below the fixed header, so none of it is covered
    <section id="projects" aria-labelledby="projects-title" className="bg-white pt-20">
      <SectionBanner banner={projects.banner} id="projects-title" level="h1" eager />

      <div className="container-site py-20 sm:py-28">
        <div className="grid gap-8 lg:grid-cols-12">
          <p className="eyebrow-rule lg:col-span-4" data-reveal>
            {projects.eyebrow}
          </p>
          <p className="font-serif text-xl leading-snug text-ink sm:text-2xl lg:text-[1.75rem] lg:col-span-8" data-reveal="mask">
            {projects.lead}
          </p>
        </div>

        {/* Introduction + engagement models */}
        <div className="mt-24 grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow" data-reveal>
              {introduction.title}
            </p>
            <div className="mt-6 space-y-5">
              {introduction.paragraphs.map((p) => (
                <p key={p} className="prose-serif text-lg" data-reveal>
                  {p}
                </p>
              ))}
            </div>
          </div>
          <div id="engagement-models" className="scroll-mt-24">
            <p className="eyebrow" data-reveal>
              {models.title}
            </p>
            <ol className="mt-6 space-y-4">
              {models.items.map((m, i) => (
                <li
                  key={m.name}
                  data-reveal
                  data-d={Math.min(i, 11)}
                  className="group bg-brand-mint p-7 transition-colors duration-500 hover:bg-brand-green sm:p-8"
                >
                  <span className="num-dot reveal-pop group-hover:bg-brand-sand group-hover:text-brand-night" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight text-brand-green transition-colors group-hover:text-white">
                    {m.name}
                  </h2>
                  <p className="prose-serif mt-2 transition-colors group-hover:text-white/80">{m.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {/* Five core areas */}
      <div className="border-t hairline bg-brand-cream/60 py-20 sm:py-28">
        <div className="container-site">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="display-lg" data-reveal="mask">
              {projects.areasTitle}
            </h2>
            <nav aria-label={projects.areasIndexLabel} data-reveal>
              <p className="eyebrow mb-3">{projects.areasIndexLabel}</p>
              <ol className="flex flex-wrap gap-2">
                {areas.map((a) => (
                  <li key={a.id}>
                    <a
                      href={`#area-${a.id}`}
                      className="inline-flex items-center gap-2 rounded-md border border-brand-green/25 bg-white px-4 py-2 text-sm font-normal text-brand-green transition-colors hover:border-brand-green hover:bg-brand-green hover:text-white"
                    >
                      <span className="font-display text-xs font-semibold text-brand-bronze">{a.number}</span>
                      {a.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>

          <div className="mt-16">
            {areas.map((a) => (
              <article
                key={a.id}
                id={`area-${a.id}`}
                aria-labelledby={`area-${a.id}-title`}
                className="group grid scroll-mt-24 gap-8 border-t hairline py-12 lg:grid-cols-12 lg:py-16"
              >
                <div className="lg:col-span-5">
                  <span className="bracket-number" data-reveal aria-hidden="true">
                    {a.number}
                  </span>
                  <h3
                    id={`area-${a.id}-title`}
                    className="mt-6 max-w-sm font-display text-2xl font-semibold leading-tight tracking-tight text-brand-green sm:text-3xl"
                    data-reveal
                  >
                    {a.title}
                  </h3>
                </div>
                <ul className="grid content-start gap-x-12 sm:grid-cols-2 lg:col-span-7">
                  {a.services.map((s, i) => (
                    <li
                      key={s}
                      data-reveal
                      data-d={Math.min(i, 11)}
                      className="group/item relative border-b border-brand-green/40 py-4 text-lg text-ink"
                    >
                      {s}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-brand-sand transition-transform duration-500 group-hover/item:scale-x-100"
                      />
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="mt-12">
            <CtaStrip cta={projects.cta} />
          </div>
        </div>
      </div>
    </section>
  );
}
