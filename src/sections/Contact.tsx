import EnquiryForm from '../components/EnquiryForm';
import type { ContactContent, ContactDetails } from '../types/content';

export default function Contact({ contact, details }: { contact: ContactContent; details: ContactDetails }) {
  const { visit, call, email } = details;
  const mapQuery = encodeURIComponent(visit.mapQuery);
  const blocks = [
    {
      label: visit.label,
      body: (
        <address className="not-italic">
          {visit.lines.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline mt-3 inline-block font-display text-sm font-semibold text-brand-green"
          >
            Open in Google Maps <span aria-hidden="true">↗</span>
          </a>
        </address>
      ),
    },
    {
      label: call.label,
      body: (
        <a href={`tel:${call.tel}`} className="link-underline text-ink hover:text-brand-green">
          {call.display}
        </a>
      ),
    },
    {
      label: email.label,
      body: (
        <ul>
          {email.addresses.map((e) => (
            <li key={e}>
              <a href={`mailto:${e}`} className="link-underline text-ink hover:text-brand-green">
                {e}
              </a>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <section id="reach-us" aria-labelledby="reach-us-title" className="bg-brand-cream">
      <div className="container-site pb-20 pt-36 sm:pb-28 sm:pt-44">
        <p className="eyebrow-rule" data-reveal>
          {contact.eyebrow}
        </p>
        <h1 id="reach-us-title" className="display-xl mt-6 text-brand-green" data-reveal="mask">
          {contact.title}
        </h1>
        <p className="lead mt-6 max-w-xl" data-reveal>
          {contact.intro}
        </p>

        <div className="mt-16 grid gap-12 lg:grid-cols-12">
          <dl className="lg:col-span-5">
            {blocks.map((b, i) => (
              <div key={b.label} className="grid gap-2 border-t hairline py-7 sm:grid-cols-[7.5rem_1fr]" data-reveal data-d={Math.min(i, 11)}>
                <dt className="eyebrow pt-1">{b.label}</dt>
                <dd className="font-serif text-lg leading-relaxed text-ink">{b.body}</dd>
              </div>
            ))}
          </dl>

          <div id="enquiry" className="relative scroll-mt-24 bg-white p-6 shadow-[0_30px_60px_-30px_rgba(28,68,48,0.3)] sm:p-10 lg:col-span-7" data-reveal>
            <h2 className="font-display text-2xl font-semibold text-brand-green">{contact.formTitle}</h2>
            <div className="mt-6">
              <EnquiryForm />
            </div>
          </div>
        </div>

        <div className="mt-16 overflow-hidden border hairline" data-reveal>
          <iframe
            title="Map showing the Trove P&P office"
            src={`https://maps.google.com/maps?q=${mapQuery}&z=16&output=embed`}
            className="block h-72 w-full grayscale-[40%] sm:h-96"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}
