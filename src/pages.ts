import type { PageId } from './types/content';

/**
 * The five pages of the site. `file` is the HTML file the build writes for the
 * page; `api` is the mock content endpoint the page calls (plus api/common.json).
 */
export interface PageDef {
  id: PageId;
  file: string;
  api: string;
}

export const pages: PageDef[] = [
  { id: 'home', file: 'index.html', api: 'api/home.json' },
  { id: 'products', file: 'products.html', api: 'api/products.json' },
  { id: 'projects', file: 'projects.html', api: 'api/projects.json' },
  { id: 'people', file: 'people.html', api: 'api/people.json' },
  { id: 'reach-us', file: 'reach-us.html', api: 'api/contact.json' },
];

/**
 * Which page this is. Prerendered pages say so on <body data-page>; in dev
 * (one index.html for every URL) it comes from the file name in the address.
 */
export function currentPage(): PageDef {
  const fromBody = document.body.dataset.page;
  const fromPath = window.location.pathname.split('/').pop()?.replace(/\.html$/, '') || 'index';
  const id = fromBody ?? fromPath;
  return pages.find((p) => p.id === id || p.file === `${id}.html`) ?? pages[0];
}
