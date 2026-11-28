import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_PLAYLIST as BUILT_IN_PLAYLIST } from '../../server/defaultPlaylist';
import type { PlaybackMode, PlaylistData, PlaylistTrack } from '../types';
import { loadYouTubeIframeApi, type YTPlayerInstance } from './useYouTubeScript';

interface TrackLookupResult {
  trackId: string;
  videoIds: string[];
  previewUrl: string | null;
}

// Tiny silent WAV (0.05s) used to synchronously unlock HTMLAudioElement during user click
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function useSpotifyPlaylist(onBeforePlay?: () => void) {
  const [playlist, setPlaylist] = useState<PlaylistData>(BUILT_IN_PLAYLIST);
  const [loadingPlaylist] = useState(false);
  const [playlistError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingTrack, setIsLoadingTrack] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [durationSec, setDurationSec] = useState(() =>
    BUILT_IN_PLAYLIST.tracks[0] ? Math.round(BUILT_IN_PLAYLIST.tracks[0].durationMs / 1000) : 0,
  );
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>(null);
  const [playbackNotice, setPlaybackNotice] = useState<string | null>(null);

  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);
  const usingAudioFallbackRef = useRef(false);

  const playlistRef = useRef<PlaylistData>(BUILT_IN_PLAYLIST);
  playlistRef.current = playlist;
  const currentIndexRef = useRef(0);
  currentIndexRef.current = currentIndex;
  const shuffleRef = useRef(false);
  shuffleRef.current = shuffle;
  const onBeforePlayRef = useRef(onBeforePlay);
  onBeforePlayRef.current = onBeforePlay;

  const sessionCounterRef = useRef(0);
  const trackLookupCacheRef = useRef<Map<string, TrackLookupResult>>(new Map());
  const inflightLookupRef = useRef<Map<string, Promise<TrackLookupResult>>>(new Map());
  const timeoutRef = useRef<number | null>(null);
  const activeSessionRef = useRef<{
    session: number;
    videoIds: string[];
    candidateIndex: number;
    previewUrl: string | null;
  }>({
    session: 0,
    videoIds: [],
    candidateIndex: 0,
    previewUrl: null,
  });
  const playTrackRef = useRef<(index: number) => void>(() => {});

  const clearFallbackTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const getNextIndex = useCallback((len: number, current: number, isShuffle: boolean) => {
    if (len <= 1) return 0;
    if (!isShuffle) return (current + 1) % len;
    let next = Math.floor(Math.random() * len);
    if (next === current) next = (current + 1) % len;
    return next;
  }, []);

  const fetchTrackLookup = useCallback(async (track: PlaylistTrack): Promise<TrackLookupResult> => {
    const cached = trackLookupCacheRef.current.get(track.id);
    if (cached) return cached;

    const existingPromise = inflightLookupRef.current.get(track.id);
    if (existingPromise) return existingPromise;

    const promise = fetch(`/api/playlist/track/${encodeURIComponent(track.id)}`)
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('Track lookup unavailable');
        }
        const data = (await res.json()) as TrackLookupResult;
        const normalized: TrackLookupResult = {
          trackId: data.trackId || track.id,
          videoIds: Array.isArray(data.videoIds) ? data.videoIds : [],
          previewUrl: data.previewUrl ?? track.previewUrl ?? null,
        };
        trackLookupCacheRef.current.set(track.id, normalized);
        return normalized;
      })
      .catch(() => ({
        trackId: track.id,
        videoIds: [],
        previewUrl: track.previewUrl ?? null,
      }))
      .finally(() => {
        inflightLookupRef.current.delete(track.id);
      });

    inflightLookupRef.current.set(track.id, promise);
    return promise;
  }, []);

  const unlockAudioInGesture = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audioUnlockedRef.current) return;
    try {
      const prevSrc = audio.src;
      if (!prevSrc) {
        audio.src = SILENT_WAV_DATA_URI;
        const p = audio.play();
        if (p) {
          p.then(() => {
            audio.pause();
            audio.currentTime = 0;
            audioUnlockedRef.current = true;
          }).catch(() => {});
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Optionally sync live playlist if backend is active; always keep built-in playlist immediately ready
  useEffect(() => {
    let active = true;
    const firstTrack = BUILT_IN_PLAYLIST.tracks[0];
    if (firstTrack) {
      void fetchTrackLookup(firstTrack);
    }

    fetch('/api/playlist')
      .then(async (res) => {
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return null;
        return (await res.json()) as PlaylistData;
      })
      .then((data) => {
        if (active && data && Array.isArray(data.tracks) && data.tracks.length > 0) {
          setPlaylist(data);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [fetchTrackLookup]);

  // Mount audio element + reusable YT API loader
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.onplay = () => {
      if (usingAudioFallbackRef.current) {
        setIsPlaying(true);
        setIsLoadingTrack(false);
        setPlaybackMode('preview');
      }
    };
    audio.onpause = () => {
      if (usingAudioFallbackRef.current) {
        setIsPlaying(false);
      }
    };
    audio.onended = () => {
      if (!usingAudioFallbackRef.current) return;
      const tracks = playlistRef.current.tracks;
      if (tracks.length === 0) return;
      playTrackRef.current(getNextIndex(tracks.length, currentIndexRef.current, shuffleRef.current));
    };
    audio.onerror = () => {
      if (!usingAudioFallbackRef.current) return;
      setIsLoadingTrack(false);
      setIsPlaying(false);
      setPlaybackNotice('Could not play this preview. Try Open in Spotify or Spotify Embed.');
    };
    audioRef.current = audio;

    const cancelYtApi = loadYouTubeIframeApi(() => {});

    return () => {
      clearFallbackTimer();
      cancelYtApi();
      audio.pause();
      audio.src = '';
      audioRef.current = null;
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
      ytReadyRef.current = false;
      ytHostRef.current?.replaceChildren();
    };
  }, [clearFallbackTimer, getNextIndex]);

  // Progress polling
  const lastReportedSecRef = useRef(-1);
  useEffect(() => {
    if (!isPlaying) {
      lastReportedSecRef.current = -1;
      return;
    }
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      if (usingAudioFallbackRef.current && audioRef.current) {
        const cur = audioRef.current.currentTime || 0;
        const sec = Math.floor(cur);
        if (sec !== lastReportedSecRef.current) {
          lastReportedSecRef.current = sec;
          setCurrentTimeSec(cur);
        }
        if (Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0) {
          setDurationSec(audioRef.current.duration);
        }
      } else if (ytReadyRef.current && ytPlayerRef.current) {
        const cur = ytPlayerRef.current.getCurrentTime?.() ?? 0;
        const dur = ytPlayerRef.current.getDuration?.() ?? 0;
        if (Number.isFinite(cur)) {
          const sec = Math.floor(cur);
          if (sec !== lastReportedSecRef.current) {
            lastReportedSecRef.current = sec;
            setCurrentTimeSec(cur);
          }
        }
        if (Number.isFinite(dur) && dur > 0) setDurationSec(dur);
      }
    }, 350);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const playAudioPreview = useCallback(
    (previewUrl: string | null) => {
      clearFallbackTimer();
      const audio = audioRef.current;
      if (!previewUrl || !audio) {
        setIsLoadingTrack(false);
        setIsPlaying(false);
        setPlaybackNotice('Audio unavailable in preview; open in Spotify or use Spotify Embed.');
        return;
      }

      usingAudioFallbackRef.current = true;
      try {
        ytPlayerRef.current?.pauseVideo?.();
      } catch {
        // ignore
      }
      setIsLoadingTrack(false);
      setPlaybackMode('preview');
      setPlaybackNotice('Playing 30s track preview');
      audio.src = previewUrl;
      audio
        .play()
        .then(() => {
          audioUnlockedRef.current = true;
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
          setPlaybackNotice('Tap Play once more to start playback.');
        });
    },
    [clearFallbackTimer],
  );

  const startYouTubeVideo = useCallback(
    (videoId: string) => {
      if (!ytHostRef.current || !window.YT?.Player) {
        playAudioPreview(activeSessionRef.current.previewUrl);
        return;
      }

      const session = activeSessionRef.current.session;
      clearFallbackTimer();
      timeoutRef.current = window.setTimeout(() => {
        if (activeSessionRef.current.session === session && !usingAudioFallbackRef.current) {
          playAudioPreview(activeSessionRef.current.previewUrl);
        }
      }, 3800);

      usingAudioFallbackRef.current = false;
      audioRef.current?.pause();

      if (ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.loadVideoById?.(videoId);
          ytPlayerRef.current.playVideo?.();
          return;
        } catch {
          // recreate player below
        }
      }

      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy?.();
        } catch {
          // ignore
        }
        ytPlayerRef.current = null;
        ytReadyRef.current = false;
      }

      const child = document.createElement('div');
      ytHostRef.current.replaceChildren(child);

      ytPlayerRef.current = new window.YT.Player(child, {
        videoId,
        width: 200,
        height: 200,
        playerVars: {
          autoplay: 1,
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
            ytReadyRef.current = true;
            if (activeSessionRef.current.session === session && !usingAudioFallbackRef.current) {
              ytPlayerRef.current?.playVideo?.();
            }
          },
          onStateChange: (event) => {
            if (usingAudioFallbackRef.current) return;
            const ENDED = window.YT?.PlayerState?.ENDED ?? 0;
            const PLAYING = window.YT?.PlayerState?.PLAYING ?? 1;
            const PAUSED = window.YT?.PlayerState?.PAUSED ?? 2;

            if (event.data === PLAYING) {
              clearFallbackTimer();
              setIsLoadingTrack(false);
              setIsPlaying(true);
              setPlaybackMode('youtube');
              setPlaybackNotice(null);
              const dur = ytPlayerRef.current?.getDuration?.() ?? 0;
              if (Number.isFinite(dur) && dur > 0) setDurationSec(dur);
            } else if (event.data === PAUSED) {
              setIsPlaying(false);
            } else if (event.data === ENDED) {
              const tracks = playlistRef.current.tracks;
              if (tracks.length === 0) {
                setIsPlaying(false);
                return;
              }
              playTrackRef.current(
                getNextIndex(tracks.length, currentIndexRef.current, shuffleRef.current),
              );
            }
          },
          onError: () => {
            const curSession = activeSessionRef.current;
            if (curSession.session !== sessionCounterRef.current) return;
            const nextCand = curSession.candidateIndex + 1;
            if (nextCand < curSession.videoIds.length) {
              curSession.candidateIndex = nextCand;
              ytPlayerRef.current?.loadVideoById?.(curSession.videoIds[nextCand]);
              ytPlayerRef.current?.playVideo?.();
            } else {
              playAudioPreview(curSession.previewUrl);
            }
          },
        },
      });
    },
    [clearFallbackTimer, getNextIndex, playAudioPreview],
  );

  const playWithFallback = useCallback(
    async (track: PlaylistTrack, session: number) => {
      try {
        const lookup = await fetchTrackLookup(track);
        if (session !== sessionCounterRef.current) return;

        const previewUrl = lookup.previewUrl ?? track.previewUrl;
        activeSessionRef.current = {
          session,
          videoIds: lookup.videoIds,
          candidateIndex: 0,
          previewUrl,
        };

        if (lookup.videoIds.length > 0 && window.YT?.Player) {
          startYouTubeVideo(lookup.videoIds[0]);
        } else if (lookup.videoIds.length > 0) {
          timeoutRef.current = window.setTimeout(() => {
            if (session === sessionCounterRef.current && !usingAudioFallbackRef.current) {
              playAudioPreview(previewUrl);
            }
          }, 3500);
          loadYouTubeIframeApi(
            () => {
              if (session === sessionCounterRef.current) {
                startYouTubeVideo(lookup.videoIds[0]);
              }
            },
            () => {
              if (session === sessionCounterRef.current) {
                playAudioPreview(previewUrl);
              }
            },
          );
        } else {
          playAudioPreview(previewUrl);
        }
      } catch {
        if (session === sessionCounterRef.current) {
          playAudioPreview(track.previewUrl);
        }
      }
    },
    [fetchTrackLookup, playAudioPreview, startYouTubeVideo],
  );

  const playTrack = useCallback(
    async (index: number) => {
      const tracks = playlistRef.current.tracks;
      const track = tracks[index];
      if (!track) return;

      onBeforePlayRef.current?.();
      unlockAudioInGesture();
      clearFallbackTimer();

      const session = ++sessionCounterRef.current;

      setCurrentIndex(index);
      setCurrentTimeSec(0);
      setDurationSec(Math.round(track.durationMs / 1000));
      setIsLoadingTrack(true);
      setIsPlaying(false);
      setPlaybackNotice(null);

      usingAudioFallbackRef.current = false;
      audioRef.current?.pause();
      if (ytReadyRef.current && ytPlayerRef.current) {
        try {
          ytPlayerRef.current.pauseVideo?.();
        } catch {
          // ignore
        }
      }

      const nextTrack = tracks[(index + 1) % tracks.length];
      if (nextTrack && nextTrack.id !== track.id) {
        void fetchTrackLookup(nextTrack);
      }

      await playWithFallback(track, session);
    },
    [clearFallbackTimer, fetchTrackLookup, playWithFallback, unlockAudioInGesture],
  );

  playTrackRef.current = playTrack;

  const pause = useCallback(() => {
    clearFallbackTimer();
    sessionCounterRef.current += 1;
    setIsPlaying(false);
    setIsLoadingTrack(false);

    audioRef.current?.pause();
    if (ytReadyRef.current && ytPlayerRef.current) {
      try {
        ytPlayerRef.current.pauseVideo?.();
      } catch {
        // ignore
      }
    }
  }, [clearFallbackTimer]);

  const togglePlay = useCallback(() => {
    if (isPlaying || isLoadingTrack) {
      pause();
      return;
    }

    onBeforePlayRef.current?.();
    unlockAudioInGesture();

    if (
      usingAudioFallbackRef.current &&
      audioRef.current &&
      audioRef.current.src &&
      audioRef.current.src !== SILENT_WAV_DATA_URI
    ) {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          void playTrack(currentIndexRef.current);
        });
    } else if (
      ytReadyRef.current &&
      ytPlayerRef.current &&
      activeSessionRef.current.videoIds.length > 0
    ) {
      ytPlayerRef.current.playVideo?.();
    } else {
      void playTrack(currentIndexRef.current);
    }
  }, [isLoadingTrack, isPlaying, pause, playTrack, unlockAudioInGesture]);

  const nextTrack = useCallback(() => {
    const tracks = playlistRef.current.tracks;
    if (tracks.length === 0) return;
    void playTrack(getNextIndex(tracks.length, currentIndexRef.current, shuffleRef.current));
  }, [getNextIndex, playTrack]);

  const prevTrack = useCallback(() => {
    const tracks = playlistRef.current.tracks;
    if (tracks.length === 0) return;
    if (currentTimeSec > 4) {
      if (usingAudioFallbackRef.current && audioRef.current) {
        audioRef.current.currentTime = 0;
      } else {
        ytPlayerRef.current?.seekTo?.(0, true);
      }
      setCurrentTimeSec(0);
      return;
    }
    const prev = (currentIndexRef.current - 1 + tracks.length) % tracks.length;
    void playTrack(prev);
  }, [currentTimeSec, playTrack]);

  const seekTo = useCallback((seconds: number) => {
    setCurrentTimeSec(seconds);
    if (usingAudioFallbackRef.current && audioRef.current) {
      audioRef.current.currentTime = seconds;
    } else {
      ytPlayerRef.current?.seekTo?.(seconds, true);
    }
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => !prev);
  }, []);

  return {
    playlist,
    loadingPlaylist,
    playlistError,
    currentIndex,
    currentTrack: playlist.tracks[currentIndex] ?? null,
    isPlaying,
    isLoadingTrack,
    shuffle,
    currentTimeSec,
    durationSec,
    playbackMode,
    playbackNotice,
    togglePlay,
    pause,
    playTrack,
    nextTrack,
    prevTrack,
    seekTo,
    toggleShuffle,
    ytHostRef,
  };
}
