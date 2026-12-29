import { tickerHeadlines } from "@/data/tickerHeadlines";

export function NewsTicker() {
  const repeatedHeadlines = [...tickerHeadlines, ...tickerHeadlines];

  return (
    <footer
      aria-label="Breaking news ticker"
      className="fixed inset-x-0 bottom-0 z-40 flex h-11 items-center border-t-2 border-red-600 bg-zinc-950/95 backdrop-blur"
    >
      <div className="z-10 flex h-full shrink-0 items-center gap-2 bg-red-600 px-3 sm:px-4">
        <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
        <span className="font-display text-xs font-bold tracking-widest text-white uppercase sm:text-sm">
          Live Wire
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <div className="animate-ticker items-center whitespace-nowrap">
          {repeatedHeadlines.map((headline, index) => (
            <span
              key={`${index}-${headline.slice(0, 16)}`}
              className="inline-flex items-center font-mono text-xs font-semibold tracking-wide text-zinc-200 sm:text-sm"
            >
              <span className="px-4">{headline}</span>
              <span aria-hidden="true" className="text-red-500">
                {"///"}
              </span>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}
