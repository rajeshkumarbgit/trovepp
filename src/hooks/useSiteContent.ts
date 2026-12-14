import { useCallback, useEffect, useState } from 'react';
import { loadPage, type PageData } from '../services/api';
import type { PageId } from '../types/content';

type State = { status: 'loading' } | { status: 'error'; error: string } | { status: 'ready'; data: PageData };

/** Loads one page's content from the mock API, with loading / error / retry. */
export default function useSiteContent(page: PageId) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    loadPage(page, controller.signal)
      .then((data) => setState({ status: 'ready', data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', error: err instanceof Error ? err.message : 'Unknown error' });
      });
    return () => controller.abort();
  }, [page, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { ...state, retry };
}
