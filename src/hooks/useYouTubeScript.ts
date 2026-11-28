import { useCallback, useEffect, useRef, useState } from 'react';

export interface YTPlayerInstance {
  playVideo?: () => void;
  pauseVideo?: () => void;
  loadVideoById?: (videoId: string) => void;
  cueVideoById?: (videoId: string) => void;
  seekTo?: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  destroy?: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement,
        options: {
          videoId?: string;
          width?: number;
          height?: number;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: () => void;
            onStateChange?: (event: { data: number }) => void;
            onError?: (event: { data: number }) => void;
          };
        },
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
    webkitAudioContext?: typeof AudioContext;
  }
}

const readyCallbacks = new Set<() => void>();
let apiHookInstalled = false;

export function loadYouTubeIframeApi(onReady: () => void, onError?: () => void): () => void {
  if (window.YT?.Player) {
    onReady();
    return () => {};
  }

  readyCallbacks.add(onReady);
  if (!apiHookInstalled) {
    apiHookInstalled = true;
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      readyCallbacks.forEach((cb) => cb());
      readyCallbacks.clear();
    };
  }

  const existing = document.querySelector<HTMLScriptElement>(
    'script[src="https://www.youtube.com/iframe_api"]',
  );
  if (existing) {
    if (onError) existing.addEventListener('error', onError);
  } else {
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    if (onError) script.addEventListener('error', onError);
    document.head.appendChild(script);
  }

  return () => {
    readyCallbacks.delete(onReady);
  };
}

function useCelestialSongPlayer({
  ytVideoId,
  fallbackAudioUrl,
  onBeforePlay,
}: {
  ytVideoId: string;
  fallbackAudioUrl: string;
  onBeforePlay?: () => void;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const ytErroredRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wantsPlayRef = useRef(false);
  const usingFallbackRef = useRef(false);
  const onBeforePlayRef = useRef(onBeforePlay);
  onBeforePlayRef.current = onBeforePlay;

  const playFallback = useCallback(() => {
    usingFallbackRef.current = true;
    try {
      ytPlayerRef.current?.pauseVideo?.();
    } catch {
      // ignore
    }
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        wantsPlayRef.current = false;
        setIsPlaying(false);
      });
  }, []);

  useEffect(() => {
    const audio = new Audio(fallbackAudioUrl);
    audio.preload = 'metadata';
    audio.onended = () => {
      wantsPlayRef.current = false;
      setIsPlaying(false);
    };
    audio.onpause = () => {
      if (usingFallbackRef.current) setIsPlaying(false);
    };
    audio.onplay = () => {
      if (usingFallbackRef.current) setIsPlaying(true);
    };
    audioRef.current = audio;

    let disposed = false;
    const cancelApi = loadYouTubeIframeApi(
      () => {
        if (disposed || !ytHostRef.current || !window.YT?.Player || ytPlayerRef.current) return;
        try {
          const child = document.createElement('div');
          ytHostRef.current.replaceChildren(child);
          ytPlayerRef.current = new window.YT.Player(child, {
            videoId: ytVideoId,
            width: 200,
            height: 200,
            playerVars: {
              autoplay: 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              modestbranding: 1,
              playsinline: 1,
              rel: 0,
              origin: window.location.origin,
            },
            events: {
              onReady: () => {
                if (disposed) return;
                ytReadyRef.current = true;
                if (wantsPlayRef.current && !usingFallbackRef.current && !ytErroredRef.current) {
                  audioRef.current?.pause();
                  ytPlayerRef.current?.playVideo?.();
                }
              },
              onStateChange: (event) => {
                if (disposed || usingFallbackRef.current) return;
                const ENDED = window.YT?.PlayerState?.ENDED ?? 0;
                const PLAYING = window.YT?.PlayerState?.PLAYING ?? 1;
                const PAUSED = window.YT?.PlayerState?.PAUSED ?? 2;
                if (event.data === PLAYING) setIsPlaying(true);
                else if (event.data === PAUSED) setIsPlaying(false);
                else if (event.data === ENDED) {
                  wantsPlayRef.current = false;
                  setIsPlaying(false);
                }
              },
              onError: () => {
                if (disposed) return;
                ytErroredRef.current = true;
                if (wantsPlayRef.current && !usingFallbackRef.current) playFallback();
              },
            },
          });
        } catch {
          ytErroredRef.current = true;
        }
      },
      () => {
        ytErroredRef.current = true;
      },
    );

    return () => {
      disposed = true;
      cancelApi();
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
      ytHostRef.current?.replaceChildren();
    };
  }, [fallbackAudioUrl, playFallback, ytVideoId]);

  const pause = useCallback(() => {
    wantsPlayRef.current = false;
    setIsPlaying(false);
    audioRef.current?.pause();
    if (ytReadyRef.current && !ytErroredRef.current) {
      try {
        ytPlayerRef.current?.pauseVideo?.();
      } catch {
        // ignore
      }
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying || wantsPlayRef.current) {
      pause();
      return;
    }
    onBeforePlayRef.current?.();
    wantsPlayRef.current = true;
    setIsPlaying(true);
    if (ytReadyRef.current && !ytErroredRef.current && ytPlayerRef.current) {
      usingFallbackRef.current = false;
      audioRef.current?.pause();
      try {
        ytPlayerRef.current.playVideo?.();
      } catch {
        ytErroredRef.current = true;
        playFallback();
      }
    } else {
      playFallback();
    }
  }, [isPlaying, pause, playFallback]);

  return { isPlaying, togglePlay, pause, ytHostRef };
}

const CRESCENT_YT_ID = 'kuBZXuRvuqE';
const CRESCENT_FALLBACK_URL =
  'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/7e/b2/c3/7eb2c3d7-b35c-d643-9108-a42127aae4ba/mzaf_1553514803208451435.plus.aac.p.m4a';

export function useCrescentSongPlayer(onBeforePlay?: () => void) {
  return useCelestialSongPlayer({
    ytVideoId: CRESCENT_YT_ID,
    fallbackAudioUrl: CRESCENT_FALLBACK_URL,
    onBeforePlay,
  });
}

const SUN_YT_ID = '6Q2UITMeKpM';
const SUN_FALLBACK_URL =
  'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/85/72/66/8572665a-d35f-ce5d-43c5-9ae4b69b4b46/mzaf_2317272666428796662.plus.aac.p.m4a';

export function useSunSongPlayer(onBeforePlay?: () => void) {
  return useCelestialSongPlayer({
    ytVideoId: SUN_YT_ID,
    fallbackAudioUrl: SUN_FALLBACK_URL,
    onBeforePlay,
  });
}
