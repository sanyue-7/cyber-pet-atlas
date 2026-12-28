import { ArrowUpRight, Copy } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { copyToClipboard, safeExternalUrl } from "@/lib/catalog";
import type { LightboxPayload } from "@/types/catalog";

interface MediaLightboxProps {
  item: LightboxPayload | null;
  onOpenChange: (open: boolean) => void;
  onVideoPlay: () => void;
}

export function MediaLightbox({
  item,
  onOpenChange,
  onVideoPlay,
}: MediaLightboxProps) {
  const sourceUrl = safeExternalUrl(item?.source_url);
  const copyTarget = sourceUrl || item?.media_src || "";

  const handleCopy = async () => {
    if (!copyTarget) return;
    const ok = await copyToClipboard(copyTarget);
    if (ok) toast.success("已复制链接");
    else toast.error("复制失败，请手动复制");
  };

  return (
    <Dialog open={Boolean(item)} onOpenChange={onOpenChange}>
      <DialogContent className="p-0">
        {item && (
          <>
            <div className="border-b border-[var(--hairline)] px-6 py-4 pr-14">
              <DialogTitle className="truncate">{item.title}</DialogTitle>
              <DialogDescription className="mt-0.5 truncate">
                {item.meta}
              </DialogDescription>
            </div>

            <div className="flex max-h-[68dvh] items-center justify-center bg-black/5 p-4 dark:bg-black/45">
              {item.media_kind === "video" ? (
                <video
                  src={item.media_src}
                  controls
                  autoPlay
                  playsInline
                  onPlay={onVideoPlay}
                  className="max-h-[60dvh] w-auto max-w-full rounded-2xl shadow-lg"
                />
              ) : (
                <img
                  src={item.media_src}
                  alt={item.title}
                  className="max-h-[60dvh] w-auto max-w-full rounded-2xl object-contain shadow-lg"
                />
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-[var(--hairline)] px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="min-w-0 flex-1 text-[13px] text-[var(--ink-muted)]">
                {item.notes || ""}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                {copyTarget && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--surface-tinted)] px-4 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-[var(--hairline-strong)]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>复制链接</span>
                  </button>
                )}
                {sourceUrl && (
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    <span>查看来源</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
