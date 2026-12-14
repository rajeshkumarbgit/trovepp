import PhotoBanner from '../components/PhotoBanner';
import type { PeopleContent, PublishedPerson } from '../types/content';

function Profile({ person }: { person: PublishedPerson }) {
  return (
    <article aria-labelledby={`${person.id}-name`} className="mt-10 sm:mt-14">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Profile card: photo with name, role and quote on a cream panel */}
        <div className="lg:col-span-5">
          <figure className="relative mx-auto max-w-md lg:sticky lg:top-28 lg:max-w-none" data-reveal="wipe">
            <span aria-hidden="true" className="absolute -left-3 -top-3 h-1/2 w-2/3 border-l-2 border-t-2 border-brand-sand sm:-left-4 sm:-top-4" />
            <div className="relative bg-brand-cream">
              <img
                src={person.photo.src}
                alt={`Portrait of ${person.name}`}
                width={person.photo.width}
                height={person.photo.height}
                loading="lazy"
                decoding="async"
                className="block aspect-square w-full object-cover object-top"
              />
              <figcaption className="px-6 pb-10 pt-7 sm:px-9 sm:pb-12 sm:pt-8">
                <h2 id={`${person.id}-name`} className="font-display text-2xl font-semibold tracking-tight text-brand-green sm:text-[1.75rem]">
                  {person.name}
                </h2>
                <p className="mt-1.5 font-display text-sm text-ink sm:text-base">{person.designation}</p>
                <blockquote className="mt-8 font-serif text-lg leading-relaxed text-ink sm:mt-10 sm:text-xl">
                  <p>“{person.quote}”</p>
                </blockquote>
              </figcaption>
            </div>
          </figure>
        </div>

        {/* Tagline and profile */}
        <div className="lg:col-span-7">
          <p className="border-l-[3px] border-brand-sand pl-5 font-display text-2xl leading-snug text-brand-green sm:text-3xl" data-reveal="mask">
            {person.tagline}
          </p>

          <h3 className="eyebrow mt-12" data-reveal>
            {person.profileTitle}
          </h3>
          <div className="mt-5 space-y-5">
            {person.profile.map((p, i) => (
              <p key={p} data-reveal className={i === 0 ? 'lead text-ink' : 'prose-serif text-lg'}>
                {p}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Areas of expertise: all points visible, one box per area */}
      <div className="mt-16 sm:mt-24">
        <h3 className="display-md text-brand-green" data-reveal="mask">
          {person.expertiseTitle}
        </h3>
        <ol className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-2 md:gap-5">
          {person.expertise.map((area, i) => (
            <li key={area.title} className="bg-brand-mint p-6 sm:p-8" data-reveal data-d={i}>
              <span className="num-dot reveal-pop" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h4 className="mt-5 font-display text-xl font-semibold tracking-tight text-brand-green sm:text-2xl">{area.title}</h4>
              <ul className="mt-4 space-y-3">
                {area.points.map((p) => (
                  <li key={p} className="flex gap-3 font-serif text-[1.0625rem] leading-relaxed text-muted sm:text-lg">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-brand-sand" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </article>
  );
}

export default function People({ people }: { people: PeopleContent }) {
  // Profiles without content or photos yet are kept in the data but not shown
  const members = people.members.filter((m): m is PublishedPerson => m.published);

  return (
    // pt-20: the banner starts below the fixed header, so none of it is covered
    <section id="people" aria-labelledby="people-title" className="bg-white pt-20">
      {/* The photo's wall colour, so the text band below it on small screens blends in */}
      <PhotoBanner hero={people.hero} id="people-title" variant="wall" wallColour="bg-[#273423]" />

      <div className="container-site py-16 sm:py-24">
        <p className="max-w-4xl font-serif text-xl leading-snug text-ink sm:text-[1.75rem]" data-reveal="mask">
          {people.intro}
        </p>

        {members.length > 0 && (
          <div id="team" className="mt-16 scroll-mt-24 border-t hairline pt-12 sm:mt-24 sm:pt-16">
            <p className="eyebrow-rule" data-reveal>
              {people.eyebrow}
            </p>
            {members.map((m) => (
              <Profile key={m.id} person={m} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
