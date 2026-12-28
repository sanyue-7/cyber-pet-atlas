import { useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import WaveSurfer from "wavesurfer.js";
import {
  Pause,
  Play,
  Repeat1,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import type { Theme } from "@/hooks/useTheme";
import { formatTime } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import type { AudioTrack } from "@/types/catalog";

export interface WaveformDockHandle {
  togglePlayPause: () => void;
  pause: () => void;
}

interface WaveformDockProps {
  track: AudioTrack | null;
  playSignal: number;
  theme: Theme;
  canStep: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
  onPlayingChange: (playing: boolean) => void;
  onBeforePlay: () => void;
}

const RATES = ["0.75", "1", "1.25", "1.5"];

export const WaveformDock = forwardRef<WaveformDockHandle, WaveformDockProps>(
  function WaveformDock(
    {
      track,
      playSignal,
      theme,
      canStep,
      onPrev,
      onNext,
      onClose,
      onPlayingChange,
      onBeforePlay,
    },
    ref
  ) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const wsRef = useRef<WaveSurfer | null>(null);
    const loadedSrcRef = useRef<string>("");
    const loopRef = useRef(false);
    const rateRef = useRef(1);
    const volumeRef = useRef(0.85);
    const mutedRef = useRef(false);
    const canStepRef = useRef(canStep);
    const onNextRef = useRef(onNext);
    const onBeforePlayRef = useRef(onBeforePlay);
    const onPlayingChangeRef = useRef(onPlayingChange);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [loop, setLoop] = useState(false);
    const [rate, setRate] = useState("1");
    const [volume, setVolume] = useState(0.85);
    const [muted, setMuted] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
      loopRef.current = loop;
      rateRef.current = Number(rate) || 1;
      volumeRef.current = volume;
      mutedRef.current = muted;
      canStepRef.current = canStep;
      onNextRef.current = onNext;
      onBeforePlayRef.current = onBeforePlay;
      onPlayingChangeRef.current = onPlayingChange;
    }, [loop, rate, volume, muted, canStep, onNext, onBeforePlay, onPlayingChange]);

    // Mount WaveSurfer once the dock host is available
    useEffect(() => {
      if (!track || !hostRef.current) return;
      if (wsRef.current) return;

      const ws = WaveSurfer.create({
        container: hostRef.current,
        backend: "MediaElement",
        height: 36,
        barWidth: 2.5,
        barGap: 2,
        barRadius: 999,
        cursorWidth: 2,
        cursorColor: theme === "dark" ? "#0A84FF" : "#0071E3",
        waveColor:
          theme === "dark"
            ? "rgba(245, 245, 247, 0.22)"
            : "rgba(29, 29, 31, 0.16)",
        progressColor: theme === "dark" ? "#0A84FF" : "#0071E3",
        normalize: true,
        dragToSeek: true,
        autoplay: false,
      });

      ws.setVolume(mutedRef.current ? 0 : volumeRef.current);
      ws.setPlaybackRate(rateRef.current);

      ws.on("ready", () => {
        setIsLoading(false);
        setDuration(ws.getDuration() || 0);
        ws.setPlaybackRate(rateRef.current);
        ws.setVolume(mutedRef.current ? 0 : volumeRef.current);
      });

      ws.on("timeupdate", (t) => {
        setCurrentTime(t);
      });

      ws.on("play", () => {
        onBeforePlayRef.current();
        setIsPlaying(true);
        setErrorMsg("");
        onPlayingChangeRef.current(true);
      });

      ws.on("pause", () => {
        setIsPlaying(false);
        onPlayingChangeRef.current(false);
      });

      ws.on("finish", () => {
        if (loopRef.current) {
          ws.seekTo(0);
          ws.play().catch(() => {
            setErrorMsg("无法继续循环播放此音频。");
          });
        } else {
          setIsPlaying(false);
          onPlayingChangeRef.current(false);
          if (canStepRef.current) {
            onNextRef.current();
          }
        }
      });

      ws.on("error", () => {
        setIsLoading(false);
        setIsPlaying(false);
        onPlayingChangeRef.current(false);
        setErrorMsg("音频无法加载或远端禁止跨域直连，可下载后拖入本地试听。");
      });

      wsRef.current = ws;

      return () => {
        ws.destroy();
        wsRef.current = null;
        loadedSrcRef.current = "";
      };
      // Intentionally recreate only when dock visibility transitions from hidden -> shown
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [Boolean(track)]);

    // Sync waveform palette on theme switch
    useEffect(() => {
      if (!wsRef.current) return;
      wsRef.current.setOptions({
        waveColor:
          theme === "dark"
            ? "rgba(245, 245, 247, 0.22)"
            : "rgba(29, 29, 31, 0.16)",
        progressColor: theme === "dark" ? "#0A84FF" : "#0071E3",
        cursorColor: theme === "dark" ? "#0A84FF" : "#0071E3",
      });
    }, [theme]);

    // Load or toggle track when track/playSignal changes
    useEffect(() => {
      const ws = wsRef.current;
      if (!track || !ws) return;

      if (loadedSrcRef.current !== track.src) {
        loadedSrcRef.current = track.src;
        setErrorMsg("");
        setCurrentTime(0);
        setDuration(0);
        setIsLoading(true);
        onBeforePlayRef.current();

        ws.load(track.src)
          .then(() => {
            if (loadedSrcRef.current !== track.src) return;
            ws.setPlaybackRate(rateRef.current);
            ws.setVolume(mutedRef.current ? 0 : volumeRef.current);
            return ws.play();
          })
          .catch(() => {
            if (loadedSrcRef.current !== track.src) return;
            setIsLoading(false);
            setIsPlaying(false);
            onPlayingChangeRef.current(false);
            setErrorMsg("音频无法播放，可能是格式不受支持或远端禁止直连。");
          });
      } else {
        if (ws.isPlaying()) {
          ws.pause();
        } else {
          onBeforePlayRef.current();
          ws.play().catch(() => {
            setErrorMsg("浏览器阻止了自动播放，请点击播放按钮重试。");
          });
        }
      }
    }, [track, playSignal]);

    useImperativeHandle(ref, () => ({
      togglePlayPause: () => {
        const ws = wsRef.current;
        if (!ws || !track) return;
        if (ws.isPlaying()) {
          ws.pause();
        } else {
          onBeforePlayRef.current();
          ws.play().catch(() => {
            setErrorMsg("音频无法播放，请重试。");
          });
        }
      },
      pause: () => {
        const ws = wsRef.current;
        if (ws?.isPlaying()) ws.pause();
      },
    }));

    const handleRateChange = (nextRate: string) => {
      setRate(nextRate);
      wsRef.current?.setPlaybackRate(Number(nextRate) || 1);
    };

    const handleVolumeChange = (vals: number[]) => {
      const v = vals[0] ?? 0;
      setVolume(v);
      const nextMuted = v === 0;
      setMuted(nextMuted);
      wsRef.current?.setVolume(v);
    };

    const handleToggleMute = () => {
      const nextMuted = !muted;
      setMuted(nextMuted);
      wsRef.current?.setVolume(nextMuted ? 0 : volume || 0.85);
    };

    const handleClose = () => {
      wsRef.current?.pause();
      onPlayingChange(false);
      onClose();
    };

    return (
      <AnimatePresence>
        {track && (
          <motion.aside
            initial={{ y: 96, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 96, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            aria-label="音频波形播放器"
            className="pointer-events-none fixed inset-x-0 bottom-4 z-40 px-3 sm:px-6"
          >
            <div className="glass-float pointer-events-auto mx-auto flex max-w-[1040px] flex-col gap-2 rounded-[24px] px-4 py-3 sm:px-5">
              <div className="flex flex-wrap items-center gap-3 md:flex-nowrap md:gap-4">
                {/* Track identity */}
                <div className="flex min-w-0 flex-1 items-center gap-3 md:w-[210px] md:flex-none">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full shadow-sm"
                    style={{ backgroundColor: track.color || "var(--accent)" }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold tracking-tight text-[var(--ink)]">
                      {track.title}
                    </p>
                    <p className="truncate text-[11.5px] text-[var(--ink-muted)]">
                      {isLoading ? "正在解析波形..." : track.subtitle}
                    </p>
                  </div>
                </div>

                {/* Transport */}
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    disabled={!canStep}
                    onClick={onPrev}
                    aria-label="上一首"
                    title="上一首"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-tinted)] hover:text-[var(--ink)] disabled:opacity-35"
                  >
                    <SkipBack className="h-4 w-4 fill-current" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const ws = wsRef.current;
                      if (!ws) return;
                      if (ws.isPlaying()) ws.pause();
                      else {
                        onBeforePlay();
                        ws.play().catch(() =>
                          setErrorMsg("音频无法播放，请重试。")
                        );
                      }
                    }}
                    aria-label={isPlaying ? "暂停" : "播放"}
                    title="播放 / 暂停 (空格)"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--canvas)] shadow-sm transition-transform hover:scale-105 active:scale-95"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="h-4 w-4 translate-x-[1px] fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!canStep}
                    onClick={onNext}
                    aria-label="下一首"
                    title="下一首"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-tinted)] hover:text-[var(--ink)] disabled:opacity-35"
                  >
                    <SkipForward className="h-4 w-4 fill-current" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setLoop((v) => !v)}
                    aria-label="单曲循环"
                    aria-pressed={loop}
                    title="单曲循环"
                    className={cn(
                      "inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                      loop
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "text-[var(--ink-muted)] hover:bg-[var(--surface-tinted)] hover:text-[var(--ink)]"
                    )}
                  >
                    <Repeat1 className="h-4 w-4" />
                  </button>
                </div>

                {/* Waveform */}
                <div className="order-last flex w-full items-center gap-2.5 md:order-none md:w-auto md:min-w-0 md:flex-1">
                  <span className="w-9 shrink-0 text-right tabular-nums text-[11.5px] font-medium text-[var(--ink-muted)]">
                    {formatTime(currentTime)}
                  </span>
                  <div
                    ref={hostRef}
                    className="waveform-host min-w-0 flex-1 overflow-hidden rounded-lg"
                    aria-label="音频波形进度条"
                  />
                  <span className="w-9 shrink-0 tabular-nums text-[11.5px] font-medium text-[var(--ink-muted)]">
                    {formatTime(duration)}
                  </span>
                </div>

                {/* Right controls */}
                <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
                  <Select value={rate} onValueChange={handleRateChange}>
                    <SelectTrigger
                      aria-label="播放倍速"
                      className="h-8 gap-1 px-2.5 tabular-nums text-[12px]"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      {RATES.map((r) => (
                        <SelectItem
                          key={r}
                          value={r}
                          className="tabular-nums text-[12.5px]"
                        >
                          {r}x
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="hidden items-center gap-1.5 sm:flex">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      aria-label={muted ? "取消静音" : "静音"}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-tinted)] hover:text-[var(--ink)]"
                    >
                      {muted || volume === 0 ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                    <Slider
                      value={[muted ? 0 : volume]}
                      min={0}
                      max={1}
                      step={0.02}
                      onValueChange={handleVolumeChange}
                      aria-label="音量"
                      className="w-[74px]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="关闭播放器"
                    title="关闭播放器"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-tinted)] hover:text-[var(--ink)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-[var(--danger-soft)] px-3 py-1.5 text-[12px] text-[var(--danger)]">
                  {errorMsg}
                </p>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    );
  }
);
