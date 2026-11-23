// Loading / error wrapper shared by the admin tabs.
export default function Async({ status, error, onRetry, children }) {
  if (status === "loading" || status === "idle") {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((n) => <div key={n} className="h-16 animate-pulse rounded-xl bg-stone-100" />)}
      </div>
    );
  }
  if (status === "failed") {
    return (
      <div className="rounded-xl bg-red-50 p-6 text-center">
        <p className="text-red-600">{error}</p>
        <button onClick={onRetry} className="mt-3 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          Try again
        </button>
      </div>
    );
  }
  return children;
}
