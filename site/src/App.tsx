import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { Toaster, toast } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TopBar } from "@/components/TopBar";
import { CommandPalette } from "@/components/CommandPalette";
import {
  CharacterSidebar,
  MobileCharacterRailAndDrawer,
} from "@/components/CharacterNav";
import { DropOverlay, LocalSandbox } from "@/components/LocalSandbox";
import { WaveformDock, type WaveformDockHandle } from "@/components/WaveformDock";
import { MediaLightbox } from "@/components/MediaLightbox";
import { AssetCatalog } from "@/components/AssetCatalog";
import { useTheme } from "@/hooks/useTheme";
import {
  CATEGORY_LABELS,
  detectFileKind,
  formatBytes,
  getCharacterAccent,
  safeExternalUrl,
} from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type {
  AssetEntry,
  AudioTrack,
  CatalogData,
  LightboxPayload,
  LocalPreviewEntry,
  SandboxItem,
} from "@/types/catalog";

export function App() {
  const { theme, toggleTheme } = useTheme();

  const [catalog, setCatalog] = useState<CatalogData | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);

  const [selectedSlug, setSelectedSlug] = useState("");
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [previewOnly, setPreviewOnly] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [commandOpen, setCommandOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<LightboxPayload | null>(null);

  const [sandboxItems, setSandboxItems] = useState<SandboxItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const dragDepthRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const sandboxRef = useRef<SandboxItem[]>([]);

  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [playSignal, setPlaySignal] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const dockRef = useRef<WaveformDockHandle | null>(null);

  useEffect(() => {
    sandboxRef.current = sandboxItems;
  }, [sandboxItems]);

  // Revoke any remaining ObjectURLs on unmount
  useEffect(() => {
    return () => {
      sandboxRef.current.forEach((it) => URL.revokeObjectURL(it.media_src));
    };
  }, []);

  // Load catalog.json
  const fetchCatalog = useCallback(() => {
    setLoading(true);
    setLoadError(false);
    fetch("./catalog.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<CatalogData>;
      })
      .then((data) => {
        setCatalog(data);
        setLoading(false);
      })
      .catch(() => {
        setLoadError(true);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Filtering
  const filteredAssets = useMemo(() => {
    if (!catalog) return [];
    const q = query.trim().toLowerCase();
    return catalog.assets.filter((item) => {
      if (selectedSlug && item.slug !== selectedSlug) return false;
      if (category && item.category !== category) return false;
      if (previewOnly && item.media_kind === "none") return false;
      if (q) {
        const hay = [
          item.title,
          item.notes || "",
          item.author,
          item.character,
          ...item.aliases,
          ...item.tags,
          item.format,
          item.category,
          CATEGORY_LABELS[item.category] || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog, selectedSlug, category, previewOnly, query]);

  const filteredLocalMedia = useMemo(() => {
    if (!catalog) return [];
    const q = query.trim().toLowerCase();
    return (catalog.local_media || []).filter((item) => {
      if (selectedSlug && item.slug !== selectedSlug) return false;
      if (q) {
        const hay = [
          item.title,
          item.character,
          ...item.aliases,
          item.format,
          item.media_kind,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog, selectedSlug, query]);

  // Scoped assets for category counts (respects selected character, search, previewOnly)
  const categoryScopeAssets = useMemo(() => {
    if (!catalog) return [];
    const q = query.trim().toLowerCase();
    return catalog.assets.filter((item) => {
      if (selectedSlug && item.slug !== selectedSlug) return false;
      if (previewOnly && item.media_kind === "none") return false;
      if (q) {
        const hay = [
          item.title,
          item.notes || "",
          item.author,
          item.character,
          ...item.aliases,
          ...item.tags,
          item.format,
          item.category,
          CATEGORY_LABELS[item.category] || "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [catalog, selectedSlug, previewOnly, query]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    categoryScopeAssets.forEach((it) => {
      map.set(it.category, (map.get(it.category) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([cat, count]) => ({ category: cat, count }))
      .sort((a, b) => b.count - a.count);
  }, [categoryScopeAssets]);

  // Reset category filter if switching character/search leaves current category empty
  useEffect(() => {
    if (!category || !catalog) return;
    const stillValid = categoryCounts.some((row) => row.category === category);
    if (!stillValid) setCategory("");
  }, [category, categoryCounts, catalog]);

  const activeCharacter = useMemo(
    () => catalog?.characters.find((c) => c.slug === selectedSlug),
    [catalog, selectedSlug]
  );

  // Audio queue
  const audioQueue = useMemo<AudioTrack[]>(() => {
    const queue: AudioTrack[] = [];
    sandboxItems.forEach((it) => {
      if (it.media_kind === "audio") {
        queue.push({
          key: it.key,
          title: it.title,
          subtitle: `本地文件 · ${formatBytes(it.size)}`,
          src: it.media_src,
          color: theme === "dark" ? "#0A84FF" : "#0071E3",
          isLocalObject: true,
        });
      }
    });
    filteredLocalMedia.forEach((it) => {
      if (it.media_kind === "audio") {
        const accent = getCharacterAccent(it.slug);
        queue.push({
          key: `preview:${it.media_src}`,
          title: it.title,
          subtitle: `${it.character} · 预览音频`,
          src: it.media_src,
          color: theme === "dark" ? accent.darkFg : accent.fg,
          isLocalObject: false,
        });
      }
    });
    filteredAssets.forEach((it) => {
      if (it.media_kind === "audio") {
        const accent = getCharacterAccent(it.slug);
        queue.push({
          key: `asset:${it.id}`,
          title: it.title,
          subtitle: `${it.character} · ${CATEGORY_LABELS[it.category] || it.category}`,
          src: it.media_src,
          color: theme === "dark" ? accent.darkFg : accent.fg,
          isLocalObject: false,
        });
      }
    });
    return queue;
  }, [sandboxItems, filteredLocalMedia, filteredAssets, theme]);

  const pauseAllVideos = useCallback(() => {
    document.querySelectorAll("video").forEach((v) => {
      if (!v.paused) v.pause();
    });
  }, []);

  const triggerTrack = useCallback(
    (track: AudioTrack) => {
      pauseAllVideos();
      setCurrentTrack(track);
      setPlaySignal((n) => n + 1);
    },
    [pauseAllVideos]
  );

  const stepTrack = useCallback(
    (delta: number) => {
      if (audioQueue.length === 0) return;
      const idx = currentTrack
        ? audioQueue.findIndex((t) => t.key === currentTrack.key)
        : -1;
      const nextIdx =
        idx === -1 ? 0 : (idx + delta + audioQueue.length) % audioQueue.length;
      triggerTrack(audioQueue[nextIdx]);
    },
    [audioQueue, currentTrack, triggerTrack]
  );

  // Add local files (zero upload)
  const addLocalFiles = useCallback(
    (fileList: FileList | null) => {
      const files = Array.from(fileList || []);
      const added: SandboxItem[] = [];
      files.forEach((file) => {
        const kind = detectFileKind(file);
        if (kind === "none") return;
        const src = URL.createObjectURL(file);
        added.push({
          key: `local:${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          title: file.name,
          media_kind: kind,
          media_src: src,
          size: file.size,
          format: (file.name.split(".").pop() || kind).toLowerCase(),
        });
      });

      if (added.length === 0) {
        if (files.length > 0) {
          toast.error("暂不支持该文件格式，请导入音视频或图片文件。");
        }
        return;
      }

      setSandboxItems((prev) => [...added, ...prev]);
      toast.success(`已添加 ${added.length} 个本地文件`);

      if (added.length === 1 && added[0].media_kind === "audio") {
        const first = added[0];
        triggerTrack({
          key: first.key,
          title: first.title,
          subtitle: `本地文件 · ${formatBytes(first.size)}`,
          src: first.media_src,
          color: theme === "dark" ? "#0A84FF" : "#0071E3",
          isLocalObject: true,
        });
      }
    },
    [theme, triggerTrack]
  );

  const removeSandboxItem = useCallback(
    (key: string) => {
      setSandboxItems((prev) => {
        const target = prev.find((x) => x.key === key);
        if (target) URL.revokeObjectURL(target.media_src);
        return prev.filter((x) => x.key !== key);
      });
      if (currentTrack?.key === key) {
        dockRef.current?.pause();
        setCurrentTrack(null);
        setIsPlaying(false);
      }
    },
    [currentTrack]
  );

  const clearSandbox = useCallback(() => {
    setSandboxItems((prev) => {
      const playingLocal =
        currentTrack && prev.some((x) => x.key === currentTrack.key);
      if (playingLocal) {
        dockRef.current?.pause();
        setCurrentTrack(null);
        setIsPlaying(false);
      }
      prev.forEach((x) => URL.revokeObjectURL(x.media_src));
      return [];
    });
    toast.success("已清空本地试听列表");
  }, [currentTrack]);

  // Global window drag & drop
  useEffect(() => {
    const hasFiles = (e: DragEvent) =>
      Boolean(
        e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files")
      );

    const onDragEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepthRef.current += 1;
      setDragActive(true);
    };
    const onDragOver = (e: DragEvent) => {
      if (hasFiles(e)) e.preventDefault();
    };
    const onDragLeave = () => {
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) setDragActive(false);
    };
    const onDrop = (e: DragEvent) => {
      if (!e.dataTransfer?.files?.length) return;
      e.preventDefault();
      dragDepthRef.current = 0;
      setDragActive(false);
      addLocalFiles(e.dataTransfer.files);
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [addLocalFiles]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName || "";
      const typing =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        Boolean(target?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((open) => !open);
        return;
      }

      if (e.key === "/" && !typing && !commandOpen && !lightboxItem) {
        e.preventDefault();
        setCommandOpen(true);
        return;
      }

      if (
        e.key === " " &&
        !typing &&
        currentTrack &&
        !commandOpen &&
        !lightboxItem
      ) {
        e.preventDefault();
        dockRef.current?.togglePlayPause();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [commandOpen, lightboxItem, currentTrack]);

  const resetFilters = useCallback(() => {
    setSelectedSlug("");
    setCategory("");
    setQuery("");
    setPreviewOnly(false);
  }, []);

  const handlePlayAsset = useCallback(
    (item: AssetEntry) => {
      const accent = getCharacterAccent(item.slug);
      triggerTrack({
        key: `asset:${item.id}`,
        title: item.title,
        subtitle: `${item.character} · ${CATEGORY_LABELS[item.category] || item.category}`,
        src: item.media_src,
        color: theme === "dark" ? accent.darkFg : accent.fg,
        isLocalObject: false,
      });
    },
    [theme, triggerTrack]
  );

  const handlePlayLocalMedia = useCallback(
    (item: LocalPreviewEntry) => {
      const accent = getCharacterAccent(item.slug);
      triggerTrack({
        key: `preview:${item.media_src}`,
        title: item.title,
        subtitle: `${item.character} · 预览音频`,
        src: item.media_src,
        color: theme === "dark" ? accent.darkFg : accent.fg,
        isLocalObject: false,
      });
    },
    [theme, triggerTrack]
  );

  const handleCommandSelectAsset = useCallback(
    (item: AssetEntry) => {
      if (item.media_kind === "audio") {
        handlePlayAsset(item);
      } else if (item.media_kind === "image" || item.media_kind === "video") {
        setLightboxItem({
          title: item.title,
          media_kind: item.media_kind,
          media_src: item.media_src,
          meta: `${item.character} · ${CATEGORY_LABELS[item.category] || item.category} · ${item.verified_at}`,
          notes: item.notes,
          source_url: item.source_url,
        });
      } else {
        setSelectedSlug(item.slug);
        setQuery(item.title);
        const href = safeExternalUrl(item.source_url);
        if (href) {
          toast.info(`已筛选至 ${item.title}`);
        }
      }
    },
    [handlePlayAsset]
  );

  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={300}>
        <div
          className={cn(
            "min-h-dvh bg-[var(--canvas)] text-[var(--ink)] transition-colors duration-200",
            currentTrack ? "pb-36 md:pb-28" : "pb-10"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="audio/*,video/*,image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) {
                addLocalFiles(e.target.files);
                e.target.value = "";
              }
            }}
          />

          <TopBar
            query={query}
            onQueryChange={setQuery}
            onOpenCommand={() => setCommandOpen(true)}
            onImportClick={() => fileInputRef.current?.click()}
            onBrandClick={() => {
              resetFilters();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            theme={theme}
            onToggleTheme={toggleTheme}
          />

          <main className="mx-auto max-w-[1360px] px-4 pt-5 md:px-6 md:pt-7">
            {loading ? (
              <div className="flex flex-col gap-4 py-8">
                <div className="h-10 w-48 animate-pulse rounded-2xl bg-[var(--surface-tinted)]" />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[0, 1, 2, 3, 4, 5].map((n) => (
                    <div
                      key={n}
                      className="h-44 animate-pulse rounded-[20px] bg-[var(--surface)] shadow-[var(--shadow-card)]"
                    />
                  ))}
                </div>
              </div>
            ) : loadError || !catalog ? (
              <div className="apple-card mx-auto my-12 max-w-lg p-10 text-center">
                <h1 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                  未能读取资源索引
                </h1>
                <p className="mt-2 text-[14px] text-[var(--ink-muted)]">
                  请先在仓库根目录运行{" "}
                  <code className="rounded bg-[var(--surface-tinted)] px-1.5 py-0.5 text-[13px] text-[var(--ink)]">
                    python scripts/build_site.py
                  </code>{" "}
                  生成 <code className="text-[13px]">site/public/catalog.json</code>。
                </p>
                <button
                  type="button"
                  onClick={fetchCatalog}
                  className="mt-5 inline-flex h-9 items-center rounded-full bg-[var(--accent)] px-5 text-[13px] font-medium text-white hover:bg-[var(--accent-hover)]"
                >
                  重新加载
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
                <CharacterSidebar
                  characters={catalog.characters}
                  totalAssets={catalog.stats.assets}
                  selectedSlug={selectedSlug}
                  onSelectSlug={setSelectedSlug}
                  theme={theme}
                />

                <div className="min-w-0 flex-1">
                  <div className="mb-5 lg:hidden">
                    <MobileCharacterRailAndDrawer
                      characters={catalog.characters}
                      totalAssets={categoryScopeAssets.length}
                      allAssetsCount={catalog.stats.assets}
                      selectedSlug={selectedSlug}
                      onSelectSlug={setSelectedSlug}
                      category={category}
                      onCategoryChange={setCategory}
                      categoryCounts={categoryCounts}
                      previewOnly={previewOnly}
                      onPreviewOnlyChange={setPreviewOnly}
                      theme={theme}
                    />
                  </div>

                  <LocalSandbox
                    items={sandboxItems}
                    currentTrackKey={currentTrack?.key || ""}
                    isPlaying={isPlaying}
                    onAddClick={() => fileInputRef.current?.click()}
                    onPlayItem={(it) => {
                      triggerTrack({
                        key: it.key,
                        title: it.title,
                        subtitle: `本地文件 · ${formatBytes(it.size)}`,
                        src: it.media_src,
                        color: theme === "dark" ? "#0A84FF" : "#0071E3",
                        isLocalObject: true,
                      });
                    }}
                    onPreviewItem={(it) => {
                      if (it.media_kind === "image" || it.media_kind === "video") {
                        setLightboxItem({
                          title: it.title,
                          media_kind: it.media_kind,
                          media_src: it.media_src,
                          meta: `本地文件 · ${it.format.toUpperCase()} · ${formatBytes(it.size)}`,
                          notes: "仅在当前浏览器离线打开，未上传。",
                        });
                      }
                    }}
                    onRemoveItem={removeSandboxItem}
                    onClearAll={clearSandbox}
                  />

                  <AssetCatalog
                    activeCharacter={activeCharacter}
                    assets={filteredAssets}
                    totalAssetsCount={categoryScopeAssets.length}
                    category={category}
                    onCategoryChange={setCategory}
                    categoryCounts={categoryCounts}
                    previewOnly={previewOnly}
                    onPreviewOnlyChange={setPreviewOnly}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                    localMedia={filteredLocalMedia}
                    toolchains={catalog.toolchains}
                    currentTrackKey={currentTrack?.key || ""}
                    isPlaying={isPlaying}
                    theme={theme}
                    onPlayAsset={handlePlayAsset}
                    onPlayLocalMedia={handlePlayLocalMedia}
                    onOpenLightbox={(payload) => {
                      dockRef.current?.pause();
                      setLightboxItem(payload);
                    }}
                    onResetFilters={resetFilters}
                  />
                </div>
              </div>
            )}
          </main>

          <footer className="mx-auto mt-14 max-w-[1360px] border-t border-[var(--hairline)] px-4 pt-6 md:px-6">
            <div className="flex flex-col gap-2 text-[12.5px] text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between">
              <p>
                仅限 SFW 内容。仓库原创元数据与脚本采用 MIT 协议，第三方作品版权归原作者所有。
              </p>
              <p className="flex items-center gap-2">
                <a
                  href="https://github.com/sanyue-7/cyber-pet-atlas"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--ink-secondary)] hover:text-[var(--accent)]"
                >
                  GitHub 仓库
                </a>
                {catalog?.generated_at && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      索引更新于 {catalog.generated_at.slice(0, 10)}
                    </span>
                  </>
                )}
              </p>
            </div>
          </footer>

          <WaveformDock
            ref={dockRef}
            track={currentTrack}
            playSignal={playSignal}
            theme={theme}
            canStep={audioQueue.length > 1}
            onPrev={() => stepTrack(-1)}
            onNext={() => stepTrack(1)}
            onClose={() => {
              setCurrentTrack(null);
              setIsPlaying(false);
            }}
            onPlayingChange={setIsPlaying}
            onBeforePlay={pauseAllVideos}
          />

          <MediaLightbox
            item={lightboxItem}
            onOpenChange={(open) => {
              if (!open) setLightboxItem(null);
            }}
            onVideoPlay={() => dockRef.current?.pause()}
          />

          {catalog && (
            <CommandPalette
              open={commandOpen}
              onOpenChange={setCommandOpen}
              characters={catalog.characters}
              assets={catalog.assets}
              toolchains={catalog.toolchains}
              theme={theme}
              onSelectCharacter={setSelectedSlug}
              onSelectAsset={handleCommandSelectAsset}
              onToggleTheme={toggleTheme}
              onImportLocal={() => fileInputRef.current?.click()}
              onResetFilters={resetFilters}
            />
          )}

          <DropOverlay visible={dragActive} />

          <Toaster
            position="bottom-center"
            offset={currentTrack ? 104 : 24}
            theme={theme}
            toastOptions={{
              className:
                "!rounded-2xl !border-[var(--glass-border)] !bg-[var(--glass-bg-strong)] !text-[var(--ink)] !backdrop-blur-2xl !shadow-[var(--shadow-float)]",
            }}
          />
        </div>
      </TooltipProvider>
    </MotionConfig>
  );
}

export default App;
