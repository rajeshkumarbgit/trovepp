import type { CommonContent } from '../types/content';

export default function Footer({ common }: { common: CommonContent }) {
  const { company, nav, contact } = common;
  return (
    <footer className="bg-brand-night text-white/75">
      <div className="container-site grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <span className="inline-block bg-white px-4 py-3">
            <img src="logo.png" alt={company.name} width={663} height={183} loading="lazy" className="h-10 w-auto" />
          </span>
          <p className="mt-6 font-display text-2xl font-normal text-white">{company.slogan}</p>
          <p className="mt-2 text-sm">{company.fullName}</p>
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <p className="eyebrow text-brand-sand">Explore</p>
          <ul className="mt-4 space-y-2">
            {nav.map((n) => (
              <li key={n.id}>
                <a href={n.href} className="link-underline text-white hover:text-brand-sand">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="eyebrow text-brand-sand">{contact.eyebrow}</p>
          <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed">
            {contact.visit.lines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
            <a href={`tel:${contact.call.tel}`} className="link-underline mt-3 inline-block text-white">
              {contact.call.display}
            </a>
            {contact.email.addresses.map((e) => (
              <a key={e} href={`mailto:${e}`} className="link-underline block w-fit text-white">
                {e}
              </a>
            ))}
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-6 text-xs sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {company.name}. All rights reserved.
          </p>
          <a href="#top" className="link-underline w-fit text-white">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
