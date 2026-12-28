export type MediaKind = "audio" | "video" | "image" | "none";

export interface CharacterEntry {
  character: string;
  aliases: string[];
  origin: string;
  summary: string;
  tags: string[];
  group: string;
  slug: string;
  count: number;
}

export interface AssetEntry {
  group: string;
  slug: string;
  character: string;
  aliases: string[];
  tags: string[];
  id: string;
  title: string;
  category: string;
  popularity_tag: "hot" | "classic" | "rising";
  format: string;
  source_url: string;
  author: string;
  license: string;
  storage_type: "indexed" | "hf" | "release" | "local";
  nsfw: false;
  verified_at: string;
  preview_url?: string;
  download_url?: string;
  notes?: string;
  language?: string;
  media_kind: MediaKind;
  media_src: string;
}

export interface LocalPreviewEntry {
  group: string;
  slug: string;
  character: string;
  aliases: string[];
  tags: string[];
  title: string;
  format: string;
  storage_type: "local";
  size: number;
  media_kind: MediaKind;
  media_src: string;
}

export interface ToolchainEntry {
  id: string;
  name: string;
  category: string;
  source_url: string;
  description: string;
  verified_at: string;
}

export interface CatalogData {
  generated_at: string;
  characters: CharacterEntry[];
  assets: AssetEntry[];
  toolchains: ToolchainEntry[];
  local_media: LocalPreviewEntry[];
  stats: {
    characters: number;
    assets: number;
    toolchains: number;
    local_media: number;
  };
}

export interface SandboxItem {
  key: string;
  title: string;
  media_kind: Exclude<MediaKind, "none">;
  media_src: string;
  size: number;
  format: string;
}

export interface AudioTrack {
  key: string;
  title: string;
  subtitle: string;
  src: string;
  color: string;
  isLocalObject: boolean;
}

export interface LightboxPayload {
  title: string;
  media_kind: "image" | "video";
  media_src: string;
  meta: string;
  notes?: string;
  source_url?: string;
}
