(function () {
  "use strict";

  const CATEGORY_LABELS = {
    "voice-model": "语音模型",
    "voice-sfx": "梗音效",
    "voice-ref": "参考干声",
    "2d": "2D 视觉",
    "2.5d-live2d": "2.5D Live2D",
    "3d-mmd-vrm": "3D 模型",
    "meme-image": "表情包",
    "video": "视频",
    "desktop-pet": "桌宠",
    "theme-persona": "主题/人设",
    "repo": "仓库"
  };

  const STORAGE_LABELS = {
    indexed: "外链索引",
    hf: "Hugging Face",
    release: "Release",
    local: "仓库内"
  };

  const CHAR_PALETTE = {
    "deepseek-whale": { fg: "#0B5E9C", bg: "#DCECF8", glyph: "鲸" },
    "gpt-chan": { fg: "#0F6B5D", bg: "#DDF1ED", glyph: "G" },
    "gemini-chan": { fg: "#4651B5", bg: "#E5E8FA", glyph: "✦" },
    "phoebe": { fg: "#9B6A0A", bg: "#F9EED1", glyph: "菲" },
    "phrolova-nuonuo": { fg: "#8A345B", bg: "#F5E1EA", glyph: "糯" },
    "tomori-penguin": { fg: "#3D5875", bg: "#E1E8F0", glyph: "企" },
    "doro": { fg: "#B03B70", bg: "#FBE3EE", glyph: "D" },
    "tokai-teio": { fg: "#1C5696", bg: "#E0ECFA", glyph: "帝" }
  };

  const AUDIO_EXT = new Set(["mp3", "wav", "ogg", "m4a", "flac", "opus"]);
  const VIDEO_EXT = new Set(["mp4", "webm", "mov"]);
  const IMAGE_EXT = new Set(["png", "jpg", "jpeg", "webp", "gif", "svg"]);

  const state = {
    catalog: null,
    selectedSlug: "",
    category: "",
    query: "",
    previewOnly: false,
    viewMode: "grid",
    localItems: [],
    audioQueue: [],
    currentTrackKey: "",
    currentTrackSrc: "",
    isPlaying: false,
    modalCopyUrl: "",
    dragDepth: 0
  };

  const el = {
    topbar: document.getElementById("topbar"),
    brandReset: document.getElementById("brandReset"),
    searchInput: document.getElementById("searchInput"),
    searchClear: document.getElementById("searchClear"),
    importBtn: document.getElementById("importBtn"),
    importBtnInline: document.getElementById("importBtnInline"),
    addMoreLocalBtn: document.getElementById("addMoreLocalBtn"),
    clearLocalBtn: document.getElementById("clearLocalBtn"),
    localFileInput: document.getElementById("localFileInput"),
    themeToggle: document.getElementById("themeToggle"),
    characterRail: document.getElementById("characterRail"),
    localEmptyBar: document.getElementById("localEmptyBar"),
    localPanel: document.getElementById("localPanel"),
    localCount: document.getElementById("localCount"),
    localList: document.getElementById("localList"),
    previewGallerySection: document.getElementById("previewGallerySection"),
    previewGalleryCount: document.getElementById("previewGalleryCount"),
    previewGalleryGrid: document.getElementById("previewGalleryGrid"),
    activeTitle: document.getElementById("activeTitle"),
    resultMeta: document.getElementById("resultMeta"),
    categorySelect: document.getElementById("categorySelect"),
    previewOnlyToggle: document.getElementById("previewOnlyToggle"),
    characterSummary: document.getElementById("characterSummary"),
    catalogContainer: document.getElementById("catalogContainer"),
    emptyState: document.getElementById("emptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    toolchainList: document.getElementById("toolchainList"),
    generatedAtMeta: document.getElementById("generatedAtMeta"),
    audioDock: document.getElementById("audioDock"),
    audio: document.getElementById("audioElement"),
    dockDot: document.getElementById("dockDot"),
    dockTitle: document.getElementById("dockTitle"),
    dockSub: document.getElementById("dockSub"),
    dockPrevBtn: document.getElementById("dockPrevBtn"),
    dockPlayBtn: document.getElementById("dockPlayBtn"),
    dockNextBtn: document.getElementById("dockNextBtn"),
    dockLoopBtn: document.getElementById("dockLoopBtn"),
    dockCurrentTime: document.getElementById("dockCurrentTime"),
    dockDuration: document.getElementById("dockDuration"),
    dockSeek: document.getElementById("dockSeek"),
    dockVisualizer: document.getElementById("dockVisualizer"),
    dockRate: document.getElementById("dockRate"),
    dockMuteBtn: document.getElementById("dockMuteBtn"),
    dockVolume: document.getElementById("dockVolume"),
    dockCloseBtn: document.getElementById("dockCloseBtn"),
    dockError: document.getElementById("dockError"),
    lightboxModal: document.getElementById("lightboxModal"),
    lightboxTitle: document.getElementById("lightboxTitle"),
    lightboxMeta: document.getElementById("lightboxMeta"),
    lightboxStage: document.getElementById("lightboxStage"),
    lightboxNotes: document.getElementById("lightboxNotes"),
    lightboxCopyBtn: document.getElementById("lightboxCopyBtn"),
    lightboxSourceLink: document.getElementById("lightboxSourceLink"),
    lightboxCloseBtn: document.getElementById("lightboxCloseBtn"),
    dropOverlay: document.getElementById("dropOverlay")
  };

  /* Audio visualizer (AnalyserNode with graceful fallback) */
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let sourceConnected = false;
  let rafId = 0;

  function ensureAnalyser() {
    if (sourceConnected) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      audioCtx = new Ctx();
      const source = audioCtx.createMediaElementSource(el.audio);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      freqData = new Uint8Array(analyser.frequencyBinCount);
      sourceConnected = true;
    } catch (e) {
      analyser = null;
    }
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function drawVisualizer() {
    const canvas = el.dockVisualizer;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bars = 48;
    const gap = Math.max(2 * dpr, w * 0.008);
    const barW = Math.max(2 * dpr, (w - gap * (bars - 1)) / bars);
    const duration = el.audio.duration || 0;
    const progress = duration > 0 ? Math.min(1, el.audio.currentTime / duration) : 0;
    const accent = cssVar("--accent") || "#0B5E9C";
    const trackBg = cssVar("--border-strong") || "#B9C9DC";

    let liveEnergy = false;
    if (analyser && freqData && !el.audio.paused) {
      try {
        analyser.getByteFrequencyData(freqData);
        liveEnergy = freqData.some(function (v) { return v > 0; });
      } catch (e) {
        liveEnergy = false;
      }
    }

    for (let i = 0; i < bars; i++) {
      let ratio = 0.24 + 0.42 * Math.abs(Math.sin(i * 0.47 + 0.6)) * (0.65 + 0.35 * Math.cos(i * 0.21));
      if (liveEnergy) {
        const idx = Math.floor((i / bars) * (freqData.length * 0.72));
        ratio = Math.max(0.18, freqData[idx] / 255);
      }
      const bh = Math.max(3 * dpr, ratio * (h * 0.86));
      const x = i * (barW + gap);
      const y = (h - bh) / 2;
      const barPos = (i + 0.5) / bars;
      ctx.fillStyle = barPos <= progress ? accent : trackBg;
      ctx.globalAlpha = barPos <= progress ? 0.95 : 0.45;
      ctx.fillRect(x, y, barW, bh);
    }
    ctx.globalAlpha = 1;

    if (!el.audio.paused) {
      rafId = requestAnimationFrame(drawVisualizer);
    } else {
      rafId = 0;
    }
  }

  function kickVisualizer() {
    if (!rafId && !el.audioDock.hidden) {
      rafId = requestAnimationFrame(drawVisualizer);
    }
  }

  /* Helpers */
  function node(tag, className, text) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function paletteFor(slug) {
    return CHAR_PALETTE[slug] || { fg: "#0B5E9C", bg: "#DCECF8", glyph: slug ? slug[0].toUpperCase() : "·" };
  }

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    return m + ":" + String(s % 60).padStart(2, "0");
  }

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function fileKind(file) {
    const mime = (file.type || "").toLowerCase();
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (mime.startsWith("audio/") || AUDIO_EXT.has(ext)) return "audio";
    if (mime.startsWith("video/") || VIDEO_EXT.has(ext)) return "video";
    if (mime.startsWith("image/") || IMAGE_EXT.has(ext)) return "image";
    return "none";
  }

  function copyText(text, btn) {
    if (!text) return;
    const orig = btn ? btn.textContent : "";
    const done = function () {
      if (!btn) return;
      btn.textContent = "已复制";
      setTimeout(function () { btn.textContent = orig; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        done();
      } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function safeHref(url) {
    if (!url) return "";
    if (/^https?:\/\//i.test(url)) return url;
    return "";
  }

  function iconPlaySvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "12");
    svg.setAttribute("height", "12");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M8 5.5v13l10.5-6.5z");
    svg.appendChild(path);
    return svg;
  }

  /* Filtering */
  function getFilteredAssets() {
    const q = state.query.trim().toLowerCase();
    return state.catalog.assets.filter(function (item) {
      if (state.selectedSlug && item.slug !== state.selectedSlug) return false;
      if (state.category && item.category !== state.category) return false;
      if (state.previewOnly && item.media_kind === "none") return false;
      if (q) {
        const hay = [
          item.title,
          item.notes,
          item.author,
          item.character,
          (item.aliases || []).join(" "),
          (item.tags || []).join(" "),
          item.format,
          item.category,
          CATEGORY_LABELS[item.category] || ""
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredLocalMedia() {
    const q = state.query.trim().toLowerCase();
    return (state.catalog.local_media || []).filter(function (item) {
      if (state.selectedSlug && item.slug !== state.selectedSlug) return false;
      if (q) {
        const hay = [
          item.title,
          item.character,
          (item.aliases || []).join(" "),
          item.format,
          item.media_kind
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function rebuildAudioQueue() {
    const queue = [];
    state.localItems.forEach(function (it) {
      if (it.media_kind === "audio") {
        queue.push({
          key: it.key,
          title: it.title,
          subtitle: "本地文件 · " + formatBytes(it.size),
          src: it.media_src,
          color: "#0B5E9C",
          isLocalObject: true
        });
      }
    });
    (state.catalog ? getFilteredLocalMedia() : []).forEach(function (it) {
      if (it.media_kind === "audio") {
        queue.push({
          key: "preview:" + it.media_src,
          title: it.title,
          subtitle: it.character + " · 预览音频",
          src: it.media_src,
          color: paletteFor(it.slug).fg,
          isLocalObject: false
        });
      }
    });
    (state.catalog ? getFilteredAssets() : []).forEach(function (it) {
      if (it.media_kind === "audio") {
        queue.push({
          key: "asset:" + it.id,
          title: it.title,
          subtitle: it.character + " · " + (CATEGORY_LABELS[it.category] || it.category),
          src: it.media_src,
          color: paletteFor(it.slug).fg,
          isLocalObject: false
        });
      }
    });
    state.audioQueue = queue;
  }

  /* Audio Playback */
  function pauseAnyVideo() {
    document.querySelectorAll("video").forEach(function (v) {
      if (!v.paused) v.pause();
    });
  }

  function playTrack(track) {
    pauseAnyVideo();
    el.dockError.hidden = true;
    el.audioDock.hidden = false;
    document.body.classList.add("has-dock");

    if (state.currentTrackKey === track.key && el.audio.src) {
      if (el.audio.paused) {
        ensureAnalyserIfAllowed(track);
        el.audio.play().catch(showAudioError);
      } else {
        el.audio.pause();
      }
      return;
    }

    state.currentTrackKey = track.key;
    state.currentTrackSrc = track.src;
    el.dockTitle.textContent = track.title;
    el.dockSub.textContent = track.subtitle;
    el.dockDot.style.setProperty("--char-fg", track.color || "var(--accent)");
    el.dockCurrentTime.textContent = "0:00";
    el.dockDuration.textContent = "0:00";
    el.dockSeek.value = "0";

    const isSameOriginOrLocal = track.isLocalObject || !/^https?:\/\//i.test(track.src) || track.src.startsWith(window.location.origin);
    if (isSameOriginOrLocal) {
      el.audio.crossOrigin = "anonymous";
      ensureAnalyser();
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () {});
      }
    } else {
      el.audio.removeAttribute("crossorigin");
    }

    el.audio.src = track.src;
    el.audio.playbackRate = parseFloat(el.dockRate.value) || 1;
    el.audio.volume = parseFloat(el.dockVolume.value);
    el.audio.play().catch(showAudioError);
    refreshPlayingButtons();
    drawVisualizer();
  }

  function ensureAnalyserIfAllowed(track) {
    const isSameOriginOrLocal = track.isLocalObject || !/^https?:\/\//i.test(track.src) || track.src.startsWith(window.location.origin);
    if (isSameOriginOrLocal) {
      ensureAnalyser();
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () {});
      }
    }
  }

  function showAudioError() {
    el.dockError.textContent = "音频无法播放，可能是格式不支持或远端禁止直连。";
    el.dockError.hidden = false;
  }

  function stepTrack(delta) {
    if (!state.audioQueue.length) return;
    let idx = state.audioQueue.findIndex(function (t) { return t.key === state.currentTrackKey; });
    if (idx === -1) idx = 0;
    else idx = (idx + delta + state.audioQueue.length) % state.audioQueue.length;
    playTrack(state.audioQueue[idx]);
  }

  function refreshPlayingButtons() {
    const playing = !el.audio.paused && !el.audio.ended;
    state.isPlaying = playing;
    el.dockPlayBtn.classList.toggle("is-playing", playing);
    document.querySelectorAll("[data-track-key]").forEach(function (btn) {
      const active = btn.getAttribute("data-track-key") === state.currentTrackKey;
      btn.classList.toggle("is-playing", active && playing);
      const label = btn.querySelector(".play-label");
      if (label) label.textContent = active && playing ? "暂停" : "试听";
    });
  }

  /* Lightbox */
  function openLightbox(item) {
    el.audio.pause();
    el.lightboxTitle.textContent = item.title || "预览";
    el.lightboxMeta.textContent = item.meta || "";
    el.lightboxNotes.textContent = item.notes || "";
    el.lightboxStage.innerHTML = "";

    if (item.media_kind === "video") {
      const video = document.createElement("video");
      video.src = item.media_src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.addEventListener("play", function () {
        if (!el.audio.paused) el.audio.pause();
      });
      el.lightboxStage.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.src = item.media_src;
      img.alt = item.title || "预览图";
      el.lightboxStage.appendChild(img);
    }

    const sourceUrl = safeHref(item.source_url);
    state.modalCopyUrl = sourceUrl || item.media_src || "";
    if (sourceUrl) {
      el.lightboxSourceLink.href = sourceUrl;
      el.lightboxSourceLink.hidden = false;
    } else {
      el.lightboxSourceLink.hidden = true;
    }
    el.lightboxCopyBtn.hidden = !state.modalCopyUrl;
    el.lightboxModal.hidden = false;
    el.lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    el.lightboxModal.hidden = true;
    el.lightboxStage.innerHTML = "";
  }

  /* Local Media Sandbox */
  function addLocalFiles(fileList) {
    const files = Array.from(fileList || []);
    let firstAudio = null;
    files.forEach(function (file) {
      const kind = fileKind(file);
      if (kind === "none") return;
      const src = URL.createObjectURL(file);
      const item = {
        key: "local:" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        title: file.name,
        media_kind: kind,
        media_src: src,
        size: file.size,
        format: (file.name.split(".").pop() || kind).toLowerCase()
      };
      state.localItems.unshift(item);
      if (kind === "audio" && !firstAudio) firstAudio = item;
    });
    renderLocalSandbox();
    rebuildAudioQueue();
    if (firstAudio && files.length === 1) {
      playTrack({
        key: firstAudio.key,
        title: firstAudio.title,
        subtitle: "本地文件 · " + formatBytes(firstAudio.size),
        src: firstAudio.media_src,
        color: "#0B5E9C",
        isLocalObject: true
      });
    }
  }

  function renderLocalSandbox() {
    const hasItems = state.localItems.length > 0;
    el.localEmptyBar.hidden = hasItems;
    el.localPanel.hidden = !hasItems;
    el.localCount.textContent = String(state.localItems.length);
    el.localList.innerHTML = "";

    state.localItems.forEach(function (item) {
      const card = node("div", "local-item");
      const main = node("div", "local-item-main");

      if (item.media_kind === "image") {
        const img = node("img", "local-thumb");
        img.src = item.media_src;
        img.alt = item.title;
        main.appendChild(img);
      } else if (item.media_kind === "video") {
        const vid = node("video", "local-thumb");
        vid.src = item.media_src;
        vid.muted = true;
        vid.preload = "metadata";
        main.appendChild(vid);
      } else {
        const glyph = node("span", "local-audio-glyph", "♪");
        glyph.setAttribute("aria-hidden", "true");
        main.appendChild(glyph);
      }

      const text = node("div", "local-item-text");
      text.appendChild(node("p", "local-item-name", item.title));
      text.appendChild(node("p", "local-item-meta", item.format.toUpperCase() + " · " + formatBytes(item.size)));
      main.appendChild(text);

      const actions = node("div", "local-item-actions");
      if (item.media_kind === "audio") {
        const playBtn = node("button", "action-play");
        playBtn.type = "button";
        playBtn.setAttribute("data-track-key", item.key);
        playBtn.appendChild(iconPlaySvg());
        playBtn.appendChild(node("span", "play-label", "试听"));
        playBtn.addEventListener("click", function () {
          playTrack({
            key: item.key,
            title: item.title,
            subtitle: "本地文件 · " + formatBytes(item.size),
            src: item.media_src,
            color: "#0B5E9C",
            isLocalObject: true
          });
        });
        actions.appendChild(playBtn);
      } else {
        const prevBtn = node("button", "action-copy", "预览");
        prevBtn.type = "button";
        prevBtn.addEventListener("click", function () {
          openLightbox({
            title: item.title,
            media_kind: item.media_kind,
            media_src: item.media_src,
            meta: "本地文件 · " + item.format.toUpperCase() + " · " + formatBytes(item.size),
            notes: "仅在当前浏览器中本地打开，未上传。"
          });
        });
        actions.appendChild(prevBtn);
      }

      const rmBtn = node("button", "icon-btn", "×");
      rmBtn.type = "button";
      rmBtn.setAttribute("aria-label", "移除 " + item.title);
      rmBtn.addEventListener("click", function () {
        if (state.currentTrackKey === item.key) {
          el.audio.pause();
          el.audio.src = "";
          state.currentTrackKey = "";
          el.audioDock.hidden = true;
          document.body.classList.remove("has-dock");
        }
        URL.revokeObjectURL(item.media_src);
        state.localItems = state.localItems.filter(function (x) { return x.key !== item.key; });
        renderLocalSandbox();
        rebuildAudioQueue();
      });
      actions.appendChild(rmBtn);

      card.appendChild(main);
      card.appendChild(actions);
      el.localList.appendChild(card);
    });
    refreshPlayingButtons();
  }

  /* Rendering */
  function renderCharacterRail() {
    el.characterRail.innerHTML = "";

    const allTab = node("button", "char-tab is-all");
    allTab.type = "button";
    allTab.setAttribute("role", "tab");
    allTab.setAttribute("aria-selected", String(state.selectedSlug === ""));
    allTab.appendChild(node("span", "", "全部角色"));
    allTab.appendChild(node("span", "char-tab-count", String(state.catalog.stats.assets)));
    allTab.addEventListener("click", function () {
      state.selectedSlug = "";
      renderAll();
    });
    el.characterRail.appendChild(allTab);

    state.catalog.characters.forEach(function (ch) {
      const p = paletteFor(ch.slug);
      const tab = node("button", "char-tab");
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(state.selectedSlug === ch.slug));
      const av = node("span", "char-avatar", p.glyph);
      av.style.setProperty("--char-fg", p.fg);
      av.style.setProperty("--char-bg", p.bg);
      tab.appendChild(av);
      tab.appendChild(node("span", "", ch.character));
      tab.appendChild(node("span", "char-tab-count", String(ch.count)));
      tab.addEventListener("click", function () {
        state.selectedSlug = ch.slug;
        renderAll();
      });
      el.characterRail.appendChild(tab);
    });
  }

  function renderCategoryOptions() {
    const counts = {};
    state.catalog.assets.forEach(function (it) {
      counts[it.category] = (counts[it.category] || 0) + 1;
    });
    const keys = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a];
    });
    el.categorySelect.innerHTML = "";
    const optAll = node("option", "", "全部分类 (" + state.catalog.assets.length + ")");
    optAll.value = "";
    el.categorySelect.appendChild(optAll);
    keys.forEach(function (cat) {
      const label = (CATEGORY_LABELS[cat] || cat) + " (" + counts[cat] + ")";
      const opt = node("option", "", label);
      opt.value = cat;
      el.categorySelect.appendChild(opt);
    });
    el.categorySelect.value = state.category;
  }

  function renderPreviewGallery() {
    const items = getFilteredLocalMedia();
    el.previewGallerySection.hidden = items.length === 0;
    el.previewGalleryCount.textContent = String(items.length);
    el.previewGalleryGrid.innerHTML = "";

    items.forEach(function (item) {
      const card = node("article", "media-card");
      const thumbBtn = node("button", "media-thumb-btn");
      thumbBtn.type = "button";
      const trackKey = "preview:" + item.media_src;

      if (item.media_kind === "audio") {
        const cover = node("div", "media-audio-cover");
        cover.appendChild(node("span", "", "♪ 试听音频"));
        thumbBtn.appendChild(cover);
        thumbBtn.addEventListener("click", function () {
          playTrack({
            key: trackKey,
            title: item.title,
            subtitle: item.character + " · 预览音频",
            src: item.media_src,
            color: paletteFor(item.slug).fg,
            isLocalObject: false
          });
        });
      } else if (item.media_kind === "video") {
        const vid = node("video");
        vid.src = item.media_src;
        vid.muted = true;
        vid.preload = "metadata";
        thumbBtn.appendChild(vid);
        thumbBtn.addEventListener("click", function () {
          openLightbox({
            title: item.title,
            media_kind: "video",
            media_src: item.media_src,
            meta: item.character + " · " + item.format.toUpperCase() + " · " + formatBytes(item.size),
            notes: "仓库 preview 目录内置预览视频"
          });
        });
      } else {
        const img = node("img");
        img.src = item.media_src;
        img.alt = item.title;
        img.loading = "lazy";
        thumbBtn.appendChild(img);
        thumbBtn.addEventListener("click", function () {
          openLightbox({
            title: item.title,
            media_kind: "image",
            media_src: item.media_src,
            meta: item.character + " · " + item.format.toUpperCase() + " · " + formatBytes(item.size),
            notes: "仓库 preview 目录内置预览图"
          });
        });
      }

      const body = node("div", "media-card-body");
      body.appendChild(node("p", "media-card-title", item.title));
      body.appendChild(node("p", "media-card-meta", item.character + " · " + item.format.toUpperCase() + " · " + formatBytes(item.size)));
      card.appendChild(thumbBtn);
      card.appendChild(body);
      el.previewGalleryGrid.appendChild(card);
    });
  }

  function renderCatalog() {
    const items = getFilteredAssets();
    const activeChar = state.catalog.characters.find(function (c) { return c.slug === state.selectedSlug; });
    el.activeTitle.textContent = activeChar ? activeChar.character : "全部角色";
    el.resultMeta.textContent = items.length + " 条资源";

    if (activeChar) {
      const aliasPart = activeChar.aliases && activeChar.aliases.length
        ? "别名：" + activeChar.aliases.join(" / ") + " · "
        : "";
      el.characterSummary.textContent = aliasPart + activeChar.summary;
      el.characterSummary.hidden = false;
    } else {
      el.characterSummary.hidden = true;
    }

    el.catalogContainer.className = state.viewMode === "list" ? "catalog-list" : "catalog-grid";
    el.catalogContainer.innerHTML = "";
    el.emptyState.hidden = items.length > 0;

    items.forEach(function (item) {
      const p = paletteFor(item.slug);
      const card = node("article", "asset-card");
      const main = node("div", "asset-main");

      const charLine = node("div", "asset-char-line");
      const dot = node("span", "char-dot");
      dot.style.setProperty("--char-fg", p.fg);
      charLine.appendChild(dot);
      charLine.appendChild(node("span", "asset-char-name", item.character));
      const metaText = [
        CATEGORY_LABELS[item.category] || item.category,
        item.format,
        STORAGE_LABELS[item.storage_type] || item.storage_type,
        item.license
      ].filter(Boolean).join(" · ");
      charLine.appendChild(node("span", "asset-meta-line", "· " + metaText));
      main.appendChild(charLine);

      main.appendChild(node("h3", "asset-title", item.title));
      if (item.notes) {
        main.appendChild(node("p", "asset-notes", item.notes));
      }

      if (item.media_kind === "image" || item.media_kind === "video") {
        const box = node("div", "asset-preview-box");
        const trig = node("button", "asset-preview-trigger");
        trig.type = "button";
        if (item.media_kind === "image") {
          const img = node("img");
          img.src = item.media_src;
          img.alt = item.title;
          img.loading = "lazy";
          trig.appendChild(img);
        } else {
          const vid = node("video");
          vid.src = item.media_src;
          vid.muted = true;
          vid.preload = "metadata";
          trig.appendChild(vid);
        }
        trig.addEventListener("click", function () {
          openLightbox({
            title: item.title,
            media_kind: item.media_kind,
            media_src: item.media_src,
            meta: item.character + " · " + metaText + " · " + item.verified_at,
            notes: item.notes || "",
            source_url: item.source_url
          });
        });
        box.appendChild(trig);
        main.appendChild(box);
      } else if (item.category === "voice-model" || item.category === "voice-sfx" || item.category === "voice-ref") {
        if (item.media_kind !== "audio") {
          main.appendChild(node("p", "asset-audio-hint", "暂未绑定试听直链，可去来源获取音频后拖入窗口本地试听。"));
        }
      }

      const actions = node("div", "asset-actions");
      if (item.media_kind === "audio") {
        const playBtn = node("button", "action-play");
        const trackKey = "asset:" + item.id;
        playBtn.type = "button";
        playBtn.setAttribute("data-track-key", trackKey);
        playBtn.appendChild(iconPlaySvg());
        playBtn.appendChild(node("span", "play-label", "试听"));
        playBtn.addEventListener("click", function () {
          playTrack({
            key: trackKey,
            title: item.title,
            subtitle: item.character + " · " + (CATEGORY_LABELS[item.category] || item.category),
            src: item.media_src,
            color: p.fg,
            isLocalObject: false
          });
        });
        actions.appendChild(playBtn);
      } else if (item.media_kind === "image" || item.media_kind === "video") {
        const prevBtn = node("button", "action-play", "预览");
        prevBtn.type = "button";
        prevBtn.addEventListener("click", function () {
          openLightbox({
            title: item.title,
            media_kind: item.media_kind,
            media_src: item.media_src,
            meta: item.character + " · " + metaText + " · " + item.verified_at,
            notes: item.notes || "",
            source_url: item.source_url
          });
        });
        actions.appendChild(prevBtn);
      }

      const copyBtn = node("button", "action-copy", "复制链接");
      copyBtn.type = "button";
      copyBtn.addEventListener("click", function () {
        copyText(item.source_url, copyBtn);
      });
      actions.appendChild(copyBtn);

      const srcHref = safeHref(item.source_url);
      if (srcHref) {
        const srcLink = node("a", "action-source", "查看来源 ↗");
        srcLink.href = srcHref;
        srcLink.target = "_blank";
        srcLink.rel = "noopener noreferrer";
        actions.appendChild(srcLink);
      }

      card.appendChild(main);
      card.appendChild(actions);
      el.catalogContainer.appendChild(card);
    });

    refreshPlayingButtons();
  }

  function renderToolchains() {
    el.toolchainList.innerHTML = "";
    (state.catalog.toolchains || []).forEach(function (tool) {
      const a = node("a", "toolchain-item");
      a.href = safeHref(tool.source_url) || "#";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const head = node("div", "toolchain-head");
      head.appendChild(node("span", "toolchain-name", tool.name));
      head.appendChild(node("span", "toolchain-cat", tool.category));
      a.appendChild(head);
      a.appendChild(node("p", "toolchain-desc", tool.description));
      el.toolchainList.appendChild(a);
    });
  }

  function renderAll() {
    renderCharacterRail();
    renderPreviewGallery();
    renderCatalog();
    rebuildAudioQueue();
  }

  /* Events */
  function bindEvents() {
    window.addEventListener("scroll", function () {
      el.topbar.classList.toggle("scrolled", window.scrollY > 8);
    }, { passive: true });

    el.brandReset.addEventListener("click", function (e) {
      e.preventDefault();
      state.selectedSlug = "";
      state.category = "";
      state.query = "";
      state.previewOnly = false;
      el.searchInput.value = "";
      el.searchClear.hidden = true;
      el.categorySelect.value = "";
      el.previewOnlyToggle.checked = false;
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    el.searchInput.addEventListener("input", function () {
      state.query = el.searchInput.value;
      el.searchClear.hidden = !state.query;
      renderAll();
    });

    el.searchClear.addEventListener("click", function () {
      state.query = "";
      el.searchInput.value = "";
      el.searchClear.hidden = true;
      el.searchInput.focus();
      renderAll();
    });

    el.categorySelect.addEventListener("change", function () {
      state.category = el.categorySelect.value;
      renderAll();
    });

    el.previewOnlyToggle.addEventListener("change", function () {
      state.previewOnly = el.previewOnlyToggle.checked;
      renderAll();
    });

    document.querySelectorAll('input[name="viewMode"]').forEach(function (radio) {
      radio.addEventListener("change", function () {
        if (radio.checked) {
          state.viewMode = radio.value;
          renderCatalog();
        }
      });
    });

    el.resetFiltersBtn.addEventListener("click", function () {
      state.selectedSlug = "";
      state.category = "";
      state.query = "";
      state.previewOnly = false;
      el.searchInput.value = "";
      el.searchClear.hidden = true;
      el.categorySelect.value = "";
      el.previewOnlyToggle.checked = false;
      renderAll();
    });

    el.themeToggle.addEventListener("click", function () {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try { localStorage.setItem("cpa-theme", next); } catch (e) {}
      drawVisualizer();
    });

    [el.importBtn, el.importBtnInline, el.addMoreLocalBtn].forEach(function (btn) {
      btn.addEventListener("click", function () { el.localFileInput.click(); });
    });

    el.localFileInput.addEventListener("change", function () {
      if (el.localFileInput.files && el.localFileInput.files.length) {
        addLocalFiles(el.localFileInput.files);
        el.localFileInput.value = "";
      }
    });

    el.clearLocalBtn.addEventListener("click", function () {
      const playingLocal = state.localItems.some(function (x) { return x.key === state.currentTrackKey; });
      if (playingLocal) {
        el.audio.pause();
        el.audio.src = "";
        state.currentTrackKey = "";
        el.audioDock.hidden = true;
        document.body.classList.remove("has-dock");
      }
      state.localItems.forEach(function (x) { URL.revokeObjectURL(x.media_src); });
      state.localItems = [];
      renderLocalSandbox();
      rebuildAudioQueue();
    });

    /* Drag & drop anywhere */
    window.addEventListener("dragenter", function (e) {
      if (e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files")) {
        e.preventDefault();
        state.dragDepth += 1;
        el.dropOverlay.hidden = false;
      }
    });

    window.addEventListener("dragover", function (e) {
      if (e.dataTransfer && Array.from(e.dataTransfer.types).includes("Files")) {
        e.preventDefault();
      }
    });

    window.addEventListener("dragleave", function () {
      state.dragDepth = Math.max(0, state.dragDepth - 1);
      if (state.dragDepth === 0) el.dropOverlay.hidden = true;
    });

    window.addEventListener("drop", function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        e.preventDefault();
        state.dragDepth = 0;
        el.dropOverlay.hidden = true;
        addLocalFiles(e.dataTransfer.files);
      }
    });

    /* Audio dock controls */
    el.dockPlayBtn.addEventListener("click", function () {
      if (!el.audio.src) return;
      if (el.audio.paused) {
        if (audioCtx && audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
        el.audio.play().catch(showAudioError);
      } else {
        el.audio.pause();
      }
    });

    el.dockPrevBtn.addEventListener("click", function () { stepTrack(-1); });
    el.dockNextBtn.addEventListener("click", function () { stepTrack(1); });

    el.dockLoopBtn.addEventListener("click", function () {
      el.audio.loop = !el.audio.loop;
      el.dockLoopBtn.setAttribute("aria-pressed", String(el.audio.loop));
    });

    el.dockSeek.addEventListener("input", function () {
      const duration = el.audio.duration || 0;
      if (duration > 0) {
        el.audio.currentTime = (parseFloat(el.dockSeek.value) / 1000) * duration;
        drawVisualizer();
      }
    });

    el.dockRate.addEventListener("change", function () {
      el.audio.playbackRate = parseFloat(el.dockRate.value) || 1;
    });

    el.dockVolume.addEventListener("input", function () {
      const v = parseFloat(el.dockVolume.value);
      el.audio.volume = v;
      el.audio.muted = v === 0;
      el.dockMuteBtn.classList.toggle("is-muted", el.audio.muted);
    });

    el.dockMuteBtn.addEventListener("click", function () {
      el.audio.muted = !el.audio.muted;
      el.dockMuteBtn.classList.toggle("is-muted", el.audio.muted);
    });

    el.dockCloseBtn.addEventListener("click", function () {
      el.audio.pause();
      el.audioDock.hidden = true;
      document.body.classList.remove("has-dock");
      refreshPlayingButtons();
    });

    el.audio.addEventListener("play", function () {
      pauseAnyVideo();
      refreshPlayingButtons();
      kickVisualizer();
    });

    el.audio.addEventListener("pause", refreshPlayingButtons);
    el.audio.addEventListener("ended", function () {
      refreshPlayingButtons();
      if (!el.audio.loop && state.audioQueue.length > 1) {
        stepTrack(1);
      }
    });

    el.audio.addEventListener("loadedmetadata", function () {
      el.dockDuration.textContent = formatTime(el.audio.duration);
      drawVisualizer();
    });

    el.audio.addEventListener("timeupdate", function () {
      const duration = el.audio.duration || 0;
      el.dockCurrentTime.textContent = formatTime(el.audio.currentTime);
      if (duration > 0) {
        el.dockSeek.value = String(Math.round((el.audio.currentTime / duration) * 1000));
      }
      if (!rafId) drawVisualizer();
    });

    el.audio.addEventListener("error", showAudioError);

    /* Modal controls */
    el.lightboxCloseBtn.addEventListener("click", closeLightbox);
    el.lightboxModal.addEventListener("click", function (e) {
      if (e.target === el.lightboxModal) closeLightbox();
    });
    el.lightboxCopyBtn.addEventListener("click", function () {
      copyText(state.modalCopyUrl, el.lightboxCopyBtn);
    });

    /* Keyboard shortcuts */
    window.addEventListener("keydown", function (e) {
      const tag = (e.target && e.target.tagName) || "";
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable);
      if (e.key === "Escape" && !el.lightboxModal.hidden) {
        closeLightbox();
        return;
      }
      if (e.key === "/" && !typing) {
        e.preventDefault();
        el.searchInput.focus();
        return;
      }
      if (e.key === " " && !typing && !el.audioDock.hidden && el.lightboxModal.hidden) {
        e.preventDefault();
        if (el.audio.paused) el.audio.play().catch(showAudioError);
        else el.audio.pause();
      }
    });

    window.addEventListener("resize", drawVisualizer);
  }

  function initWithCatalog(catalog) {
    state.catalog = catalog;
    if (catalog.generated_at) {
      el.generatedAtMeta.textContent = "索引更新于 " + String(catalog.generated_at).slice(0, 10);
    }
    renderCategoryOptions();
    renderToolchains();
    renderLocalSandbox();
    renderAll();
    bindEvents();
  }

  function boot() {
    if (window.CPA_CATALOG && Array.isArray(window.CPA_CATALOG.characters)) {
      initWithCatalog(window.CPA_CATALOG);
      return;
    }
    fetch("./catalog.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(initWithCatalog)
      .catch(function () {
        el.emptyState.hidden = false;
        el.catalogContainer.innerHTML = "";
        el.emptyState.querySelector(".empty-title").textContent = "未能读取资源索引";
        el.emptyState.querySelector(".empty-desc").textContent = "请先运行 python scripts/build_site.py 生成 catalog-data.js 与 catalog.json。";
      });
  }

  boot();
})();
