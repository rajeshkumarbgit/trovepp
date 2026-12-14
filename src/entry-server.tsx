import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import type { PageData } from './services/api';

export { pages } from './pages';

/** Build-time render of one page to HTML (used by scripts/prerender.mjs). */
export function render(data: PageData): string {
  return renderToString(
    <StrictMode>
      <App data={data} />
    </StrictMode>,
  );
}
