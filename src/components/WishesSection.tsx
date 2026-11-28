import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Moon,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { cornersStoreActions, useCornersStore, usePartnerIdentity } from '../lib/cornersStore';
import type { ShootingStarWish, ViewName } from '../types';

const MAX_WISH_LEN = 400;

const ORIGIN_LABELS: Record<ViewName, string> = {
  front: 'Front door sky',
  kamal: "Kamal's corner sky",
  emanuel: "Emanuel's corner sky",
  constellation: 'Constellation sky',
  wishes: 'Wishing sky',
};

const WISH_SKY_DUST = [
  { x: 9, y: 16, r: 0.35, o: 0.45 },
  { x: 21, y: 34, r: 0.3, o: 0.38 },
  { x: 35, y: 12, r: 0.4, o: 0.5 },
  { x: 48, y: 74, r: 0.3, o: 0.35 },
  { x: 61, y: 24, r: 0.35, o: 0.48 },
  { x: 73, y: 58, r: 0.3, o: 0.42 },
  { x: 88, y: 31, r: 0.35, o: 0.44 },
  { x: 16, y: 78, r: 0.32, o: 0.4 },
  { x: 43, y: 42, r: 0.28, o: 0.34 },
  { x: 81, y: 80, r: 0.35, o: 0.45 },
];

const WISH_DATE_FMT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function formatWishDate(ms: number): string {
  if (!ms) return 'Just now';
  return WISH_DATE_FMT.format(new Date(ms));
}

function clampPercent(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(val * 100) / 100));
}

function playWishChime() {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    const notes = [783.99, 987.77, 1174.66];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.9);
    });
    window.setTimeout(() => {
      if (ctx.state !== 'closed') {
        void ctx.close().catch(() => {});
      }
    }, 1500);
  } catch {
    // ignore
  }
}

interface ActiveMeteor {
  id: number;
  startX: number;
  startY: number;
  dir: 'left' | 'right';
  tone: 'silver' | 'gold';
}

interface CaughtStarInfo {
  originView: ViewName;
  x: number;
  y: number;
  suggestedTone: 'silver' | 'gold';
}

export const NightShootingStarsOverlay = memo(function NightShootingStarsOverlay({
  active,
  view,
  onOpenWishes,
}: {
  active: boolean;
  view: ViewName;
  onOpenWishes: () => void;
}) {
  const [meteor, setMeteor] = useState<ActiveMeteor | null>(null);
  const [caught, setCaught] = useState<CaughtStarInfo | null>(null);
  const { partner, authorUid, setPartner } = usePartnerIdentity();

  const [wishText, setWishText] = useState('');
  const [tone, setTone] = useState<'silver' | 'gold'>('silver');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const spawnTimerRef = useRef<number | null>(null);
  const expireTimerRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);
  const viewRef = useRef(view);
  viewRef.current = view;

  const clearTimers = useCallback(() => {
    if (spawnTimerRef.current !== null) {
      window.clearTimeout(spawnTimerRef.current);
      spawnTimerRef.current = null;
    }
    if (expireTimerRef.current !== null) {
      window.clearTimeout(expireTimerRef.current);
      expireTimerRef.current = null;
    }
  }, []);

  const scheduleNextMeteor = useCallback(
    (delayMs: number) => {
      clearTimers();
      spawnTimerRef.current = window.setTimeout(() => {
        const dir: 'left' | 'right' = Math.random() < 0.55 ? 'left' : 'right';
        const startX = dir === 'left' ? 54 + Math.random() * 34 : 12 + Math.random() * 34;
        const startY = 8 + Math.random() * 24;
        const defaultTone: 'silver' | 'gold' =
          viewRef.current === 'emanuel' || viewRef.current === 'constellation'
            ? Math.random() < 0.7
              ? 'gold'
              : 'silver'
            : Math.random() < 0.7
              ? 'silver'
              : 'gold';

        setMeteor({
          id: nextIdRef.current++,
          startX,
          startY,
          dir,
          tone: defaultTone,
        });

        expireTimerRef.current = window.setTimeout(() => {
          setMeteor(null);
          // Infrequent interval: 18s to 34s between shooting stars
          scheduleNextMeteor(18000 + Math.random() * 16000);
        }, 5250);
      }, delayMs);
    },
    [clearTimers],
  );

  useEffect(() => {
    if (!active || caught) {
      clearTimers();
      if (!active) setMeteor(null);
      return;
    }
    // Gentle delay on entering night mode (4.5s - 8.5s), then infrequent 18s - 34s thereafter
    const initialDelay = 4500 + Math.random() * 4000;
    scheduleNextMeteor(initialDelay);

    return () => clearTimers();
  }, [active, caught, clearTimers, scheduleNextMeteor]);

  useEffect(() => {
    if (!caught) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCaught(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [caught]);

  const handleCatchStar = (activeMeteor: ActiveMeteor) => {
    clearTimers();
    playWishChime();
    const skyX = clampPercent(12 + Math.random() * 76, 8, 92);
    const skyY = clampPercent(14 + Math.random() * 68, 12, 84);
    const suggestedTone = activeMeteor.tone;
    setMeteor(null);
    setWishText('');
    setTone(suggestedTone);
    setSavedSuccess(false);
    setErrorMsg(null);
    setCaught({
      originView: view,
      x: skyX,
      y: skyY,
      suggestedTone,
    });
  };

  const handleSubmitWish = async (e: FormEvent) => {
    e.preventDefault();
    if (!caught) return;
    const cleanWish = wishText.trim().slice(0, MAX_WISH_LEN);
    if (!cleanWish) {
      setErrorMsg('Write a small wish before sending it to the sky.');
      return;
    }

    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `wish-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    setSaving(true);
    setErrorMsg(null);
    try {
      await cornersStoreActions.createWish({
        id,
        wish: cleanWish,
        tone,
        originView: caught.originView,
        x: caught.x,
        y: caught.y,
        fulfilled: false,
        authorUid,
        authorName: partner,
        visibility: 'shared',
        createdAtMs: Date.now(),
      });
      setSavedSuccess(true);
      setWishText('');
    } catch {
      setErrorMsg('Could not save your wish right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {active && meteor && (
        <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
          <button
            key={meteor.id}
            type="button"
            onClick={() => handleCatchStar(meteor)}
            aria-label="Catch shooting star to make a wish"
            title="Click to make a wish"
            style={{
              left: `${meteor.startX}%`,
              top: `${meteor.startY}%`,
            }}
            className={`group pointer-events-auto fixed flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 ${
              meteor.tone === 'gold'
                ? 'focus-visible:ring-[#f5df9c]'
                : 'focus-visible:ring-[#e2e8f0]'
            } ${meteor.dir === 'left' ? 'wishing-star-left' : 'wishing-star-right'}`}
          >
            {/* Glowing meteor tail */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-1/2 h-[2px] w-28 -translate-y-1/2 rounded-full transition-all duration-300 group-hover:w-36 ${
                meteor.dir === 'left'
                  ? 'left-1/2 origin-left -rotate-[29deg]'
                  : 'right-1/2 origin-right rotate-[29deg]'
              }`}
              style={{
                background:
                  meteor.tone === 'gold'
                    ? meteor.dir === 'left'
                      ? 'linear-gradient(90deg, rgba(255,247,220,0.98) 0%, rgba(245,223,156,0.52) 42%, transparent 100%)'
                      : 'linear-gradient(270deg, rgba(255,247,220,0.98) 0%, rgba(245,223,156,0.52) 42%, transparent 100%)'
                    : meteor.dir === 'left'
                      ? 'linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(226,232,240,0.55) 42%, transparent 100%)'
                      : 'linear-gradient(270deg, rgba(255,255,255,0.98) 0%, rgba(226,232,240,0.55) 42%, transparent 100%)',
                boxShadow:
                  meteor.tone === 'gold'
                    ? '0 0 12px rgba(245, 223, 156, 0.72)'
                    : '0 0 12px rgba(248, 250, 252, 0.75)',
              }}
            />

            {/* Soft aura + clickable star core */}
            <span
              aria-hidden="true"
              className="relative flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-125"
              style={{
                background:
                  meteor.tone === 'gold'
                    ? 'radial-gradient(circle, rgba(255,247,220,0.9) 0%, rgba(245,223,156,0.28) 55%, transparent 75%)'
                    : 'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(203,213,225,0.3) 55%, transparent 75%)',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 1L14.5 9.5L23 12L14.5 14.5L12 23L9.5 14.5L1 12L9.5 9.5L12 1Z"
                  fill={meteor.tone === 'gold' ? '#fff7dc' : '#ffffff'}
                />
              </svg>
            </span>

            <span className="pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium tracking-wide text-[#f8f5ff] opacity-0 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              Make a wish ✦
            </span>
          </button>
        </div>
      )}

      {caught &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Make a wish on a shooting star"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#040816]/75 p-4 backdrop-blur-md"
            onClick={() => setCaught(null)}
          >
            <div
              className={`dark relative w-full max-w-lg overflow-hidden rounded-[1.85rem] px-6 py-6 text-[#f3ecfc] shadow-2xl sm:px-8 sm:py-7 ${
                tone === 'gold' ? 'gold-glitter-card' : 'silver-glitter-card'
              }`}
              style={{
                background:
                  'radial-gradient(24rem 14rem at 18% 12%, rgba(147,51,134,0.34), transparent 65%), radial-gradient(24rem 14rem at 85% 20%, rgba(37,99,185,0.38), transparent 65%), linear-gradient(168deg, #060b1d 0%, #0d1633 52%, #140f2c 100%)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative z-[1]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-white/10 ${
                        tone === 'gold'
                          ? 'border-[#f5df9c]/45 text-[#fff3cf]'
                          : 'border-[#e2e8f0]/45 text-white'
                      }`}
                    >
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#cbd5e1]">
                        {ORIGIN_LABELS[caught.originView]}
                      </p>
                      <h2 className="font-display text-2xl font-medium tracking-tight text-white sm:text-3xl">
                        Make a wish
                      </h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCaught(null)}
                    aria-label="Close wish window"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/20 bg-white/10 text-[#e2e8f0] transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5df9c]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {savedSuccess ? (
                  <div className="mt-5 space-y-4">
                    <div className="rounded-2xl border border-[#f5df9c]/35 bg-white/8 px-4 py-4 text-center">
                      <p className="font-display text-2xl italic text-[#fff3cf]">
                        ✦ Your wish is glowing in the sky
                      </p>
                      <p className="mt-1 text-xs text-[#cbd5e1]">
                        It has been added to your shared Wishing sky section.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => setCaught(null)}
                        className="cursor-pointer rounded-xl border border-white/20 bg-white/8 px-4 py-2 text-xs font-medium text-[#e2e8f0] transition-colors hover:bg-white/15"
                      >
                        Stay here
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCaught(null);
                          onOpenWishes();
                        }}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#f5df9c]/60 bg-[#c6a154]/35 px-4 py-2 text-xs font-medium text-[#fff7dc] transition-colors hover:bg-[#c6a154]/55"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View in Wishing sky</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitWish} className="mt-5 space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label htmlFor="shooting-star-wish-input" className="block text-xs text-[#cbd5e1]">
                          Whisper something you wish for
                        </label>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#cbd5e1]">
                          <span>Wishing as:</span>
                          {(['Kamal', 'Emanuel'] as const).map((name) => (
                            <button
                              key={name}
                              type="button"
                              onClick={() => setPartner(name)}
                              aria-pressed={partner === name}
                              className={`cursor-pointer rounded-lg border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                                partner === name
                                  ? 'border-[#f5df9c]/70 bg-[#c6a154]/30 text-[#fff3cf]'
                                  : 'border-white/15 bg-white/5 text-[#cbd5e1] hover:bg-white/10'
                              }`}
                            >
                              {name}
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        id="shooting-star-wish-input"
                        rows={3}
                        maxLength={MAX_WISH_LEN}
                        value={wishText}
                        onChange={(e) => setWishText(e.target.value)}
                        placeholder="I wish for…"
                        autoFocus
                        className="mt-1.5 w-full resize-none rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder-[#94a3b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5df9c]"
                      />
                      <div className="mt-1 flex items-center justify-between text-[11px] text-[#94a3b8]">
                        <span>Saved permanently to your shared Wishing sky</span>
                        <span className="tabular-nums">
                          {wishText.length}/{MAX_WISH_LEN}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="mr-1 text-xs text-[#cbd5e1]">Starlight:</span>
                        <button
                          type="button"
                          onClick={() => setTone('silver')}
                          aria-pressed={tone === 'silver'}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                            tone === 'silver'
                              ? 'border-[#e2e8f0]/75 bg-white/20 text-white'
                              : 'border-white/15 bg-white/5 text-[#cbd5e1] hover:bg-white/10'
                          }`}
                        >
                          Silver ✦
                        </button>
                        <button
                          type="button"
                          onClick={() => setTone('gold')}
                          aria-pressed={tone === 'gold'}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                            tone === 'gold'
                              ? 'border-[#f5df9c]/75 bg-[#c6a154]/35 text-[#fff7dc]'
                              : 'border-white/15 bg-white/5 text-[#cbd5e1] hover:bg-white/10'
                          }`}
                        >
                          Gold ✦
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setCaught(null)}
                          className="cursor-pointer rounded-xl border border-white/20 bg-white/8 px-3.5 py-2 text-xs text-[#e2e8f0] transition-colors hover:bg-white/15"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={saving || !wishText.trim()}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#f5df9c]/60 bg-[#c6a154]/40 px-4 py-2 text-xs font-medium text-[#fff7dc] transition-colors hover:bg-[#c6a154]/60 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{saving ? 'Sending…' : 'Send wish'}</span>
                        </button>
                      </div>
                    </div>

                    {errorMsg && <p className="text-xs text-[#fda4af]">{errorMsg}</p>}
                  </form>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
});

export function WishesSection() {
  const { snapshot, loading } = useCornersStore();
  const { partner, setPartner } = usePartnerIdentity();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'waiting' | 'fulfilled'>('all');
  const [selectedWishId, setSelectedWishId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const wishes = useMemo(
    () => [...snapshot.shootingStarWishes].sort((a, b) => b.createdAtMs - a.createdAtMs),
    [snapshot.shootingStarWishes],
  );

  const fulfilledCount = useMemo(() => wishes.filter((w) => w.fulfilled).length, [wishes]);
  const waitingCount = wishes.length - fulfilledCount;

  const filteredWishes = useMemo(() => {
    if (filter === 'fulfilled') return wishes.filter((w) => w.fulfilled);
    if (filter === 'waiting') return wishes.filter((w) => !w.fulfilled);
    return wishes;
  }, [filter, wishes]);

  const selectedWish = useMemo(
    () => wishes.find((w) => w.id === selectedWishId) ?? null,
    [selectedWishId, wishes],
  );

  const handleToggleFulfilled = async (item: ShootingStarWish) => {
    setBusyId(item.id);
    setErrorMsg(null);
    try {
      await cornersStoreActions.toggleWishFulfilled(item.id, !item.fulfilled);
    } catch {
      setErrorMsg('Could not update this wish right now.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteWish = async (item: ShootingStarWish) => {
    setBusyId(item.id);
    setErrorMsg(null);
    try {
      await cornersStoreActions.deleteWish(item.id);
      setConfirmDeleteId(null);
      if (selectedWishId === item.id) setSelectedWishId(null);
    } catch {
      setErrorMsg('Could not remove this wish right now.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="dark relative z-[2] mt-4 w-full max-w-5xl text-[#f3ecfc] sm:mt-5">
      {/* Header banner matching Constellation Connect */}
      <header
        className="gold-glitter-card relative overflow-hidden rounded-[2rem] px-6 py-8 backdrop-blur-md sm:px-10 sm:py-9"
        style={{
          background:
            'radial-gradient(36rem 18rem at 18% 20%, rgba(147,51,134,0.28), transparent 65%), radial-gradient(34rem 18rem at 86% 24%, rgba(37,99,185,0.34), transparent 64%), linear-gradient(165deg, rgba(8,14,34,0.9) 0%, rgba(15,23,54,0.88) 56%, rgba(22,15,46,0.9) 100%)',
        }}
      >
        <div className="relative z-[1] flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="gold-shimmer-text text-xs leading-none">
                ✦
              </span>
              <h1 className="font-display text-4xl font-medium tracking-tight text-white sm:text-5xl">
                Wishing sky
              </h1>
            </div>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-[#cbd5e1] sm:text-sm">
              Every wish caught on a shooting star in Night mode lives here. Watch the night sky for passing stars to add a new wish.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 text-xs text-[#cbd5e1]">
            <span>Wishing as:</span>
            {(['Kamal', 'Emanuel'] as const).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setPartner(name)}
                aria-pressed={partner === name}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  partner === name
                    ? 'border-[#f5df9c]/65 bg-[#c6a154]/30 text-[#fff3cf]'
                    : 'border-white/15 bg-white/10 text-[#cbd5e1] hover:bg-white/15'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Interactive Sky Canvas showing wishes as glowing shooting stars */}
      <div className="silver-glitter-card relative mt-6 overflow-hidden rounded-[2rem] p-4 backdrop-blur-md sm:p-6">
        <div
          className="relative h-[300px] w-full overflow-hidden rounded-[1.45rem] border border-white/15 sm:h-[360px]"
          style={{
            background:
              'radial-gradient(28rem 16rem at 18% 20%, rgba(147,51,134,0.28), transparent 65%), radial-gradient(28rem 16rem at 82% 24%, rgba(37,99,185,0.34), transparent 64%), linear-gradient(168deg, #030714 0%, #08122b 48%, #130c2a 82%, #050918 100%)',
          }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <defs>
              <radialGradient id="wishes-sky-moon" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="44" cy="52" rx="34" ry="12" fill="#93c5fd" fillOpacity="0.07" />
            <ellipse cx="64" cy="36" rx="28" ry="10" fill="#ddd6fe" fillOpacity="0.07" />
            <circle cx="88" cy="16" r="8" fill="url(#wishes-sky-moon)" />
            <path
              d="M 89.2 13.2 A 2.6 2.6 0 1 0 90.3 18 A 2.1 2.1 0 1 1 89.2 13.2 Z"
              fill="#fff7e6"
              fillOpacity="0.82"
            />
            {WISH_SKY_DUST.map((star, idx) => (
              <circle
                key={idx}
                cx={star.x}
                cy={star.y}
                r={star.r}
                fill="#f1f5f9"
                fillOpacity={star.o}
              />
            ))}
          </svg>

          {loading ? (
            <div className="relative z-[1] flex h-full items-center justify-center text-xs italic text-[#cbd5e1]">
              Gathering wishes from the sky…
            </div>
          ) : wishes.length === 0 ? (
            <div className="relative z-[1] flex h-full flex-col items-center justify-center px-6 text-center">
              <Moon className="h-6 w-6 text-[#f5df9c]/80" aria-hidden="true" />
              <p className="font-display mt-3 text-2xl font-medium text-white">
                The wishing sky is waiting
              </p>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-[#cbd5e1]">
                Switch on Night mode—or linger right here under the stars—and click a passing shooting star to send up your first wish.
              </p>
            </div>
          ) : (
            wishes.map((item) => {
              const isSelected = selectedWishId === item.id;
              const isGold = item.tone === 'gold';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedWishId((prev) => (prev === item.id ? null : item.id))}
                  aria-label={`View wish by ${item.authorName}`}
                  aria-pressed={isSelected}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full p-2.5 transition-transform duration-200 hover:scale-125 focus-visible:outline-none focus-visible:ring-2 ${
                    isGold ? 'focus-visible:ring-[#f5df9c]' : 'focus-visible:ring-white'
                  } ${isSelected ? 'z-10 scale-125' : 'z-[2]'}`}
                >
                  {/* Delicate shooting-star streak */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 h-[1.5px] w-10 origin-left -translate-y-1/2 -rotate-[28deg] rounded-full opacity-75 transition-opacity group-hover:opacity-100"
                    style={{
                      background: isGold
                        ? 'linear-gradient(90deg, rgba(255,243,207,0.95) 0%, rgba(245,223,156,0.28) 65%, transparent 100%)'
                        : 'linear-gradient(90deg, rgba(255,255,255,0.95) 0%, rgba(203,213,225,0.28) 65%, transparent 100%)',
                    }}
                  />
                  {item.fulfilled && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full animate-pulse"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(253,230,138,0.42) 0%, rgba(253,230,138,0) 70%)',
                      }}
                    />
                  )}
                  <svg
                    width={isSelected || item.fulfilled ? 20 : 16}
                    height={isSelected || item.fulfilled ? 20 : 16}
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    style={{
                      filter: isGold
                        ? 'drop-shadow(0 0 8px rgba(245, 223, 156, 0.92))'
                        : 'drop-shadow(0 0 8px rgba(248, 250, 252, 0.92))',
                    }}
                  >
                    <path
                      d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z"
                      fill={isGold ? '#fff3cf' : '#ffffff'}
                    />
                  </svg>
                </button>
              );
            })
          )}

          {selectedWish && (
            <div className="pointer-events-auto absolute inset-x-3 bottom-3 z-20 mx-auto max-w-xl rounded-2xl border border-white/20 bg-[#070e24]/88 px-4 py-3 text-left backdrop-blur-md">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-lg italic leading-snug text-white">
                    &ldquo;{selectedWish.wish}&rdquo;
                  </p>
                  <p className="mt-1 text-[11px] text-[#cbd5e1]">
                    {selectedWish.authorName} · {formatWishDate(selectedWish.createdAtMs)} ·{' '}
                    {ORIGIN_LABELS[selectedWish.originView]}
                    {selectedWish.fulfilled ? ' · Came true ✦' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedWishId(null)}
                  aria-label="Close wish preview"
                  className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#cbd5e1] hover:bg-white/20"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary & filter controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#cbd5e1]">
            <span className="tabular-nums">
              {wishes.length} {wishes.length === 1 ? 'wish' : 'wishes'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-[#f5df9c]">
              {fulfilledCount} came true
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `All (${wishes.length})` },
                { id: 'waiting', label: `Waiting (${waitingCount})` },
                { id: 'fulfilled', label: `Came true (${fulfilledCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                aria-pressed={filter === tab.id}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs transition-colors ${
                  filter === tab.id
                    ? 'border-[#f5df9c]/65 bg-[#c6a154]/30 text-[#fff7dc]'
                    : 'border-white/15 bg-white/5 text-[#cbd5e1] hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {errorMsg && <p className="mt-3 text-xs text-[#fda4af]">{errorMsg}</p>}
      </div>

      {/* Wishes Cards Grid */}
      {filteredWishes.length > 0 ? (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredWishes.map((item) => {
            const isGold = item.tone === 'gold';
            const isSelected = selectedWishId === item.id;
            const isConfirming = confirmDeleteId === item.id;
            const isBusy = busyId === item.id;

            return (
              <article
                key={item.id}
                onClick={() => setSelectedWishId(item.id)}
                className={`relative cursor-pointer overflow-hidden rounded-[1.5rem] px-5 py-5 transition-all duration-200 ${
                  isGold
                    ? 'gold-glitter-card bg-[#0d1933]/88'
                    : 'silver-glitter-card bg-[#11152c]/88'
                } ${isSelected ? 'ring-2 ring-[#f5df9c]/70' : 'hover:-translate-y-0.5'}`}
              >
                <div className="relative z-[1] flex h-full flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                          isGold ? 'text-[#f5df9c]' : 'text-[#e2e8f0]'
                        }`}
                      >
                        <span aria-hidden="true">✦</span>
                        <span>{ORIGIN_LABELS[item.originView]}</span>
                      </span>

                      {item.fulfilled && (
                        <span className="inline-flex items-center gap-1 rounded-lg border border-[#f5df9c]/45 bg-[#c6a154]/25 px-2 py-0.5 text-[11px] text-[#fff3cf]">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          <span>Came true</span>
                        </span>
                      )}
                    </div>

                    <p className="font-display mt-3 text-2xl font-medium italic leading-snug text-white">
                      &ldquo;{item.wish}&rdquo;
                    </p>
                  </div>

                  <div
                    className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <p className="text-[11px] text-[#cbd5e1]">
                      {item.authorName} · {formatWishDate(item.createdAtMs)}
                    </p>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleFulfilled(item)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] transition-colors disabled:opacity-50 ${
                          item.fulfilled
                            ? 'border-[#f5df9c]/55 bg-[#c6a154]/30 text-[#fff3cf] hover:bg-[#c6a154]/45'
                            : 'border-white/20 bg-white/8 text-[#e2e8f0] hover:bg-white/15'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>{item.fulfilled ? 'Came true' : 'Mark came true'}</span>
                      </button>

                      {isConfirming ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDeleteWish(item)}
                            className="cursor-pointer rounded-lg border border-[#fda4af]/55 bg-[#be123c]/35 px-2 py-1 text-[11px] text-[#ffe4e6] hover:bg-[#be123c]/55"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="cursor-pointer rounded-lg border border-white/15 bg-white/8 px-2 py-1 text-[11px] text-[#cbd5e1] hover:bg-white/15"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label="Remove wish"
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-[#cbd5e1] transition-colors hover:border-[#fda4af]/40 hover:bg-[#be123c]/25 hover:text-[#ffe4e6]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        !loading &&
        wishes.length > 0 && (
          <p className="mt-6 text-center text-xs italic text-[#cbd5e1]">
            No wishes in this filter yet.
          </p>
        )
      )}
    </section>
  );
}
