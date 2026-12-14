/** Branded loading skeleton and error state shown while the content API responds. */
export function PageSkeleton() {
  return (
    <div role="status" aria-live="polite" className="container-site pb-20 pt-32">
      <span className="sr-only">Loading Trove P&P…</span>
      <div className="skeleton h-4 w-56" />
      <div className="skeleton mt-8 h-16 w-full max-w-3xl" />
      <div className="skeleton mt-4 h-16 w-3/4 max-w-2xl" />
      <div className="skeleton mt-10 h-5 w-full max-w-xl" />
      <div className="mt-16 grid gap-6 md:grid-cols-2">
        <div className="skeleton h-56" />
        <div className="skeleton h-56" />
      </div>
    </div>
  );
}

export function PageError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="container-site flex min-h-[70vh] flex-col items-start justify-center pt-24">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="display-lg mt-4 max-w-2xl text-brand-green">We couldn’t load this page.</h1>
      <p className="lead mt-4 max-w-xl">Please check your connection and try again. ({message})</p>
      <button type="button" className="btn-primary mt-8" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
