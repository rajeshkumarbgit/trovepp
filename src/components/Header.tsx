import { useEffect, useState } from 'react';
import type { NavItem, PageId } from '../types/content';
import useScrollProgress from '../hooks/useScrollProgress';

export default function Header({ nav, brand, active }: { nav: NavItem[]; brand: string; active: PageId }) {
  const { scrolled, progress } = useScrollProgress();
  const [open, setOpen] = useState(false);

  // While the mobile menu is open: lock scroll, make the page behind it inert
  // (keeps keyboard focus in the menu), focus the first link, close on Escape
  // or when the screen grows to the desktop layout (the menu is md:hidden).
  useEffect(() => {
    if (!open) return;
    const behind = [document.getElementById('main'), document.querySelector('footer')].filter(Boolean) as HTMLElement[];
    document.body.style.overflow = 'hidden';
    behind.forEach((el) => el.setAttribute('inert', ''));
    document.querySelector<HTMLElement>('#mobile-menu a')?.focus();

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const desktop = window.matchMedia('(min-width: 768px)');
    const onResize = () => desktop.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    return () => {
      document.body.style.overflow = '';
      behind.forEach((el) => el.removeAttribute('inert'));
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        // No backdrop-filter while the menu is open: it would trap the fixed menu inside the header box
        open ? 'bg-transparent' : scrolled ? 'bg-white/95 shadow-[0_1px_0_rgba(26,31,28,0.08)] backdrop-blur' : 'bg-transparent'
      }`}
    >
      <div
        className={`container-site relative z-10 flex items-center justify-between transition-all duration-500 ${
          scrolled ? 'h-16' : 'h-20'
        }`}
      >
        <a href="./" className="shrink-0" onClick={() => setOpen(false)}>
          <img
            src="logo.png"
            alt={`${brand} — home`}
            width={663}
            height={183}
            className={`w-auto transition-all duration-500 ${scrolled ? 'h-9' : 'h-11 sm:h-12'}`}
          />
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1 lg:gap-3">
            {nav.map((item) => {
              const current = active === item.id;
              const isCta = item.id === 'reach-us';
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={current ? 'page' : undefined}
                    className={
                      isCta
                        ? `ml-2 inline-flex rounded-md px-5 py-2.5 font-display text-[0.8rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                            current ? 'bg-brand-deep text-white' : 'bg-brand-green text-white hover:bg-brand-deep'
                          }`
                        : `relative px-3 py-2 font-display text-[0.8rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                            current ? 'text-brand-green' : 'text-[#5A5A5A] hover:text-brand-green'
                          }`
                    }
                  >
                    {item.label}
                    {!isCta && (
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-3 -bottom-0.5 h-0.5 origin-left bg-brand-sand transition-transform duration-500 ${
                          current ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          type="button"
          className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full text-brand-green md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <span className="relative block h-3.5 w-6" aria-hidden="true">
            <span className={`absolute left-0 h-0.5 w-6 bg-current transition-all duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 top-1.5 h-0.5 w-6 bg-current transition-opacity ${open ? 'opacity-0' : ''}`} />
            <span className={`absolute left-0 h-0.5 w-6 bg-current transition-all duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
          </span>
        </button>
      </div>

      {/* Scroll progress */}
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-transparent" aria-hidden="true">
        {/* No style attribute at 0 (the prerendered state): the CSP would block it in static HTML */}
        <div
          className={`h-full origin-left bg-brand-sand ${progress > 0 ? '' : 'scale-x-0'}`}
          style={progress > 0 ? { transform: `scaleX(${progress})` } : undefined}
        />
      </div>

      {/* Mobile full-screen menu */}
      <nav
        id="mobile-menu"
        aria-label="Main"
        className={`fixed inset-0 flex flex-col bg-brand-cream px-6 pb-10 pt-28 transition-all duration-500 md:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <ul className="space-y-2">
          {nav.map((item, i) => (
            <li
              key={item.id}
              className={`transition-all duration-500 ${open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
              style={open ? { transitionDelay: `${120 + i * 60}ms` } : undefined}
            >
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active === item.id ? 'page' : undefined}
                className={`block py-2 font-display text-4xl font-semibold uppercase tracking-tight ${
                  active === item.id ? 'text-brand-bronze' : 'text-brand-green'
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
