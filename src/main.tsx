import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App, { ClientApp } from './App';
import { currentPage } from './pages';
import { loadPage } from './services/api';
import './styles/main.scss';

const container = document.getElementById('root')!;
const page = currentPage();

if (container.firstElementChild) {
  // Built page: the HTML is already prerendered and readable. Call the page's
  // content API, then hydrate the same markup to make it interactive.
  loadPage(page.id)
    .then((data) =>
      hydrateRoot(
        container,
        <StrictMode>
          <App data={data} />
        </StrictMode>,
      ),
    )
    .catch(() => {
      // API unreachable: keep the static page fully visible (no reveal hiding)
      document.documentElement.classList.remove('js-reveal');
    });
} else {
  // Dev server: nothing prerendered, so show a skeleton while the content loads
  createRoot(container).render(
    <StrictMode>
      <ClientApp page={page.id} />
    </StrictMode>,
  );
}
