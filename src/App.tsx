import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import type { ViewName, WeatherCondition } from './types';
import { PasscodeLock } from './components/PasscodeLock';
import {
  AtmosphereControls,
  FloatingPetals,
  GlitterSpecks,
  NightConstellations,
  TopNav,
} from './components/AtmosphereEffects';
import { ClocksAndWeather, PolaroidString, useSharedWeather } from './components/FrontDoorCards';
import { CornerStatusBar } from './components/CornerStatusBar';
import { NightShootingStarsOverlay } from './components/WishesSection';
import { SpotifyPlaylistCard } from './components/SpotifyPlaylistCard';
import { useAmbientSound } from './hooks/useAmbientSound';
import { useCrescentSongPlayer, useSunSongPlayer } from './hooks/useYouTubeScript';
import { useSpotifyPlaylist } from './hooks/useSpotifyPlaylist';

const CornerNotesSection = lazy(() =>
  import('./components/CornerNotesSection').then((m) => ({ default: m.CornerNotesSection })),
);
const ConstellationConnect = lazy(() =>
  import('./components/ConstellationSection').then((m) => ({ default: m.ConstellationConnect })),
);
const WishesSection = lazy(() =>
  import('./components/WishesSection').then((m) => ({ default: m.WishesSection })),
);
const EmanuelPastPresentFutureModal = lazy(() =>
  import('./components/MiniGames').then((m) => ({ default: m.EmanuelPastPresentFutureModal })),
);
const EmanuelHippoGame = lazy(() =>
  import('./components/MiniGames').then((m) => ({ default: m.EmanuelHippoGame })),
);
const KamalOrcaGame = lazy(() =>
  import('./components/MiniGames').then((m) => ({ default: m.KamalOrcaGame })),
);

class SectionErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Section error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="mt-10 w-full max-w-2xl rounded-2xl border border-[#94a3b8]/45 bg-white/80 p-8 text-center backdrop-blur-md dark:border-[#cbd5e1]/35 dark:bg-[#1a1224]/85">
          <p className="text-base text-[#241b35] dark:text-[#f4eefc]">
            This section could not be loaded right now. Please refresh the page to try again.
          </p>
        </section>
      );
    }
    return this.props.children;
  }
}

function SectionFallback() {
  return (
    <div
      aria-busy="true"
      className="mt-8 flex w-full max-w-5xl items-center justify-center rounded-[2rem] border border-white/40 bg-white/30 py-14 text-xs italic text-[#5b4d78] backdrop-blur-sm dark:border-white/10 dark:bg-white/5 dark:text-[#cbd5e1]"
    >
      Loading…
    </div>
  );
}

const UNLOCK_STORAGE_KEY = 'our_corners_unlocked_v1';
const FRONT_SKY_IMG = '/src/assets/images/front_pastel_sky.jpg';
const KAMAL_DAMASK_IMG = '/src/assets/images/kamal_pink_damask.jpg';
const EMANUEL_CELESTIAL_IMG = '/src/assets/images/emanuel_celestial_gold.jpg';

function getWeatherTintClass(condition: WeatherCondition): string {
  switch (condition) {
    case 'clear_day':
      return 'bg-gradient-to-b from-[#fef3c7]/30 via-[#fff7ed]/10 to-transparent dark:from-[#fbbf24]/8 dark:via-transparent';
    case 'partly_cloudy':
      return 'bg-gradient-to-b from-[#e0f2fe]/28 via-[#f8fafc]/10 to-transparent dark:from-[#38bdf8]/8 dark:via-transparent';
    case 'cloudy':
    case 'fog':
      return 'bg-gradient-to-b from-[#cbd5e1]/30 via-[#e2e8f0]/14 to-transparent dark:from-[#64748b]/16 dark:via-transparent';
    case 'rain':
    case 'storm':
      return 'bg-gradient-to-b from-[#94a3b8]/32 via-[#cbd5e1]/16 to-transparent dark:from-[#1e3a8a]/25 dark:via-[#334155]/12';
    default:
      return 'bg-gradient-to-b from-[#312e81]/18 via-[#1e1b4b]/10 to-transparent dark:from-[#0f172a]/35 dark:via-transparent';
  }
}

export default function App() {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.sessionStorage.getItem(UNLOCK_STORAGE_KEY) === '2611';
    } catch {
      return false;
    }
  });
  const [view, setView] = useState<ViewName>('front');
  const [isDark, setIsDark] = useState(false);
  const [failedImgs, setFailedImgs] = useState<Record<string, boolean>>({});

  const weather = useSharedWeather();
  const pauseSunRef = useRef<() => void>(() => {});
  const pauseSpotifyRef = useRef<() => void>(() => {});

  const crescentPlayer = useCrescentSongPlayer(() => {
    pauseSunRef.current();
    pauseSpotifyRef.current();
  });

  const sunPlayer = useSunSongPlayer(() => {
    crescentPlayer.pause();
    pauseSpotifyRef.current();
  });
  pauseSunRef.current = sunPlayer.pause;

  const spotify = useSpotifyPlaylist(() => {
    crescentPlayer.pause();
    sunPlayer.pause();
  });
  pauseSpotifyRef.current = spotify.pause;

  const ambient = useAmbientSound({
    view,
    unlocked,
    ducked: crescentPlayer.isPlaying || sunPlayer.isPlaying || spotify.isPlaying,
  });

  useEffect(() => {
    if (!unlocked) {
      document.documentElement.classList.remove('dark');
      return;
    }
    document.documentElement.classList.toggle('dark', isDark);
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, [isDark, unlocked]);

  useEffect(() => {
    if (unlocked) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [view, unlocked]);

  const handleUnlock = useCallback(() => {
    try {
      window.sessionStorage.setItem(UNLOCK_STORAGE_KEY, '2611');
    } catch {
      // ignore
    }
    setUnlocked(true);
    void ambient.startSound();
  }, [ambient.startSound]);

  const markImgFailed = useCallback((key: string) => {
    setFailedImgs((prev) => ({ ...prev, [key]: true }));
  }, []);

  const toggleDark = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const handleOpenWishes = useCallback(() => {
    setView('wishes');
  }, []);

  if (!unlocked) {
    return <PasscodeLock onUnlock={handleUnlock} />;
  }

  const wrapperClass =
    view === 'kamal'
      ? 'canvas-kamal relative flex min-h-screen flex-col items-center overflow-x-hidden px-3.5 pb-12 pt-6 sm:px-6 sm:pt-10 md:pb-24'
      : view === 'emanuel'
        ? 'canvas-emanuel relative flex min-h-screen flex-col items-center overflow-x-hidden px-3.5 pb-12 pt-6 sm:px-6 sm:pt-10 md:pb-24'
        : view === 'constellation' || view === 'wishes'
          ? 'canvas-constellation relative flex min-h-screen flex-col items-center overflow-x-hidden px-3.5 pb-12 pt-6 sm:px-6 sm:pt-10 md:pb-24'
          : 'canvas-front relative flex min-h-screen flex-col items-center justify-center overflow-x-hidden px-3.5 pb-12 pt-8 sm:px-6 sm:pt-12 md:pb-24';

  const cornerTintClass =
    view === 'kamal'
      ? getWeatherTintClass(weather.indonesia.condition)
      : view === 'emanuel'
        ? getWeatherTintClass(weather.tunisia.condition)
        : '';

  return (
    <>
      <div className={wrapperClass}>
        {view === 'front' ? (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 transition-colors duration-1000"
          >
            <div
              className={`absolute inset-0 ${getWeatherTintClass(weather.indonesia.condition)}`}
              style={{
                maskImage: 'linear-gradient(to right, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 45%, transparent 82%)',
                WebkitMaskImage:
                  'linear-gradient(to right, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 45%, transparent 82%)',
              }}
            />
            <div
              className={`absolute inset-0 ${getWeatherTintClass(weather.tunisia.condition)}`}
              style={{
                maskImage: 'linear-gradient(to left, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 45%, transparent 82%)',
                WebkitMaskImage:
                  'linear-gradient(to left, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 45%, transparent 82%)',
              }}
            />
          </div>
        ) : view === 'constellation' || view === 'wishes' ? null : (
          <div
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-0 transition-colors duration-1000 ${cornerTintClass}`}
          />
        )}

        {view !== 'constellation' && view !== 'wishes' && <FloatingPetals />}

        {view === 'constellation' ? (
          <>
            <GlitterSpecks variant="gold" density="rich" />
            <NightConstellations variant="gold" />
            <TopNav view={view} onSelectView={setView} />
            <AtmosphereControls
              view={view}
              isDark={isDark}
              onToggleDark={toggleDark}
              ambientPlaying={ambient.isPlaying}
              onToggleAmbient={ambient.toggleSound}
            />
            <SectionErrorBoundary>
              <Suspense fallback={<SectionFallback />}>
                <ConstellationConnect />
              </Suspense>
            </SectionErrorBoundary>
          </>
        ) : view === 'wishes' ? (
          <>
            <GlitterSpecks variant="silver" density="rich" />
            <NightConstellations variant="silver" />
            <TopNav view={view} onSelectView={setView} />
            <AtmosphereControls
              view={view}
              isDark={isDark}
              onToggleDark={toggleDark}
              ambientPlaying={ambient.isPlaying}
              onToggleAmbient={ambient.toggleSound}
            />
            <SectionErrorBoundary>
              <Suspense fallback={<SectionFallback />}>
                <WishesSection />
              </Suspense>
            </SectionErrorBoundary>
          </>
        ) : view === 'kamal' ? (
          <>
            <GlitterSpecks variant="silver" density="rich" />
            {isDark && <NightConstellations variant="silver" />}
            <TopNav view={view} onSelectView={setView} />
            <AtmosphereControls
              view={view}
              isDark={isDark}
              onToggleDark={toggleDark}
              ambientPlaying={ambient.isPlaying}
              onToggleAmbient={ambient.toggleSound}
            />

            <header className="silver-glitter-card relative z-[2] mt-4 w-full max-w-5xl overflow-hidden rounded-[2rem] bg-[#fff5f9]/85 px-6 py-12 text-center backdrop-blur-md dark:bg-[#24101c]/88 sm:mt-5 sm:px-14 sm:py-16">
              {!failedImgs.kamalBg && (
                <img
                  src={KAMAL_DAMASK_IMG}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => markImgFailed('kamalBg')}
                  className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-top opacity-90 transition-opacity duration-500 dark:opacity-40"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#fff5f9]/35 via-[#fff5f9]/25 to-[#fff5f9]/45 transition-colors duration-500 dark:from-[#24101c]/75 dark:via-[#2c1421]/65 dark:to-[#1a0b14]/80"
              />
              <div className="relative z-[1] mx-auto max-w-xl rounded-[1.5rem] border border-white/85 bg-[#fff5f9]/82 px-6 py-8 shadow-[0_18px_44px_-22px_rgba(148,163,184,0.45)] backdrop-blur-md dark:border-[#cbd5e1]/30 dark:bg-[#1e0c17]/84 dark:shadow-[0_20px_48px_-22px_rgba(0,0,0,0.75)] sm:px-10 sm:py-10">
                <h1
                  className="font-display text-5xl font-medium tracking-tight text-[#2c1421] dark:text-[#fcebf3] sm:text-6xl"
                  style={{ textWrap: 'balance' }}
                >
                  Kamal&apos;s corner
                </h1>
                <div aria-hidden="true" className="silver-divider mx-auto mt-4 h-px w-24" />
                <SectionErrorBoundary>
                  <CornerStatusBar corner="kamal" />
                </SectionErrorBoundary>
              </div>
            </header>

            <SectionErrorBoundary>
              <Suspense fallback={<SectionFallback />}>
                <CornerNotesSection corner="kamal" />
              </Suspense>
            </SectionErrorBoundary>

            <Suspense fallback={<SectionFallback />}>
              <KamalOrcaGame />
            </Suspense>
          </>
        ) : view === 'emanuel' ? (
          <>
            <GlitterSpecks variant="gold" density="rich" />
            {isDark && <NightConstellations variant="gold" />}
            <TopNav view={view} onSelectView={setView} />
            <AtmosphereControls
              view={view}
              isDark={isDark}
              onToggleDark={toggleDark}
              ambientPlaying={ambient.isPlaying}
              onToggleAmbient={ambient.toggleSound}
            />

            <header className="gold-glitter-card relative z-[2] mt-4 w-full max-w-5xl overflow-hidden rounded-[2rem] bg-[#f3f9ff]/85 px-6 py-12 text-center backdrop-blur-md dark:bg-[#0d1933]/88 sm:mt-5 sm:px-14 sm:py-16">
              {!failedImgs.emanuelBg && (
                <img
                  src={EMANUEL_CELESTIAL_IMG}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => markImgFailed('emanuelBg')}
                  className="absolute inset-0 h-full w-full scale-[1.04] object-cover object-top opacity-90 transition-opacity duration-500 dark:opacity-40"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#f3f9ff]/35 via-[#f3f9ff]/25 to-[#f3f9ff]/45 transition-colors duration-500 dark:from-[#0b162e]/75 dark:via-[#0f1e3d]/65 dark:to-[#081226]/80"
              />
              <div className="relative z-[1] mx-auto max-w-xl rounded-[1.5rem] border border-[#f5df9c]/80 bg-[#f3f9ff]/82 px-6 py-8 shadow-[0_18px_44px_-22px_rgba(143,107,35,0.38)] backdrop-blur-md dark:border-[#f5df9c]/35 dark:bg-[#0b162e]/86 dark:shadow-[0_20px_48px_-22px_rgba(0,0,0,0.75)] sm:px-10 sm:py-10">
                <h1
                  className="font-display text-5xl font-medium tracking-tight text-[#131f38] dark:text-[#f8f1dc] sm:text-6xl"
                  style={{ textWrap: 'balance' }}
                >
                  Emanuel&apos;s corner
                </h1>
                <div aria-hidden="true" className="gold-divider mx-auto mt-4 h-px w-24" />
                <SectionErrorBoundary>
                  <CornerStatusBar corner="emanuel" />
                </SectionErrorBoundary>
              </div>
            </header>

            <SectionErrorBoundary>
              <Suspense fallback={<SectionFallback />}>
                <CornerNotesSection corner="emanuel" />
              </Suspense>
            </SectionErrorBoundary>

            <Suspense fallback={<SectionFallback />}>
              <EmanuelPastPresentFutureModal />
              <EmanuelHippoGame />
            </Suspense>
          </>
        ) : (
          <>
            <GlitterSpecks variant="silver" density="rich" />
            {isDark && <NightConstellations variant="silver" />}
            <TopNav view={view} onSelectView={setView} />
            <div className="mb-4 md:mb-0">
              <AtmosphereControls
                view={view}
                isDark={isDark}
                onToggleDark={toggleDark}
                ambientPlaying={ambient.isPlaying}
                onToggleAmbient={ambient.toggleSound}
              />
            </div>

            <main className="silver-glitter-card relative z-[2] w-full max-w-4xl overflow-hidden rounded-[2rem] bg-white/50 px-6 py-11 text-center backdrop-blur-md dark:bg-[#161126]/82 sm:px-14 sm:py-14">
              {failedImgs.frontSky ? (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-br from-[#fce7f3] via-[#ede9fe] to-[#e0f2fe] dark:from-[#1f1224] dark:via-[#1b1430] dark:to-[#0f1a2e]"
                />
              ) : (
                <img
                  src={FRONT_SKY_IMG}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => markImgFailed('frontSky')}
                  className="absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity duration-500 dark:opacity-28"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-white/45 via-white/30 to-white/50 transition-colors duration-500 dark:from-[#161126]/68 dark:via-[#1b1530]/58 dark:to-[#111528]/75"
              />

              <div className="relative z-[1]">
                <h1
                  className="font-display mx-auto max-w-xl text-4xl font-medium tracking-tight text-[#241b35] dark:text-[#f3ecfc] sm:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  Two corners, one shared sky
                </h1>

                <div aria-hidden="true" className="mx-auto mt-4 flex max-w-[12rem] items-center gap-3">
                  <span className="silver-divider h-px flex-1" />
                  <span className="silver-shimmer-text text-[11px] leading-none">✧</span>
                  <span className="silver-divider h-px flex-1" />
                </div>

                <div className="mx-auto mt-8 grid max-w-2xl grid-cols-1 gap-5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setView('kamal')}
                    className="btn-kamal-corner group relative cursor-pointer rounded-2xl px-7 py-10 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] focus-visible:ring-offset-2 dark:focus-visible:ring-[#f8fafc]"
                  >
                    {!failedImgs.kamalPreview && (
                      <img
                        src={KAMAL_DAMASK_IMG}
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => markImgFailed('kamalPreview')}
                        className="pointer-events-none absolute inset-0 h-full w-full scale-[1.08] object-cover object-top opacity-42 transition-transform duration-500 group-hover:scale-[1.14] dark:opacity-25"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#fff5fa]/72 via-[#fce7f3]/62 to-[#fbcfe8]/76 dark:from-[#2b1523]/78 dark:via-[#3b1c2f]/72 dark:to-[#281320]/82"
                    />
                    <div className="relative z-[1] flex flex-col items-center">
                      <span className="silver-shimmer-text text-sm leading-none" aria-hidden="true">
                        ✦
                      </span>
                      <span className="font-display mt-3 inline-flex items-center gap-2 whitespace-nowrap text-3xl font-medium tracking-tight text-[#2c1421] dark:text-[#fcebf3]">
                        <span>Kamal&apos;s corner</span>
                        <ArrowRight
                          className="h-4 w-4 text-[#64748b] transition-transform duration-200 group-hover:translate-x-1 dark:text-[#e2e8f0]"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView('emanuel')}
                    className="btn-emanuel-corner group relative cursor-pointer rounded-2xl px-7 py-10 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] focus-visible:ring-offset-2 dark:focus-visible:ring-[#fff3cf]"
                  >
                    {!failedImgs.emanuelPreview && (
                      <img
                        src={EMANUEL_CELESTIAL_IMG}
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => markImgFailed('emanuelPreview')}
                        className="pointer-events-none absolute inset-0 h-full w-full scale-[1.08] object-cover object-top opacity-42 transition-transform duration-500 group-hover:scale-[1.14] dark:opacity-25"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f3f9ff]/72 via-[#e0f2fe]/62 to-[#dbeafe]/76 dark:from-[#0d1a33]/78 dark:via-[#132547]/72 dark:to-[#0a1529]/82"
                    />
                    <div className="relative z-[1] flex flex-col items-center">
                      <span className="gold-shimmer-text text-sm leading-none" aria-hidden="true">
                        ✦
                      </span>
                      <span className="font-display mt-3 inline-flex items-center gap-2 whitespace-nowrap text-3xl font-medium tracking-tight text-[#131f38] dark:text-[#f8f1dc]">
                        <span>Emanuel&apos;s corner</span>
                        <ArrowRight
                          className="h-4 w-4 text-[#8a641c] transition-transform duration-200 group-hover:translate-x-1 dark:text-[#f5df9c]"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </main>

            <SectionErrorBoundary>
              <PolaroidString />
            </SectionErrorBoundary>

            <ClocksAndWeather
              weather={weather}
              isPlaying={crescentPlayer.isPlaying}
              onToggleCrescent={crescentPlayer.togglePlay}
              isSunPlaying={sunPlayer.isPlaying}
              onToggleSun={sunPlayer.togglePlay}
            />

            <button
              type="button"
              onClick={() => setView('constellation')}
              className="silver-glitter-card group relative z-[2] mt-6 flex w-full max-w-4xl cursor-pointer items-center justify-between gap-4 overflow-hidden rounded-[1.75rem] bg-gradient-to-r from-[#fff5fa]/85 via-[#f3e8ff]/82 to-[#e0f2fe]/85 px-6 py-5 text-left text-[#241b35] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] dark:from-[#080e24]/92 dark:via-[#111938]/90 dark:to-[#171030]/92 dark:text-[#f8f5ff] dark:focus-visible:ring-[#f5df9c] sm:px-8"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(24rem_12rem_at_18%_40%,rgba(244,114,182,0.16),transparent_65%),radial-gradient(24rem_12rem_at_82%_50%,rgba(96,165,250,0.2),transparent_65%)] dark:bg-[radial-gradient(28rem_14rem_at_18%_40%,rgba(147,51,134,0.34),transparent_65%),radial-gradient(26rem_14rem_at_82%_50%,rgba(37,99,185,0.36),transparent_65%)]"
              />
              <div className="relative z-[1] flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#94a3b8]/55 bg-white/80 text-[#64748b] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[#f5df9c]/40 dark:bg-white/10 dark:text-[#f5df9c] dark:shadow-none">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-2xl font-medium tracking-tight text-[#241b35] dark:text-white">
                    Constellation connect
                  </p>
                  <p className="text-xs text-[#5d4c7a] dark:text-[#cbd5e1]">
                    Open our shared night sky canvas
                  </p>
                </div>
              </div>
              <span className="relative z-[1] inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#475569] transition-colors group-hover:text-[#241b35] dark:text-[#f5df9c] dark:group-hover:text-[#fff3cf]">
                <span>Enter sky</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </button>

            <button
              type="button"
              onClick={() => setView('wishes')}
              className="gold-glitter-card group relative z-[2] mt-4 flex w-full max-w-4xl cursor-pointer items-center justify-between gap-4 overflow-hidden rounded-[1.75rem] bg-gradient-to-r from-[#fff8ec]/88 via-[#f5f3ff]/84 to-[#e0f2fe]/86 px-6 py-5 text-left text-[#241b35] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:from-[#080e24]/92 dark:via-[#121638]/90 dark:to-[#1a1033]/92 dark:text-[#f8f5ff] dark:focus-visible:ring-[#f5df9c] sm:px-8"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(24rem_12rem_at_18%_40%,rgba(198,161,84,0.16),transparent_65%),radial-gradient(24rem_12rem_at_82%_50%,rgba(168,85,247,0.14),transparent_65%)] dark:bg-[radial-gradient(28rem_14rem_at_18%_40%,rgba(198,161,84,0.28),transparent_65%),radial-gradient(26rem_14rem_at_82%_50%,rgba(99,102,241,0.3),transparent_65%)]"
              />
              <div className="relative z-[1] flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c6a154]/55 bg-white/80 text-[#8f6b23] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[#f5df9c]/45 dark:bg-white/10 dark:text-[#f5df9c] dark:shadow-none">
                  <Star className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-display text-2xl font-medium tracking-tight text-[#241b35] dark:text-white">
                    Wishing sky
                  </p>
                  <p className="text-xs text-[#5d4c7a] dark:text-[#cbd5e1]">
                    Wishes caught on passing shooting stars
                  </p>
                </div>
              </div>
              <span className="relative z-[1] inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#8a641c] transition-colors group-hover:text-[#5c410d] dark:text-[#f5df9c] dark:group-hover:text-[#fff3cf]">
                <span>Enter wishes</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </button>
          </>
        )}

        <NightShootingStarsOverlay
          active={isDark || view === 'wishes' || view === 'constellation'}
          view={view}
          onOpenWishes={handleOpenWishes}
        />

        <SpotifyPlaylistCard
          variant={view === 'emanuel' || view === 'constellation' ? 'gold' : 'silver'}
          view={view}
          isDark={isDark}
          forceDark={view === 'constellation' || view === 'wishes'}
          maxWidthClass={view === 'front' ? 'max-w-4xl' : 'max-w-5xl'}
          playlist={spotify.playlist}
          loadingPlaylist={spotify.loadingPlaylist}
          playlistError={spotify.playlistError}
          currentIndex={spotify.currentIndex}
          currentTrack={spotify.currentTrack}
          isPlaying={spotify.isPlaying}
          isLoadingTrack={spotify.isLoadingTrack}
          shuffle={spotify.shuffle}
          currentTimeSec={spotify.currentTimeSec}
          durationSec={spotify.durationSec}
          playbackMode={spotify.playbackMode}
          playbackNotice={spotify.playbackNotice}
          onTogglePlay={spotify.togglePlay}
          onPlayTrack={spotify.playTrack}
          onNext={spotify.nextTrack}
          onPrev={spotify.prevTrack}
          onSeek={spotify.seekTo}
          onToggleShuffle={spotify.toggleShuffle}
        />
      </div>

      {/* Off-screen-invisible but in-viewport YouTube IFrame hosts so browsers don't throttle playback */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 -z-10 h-[200px] w-[200px] opacity-[0.001]"
      >
        <div ref={crescentPlayer.ytHostRef} />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-[220px] -z-10 h-[200px] w-[200px] opacity-[0.001]"
      >
        <div ref={sunPlayer.ytHostRef} />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 -z-10 h-[200px] w-[200px] opacity-[0.001]"
      >
        <div ref={spotify.ytHostRef} />
      </div>
    </>
  );
}
