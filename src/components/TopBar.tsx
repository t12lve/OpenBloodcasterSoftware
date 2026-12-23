import type { StudioView } from '../types/studio';

interface TopBarProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  isStreaming: boolean;
  onToggleStreaming: () => void;
}

const NAV_ITEMS: { id: StudioView; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'library', label: 'Scene Library' },
  { id: 'gpu', label: 'GPU Pipeline' },
  { id: 'source', label: 'Blood Source' },
  { id: 'github', label: 'GitHub Page' },
];

export function TopBar({
  activeView,
  onSelectView,
  isStreaming,
  onToggleStreaming,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#232938] bg-[#0B0D11]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('studio')}
          className="font-display text-base font-bold tracking-tight text-white hover:text-[#F1F5F9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Open Bloodcast Software
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
                  active
                    ? 'text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-[2px] after:bg-[#C82333]'
                    : 'text-[#9BA4B5] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleStreaming}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] ${
              isStreaming
                ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                : 'bg-[#C82333] text-white hover:bg-[#A71D2A]'
            }`}
          >
            {isStreaming ? 'Stop Streaming' : 'Start Streaming'}
          </button>
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-4 overflow-x-auto border-t border-[#1D2230] px-4 py-2"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`text-xs font-medium whitespace-nowrap shrink-0 py-1 cursor-pointer ${
                active ? 'text-white underline decoration-[#C82333] underline-offset-4' : 'text-[#9BA4B5]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
