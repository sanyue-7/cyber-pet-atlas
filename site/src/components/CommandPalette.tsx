import { Command } from "cmdk";
import {
  ArrowUpRight,
  Moon,
  Play,
  RotateCcw,
  Search,
  Sun,
  Upload,
  Wrench,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Theme } from "@/hooks/useTheme";
import { CATEGORY_LABELS, getCharacterAccent, safeExternalUrl } from "@/lib/catalog";
import type { AssetEntry, CharacterEntry, ToolchainEntry } from "@/types/catalog";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  characters: CharacterEntry[];
  assets: AssetEntry[];
  toolchains: ToolchainEntry[];
  theme: Theme;
  onSelectCharacter: (slug: string) => void;
  onSelectAsset: (asset: AssetEntry) => void;
  onToggleTheme: () => void;
  onImportLocal: () => void;
  onResetFilters: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  characters,
  assets,
  toolchains,
  theme,
  onSelectCharacter,
  onSelectAsset,
  onToggleTheme,
  onImportLocal,
  onResetFilters,
}: CommandPaletteProps) {
  const runAndClose = (fn: () => void) => {
    fn();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideClose
        className="top-[22%] max-w-[580px] -translate-y-0 rounded-[24px] p-0"
      >
        <DialogTitle className="sr-only">快速搜索与命令</DialogTitle>
        <DialogDescription className="sr-only">
          搜索角色、社区别名（菲八、大肥鱼、咕咕嘎嘎）、资源和语音工具链
        </DialogDescription>
        <Command label="快速搜索" className="flex flex-col">
          <div className="flex items-center gap-3 border-b border-[var(--hairline)] px-4">
            <Search
              className="h-4 w-4 shrink-0 text-[var(--ink-muted)]"
              aria-hidden="true"
            />
            <Command.Input
              autoFocus
              placeholder="输入角色、别名（菲八 / 大肥鱼 / 咕咕嘎嘎）或资源名..."
              className="h-14 w-full bg-transparent text-[15px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-muted)]"
            />
            <kbd className="hidden rounded-md border border-[var(--hairline)] bg-[var(--surface-tinted)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-muted)] sm:inline-block">
              ESC
            </kbd>
          </div>

          <Command.List className="apple-scroll max-h-[380px] overflow-y-auto p-2">
            <Command.Empty className="px-4 py-10 text-center text-sm text-[var(--ink-muted)]">
              没有找到匹配的角色、别名或资源
            </Command.Empty>

            <Command.Group heading="角色">
              <Command.Item
                value="全部角色 all"
                onSelect={() => runAndClose(() => onSelectCharacter(""))}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-tinted)] text-xs font-semibold text-[var(--ink-secondary)]">
                  全
                </span>
                <span className="min-w-0 flex-1 truncate font-medium">
                  全部角色
                </span>
                <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                  {assets.length}
                </span>
              </Command.Item>

              {characters.map((ch) => {
                const accent = getCharacterAccent(ch.slug);
                const keywords = [ch.character, ch.origin, ...ch.aliases, ...ch.tags].join(" ");
                return (
                  <Command.Item
                    key={ch.slug}
                    value={`${ch.character} ${keywords}`}
                    onSelect={() => runAndClose(() => onSelectCharacter(ch.slug))}
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                      style={{
                        backgroundColor: theme === "dark" ? accent.darkTint : accent.tint,
                        color: theme === "dark" ? accent.darkFg : accent.fg,
                      }}
                    >
                      {accent.glyph}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{ch.character}</div>
                      {ch.aliases.length > 0 && (
                        <div className="truncate text-xs text-[var(--ink-muted)]">
                          {ch.aliases.join(" / ")}
                        </div>
                      )}
                    </div>
                    <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                      {ch.count}
                    </span>
                  </Command.Item>
                );
              })}
            </Command.Group>

            <Command.Group heading="资源条目">
              {assets.map((item) => {
                const keywords = [
                  item.title,
                  item.character,
                  item.author,
                  item.format,
                  item.notes || "",
                  CATEGORY_LABELS[item.category] || item.category,
                  ...item.aliases,
                ].join(" ");
                return (
                  <Command.Item
                    key={item.id}
                    value={keywords}
                    onSelect={() => runAndClose(() => onSelectAsset(item))}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-tinted)] text-[var(--ink-secondary)]">
                      {item.media_kind === "audio" ? (
                        <Play className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{item.title}</div>
                      <div className="truncate text-xs text-[var(--ink-muted)]">
                        {item.character} · {CATEGORY_LABELS[item.category] || item.category}
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-[var(--ink-muted)]">
                      {item.media_kind === "audio" ? "试听" : item.format}
                    </span>
                  </Command.Item>
                );
              })}
            </Command.Group>

            {toolchains.length > 0 && (
              <Command.Group heading="语音工具链">
                {toolchains.map((tool) => (
                  <Command.Item
                    key={tool.id}
                    value={`${tool.name} ${tool.category} ${tool.description}`}
                    onSelect={() =>
                      runAndClose(() => {
                        const href = safeExternalUrl(tool.source_url);
                        if (href) window.open(href, "_blank", "noopener,noreferrer");
                      })
                    }
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-tinted)] text-[var(--ink-secondary)]">
                      <Wrench className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{tool.name}</div>
                      <div className="truncate text-xs text-[var(--ink-muted)]">
                        {tool.description}
                      </div>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            <Command.Group heading="快捷操作">
              <Command.Item
                value="导入本地试听 音频 视频 图片 import local"
                onSelect={() => runAndClose(onImportLocal)}
              >
                <Upload className="h-4 w-4 text-[var(--ink-secondary)]" />
                <span>导入本地音频 / 视频 / 图片</span>
              </Command.Item>
              <Command.Item
                value="切换主题 浅色 深色 theme dark light"
                onSelect={() => runAndClose(onToggleTheme)}
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4 text-[var(--ink-secondary)]" />
                ) : (
                  <Moon className="h-4 w-4 text-[var(--ink-secondary)]" />
                )}
                <span>{theme === "dark" ? "切换到浅色模式" : "切换到深色模式"}</span>
              </Command.Item>
              <Command.Item
                value="重置筛选 clear reset filters"
                onSelect={() => runAndClose(onResetFilters)}
              >
                <RotateCcw className="h-4 w-4 text-[var(--ink-secondary)]" />
                <span>重置所有筛选条件</span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
