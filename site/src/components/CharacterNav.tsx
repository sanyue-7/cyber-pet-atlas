import { useState } from "react";
import { motion } from "motion/react";
import { SlidersHorizontal } from "lucide-react";
import { Drawer } from "vaul";
import { Switch } from "@/components/ui/switch";
import type { Theme } from "@/hooks/useTheme";
import { CATEGORY_LABELS, getCharacterAccent } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { CharacterEntry } from "@/types/catalog";

interface CharacterNavProps {
  characters: CharacterEntry[];
  totalAssets: number;
  allAssetsCount?: number;
  selectedSlug: string;
  onSelectSlug: (slug: string) => void;
  category: string;
  onCategoryChange: (cat: string) => void;
  categoryCounts: Array<{ category: string; count: number }>;
  previewOnly: boolean;
  onPreviewOnlyChange: (val: boolean) => void;
  theme: Theme;
}

const SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };

export function CharacterSidebar({
  characters,
  totalAssets,
  selectedSlug,
  onSelectSlug,
  theme,
}: Pick<
  CharacterNavProps,
  "characters" | "totalAssets" | "selectedSlug" | "onSelectSlug" | "theme"
>) {
  return (
    <aside
      aria-label="按角色切换"
      className="hidden w-[236px] shrink-0 lg:block"
    >
      <div className="sticky top-[80px] flex max-h-[calc(100dvh-112px)] flex-col">
        <div className="apple-scroll overflow-y-auto pr-1 pb-6">
          <div className="mb-2 px-3 text-[12px] font-medium text-[var(--ink-muted)]">
            角色图鉴
          </div>
          <nav className="flex flex-col gap-0.5">
            <SidebarItem
              active={selectedSlug === ""}
              label="全部角色"
              count={totalAssets}
              glyph="全"
              bg="var(--surface-tinted)"
              fg="var(--ink-secondary)"
              onClick={() => onSelectSlug("")}
            />
            {characters.map((ch) => {
              const accent = getCharacterAccent(ch.slug);
              return (
                <SidebarItem
                  key={ch.slug}
                  active={selectedSlug === ch.slug}
                  label={ch.character}
                  sublabel={ch.origin}
                  count={ch.count}
                  glyph={accent.glyph}
                  bg={theme === "dark" ? accent.darkTint : accent.tint}
                  fg={theme === "dark" ? accent.darkFg : accent.fg}
                  onClick={() => onSelectSlug(ch.slug)}
                />
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
}

function SidebarItem({
  active,
  label,
  sublabel,
  count,
  glyph,
  bg,
  fg,
  onClick,
}: {
  active: boolean;
  label: string;
  sublabel?: string;
  count: number;
  glyph: string;
  bg: string;
  fg: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative flex w-full items-center gap-2.5 rounded-2xl px-2.5 py-2 text-left transition-colors",
        active
          ? "text-[var(--ink)]"
          : "text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)]"
      )}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active-pill"
          transition={SPRING}
          className="absolute inset-0 rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-pill)]"
          aria-hidden="true"
        />
      )}
      <span
        className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold"
        style={{ backgroundColor: bg, color: fg }}
      >
        {glyph}
      </span>
      <span className="relative z-10 min-w-0 flex-1">
        <span className="block truncate text-[13.5px] font-medium leading-tight">
          {label}
        </span>
        {sublabel && (
          <span className="block truncate text-[11px] text-[var(--ink-muted)] leading-tight mt-0.5">
            {sublabel}
          </span>
        )}
      </span>
      <span className="relative z-10 tabular-nums text-[12px] font-medium text-[var(--ink-muted)]">
        {count}
      </span>
    </button>
  );
}

export function MobileCharacterRailAndDrawer({
  characters,
  totalAssets,
  allAssetsCount,
  selectedSlug,
  onSelectSlug,
  category,
  onCategoryChange,
  categoryCounts,
  previewOnly,
  onPreviewOnlyChange,
  theme,
}: CharacterNavProps) {
  const [open, setOpen] = useState(false);

  const activeFilterCount = (category ? 1 : 0) + (previewOnly ? 1 : 0);

  return (
    <div className="flex items-center gap-2 lg:hidden">
      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
        <button
          type="button"
          onClick={() => onSelectSlug("")}
          className={cn(
            "relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors",
            selectedSlug === ""
              ? "bg-[var(--ink)] text-[var(--canvas)]"
              : "bg-[var(--surface)] text-[var(--ink-secondary)] shadow-[var(--shadow-pill)]"
          )}
        >
          <span>全部</span>
          <span className="tabular-nums opacity-70">
            {allAssetsCount ?? totalAssets}
          </span>
        </button>

        {characters.map((ch) => {
          const active = selectedSlug === ch.slug;
          const accent = getCharacterAccent(ch.slug);
          return (
            <button
              key={ch.slug}
              type="button"
              onClick={() => onSelectSlug(ch.slug)}
              className={cn(
                "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full pl-1.5 pr-3 text-[13px] font-medium transition-colors",
                active
                  ? "bg-[var(--ink)] text-[var(--canvas)]"
                  : "bg-[var(--surface)] text-[var(--ink-secondary)] shadow-[var(--shadow-pill)]"
              )}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold"
                style={{
                  backgroundColor: active
                    ? "rgba(255,255,255,0.18)"
                    : theme === "dark"
                      ? accent.darkTint
                      : accent.tint,
                  color: active
                    ? "currentColor"
                    : theme === "dark"
                      ? accent.darkFg
                      : accent.fg,
                }}
              >
                {accent.glyph}
              </span>
              <span className="whitespace-nowrap">{ch.character}</span>
            </button>
          );
        })}
      </div>

      <Drawer.Root open={open} onOpenChange={setOpen}>
        <Drawer.Trigger asChild>
          <button
            type="button"
            aria-label="打开筛选抽屉"
            className={cn(
              "relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-3 text-[13px] font-medium text-[var(--ink)] shadow-[var(--shadow-pill)]"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>筛选</span>
            {activeFilterCount > 0 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-semibold text-white tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>
        </Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
          <Drawer.Content className="glass-float fixed inset-x-0 bottom-0 z-50 flex max-h-[82dvh] flex-col rounded-t-[28px] outline-none">
            <div className="mx-auto mt-3 mb-2 h-1 w-10 rounded-full bg-[var(--hairline-strong)]" />
            <div className="flex items-center justify-between px-5 pb-3 pt-1">
              <Drawer.Title className="text-[17px] font-semibold tracking-tight text-[var(--ink)]">
                筛选资源
              </Drawer.Title>
              <button
                type="button"
                onClick={() => {
                  onCategoryChange("");
                  onPreviewOnlyChange(false);
                }}
                className="text-[13px] font-medium text-[var(--accent)]"
              >
                重置
              </button>
            </div>
            <div className="apple-scroll overflow-y-auto px-5 pb-8">
              <div className="mb-5 flex items-center justify-between rounded-2xl bg-[var(--surface)] p-4 shadow-[var(--shadow-pill)]">
                <div>
                  <div className="text-[14px] font-medium text-[var(--ink)]">
                    仅看含试听 / 预览
                  </div>
                  <div className="text-[12px] text-[var(--ink-muted)]">
                    过滤掉暂未绑定直链预览的条目
                  </div>
                </div>
                <Switch
                  checked={previewOnly}
                  onCheckedChange={onPreviewOnlyChange}
                />
              </div>

              <div className="mb-2 text-[12px] font-medium text-[var(--ink-muted)]">
                分类
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onCategoryChange("");
                    setOpen(false);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                    category === ""
                      ? "bg-[var(--accent)] text-white"
                      : "bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-pill)]"
                  )}
                >
                  <span>全部分类</span>
                  <span className="tabular-nums opacity-75">{totalAssets}</span>
                </button>
                {categoryCounts.map((row) => (
                  <button
                    key={row.category}
                    type="button"
                    onClick={() => {
                      onCategoryChange(row.category);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-[13px] font-medium transition-colors",
                      category === row.category
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-pill)]"
                    )}
                  >
                    <span className="truncate">
                      {CATEGORY_LABELS[row.category] || row.category}
                    </span>
                    <span className="tabular-nums opacity-75">{row.count}</span>
                  </button>
                ))}
              </div>
            </div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    </div>
  );
}
