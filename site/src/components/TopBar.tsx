import { useEffect, useState } from "react";
import { Moon, Search, Sun, Upload, X } from "lucide-react";
import type { Theme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

interface TopBarProps {
  query: string;
  onQueryChange: (q: string) => void;
  onOpenCommand: () => void;
  onImportClick: () => void;
  onBrandClick: () => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function TopBar({
  query,
  onQueryChange,
  onOpenCommand,
  onImportClick,
  onBrandClick,
  theme,
  onToggleTheme,
}: TopBarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isMac =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/i.test(navigator.platform);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-200",
        scrolled
          ? "glass-bar border-b"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-3 px-4 md:gap-5 md:px-6">
        <button
          type="button"
          onClick={onBrandClick}
          className="group flex shrink-0 items-center gap-2.5 rounded-full py-1 pr-2 text-left transition-opacity hover:opacity-80"
          aria-label="Cyber Pet Atlas 首页"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--accent)] text-white shadow-[0_2px_8px_rgba(0,113,227,0.32)] dark:shadow-[0_2px_10px_rgba(10,132,255,0.38)]">
            <svg
              width="19"
              height="19"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M6.5 19.2c3.8-7.4 10.6-7.4 13.8-0.2 1.7 3.8 4.9 3.6 5.2 0.7 0.2-1.8-1.4-2.9-2.5-2.6"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="12.6" cy="15.8" r="1.6" fill="currentColor" />
            </svg>
          </span>
          <span className="hidden text-[15px] font-semibold tracking-tight text-[var(--ink)] sm:inline">
            Cyber Pet Atlas
          </span>
        </button>

        <div className="relative flex min-w-0 flex-1 justify-center">
          <div className="relative w-full max-w-[540px]">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="搜索角色、别名（菲八、大肥鱼、咕咕嘎嘎）、资源"
              aria-label="搜索角色、别名或资源"
              className="h-9 w-full rounded-full border border-[var(--hairline)] bg-[var(--surface)]/80 pl-10 pr-20 text-[13.5px] text-[var(--ink)] shadow-[var(--shadow-pill)] outline-none transition-colors placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:bg-[var(--surface)]"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="清空搜索"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-tinted)] hover:text-[var(--ink)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onOpenCommand}
                title="打开快速搜索面板"
                aria-label="打开快速搜索面板"
                className="hidden h-6 items-center rounded-md border border-[var(--hairline)] bg-[var(--surface-tinted)] px-1.5 text-[11px] font-medium text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] sm:inline-flex"
              >
                {isMac ? "⌘K" : "Ctrl K"}
              </button>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onImportClick}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 text-[13px] font-medium text-[var(--accent-ink)] shadow-[0_2px_10px_rgba(0,113,227,0.28)] transition-colors hover:bg-[var(--accent-hover)] active:scale-[0.98]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">导入本地</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
            title={theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-secondary)] shadow-[var(--shadow-pill)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
