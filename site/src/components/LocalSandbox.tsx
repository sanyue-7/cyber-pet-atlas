import { AnimatePresence, motion } from "motion/react";
import { AudioWaveform, Pause, Play, Plus, Trash2, Upload, X } from "lucide-react";
import { formatBytes } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { SandboxItem } from "@/types/catalog";

interface LocalSandboxProps {
  items: SandboxItem[];
  currentTrackKey: string;
  isPlaying: boolean;
  onAddClick: () => void;
  onPlayItem: (item: SandboxItem) => void;
  onPreviewItem: (item: SandboxItem) => void;
  onRemoveItem: (key: string) => void;
  onClearAll: () => void;
}

export function LocalSandbox({
  items,
  currentTrackKey,
  isPlaying,
  onAddClick,
  onPlayItem,
  onPreviewItem,
  onRemoveItem,
  onClearAll,
}: LocalSandboxProps) {
  if (items.length === 0) {
    return (
      <section aria-label="本地试听沙盒" className="mb-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-dashed border-[var(--hairline-strong)] bg-[var(--surface)]/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <AudioWaveform className="h-4 w-4" aria-hidden="true" />
            </span>
            <p className="text-[13px] leading-snug text-[var(--ink-secondary)]">
              将本地 <span className="font-medium text-[var(--ink)]">.mp3 / .wav / .ogg / .flac / .mp4 / .webm / .gif / .png / .webp</span> 拖入窗口即可离线试听预览，文件不会上传。
            </p>
          </div>
          <button
            type="button"
            onClick={onAddClick}
            className="shrink-0 self-start rounded-full bg-[var(--surface-tinted)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--hairline-strong)] sm:self-auto"
          >
            选择文件
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="本地试听与预览" className="mb-7">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-[16px] font-semibold tracking-tight text-[var(--ink)]">
            本地试听与预览
          </h2>
          <span className="tabular-nums rounded-full bg-[var(--surface-tinted)] px-2 py-0.5 text-[12px] font-medium text-[var(--ink-secondary)]">
            {items.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onAddClick}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--surface)] px-3 py-1 text-[12.5px] font-medium text-[var(--ink)] shadow-[var(--shadow-pill)] transition-colors hover:bg-[var(--surface-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>继续添加</span>
          </button>
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--danger-soft)] px-3 py-1 text-[12.5px] font-medium text-[var(--danger)] transition-colors hover:opacity-85"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>清空</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const active = item.key === currentTrackKey && isPlaying;
          return (
            <div
              key={item.key}
              className="apple-card flex items-center gap-3 p-3"
            >
              {item.media_kind === "image" ? (
                <img
                  src={item.media_src}
                  alt={item.title}
                  className="h-11 w-11 shrink-0 rounded-xl object-cover bg-[var(--surface-tinted)]"
                />
              ) : item.media_kind === "video" ? (
                <video
                  src={item.media_src}
                  muted
                  preload="metadata"
                  className="h-11 w-11 shrink-0 rounded-xl object-cover bg-[var(--surface-tinted)]"
                />
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <AudioWaveform className="h-5 w-5" aria-hidden="true" />
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-[var(--ink)]">
                  {item.title}
                </p>
                <p className="tabular-nums text-[12px] text-[var(--ink-muted)]">
                  {item.format.toUpperCase()} · {formatBytes(item.size)}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {item.media_kind === "audio" ? (
                  <button
                    type="button"
                    onClick={() => onPlayItem(item)}
                    className={cn(
                      "inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12.5px] font-medium transition-colors",
                      active
                        ? "bg-[var(--accent)] text-white"
                        : "bg-[var(--surface-tinted)] text-[var(--ink)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                    )}
                  >
                    {active ? (
                      <>
                        <Pause className="h-3 w-3 fill-current" />
                        <span>暂停</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        <span>试听</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPreviewItem(item)}
                    className="inline-flex h-8 items-center rounded-full bg-[var(--surface-tinted)] px-3 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
                  >
                    预览
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveItem(item.key)}
                  aria-label={`移除 ${item.title}`}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-tinted)] hover:text-[var(--ink)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function DropOverlay({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[var(--canvas)]/70 p-6 backdrop-blur-2xl"
          aria-hidden="true"
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.97, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className="glass-float flex max-w-md flex-col items-center gap-3 rounded-[32px] border-2 border-dashed border-[var(--accent)] px-12 py-10 text-center"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Upload className="h-6 w-6" />
            </span>
            <p className="text-[18px] font-semibold tracking-tight text-[var(--ink)]">
              松开即可本地试听或预览
            </p>
            <p className="text-[13px] text-[var(--ink-muted)]">
              支持音频、视频与图片，仅在当前浏览器离线打开
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
