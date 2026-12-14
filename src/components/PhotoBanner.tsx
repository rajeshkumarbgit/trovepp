import type { PhotoHero } from '../types/content';

/**
 * Full-width photo banner whose headline is real HTML text (one phrase per
 * line, the last one bold). The photo is never cropped.
 *
 * - variant "panel": the text sits in a green box on the left of the photo,
 *   like the Products banner artwork.
 * - variant "wall": the text sits straight on the photo's own dark-green left
 *   side (for photos that already have empty space there).
 *
 * Below lg the text moves under the photo on a green band, like the Products
 * mobile artwork, so it never covers faces on small screens.
 */
export default function PhotoBanner({
  hero,
  id,
  variant = 'panel',
  wallColour = 'bg-brand-green',
  level = 'h1',
  reveal = true,
}: {
  hero: PhotoHero;
  id?: string;
  variant?: 'panel' | 'wall';
  /** Background behind the text on small screens (match the photo's wall for "wall") */
  wallColour?: string;
  /** Heading level: only the first banner on a page is the h1 */
  level?: 'h1' | 'h2';
  /** Scroll-in animations (off for carousel slides that start off screen) */
  reveal?: boolean;
}) {
  const { image, lines, button } = hero;
  const panel = variant === 'panel';
  const Heading = level;
  return (
    <div className={`relative ${wallColour}`}>
      <div data-reveal={reveal ? 'wipe' : undefined}>
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="eager"
          decoding="async"
          draggable={false}
          className="block h-auto w-full"
        />
      </div>
      <div
        className={
          panel
            ? 'lg:absolute lg:inset-x-0 lg:top-1/2 lg:-translate-y-1/2'
            : 'lg:absolute lg:inset-y-0 lg:left-0 lg:flex lg:w-[40%] lg:items-center'
        }
      >
        <div
          className={`relative px-5 py-10 sm:px-10 sm:py-14 ${
            panel ? 'lg:w-[44%] lg:bg-brand-green lg:py-[clamp(2rem,3.2vw,3.5rem)] lg:pl-[6%] lg:pr-8' : 'lg:py-0 lg:pl-[12%] lg:pr-0'
          }`}
          data-reveal={reveal ? 'fade' : undefined}
        >
          {/* Sand rule; on the panel it runs past the box top and bottom like the Products artwork */}
          <span
            aria-hidden="true"
            className={`${reveal ? 'reveal-grow-y ' : ''}absolute bottom-10 left-5 top-10 w-[3px] bg-brand-sand sm:bottom-14 sm:left-10 sm:top-14 ${
              panel ? 'lg:-bottom-6 lg:-top-6 lg:left-[3%]' : 'lg:bottom-0 lg:left-[5%] lg:top-0'
            }`}
          />
          <div className="pl-6 sm:pl-8 lg:pl-0">
            <Heading
              id={id}
              className="font-display text-[clamp(1.5rem,6.4vw,2.25rem)] font-normal uppercase leading-[1.25] tracking-[0.01em] text-white lg:text-[clamp(1.625rem,2.1vw,2.75rem)]"
            >
              {lines.map((line, i) => (
                <span key={line} className={`block ${i === lines.length - 1 ? 'font-heavy' : ''}`}>
                  {line}
                  {i < lines.length - 1 && ' '}
                </span>
              ))}
            </Heading>
            {button && (
              <a href={button.href} className="btn-sand mt-8">
                {button.label}
                <span className="arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
