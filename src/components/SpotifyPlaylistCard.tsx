import { memo, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import type {
  PlaybackMode,
  PlaylistData,
  PlaylistTrack,
  ViewName,
} from '../types';

const PLAYLIST_COVER_SOURCE = '/src/assets/images/playlist_cover_source.jpg';
const SPOTIFY_PLAYLIST_URL = 'https://open.spotify.com/playlist/4vf1o48sySD4UnBgWa8oRu';
const SPOTIFY_EMBED_URL =
  'https://open.spotify.com/embed/playlist/4vf1o48sySD4UnBgWa8oRu?utm_source=generator';
const COVER_SIZE = 168;

interface CoverPalette {
  bg: [number, number, number];
  shadow: [number, number, number];
  highlight: [number, number, number];
  bgHex: string;
}

const COVER_PALETTES: Record<ViewName, { light: CoverPalette; dark: CoverPalette }> = {
  front: {
    light: { bg: [233, 213, 255], shadow: [109, 69, 163], highlight: [255, 255, 255], bgHex: '#e9d5ff' },
    dark: { bg: [28, 20, 51], shadow: [10, 7, 22], highlight: [233, 213, 255], bgHex: '#1c1433' },
  },
  kamal: {
    light: { bg: [252, 207, 232], shadow: [157, 56, 107], highlight: [255, 249, 252], bgHex: '#fbcfe8' },
    dark: { bg: [43, 19, 34], shadow: [16, 5, 12], highlight: [248, 215, 232], bgHex: '#2b1322' },
  },
  emanuel: {
    light: { bg: [204, 229, 255], shadow: [35, 80, 143], highlight: [248, 251, 255], bgHex: '#cce5ff' },
    dark: { bg: [15, 32, 66], shadow: [5, 12, 28], highlight: [219, 234, 254], bgHex: '#0f2042' },
  },
  constellation: {
    light: { bg: [12, 23, 54], shadow: [4, 8, 20], highlight: [245, 223, 156], bgHex: '#0c1736' },
    dark: { bg: [12, 23, 54], shadow: [4, 8, 20], highlight: [245, 223, 156], bgHex: '#0c1736' },
  },
  wishes: {
    light: { bg: [14, 21, 52], shadow: [5, 8, 22], highlight: [226, 232, 240], bgHex: '#0e1534' },
    dark: { bg: [14, 21, 52], shadow: [5, 8, 22], highlight: [226, 232, 240], bgHex: '#0e1534' },
  },
};

let coverLumPromise: Promise<{ lums: Float32Array; peakLum: number }> | null = null;

function loadCoverLuminance(): Promise<{ lums: Float32Array; peakLum: number }> {
  if (coverLumPromise) return coverLumPromise;
  coverLumPromise = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = COVER_SIZE;
        canvas.height = COVER_SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, COVER_SIZE, COVER_SIZE);
        const data = ctx.getImageData(0, 0, COVER_SIZE, COVER_SIZE).data;
        const total = COVER_SIZE * COVER_SIZE;
        const lums = new Float32Array(total);
        const bins = new Int32Array(64);
        for (let i = 0; i < total; i++) {
          const offset = i * 4;
          const lum =
            (0.299 * data[offset] + 0.587 * data[offset + 1] + 0.114 * data[offset + 2]) / 255;
          lums[i] = lum;
          if (lum >= 0.25 && lum <= 0.82) {
            const bin = Math.min(63, Math.max(0, Math.floor(lum * 63)));
            bins[bin]++;
          }
        }
        let bestBin = 38;
        let bestCount = -1;
        for (let b = 0; b < 64; b++) {
          if (bins[b] > bestCount) {
            bestCount = bins[b];
            bestBin = b;
          }
        }
        resolve({ lums, peakLum: (bestBin + 0.5) / 64 });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load playlist cover image'));
    img.src = PLAYLIST_COVER_SOURCE;
  });
  return coverLumPromise;
}

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function PlaylistCoverArt({
  view,
  isDark,
  alt,
  onError,
}: {
  view: ViewName;
  isDark: boolean;
  alt: string;
  onError: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;
  const [rendered, setRendered] = useState(false);

  const palette =
    isDark || view === 'constellation' || view === 'wishes'
      ? COVER_PALETTES[view].dark
      : COVER_PALETTES[view].light;

  useEffect(() => {
    let cancelled = false;
    loadCoverLuminance()
      .then(({ lums, peakLum }) => {
        if (cancelled) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const out = ctx.createImageData(COVER_SIZE, COVER_SIZE);
        const pixels = out.data;
        const low = Math.max(0.05, peakLum - 0.36);
        const high = Math.min(0.95, peakLum + 0.24);
        const lowRange = Math.max(0.05, peakLum - low);
        const highRange = Math.max(0.05, high - peakLum);
        const { bg, shadow, highlight } = palette;

        for (let i = 0; i < lums.length; i++) {
          const lum = lums[i];
          const offset = i * 4;
          if (lum <= peakLum) {
            const t = Math.pow(Math.min(1, Math.max(0, (lum - low) / lowRange)), 0.9);
            pixels[offset] = lerpChannel(shadow[0], bg[0], t);
            pixels[offset + 1] = lerpChannel(shadow[1], bg[1], t);
            pixels[offset + 2] = lerpChannel(shadow[2], bg[2], t);
          } else {
            const t = Math.pow(Math.min(1, Math.max(0, (lum - peakLum) / highRange)), 0.85);
            pixels[offset] = lerpChannel(bg[0], highlight[0], t);
            pixels[offset + 1] = lerpChannel(bg[1], highlight[1], t);
            pixels[offset + 2] = lerpChannel(bg[2], highlight[2], t);
          }
          pixels[offset + 3] = 255;
        }
        ctx.putImageData(out, 0, 0);
        setRendered(true);
      })
      .catch(() => {
        if (!cancelled) onErrorRef.current();
      });

    return () => {
      cancelled = true;
    };
  }, [palette]);

  return (
    <div
      className="relative h-full w-full transition-colors duration-300"
      style={{ backgroundColor: palette.bgHex }}
    >
      <canvas
        ref={canvasRef}
        width={COVER_SIZE}
        height={COVER_SIZE}
        role="img"
        aria-label={alt}
        className={`h-full w-full object-cover transition-opacity duration-200 ${
          rendered ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}

function formatDurationSec(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function SpotifyLogoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M7.6 9.6C10.8 8.6 14.3 8.9 16.9 10.4M8.4 12.6C11 11.8 13.8 12.1 15.9 13.3M9.2 15.5C11.1 14.9 13.2 15.1 14.8 16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface SpotifyPlaylistCardProps {
  variant?: 'silver' | 'gold';
  view?: ViewName;
  isDark?: boolean;
  forceDark?: boolean;
  maxWidthClass?: string;
  playlist: PlaylistData | null;
  loadingPlaylist: boolean;
  playlistError: string | null;
  currentIndex: number;
  currentTrack: PlaylistTrack | null;
  isPlaying: boolean;
  isLoadingTrack: boolean;
  shuffle: boolean;
  currentTimeSec: number;
  durationSec: number;
  playbackMode?: PlaybackMode;
  playbackNotice?: string | null;
  onTogglePlay: () => void;
  onPlayTrack: (index: number) => void;
  onNext: () => void;
  onPrev: () => void;
  onSeek: (seconds: number) => void;
  onToggleShuffle: () => void;
}

export const SpotifyPlaylistCard = memo(function SpotifyPlaylistCard({
  variant = 'silver',
  view = 'front',
  isDark = false,
  forceDark = false,
  maxWidthClass = 'max-w-4xl',
  playlist,
  loadingPlaylist,
  playlistError,
  currentIndex,
  currentTrack,
  isPlaying,
  isLoadingTrack,
  shuffle,
  currentTimeSec,
  durationSec,
  playbackNotice,
  onTogglePlay,
  onPlayTrack,
  onNext,
  onPrev,
  onSeek,
  onToggleShuffle,
}: SpotifyPlaylistCardProps) {
  const [showTracklist, setShowTracklist] = useState(false);
  const [showSpotifyEmbed, setShowSpotifyEmbed] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  const isGold = variant === 'gold';
  const cardClass = isGold
    ? 'gold-glitter-card bg-[#eef6ff]/76 dark:bg-[#0d1933]/82'
    : 'silver-glitter-card bg-white/58 dark:bg-[#161126]/82';
  const titleClass = isGold
    ? 'text-[#131f38] dark:text-[#f8f1dc]'
    : 'text-[#241b35] dark:text-[#f3ecfc]';
  const subtleClass = isGold
    ? 'text-[#39507a] dark:text-[#d6cbb2]'
    : 'text-[#5b4d78] dark:text-[#cbd5e1]';
  const outlineBtnClass = isGold
    ? 'border-[#c6a154]/55 bg-white/70 text-[#131f38] hover:bg-white dark:border-[#f5df9c]/45 dark:bg-[#132547]/80 dark:text-[#f8f1dc] dark:hover:bg-[#19305c] focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#fff3cf]'
    : 'border-[#94a3b8]/55 bg-white/70 text-[#241b35] hover:bg-white dark:border-[#cbd5e1]/40 dark:bg-[#231a3a]/80 dark:text-[#f3ecfc] dark:hover:bg-[#2e224b] focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]';
  const primaryBtnClass = isGold
    ? 'border-[#c6a154]/75 bg-[#f5df9c]/75 text-[#131f38] hover:bg-[#f5df9c] dark:border-[#f5df9c]/60 dark:bg-[#c6a154]/35 dark:text-[#f8f1dc] dark:hover:bg-[#c6a154]/55 focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#fff3cf]'
    : 'border-[#94a3b8]/75 bg-white/90 text-[#241b35] hover:bg-white dark:border-[#cbd5e1]/55 dark:bg-[#cbd5e1]/20 dark:text-[#f8fafc] dark:hover:bg-[#cbd5e1]/30 focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]';
  const activeTrackClass = isGold
    ? 'bg-[#f5df9c]/35 text-[#131f38] dark:bg-[#c6a154]/25 dark:text-[#f8f1dc]'
    : 'bg-white/75 text-[#241b35] dark:bg-white/12 dark:text-[#f8fafc]';
  const hoverTrackClass = isGold
    ? 'hover:bg-white/55 dark:hover:bg-[#132547]/65'
    : 'hover:bg-white/55 dark:hover:bg-white/8';
  const sliderAccentClass = isGold
    ? 'accent-[#8a641c] dark:accent-[#f5df9c]'
    : 'accent-[#475569] dark:accent-[#e2e8f0]';
  const shimmerClass = isGold ? 'gold-shimmer-text' : 'silver-shimmer-text';
  const dividerClass = isGold ? 'gold-divider' : 'silver-divider';

  const effectiveDuration =
    durationSec > 0 ? durationSec : currentTrack ? Math.round(currentTrack.durationMs / 1000) : 0;

  return (
    <div className={`${forceDark ? 'dark ' : ''}relative z-[2] mt-6 w-full ${maxWidthClass}`}>
      <section
        aria-label="Shared Spotify playlist"
        className={`${cardClass} relative w-full overflow-hidden rounded-[1.75rem] px-6 py-5 backdrop-blur-md sm:px-8 sm:py-6`}
      >
        <div className="relative z-[1]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              {coverFailed ? (
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border ${
                    isGold
                      ? 'border-[#c6a154]/50 bg-white/60 dark:border-[#f5df9c]/35 dark:bg-[#132547]/70'
                      : 'border-[#94a3b8]/45 bg-white/60 dark:border-[#cbd5e1]/30 dark:bg-[#231a3a]/70'
                  }`}
                >
                  <SpotifyLogoIcon className={`h-5 w-5 ${subtleClass}`} />
                </div>
              ) : (
                <div
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border shadow-sm ${
                    isGold
                      ? 'border-[#c6a154]/55 dark:border-[#f5df9c]/40'
                      : 'border-white/80 dark:border-[#cbd5e1]/30'
                  }`}
                >
                  <PlaylistCoverArt
                    view={view}
                    isDark={forceDark || isDark}
                    alt={playlist?.name ?? 'Shared playlist cover'}
                    onError={() => setCoverFailed(true)}
                  />
                </div>
              )}

              <div className="min-w-0 text-left">
                <a
                  href={playlist?.url ?? SPOTIFY_PLAYLIST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-display inline-flex max-w-full items-center gap-1.5 rounded-sm text-2xl font-medium tracking-tight underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 ${titleClass} ${
                    isGold
                      ? 'focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#fff3cf]'
                      : 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]'
                  }`}
                >
                  <span className="truncate">{playlist?.name ?? 'Our Spotify Playlist'}</span>
                  <ExternalLink className={`h-3.5 w-3.5 shrink-0 ${subtleClass}`} aria-hidden="true" />
                </a>
                <p className={`mt-0.5 text-xs ${subtleClass}`}>
                  {playlist
                    ? `${playlist.owner ? `${playlist.owner} · ` : ''}${playlist.tracks.length} songs · Shared soundtrack`
                    : 'Shared soundtrack'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">

              <a
                href={playlist?.url ?? SPOTIFY_PLAYLIST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${outlineBtnClass}`}
              >
                <SpotifyLogoIcon className="h-3.5 w-3.5" />
                <span>Open in Spotify</span>
              </a>

              <button
                type="button"
                onClick={() => setShowSpotifyEmbed((prev) => !prev)}
                aria-expanded={showSpotifyEmbed}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${
                  showSpotifyEmbed ? primaryBtnClass : outlineBtnClass
                }`}
              >
                <SpotifyLogoIcon className="h-3.5 w-3.5" />
                <span>{showSpotifyEmbed ? 'Hide Embed' : 'Spotify Embed'}</span>
              </button>

              {playlist && playlist.tracks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowTracklist((prev) => !prev)}
                  aria-expanded={showTracklist}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-xl border px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${outlineBtnClass}`}
                >
                  <span>{showTracklist ? 'Hide Songs' : 'Tracklist'}</span>
                  {showTracklist ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>

          <div aria-hidden="true" className={`${dividerClass} my-4 h-px w-full`} />

          {loadingPlaylist ? (
            <div className={`flex items-center justify-center gap-2 py-3 text-sm italic ${subtleClass}`}>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Loading playlist songs…</span>
            </div>
          ) : playlistError || !playlist || playlist.tracks.length === 0 ? (
            <p className={`py-2 text-center text-sm italic ${subtleClass}`}>
              {playlistError ?? 'No songs available right now.'}
            </p>
          ) : (
            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 text-left">
                  <p className={`truncate text-base font-normal ${titleClass}`}>
                    {currentTrack?.title ?? playlist.tracks[0].title}
                  </p>
                  <p className={`truncate text-xs italic ${subtleClass}`}>
                    {currentTrack?.artist ?? playlist.tracks[0].artist}
                  </p>
                  {playbackNotice && (
                    <p className={`mt-1 text-[11px] ${subtleClass}`}>
                      {playbackNotice}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleShuffle}
                      aria-label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
                      aria-pressed={shuffle}
                      className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                        shuffle ? primaryBtnClass : outlineBtnClass
                      }`}
                    >
                      <Shuffle className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={onPrev}
                      aria-label="Previous song"
                      className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 ${outlineBtnClass}`}
                    >
                      <SkipBack className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={onTogglePlay}
                      aria-label={isPlaying ? 'Pause song' : 'Play song'}
                      aria-pressed={isPlaying}
                      className={`inline-flex h-10 min-w-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${primaryBtnClass}`}
                    >
                      {isLoadingTrack ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : isPlaying ? (
                        <Pause className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Play className="h-4 w-4" aria-hidden="true" />
                      )}
                      <span>{isLoadingTrack ? 'Loading' : isPlaying ? 'Pause' : 'Play'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Next song"
                      className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 ${outlineBtnClass}`}
                    >
                      <SkipForward className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className={`w-10 text-right text-xs tabular-nums ${subtleClass}`}>
                  {formatDurationSec(currentTimeSec)}
                </span>
                <input
                  type="range"
                  aria-label="Song progress"
                  min={0}
                  max={Math.max(1, Math.floor(effectiveDuration))}
                  value={Math.min(
                    Math.floor(currentTimeSec),
                    Math.max(1, Math.floor(effectiveDuration)),
                  )}
                  onChange={(e) => onSeek(Number(e.target.value))}
                  className={`h-1.5 flex-1 cursor-pointer rounded-lg ${sliderAccentClass}`}
                />
                <span className={`w-10 text-left text-xs tabular-nums ${subtleClass}`}>
                  {formatDurationSec(effectiveDuration)}
                </span>
              </div>

              {showSpotifyEmbed && (
                <div className="mt-4 overflow-hidden rounded-2xl border border-black/10 dark:border-white/15">
                  <iframe
                    title="Spotify Playlist Player"
                    src={SPOTIFY_EMBED_URL}
                    width="100%"
                    height="352"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="block w-full border-0"
                  />
                </div>
              )}

              {showTracklist && (
                <div
                  role="list"
                  aria-label="Playlist songs"
                  className="mt-4 max-h-64 space-y-1 overflow-y-auto pr-1"
                >
                  {playlist.tracks.map((track, idx) => {
                    const isCurrent = idx === currentIndex;
                    return (
                      <button
                        key={`${track.id}-${idx}`}
                        type="button"
                        role="listitem"
                        onClick={() => onPlayTrack(idx)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 ${
                          isCurrent ? activeTrackClass : `${titleClass} ${hoverTrackClass}`
                        } ${
                          isGold
                            ? 'focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#fff3cf]'
                            : 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`w-6 shrink-0 text-right text-xs tabular-nums ${
                              isCurrent ? shimmerClass : subtleClass
                            }`}
                          >
                            {isCurrent && isPlaying ? '✦' : String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-normal">{track.title}</p>
                            <p className={`truncate text-xs italic ${subtleClass}`}>{track.artist}</p>
                          </div>
                        </div>
                        <span className={`shrink-0 text-xs tabular-nums ${subtleClass}`}>
                          {formatDurationSec(track.durationMs / 1000)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
});
