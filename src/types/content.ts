/** Shapes of the mock content API in public/api/: common.json plus one file per page. */

export type PageId = 'home' | 'products' | 'projects' | 'people' | 'reach-us';

export interface NavItem {
  id: PageId;
  label: string;
  /** Relative link to the page, e.g. products.html */
  href: string;
}

/** Search-engine title and description for one page. */
export interface Seo {
  title: string;
  description: string;
  /** Comma-separated keywords for the meta keywords tag */
  keywords?: string;
}

export interface Banner {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Headline baked into the image; rendered as text only where the image text is cropped away. */
  headline: string[];
  /** Optional portrait version of the artwork for small screens */
  mobile?: { src: string; width: number; height: number };
}

export interface Photo {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** Photo banner with its headline laid over it as HTML text (one phrase per line; the last is bold). */
export interface PhotoHero {
  image: Photo;
  lines: string[];
  button?: Link;
  /** "panel": text in a green box over the photo; "wall": text on the photo's own dark left side */
  variant?: 'panel' | 'wall';
}

export interface Cta {
  text: string;
  label: string;
  /** Optional heading above the text */
  title?: string;
  /** Where the button goes (default: the Reach Us page) */
  href?: string;
}

export interface Link {
  label: string;
  href: string;
}

export interface Division {
  label: string;
  target: string;
  summary: string;
  items: string[];
}

export interface CoverItem {
  title: string;
  description: string;
}

export interface Offering {
  id: string;
  eyebrow: string;
  name: string;
  tagline: string;
  tags: string[];
  description: string[];
  coversTitle: string;
  covers: CoverItem[];
  valueTitle: string;
  values: string[];
  cta: Cta;
}

export interface ProjectArea {
  number: string;
  id: string;
  title: string;
  services: string[];
}

export interface FocusArea {
  title: string;
  points: string[];
}

export interface PublishedPerson {
  id: string;
  published: true;
  name: string;
  designation: string;
  /** Short quote shown under the name on the portrait card */
  quote: string;
  tagline: string;
  photo: { src: string; width: number; height: number };
  profileTitle: string;
  profile: string[];
  expertiseTitle: string;
  expertise: FocusArea[];
}

/** Profiles waiting for content and photos: kept in the data, never rendered. */
export interface DraftPerson {
  id: string;
  published: false;
  name: string;
  designation: string;
}

export type Person = PublishedPerson | DraftPerson;

export interface ContactDetails {
  eyebrow: string;
  visit: { label: string; lines: string[]; mapQuery: string };
  call: { label: string; display: string; tel: string };
  email: { label: string; addresses: string[] };
}

/** api/common.json: used by every page (header, footer, contact details). */
export interface CommonContent {
  company: { name: string; fullName: string; slogan: string };
  nav: NavItem[];
  contact: ContactDetails;
}

export interface HomeContent {
  seo: Seo;
  /** Home banner carousel: slides change every `interval` milliseconds */
  hero: { interval: number; slides: PhotoHero[] };
  points: {
    title: string;
    items: { icon: 'ownership' | 'repeatable' | 'leaders'; title: string; copy: string; link: Link }[];
  };
  approach: { steps: string[]; title: string; copy: string; link: Link };
  eyebrow: string;
  intro: string;
  divisions: Division[];
  closing: Cta;
}

export interface ProductsContent {
  seo: Seo;
  eyebrow: string;
  banner: Banner;
  intro: string;
  overview: {
    eyebrow: string;
    title: string;
    cards: { tag: string; name: string; description: string; cta: string; target: string }[];
  };
  comparison: { title: string; columns: string[]; rows: string[][] };
  offerings: Offering[];
}

export interface ProjectsContent {
  seo: Seo;
  eyebrow: string;
  banner: Banner;
  lead: string;
  introduction: { title: string; paragraphs: string[] };
  models: { title: string; items: { name: string; description: string }[] };
  areasTitle: string;
  areasIndexLabel: string;
  areas: ProjectArea[];
  cta: Cta;
}

export interface PeopleContent {
  seo: Seo;
  hero: PhotoHero;
  intro: string;
  eyebrow: string;
  members: Person[];
}

/** api/contact.json: copy for the Reach Us page (details come from common.json). */
export interface ContactContent {
  seo: Seo;
  eyebrow: string;
  title: string;
  intro: string;
  formTitle: string;
}

/** Page id -> the content its API file returns. */
export interface PageContentMap {
  home: HomeContent;
  products: ProductsContent;
  projects: ProjectsContent;
  people: PeopleContent;
  'reach-us': ContactContent;
}
