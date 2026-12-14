import { useEffect, type ReactNode } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import { PageError, PageSkeleton } from './components/PageStatus';
import Home from './sections/Home';
import Products from './sections/Products';
import Projects from './sections/Projects';
import People from './sections/People';
import Contact from './sections/Contact';
import useSiteContent from './hooks/useSiteContent';
import useReveal from './hooks/useReveal';
import type { PageData } from './services/api';
import type { PageId } from './types/content';

function Shell({ children }: { children: ReactNode }) {
  return (
    <div id="top" className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-white focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      {children}
    </div>
  );
}

function PageBody({ data }: { data: PageData }) {
  switch (data.page) {
    case 'home':
      return <Home home={data.content} />;
    case 'products':
      return <Products products={data.content} />;
    case 'projects':
      return <Projects projects={data.content} />;
    case 'people':
      return <People people={data.content} />;
    case 'reach-us':
      return <Contact contact={data.content} details={data.common.contact} />;
  }
}

/**
 * One full page. Pure render of its data, so the build can prerender it to
 * static HTML (scripts/prerender.mjs) and the browser hydrates the same tree.
 */
export default function App({ data }: { data: PageData }) {
  useReveal(true);
  const { common } = data;

  return (
    <Shell>
      <Header nav={common.nav} brand={common.company.name} active={data.page} />
      <main id="main" className="flex-1">
        <PageBody data={data} />
      </main>
      <Footer common={common} />
    </Shell>
  );
}

/** Dev / fallback path: no prerendered HTML, so load the content here first. */
export function ClientApp({ page }: { page: PageId }) {
  const state = useSiteContent(page);

  // Content arrives after the first paint, so honour a deep link like #build-retail once it exists
  useEffect(() => {
    if (state.status !== 'ready') return;
    document.title = state.data.content.seo.title;
    let id = '';
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return; // malformed hash such as #%E0: ignore it
    }
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [state.status, state]);

  if (state.status === 'ready') return <App data={state.data} />;
  return (
    <Shell>
      {state.status === 'loading' ? (
        <>
          <div className="container-site flex h-20 items-center">
            <img src="logo.png" alt="Trove P&P" width={663} height={183} className="h-11 w-auto" />
          </div>
          <PageSkeleton />
        </>
      ) : (
        <PageError message={state.error} onRetry={state.retry} />
      )}
    </Shell>
  );
}
