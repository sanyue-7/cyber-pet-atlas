import type { MediaKind } from "@/types/catalog";

export const CATEGORY_LABELS: Record<string, string> = {
  "voice-model": "语音模型",
  "voice-sfx": "梗音效",
  "voice-ref": "参考干声",
  "2d": "2D 视觉",
  "2.5d-live2d": "2.5D Live2D",
  "3d-mmd-vrm": "3D 模型",
  "meme-image": "表情包",
  video: "视频",
  "desktop-pet": "桌宠",
  "theme-persona": "主题与人设",
  repo: "仓库",
};

export const STORAGE_LABELS: Record<string, string> = {
  indexed: "外链索引",
  hf: "Hugging Face",
  release: "Release",
  local: "仓库内置",
};

export const TOOLCHAIN_CATEGORY_LABELS: Record<string, string> = {
  "voice-conversion": "语音转换",
  "speech-synthesis": "语音合成",
};

export interface CharacterAccent {
  fg: string;
  darkFg: string;
  tint: string;
  darkTint: string;
  glyph: string;
}

export const CHARACTER_PALETTE: Record<string, CharacterAccent> = {
  "deepseek-whale": {
    fg: "#0066CC",
    darkFg: "#58A6FF",
    tint: "rgba(0, 102, 204, 0.12)",
    darkTint: "rgba(88, 166, 255, 0.16)",
    glyph: "鲸",
  },
  "gpt-chan": {
    fg: "#0E7A65",
    darkFg: "#34D399",
    tint: "rgba(14, 122, 101, 0.12)",
    darkTint: "rgba(52, 211, 153, 0.16)",
    glyph: "G",
  },
  "gemini-chan": {
    fg: "#4F46E5",
    darkFg: "#818CF8",
    tint: "rgba(79, 70, 229, 0.12)",
    darkTint: "rgba(129, 140, 248, 0.18)",
    glyph: "✦",
  },
  phoebe: {
    fg: "#B4690E",
    darkFg: "#FBBF24",
    tint: "rgba(180, 105, 14, 0.12)",
    darkTint: "rgba(251, 191, 36, 0.16)",
    glyph: "菲",
  },
  "phrolova-nuonuo": {
    fg: "#A23B68",
    darkFg: "#F472B6",
    tint: "rgba(162, 59, 104, 0.12)",
    darkTint: "rgba(244, 114, 182, 0.16)",
    glyph: "糯",
  },
  "tomori-penguin": {
    fg: "#3E5C76",
    darkFg: "#93C5FD",
    tint: "rgba(62, 92, 118, 0.14)",
    darkTint: "rgba(147, 197, 253, 0.16)",
    glyph: "企",
  },
  doro: {
    fg: "#C43B74",
    darkFg: "#F472B6",
    tint: "rgba(196, 59, 116, 0.12)",
    darkTint: "rgba(244, 114, 182, 0.16)",
    glyph: "D",
  },
  "tokai-teio": {
    fg: "#1E5AA8",
    darkFg: "#60A5FA",
    tint: "rgba(30, 90, 168, 0.12)",
    darkTint: "rgba(96, 165, 250, 0.16)",
    glyph: "帝",
  },
};

export function getCharacterAccent(slug: string): CharacterAccent {
  return (
    CHARACTER_PALETTE[slug] ?? {
      fg: "#0071E3",
      darkFg: "#0A84FF",
      tint: "rgba(0, 113, 227, 0.12)",
      darkTint: "rgba(10, 132, 255, 0.16)",
      glyph: slug ? slug[0].toUpperCase() : "·",
    }
  );
}

const AUDIO_EXT = new Set(["mp3", "wav", "ogg", "m4a", "flac", "opus"]);
const VIDEO_EXT = new Set(["mp4", "webm", "mov"]);
const IMAGE_EXT = new Set(["png", "jpg", "jpeg", "webp", "gif", "svg"]);

export function detectFileKind(file: File): MediaKind {
  const mime = (file.type || "").toLowerCase();
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (mime.startsWith("audio/") || AUDIO_EXT.has(ext)) return "audio";
  if (mime.startsWith("video/") || VIDEO_EXT.has(ext)) return "video";
  if (mime.startsWith("image/") || IMAGE_EXT.has(ext)) return "image";
  return "none";
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  return `${mins}:${String(whole % 60).padStart(2, "0")}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function safeExternalUrl(url?: string): string {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : "";
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function isVoiceCategory(category: string): boolean {
  return (
    category === "voice-model" ||
    category === "voice-sfx" ||
    category === "voice-ref"
  );
}
