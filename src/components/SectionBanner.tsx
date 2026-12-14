import type { Banner } from '../types/content';

/**
 * Full-width banner. The whole image is always shown — never cropped on any
 * side or screen size — and its headline is baked into the artwork, so the
 * text heading is screen-reader only (no visual duplication).
 * Motion: the frame wipes open from the left when it scrolls into view.
 */
export default function SectionBanner({
  banner,
  id,
  level = 'h2',
  eager = false,
}: {
  banner: Banner;
  id: string;
  level?: 'h1' | 'h2';
  eager?: boolean;
}) {
  const Heading = level;
  return (
    <div className="bg-brand-green" data-reveal="wipe">
      {/* Small screens get the portrait artwork when there is one (text stays readable) */}
      <picture>
        {banner.mobile && (
          <source media="(max-width: 767px)" srcSet={banner.mobile.src} width={banner.mobile.width} height={banner.mobile.height} />
        )}
        <img
          src={banner.src}
          alt={banner.alt}
          width={banner.width}
          height={banner.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="block h-auto w-full"
        />
      </picture>
      <Heading id={id} className="sr-only">
        {banner.headline.join(' ')}
      </Heading>
    </div>
  );
}
