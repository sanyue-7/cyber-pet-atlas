import { motion } from "motion/react";
import {
  ArrowUpRight,
  AudioWaveform,
  Copy,
  Eye,
  LayoutGrid,
  List,
  Pause,
  Play,
  RotateCcw,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Theme } from "@/hooks/useTheme";
import {
  CATEGORY_LABELS,
  STORAGE_LABELS,
  TOOLCHAIN_CATEGORY_LABELS,
  copyToClipboard,
  formatBytes,
  getCharacterAccent,
  isVoiceCategory,
  safeExternalUrl,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type {
  AssetEntry,
  CharacterEntry,
  LightboxPayload,
  LocalPreviewEntry,
  ToolchainEntry,
} from "@/types/catalog";

interface AssetCatalogProps {
  activeCharacter: CharacterEntry | undefined;
  assets: AssetEntry[];
  totalAssetsCount: number;
  category: string;
  onCategoryChange: (cat: string) => void;
  categoryCounts: Array<{ category: string; count: number }>;
  previewOnly: boolean;
  onPreviewOnlyChange: (val: boolean) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (mode: "grid" | "list") => void;
  localMedia: LocalPreviewEntry[];
  toolchains: ToolchainEntry[];
  currentTrackKey: string;
  isPlaying: boolean;
  theme: Theme;
  onPlayAsset: (asset: AssetEntry) => void;
  onPlayLocalMedia: (entry: LocalPreviewEntry) => void;
  onOpenLightbox: (payload: LightboxPayload) => void;
  onResetFilters: () => void;
}

const SPRING = { type: "spring" as const, stiffness: 450, damping: 34 };

export function AssetCatalog({
  activeCharacter,
  assets,
  totalAssetsCount,
  category,
  onCategoryChange,
  categoryCounts,
  previewOnly,
  onPreviewOnlyChange,
  viewMode,
  onViewModeChange,
  localMedia,
  toolchains,
  currentTrackKey,
  isPlaying,
  theme,
  onPlayAsset,
  onPlayLocalMedia,
  onOpenLightbox,
  onResetFilters,
}: AssetCatalogProps) {
  const handleCopy = async (url: string) => {
    const ok = await copyToClipboard(url);
    if (ok) toast.success("已复制上游链接");
    else toast.error("复制失败，请手动复制");
  };

  return (
    <div className="min-w-0 flex-1">
      {/* Built-in preview/ media gallery */}
      {localMedia.length > 0 && (
        <section aria-label="仓库内置预览素材" className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <h2 className="text-[17px] font-semibold tracking-tight text-[var(--ink)]">
              角色预览素材
            </h2>
            <span className="tabular-nums rounded-full bg-[var(--surface-tinted)] px-2 py-0.5 text-[12px] font-medium text-[var(--ink-secondary)]">
              {localMedia.length}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {localMedia.map((item) => {
              const trackKey = `preview:${item.media_src}`;
              const active = currentTrackKey === trackKey && isPlaying;
              return (
                <article
                  key={item.media_src}
                  className="apple-card group overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (item.media_kind === "audio") {
                        onPlayLocalMedia(item);
                      } else if (
                        item.media_kind === "image" ||
                        item.media_kind === "video"
                      ) {
                        onOpenLightbox({
                          title: item.title,
                          media_kind: item.media_kind,
                          media_src: item.media_src,
                          meta: `${item.character} · ${item.format.toUpperCase()} · ${formatBytes(item.size)}`,
                          notes: "仓库 preview 目录内置预览素材",
                        });
                      }
                    }}
                    className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-[var(--surface-tinted)] text-left"
                  >
                    {item.media_kind === "image" ? (
                      <img
                        src={item.media_src}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : item.media_kind === "video" ? (
                      <video
                        src={item.media_src}
                        muted
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-[var(--accent)]">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-soft)]">
                          {active ? (
                            <Pause className="h-5 w-5 fill-current" />
                          ) : (
                            <Play className="h-5 w-5 translate-x-[1px] fill-current" />
                          )}
                        </span>
                        <span className="text-[12.5px] font-medium">
                          {active ? "正在试听" : "点击试听音频"}
                        </span>
                      </div>
                    )}
                  </button>
                  <div className="px-4 py-3">
                    <p className="truncate text-[14px] font-semibold tracking-tight text-[var(--ink)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 tabular-nums text-[12px] text-[var(--ink-muted)]">
                      {item.character} · {item.format.toUpperCase()} ·{" "}
                      {formatBytes(item.size)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Header & filter toolbar */}
      <section aria-label="筛选与视图控制" className="mb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5">
              <h1 className="truncate text-[26px] font-semibold leading-tight tracking-tight text-[var(--ink)] sm:text-[30px]">
                {activeCharacter ? activeCharacter.character : "全部角色"}
              </h1>
              <span className="shrink-0 tabular-nums text-[14px] font-medium text-[var(--ink-muted)]">
                {assets.length} 条资源
              </span>
            </div>
            {activeCharacter && (
              <p className="mt-1.5 max-w-[65ch] text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
                {activeCharacter.aliases.length > 0 && (
                  <span className="text-[var(--ink-muted)]">
                    别名：{activeCharacter.aliases.join(" / ")} ·{" "}
                  </span>
                )}
                {activeCharacter.summary}
              </p>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {/* Desktop category select */}
            <div className="hidden lg:block">
              <Select
                value={category || "__all__"}
                onValueChange={(val) =>
                  onCategoryChange(val === "__all__" ? "" : val)
                }
              >
                <SelectTrigger aria-label="按分类筛选">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="__all__">
                    全部分类 ({totalAssetsCount})
                  </SelectItem>
                  {categoryCounts.map((row) => (
                    <SelectItem key={row.category} value={row.category}>
                      {CATEGORY_LABELS[row.category] || row.category} (
                      {row.count})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Desktop preview-only switch */}
            <label className="hidden cursor-pointer select-none items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-3 py-1.5 text-[13px] font-medium text-[var(--ink-secondary)] shadow-[var(--shadow-pill)] lg:inline-flex">
              <span>仅看含预览</span>
              <Switch
                checked={previewOnly}
                onCheckedChange={onPreviewOnlyChange}
              />
            </label>

            {/* Segmented grid / list control with spring sliding pill */}
            <div
              role="radiogroup"
              aria-label="布局模式"
              className="relative inline-flex items-center rounded-full bg-[var(--surface-tinted)] p-1"
            >
              {(["grid", "list"] as const).map((mode) => {
                const active = viewMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onViewModeChange(mode)}
                    className={cn(
                      "relative inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-colors",
                      active
                        ? "text-[var(--ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="view-mode-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-full bg-[var(--surface)] shadow-[var(--shadow-pill)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      {mode === "grid" ? (
                        <>
                          <LayoutGrid className="h-3.5 w-3.5" />
                          <span>网格</span>
                        </>
                      ) : (
                        <>
                          <List className="h-3.5 w-3.5" />
                          <span>列表</span>
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog cards / rows */}
      {assets.length === 0 ? (
        <div className="apple-card flex flex-col items-center justify-center px-6 py-16 text-center">
          <p className="text-[16px] font-semibold tracking-tight text-[var(--ink)]">
            没有匹配的资源
          </p>
          <p className="mt-1.5 text-[13.5px] text-[var(--ink-muted)]">
            换个别名关键词试试，或取消「仅看含预览」开关。
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>重置筛选</span>
          </button>
        </div>
      ) : (
        <section
          aria-label="资源列表"
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
              : "flex flex-col gap-2.5"
          }
        >
          {assets.map((item) => {
            const accent = getCharacterAccent(item.slug);
            const fg = theme === "dark" ? accent.darkFg : accent.fg;
            const trackKey = `asset:${item.id}`;
            const activeAudio = currentTrackKey === trackKey && isPlaying;
            const href = safeExternalUrl(item.source_url);
            const catLabel = CATEGORY_LABELS[item.category] || item.category;
            const storageLabel =
              STORAGE_LABELS[item.storage_type] || item.storage_type;
            const metaLine = [catLabel, item.format, storageLabel, item.license]
              .filter(Boolean)
              .join(" · ");

            if (viewMode === "list") {
              return (
                <article
                  key={item.id}
                  className="apple-card flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[var(--ink-muted)]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: fg }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-[var(--ink-secondary)]">
                        {item.character}
                      </span>
                      <span>· {metaLine}</span>
                    </div>
                    <h3 className="mt-1 truncate text-[15px] font-semibold tracking-tight text-[var(--ink)]">
                      {item.title}
                    </h3>
                    {item.notes && (
                      <p className="mt-0.5 truncate text-[13px] text-[var(--ink-secondary)]">
                        {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {item.media_kind === "audio" && (
                      <button
                        type="button"
                        onClick={() => onPlayAsset(item)}
                        className={cn(
                          "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-colors",
                          activeAudio
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90"
                        )}
                      >
                        {activeAudio ? (
                          <Pause className="h-3 w-3 fill-current" />
                        ) : (
                          <Play className="h-3 w-3 fill-current" />
                        )}
                        <span>{activeAudio ? "暂停" : "试听"}</span>
                      </button>
                    )}

                    {(item.media_kind === "image" ||
                      item.media_kind === "video") && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLightbox({
                            title: item.title,
                            media_kind: item.media_kind as "image" | "video",
                            media_src: item.media_src,
                            meta: `${item.character} · ${metaLine} · ${item.verified_at}`,
                            notes: item.notes,
                            source_url: item.source_url,
                          })
                        }
                        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 text-[12.5px] font-medium text-[var(--accent)] transition-opacity hover:opacity-90"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>预览</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(item.source_url)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--surface-tinted)] px-3 text-[12.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--hairline-strong)] hover:text-[var(--ink)]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制链接</span>
                    </button>

                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[var(--surface-tinted)] px-3 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--hairline-strong)]"
                      >
                        <span>来源</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              );
            }

            return (
              <article
                key={item.id}
                className="apple-card flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-[12px] text-[var(--ink-muted)]">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: fg }}
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium text-[var(--ink-secondary)]">
                      {item.character}
                    </span>
                    <span className="shrink-0">· {catLabel}</span>
                  </div>

                  <h3 className="mt-2 truncate text-[16px] font-semibold tracking-tight text-[var(--ink)]">
                    {item.title}
                  </h3>

                  {item.notes && (
                    <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-[var(--ink-secondary)]">
                      {item.notes}
                    </p>
                  )}

                  {(item.media_kind === "image" ||
                    item.media_kind === "video") && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox({
                          title: item.title,
                          media_kind: item.media_kind as "image" | "video",
                          media_src: item.media_src,
                          meta: `${item.character} · ${metaLine} · ${item.verified_at}`,
                          notes: item.notes,
                          source_url: item.source_url,
                        })
                      }
                      className="mt-3.5 block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[var(--surface-tinted)]"
                    >
                      {item.media_kind === "image" ? (
                        <img
                          src={item.media_src}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                        />
                      ) : (
                        <video
                          src={item.media_src}
                          muted
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  )}

                  {isVoiceCategory(item.category) &&
                    item.media_kind !== "audio" && (
                      <div className="mt-3.5 flex items-center gap-2 rounded-xl bg-[var(--surface-tinted)]/75 px-3 py-2 text-[12px] text-[var(--ink-muted)]">
                        <AudioWaveform className="h-3.5 w-3.5 shrink-0" />
                        <span>暂无直链试听，可下载音频后拖入本地试听。</span>
                      </div>
                    )}
                </div>

                <div className="mt-4 flex flex-col gap-3 border-t border-[var(--hairline)] pt-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--ink-muted)]">
                    <span className="truncate">
                      {item.format} · {storageLabel}
                    </span>
                    <span className="shrink-0 truncate">{item.author}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.media_kind === "audio" && (
                      <button
                        type="button"
                        onClick={() => onPlayAsset(item)}
                        className={cn(
                          "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-colors",
                          activeAudio
                            ? "bg-[var(--accent)] text-white"
                            : "bg-[var(--accent-soft)] text-[var(--accent)] hover:opacity-90"
                        )}
                      >
                        {activeAudio ? (
                          <Pause className="h-3 w-3 fill-current" />
                        ) : (
                          <Play className="h-3 w-3 fill-current" />
                        )}
                        <span>{activeAudio ? "暂停" : "试听"}</span>
                      </button>
                    )}

                    {(item.media_kind === "image" ||
                      item.media_kind === "video") && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLightbox({
                            title: item.title,
                            media_kind: item.media_kind as "image" | "video",
                            media_src: item.media_src,
                            meta: `${item.character} · ${metaLine} · ${item.verified_at}`,
                            notes: item.notes,
                            source_url: item.source_url,
                          })
                        }
                        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 text-[12.5px] font-medium text-[var(--accent)] transition-opacity hover:opacity-90"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>预览</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(item.source_url)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[var(--surface-tinted)] px-3 text-[12.5px] font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--hairline-strong)] hover:text-[var(--ink)]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>复制链接</span>
                    </button>

                    {href && (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto inline-flex h-8 items-center gap-1 rounded-full px-2.5 text-[12.5px] font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)]"
                      >
                        <span>查看来源</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Voice toolchains */}
      {toolchains.length > 0 && (
        <section aria-label="常用语音工具链" className="mt-12">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2 className="text-[19px] font-semibold tracking-tight text-[var(--ink)]">
              常用语音工具链
            </h2>
            <a
              href="https://github.com/sanyue-7/cyber-pet-atlas/tree/main/voices"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--accent)] hover:opacity-80"
            >
              <span>查看语音指南</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {toolchains.map((tool) => {
              const href = safeExternalUrl(tool.source_url);
              return (
                <a
                  key={tool.id}
                  href={href || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-card group flex items-start justify-between gap-4 p-5"
                >
                  <div className="flex min-w-0 items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-tinted)] text-[var(--ink-secondary)]">
                      <Wrench className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold tracking-tight text-[var(--ink)]">
                          {tool.name}
                        </span>
                        <span className="text-[12px] text-[var(--ink-muted)]">
                          {TOOLCHAIN_CATEGORY_LABELS[tool.category] ||
                            tool.category}
                        </span>
                      </div>
                      <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                        {tool.description}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
                </a>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
