import type { CommonContent, PageContentMap, PageId } from '../types/content';
import { pages } from '../pages';

/**
 * Mock content API. Every page makes two calls: api/common.json (header,
 * footer and contact details) and its own file, e.g. api/products.json.
 * Point VITE_CONTENT_BASE at a real API later (e.g. https://api.example.com/)
 * without touching the UI; it must serve the same paths and shapes.
 */
const BASE: string = import.meta.env.VITE_CONTENT_BASE ?? '';

/** Simulated network latency in dev, so loading states get exercised. */
const DEV_LATENCY_MS = import.meta.env.DEV ? 400 : 0;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(BASE + path, { headers: { Accept: 'application/json' }, signal });
  if (!res.ok) throw new Error(`Content request failed (${res.status})`);
  return (await res.json()) as T;
}

export function getCommonContent(signal?: AbortSignal) {
  return getJson<CommonContent>('api/common.json', signal);
}

export function getPageContent<K extends PageId>(id: K, signal?: AbortSignal) {
  const page = pages.find((p) => p.id === id);
  if (!page) return Promise.reject(new Error(`Unknown page "${id}"`));
  return getJson<PageContentMap[K]>(page.api, signal);
}

/** Everything one page renders: shared content plus the page's own content. */
export type PageData = {
  [K in PageId]: { page: K; common: CommonContent; content: PageContentMap[K] };
}[PageId];

/** The two calls a page needs, made in parallel. */
export async function loadPage(id: PageId, signal?: AbortSignal): Promise<PageData> {
  const [common, content] = await Promise.all([getCommonContent(signal), getPageContent(id, signal), wait(DEV_LATENCY_MS)]);
  return { page: id, common, content } as PageData;
}
