import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  BookmarkPlus,
  Check,
  Eye,
  EyeOff,
  Link2,
  Maximize2,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { cornersStoreActions, useCornersStore, usePartnerIdentity } from '../lib/cornersStore';
import type {
  ConstellationLine,
  ConstellationStar,
  SavedConstellation,
  SavedConstellationLine,
} from '../types';

const PREVIEW_BG_STARS = [
  { x: 10, y: 18, r: 0.35, o: 0.5 },
  { x: 24, y: 36, r: 0.3, o: 0.4 },
  { x: 38, y: 14, r: 0.4, o: 0.55 },
  { x: 52, y: 68, r: 0.3, o: 0.38 },
  { x: 64, y: 26, r: 0.35, o: 0.48 },
  { x: 78, y: 58, r: 0.3, o: 0.42 },
  { x: 18, y: 76, r: 0.35, o: 0.42 },
  { x: 90, y: 34, r: 0.3, o: 0.45 },
];

function formatGalleryDate(ms: number): string {
  if (!ms) return 'Just now';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(ms));
}

function ConstellationPreviewSvg({
  stars,
  lines,
  showLabels,
  idPrefix,
}: {
  stars: SavedConstellation['stars'];
  lines: SavedConstellationLine[];
  showLabels: boolean;
  idPrefix: string;
}) {
  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{
        background:
          'radial-gradient(24rem 14rem at 16% 18%, rgba(147, 51, 134, 0.3), transparent 64%), radial-gradient(22rem 14rem at 86% 24%, rgba(37, 99, 185, 0.36), transparent 62%), linear-gradient(168deg, #030714 0%, #08122b 48%, #130c2a 80%, #050918 100%)',
      }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <defs>
          <radialGradient id={`${idPrefix}-moon`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="42" cy="52" rx="34" ry="12" fill="#93c5fd" fillOpacity="0.08" />
        <ellipse cx="62" cy="36" rx="28" ry="10" fill="#ddd6fe" fillOpacity="0.07" />
        <circle cx="86" cy="14" r="8" fill={`url(#${idPrefix}-moon)`} />
        <path d="M 87.2 11.2 A 2.6 2.6 0 1 0 88.3 16 A 2.1 2.1 0 1 1 87.2 11.2 Z" fill="#fff7e6" fillOpacity="0.8" />
        {PREVIEW_BG_STARS.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#f1f5f9" fillOpacity={s.o} />
        ))}
        {lines.map((line, idx) => (
          <g key={`line-${idx}`}>
            <line
              x1={line.fromX}
              y1={line.fromY}
              x2={line.toX}
              y2={line.toY}
              stroke="#f8fafc"
              strokeOpacity="0.24"
              strokeWidth="2.4"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={line.fromX}
              y1={line.fromY}
              x2={line.toX}
              y2={line.toY}
              stroke={line.fromTone === 'gold' && line.toTone === 'gold' ? '#f5df9c' : '#e2e8f0'}
              strokeOpacity="0.82"
              strokeWidth="1.35"
              strokeDasharray="3 2.2"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
      </svg>

      {stars.map((star) => {
        const isGold = star.tone === 'gold';
        const fill = isGold ? '#fff3cf' : '#ffffff';
        const glow = isGold ? 'rgba(245, 223, 156, 0.92)' : 'rgba(226, 232, 240, 0.95)';
        return (
          <div
            key={star.id}
            style={{ left: `${star.x}%`, top: `${star.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          >
            <svg
              width={showLabels ? 18 : 13}
              height={showLabels ? 18 : 13}
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              style={{ filter: `drop-shadow(0 0 6px ${glow})` }}
            >
              <path
                d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z"
                fill={fill}
              />
            </svg>
            {showLabels && star.label && (
              <span className="font-display absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap text-xs italic text-[#f8f5ff] drop-shadow-[0_1px_5px_rgba(0,0,0,0.98)]">
                {star.label}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

function SavedConstellationsGallery({
  onLoadToSky,
  onError,
}: {
  onLoadToSky: (saved: SavedConstellation) => Promise<void>;
  onError: (err: Error) => void;
}) {
  const { snapshot, loading } = useCornersStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [loadingSkyId, setLoadingSkyId] = useState<string | null>(null);

  const savedList = useMemo(
    () => [...snapshot.savedConstellations].sort((a, b) => b.createdAtMs - a.createdAtMs),
    [snapshot.savedConstellations],
  );

  const selected = useMemo(
    () => (selectedId ? savedList.find((item) => item.id === selectedId) ?? null : null),
    [savedList, selectedId],
  );

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
        setConfirmRemoveId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const handleLoad = async (saved: SavedConstellation) => {
    if (loadingSkyId) return;
    setLoadingSkyId(saved.id);
    try {
      await onLoadToSky(saved);
      setSelectedId(null);
      setConfirmRemoveId(null);
    } finally {
      setLoadingSkyId(null);
    }
  };

  const handleRemove = async (id: string) => {
    if (removingId) return;
    setRemovingId(id);
    try {
      await cornersStoreActions.deleteSavedConstellation(id);
      setConfirmRemoveId(null);
      setSelectedId((prev) => (prev === id ? null : prev));
    } catch (err) {
      onError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <section
      aria-labelledby="constellation-gallery-heading"
      className="silver-glitter-card relative z-[2] mt-7 w-full max-w-5xl overflow-hidden rounded-[2rem] bg-[#0b132b]/82 px-5 py-6 text-[#f3ecfc] backdrop-blur-md sm:px-8 sm:py-8"
    >
      <div className="relative z-[1]">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2
              id="constellation-gallery-heading"
              className="font-display text-3xl font-medium tracking-tight text-[#f8f5ff]"
            >
              Constellation gallery
            </h2>
            <p className="mt-1 text-xs text-[#cbd5e1]">
              <span className="tabular-nums">{savedList.length}</span>{' '}
              {savedList.length === 1 ? 'sky' : 'skies'} saved
              <span aria-hidden="true"> · </span>
              <span>Shared keepsake skies</span>
            </p>
          </div>
        </div>

        <div aria-hidden="true" className="silver-divider my-5 h-px w-full opacity-55" />

        {loading ? (
          <p className="py-10 text-center text-sm italic text-[#cbd5e1]">
            Loading constellation gallery…
          </p>
        ) : savedList.length === 0 ? (
          <div className="py-10 text-center">
            <Sparkles className="mx-auto h-5 w-5 text-[#f5df9c]/80" aria-hidden="true" />
            <p className="font-display mt-3 text-xl font-medium text-[#f8f5ff]">
              No saved constellations yet
            </p>
            <p className="mt-1.5 text-xs text-[#cbd5e1]">
              Arrange stars in the sky above and save your favorite constellations to keep them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {savedList.map((saved) => (
              <button
                key={saved.id}
                type="button"
                onClick={() => {
                  setSelectedId(saved.id);
                  setConfirmRemoveId(null);
                }}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#cbd5e1]/25 bg-[#060c1f]/75 text-left transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#f5df9c]/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5df9c]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#cbd5e1]/15">
                  <ConstellationPreviewSvg
                    stars={saved.stars}
                    lines={saved.lines}
                    showLabels={false}
                    idPrefix={`card-${saved.id}`}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-2.5 right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-display text-2xl font-medium tracking-tight text-[#f8f5ff]">
                      {saved.title}
                    </h3>
                    {saved.caption && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#cbd5e1]">
                        {saved.caption}
                      </p>
                    )}
                  </div>
                  <p className="mt-3 text-[11px] text-[#94a3b8]">
                    <span>{saved.authorName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{formatGalleryDate(saved.createdAtMs)}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{saved.starCount}</span>{' '}
                    {saved.starCount === 1 ? 'star' : 'stars'}
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{saved.lineCount}</span>{' '}
                    {saved.lineCount === 1 ? 'line' : 'lines'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Saved constellation: ${selected.title}`}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => {
              setSelectedId(null);
              setConfirmRemoveId(null);
            }}
          >
            <div
              className="silver-glitter-card relative w-full max-w-3xl overflow-hidden rounded-[1.75rem] bg-[#081026]/95 p-5 text-[#f3ecfc] sm:p-7"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative z-[1]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-3xl font-medium tracking-tight text-white">
                      {selected.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#cbd5e1]">
                      Saved by {selected.authorName} · {formatGalleryDate(selected.createdAtMs)} ·{' '}
                      <span className="tabular-nums">{selected.starCount}</span>{' '}
                      {selected.starCount === 1 ? 'star' : 'stars'} ·{' '}
                      <span className="tabular-nums">{selected.lineCount}</span>{' '}
                      {selected.lineCount === 1 ? 'line' : 'lines'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(null);
                      setConfirmRemoveId(null);
                    }}
                    aria-label="Close constellation preview"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#cbd5e1]/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5df9c]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 h-[320px] w-full overflow-hidden rounded-2xl border border-[#cbd5e1]/30 sm:h-[400px]">
                  <ConstellationPreviewSvg
                    stars={selected.stars}
                    lines={selected.lines}
                    showLabels
                    idPrefix={`modal-${selected.id}`}
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm leading-relaxed text-[#e2d8f3]">
                    {selected.caption || 'A shared constellation saved under our night sky.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={loadingSkyId === selected.id}
                      onClick={() => void handleLoad(selected)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#f5df9c]/45 bg-[#1e2d54] px-3.5 py-1.5 text-xs font-medium text-[#fff3cf] transition-colors hover:bg-[#2a3f75] disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{loadingSkyId === selected.id ? 'Loading…' : 'Load onto sky'}</span>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      {confirmRemoveId === selected.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="cursor-pointer rounded-xl border border-[#cbd5e1]/25 px-3 py-1.5 text-xs font-medium text-[#cbd5e1] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={removingId === selected.id}
                            onClick={() => void handleRemove(selected.id)}
                            className="cursor-pointer rounded-xl border border-[#fda4af]/45 bg-[#4c1d2e] px-3 py-1.5 text-xs font-medium text-[#fecdd3] transition-colors hover:bg-[#66253c] disabled:opacity-50 whitespace-nowrap shrink-0"
                          >
                            {removingId === selected.id ? 'Removing…' : 'Confirm remove'}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(selected.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#cbd5e1]/25 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#fda4af] transition-colors hover:bg-[#4c1d2e]/60 whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}

const MAX_STAR_LABEL = 40;
const MAX_TITLE_LEN = 60;
const MAX_CAPTION_LEN = 160;

const SKY_DUST_STARS = [
  { x: 4, y: 12, r: 0.9, o: 0.48 },
  { x: 7, y: 24, r: 1.3, o: 0.7, twinkle: true, delay: '0.2s' },
  { x: 11, y: 66, r: 0.8, o: 0.42 },
  { x: 14, y: 42, r: 0.7, o: 0.35 },
  { x: 17, y: 16, r: 1.1, o: 0.55 },
  { x: 19, y: 78, r: 1, o: 0.4 },
  { x: 22, y: 31, r: 0.7, o: 0.36 },
  { x: 26, y: 22, r: 0.8, o: 0.45 },
  { x: 29, y: 55, r: 1.2, o: 0.65, twinkle: true, delay: '1.1s' },
  { x: 33, y: 63, r: 0.7, o: 0.4 },
  { x: 37, y: 46, r: 0.8, o: 0.32 },
  { x: 41, y: 12, r: 1.1, o: 0.52 },
  { x: 44, y: 29, r: 0.7, o: 0.38 },
  { x: 48, y: 74, r: 0.9, o: 0.4 },
  { x: 52, y: 19, r: 1.3, o: 0.68, twinkle: true, delay: '0.7s' },
  { x: 54, y: 34, r: 0.7, o: 0.35 },
  { x: 58, y: 58, r: 0.8, o: 0.42 },
  { x: 63, y: 68, r: 0.9, o: 0.45 },
  { x: 66, y: 25, r: 0.7, o: 0.34 },
  { x: 69, y: 15, r: 1, o: 0.5 },
  { x: 73, y: 44, r: 1.2, o: 0.62, twinkle: true, delay: '1.7s' },
  { x: 75, y: 72, r: 0.8, o: 0.4 },
  { x: 79, y: 11, r: 0.8, o: 0.38 },
  { x: 82, y: 81, r: 0.8, o: 0.36 },
  { x: 85, y: 38, r: 0.7, o: 0.33 },
  { x: 88, y: 24, r: 1.1, o: 0.56, twinkle: true, delay: '2.2s' },
  { x: 92, y: 52, r: 0.9, o: 0.44 },
  { x: 95, y: 18, r: 0.8, o: 0.4 },
  { x: 96, y: 76, r: 0.7, o: 0.34 },
  { x: 9, y: 86, r: 0.8, o: 0.35 },
  { x: 35, y: 83, r: 0.7, o: 0.32 },
  { x: 60, y: 85, r: 0.9, o: 0.38 },
];

const SKY_NEBULA = [
  { cx: 18, cy: 76, rx: 16, ry: 8, o: 0.14, color: '#c4b5fd' },
  { cx: 36, cy: 58, rx: 20, ry: 9, o: 0.16, color: '#93c5fd' },
  { cx: 56, cy: 40, rx: 22, ry: 10, o: 0.15, color: '#ddd6fe' },
  { cx: 76, cy: 22, rx: 18, ry: 8, o: 0.13, color: '#f5d0fe' },
];

function clampPercent(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.round(val * 100) / 100));
}

export function ConstellationConnect() {
  const { snapshot } = useCornersStore();
  const { partner, authorUid, setPartner } = usePartnerIdentity();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const [tool, setTool] = useState<'place' | 'connect' | 'remove'>('place');
  const [showLabels, setShowLabels] = useState(true);
  const [tone, setTone] = useState<'silver' | 'gold'>('silver');
  const [newLabel, setNewLabel] = useState('');
  const [connectStartId, setConnectStartId] = useState<string | null>(null);
  const [selectedStarId, setSelectedStarId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const [saveOpen, setSaveOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [saveCaption, setSaveCaption] = useState('');
  const [clearAfterSave, setClearAfterSave] = useState(false);
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const canvasRef = useRef<HTMLDivElement | null>(null);

  const stars = useMemo(
    () => [...snapshot.constellationStars].sort((a, b) => a.createdAtMs - b.createdAtMs),
    [snapshot.constellationStars],
  );
  const lines = useMemo(
    () => [...snapshot.constellationLines].sort((a, b) => a.createdAtMs - b.createdAtMs),
    [snapshot.constellationLines],
  );

  const starById = useMemo(() => {
    const map = new Map<string, ConstellationStar>();
    for (const s of stars) map.set(s.id, s);
    return map;
  }, [stars]);

  const selectedStar = selectedStarId ? starById.get(selectedStarId) ?? null : null;

  const validLines = useMemo(
    () => lines.filter((l) => starById.has(l.fromStarId) && starById.has(l.toStarId)),
    [lines, starById],
  );

  useEffect(() => {
    if (connectStartId && !starById.has(connectStartId)) {
      setConnectStartId(null);
    }
  }, [connectStartId, starById]);

  const handleSkyClick = async (e: ReactMouseEvent<HTMLDivElement>) => {
    if (tool !== 'place') {
      setConnectStartId(null);
      setSelectedStarId(null);
      return;
    }
    if (busy || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = clampPercent(((e.clientX - rect.left) / rect.width) * 100, 2, 98);
    const y = clampPercent(((e.clientY - rect.top) / rect.height) * 100, 4, 96);
    const label = newLabel.trim().slice(0, MAX_STAR_LABEL);
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `star-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    setBusy(true);
    setErrorMsg(null);
    try {
      await cornersStoreActions.addStar({
        id,
        x,
        y,
        label,
        tone,
        authorUid,
        authorName: partner,
        visibility: 'shared',
        createdAtMs: Date.now(),
      });
      setNewLabel('');
      setSelectedStarId(null);
    } catch {
      setErrorMsg('Could not place star right now. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleStarClick = async (e: ReactMouseEvent<HTMLButtonElement>, star: ConstellationStar) => {
    e.stopPropagation();
    setErrorMsg(null);
    if (tool === 'remove') {
      if (busy) return;
      setBusy(true);
      try {
        await cornersStoreActions.removeStar(star.id);
        if (selectedStarId === star.id) setSelectedStarId(null);
        if (connectStartId === star.id) setConnectStartId(null);
      } catch {
        setErrorMsg('Could not remove star right now.');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (tool === 'connect') {
      if (!connectStartId) {
        setConnectStartId(star.id);
        return;
      }
      if (connectStartId === star.id) {
        setConnectStartId(null);
        return;
      }
      const alreadyLinked = validLines.some(
        (l) =>
          (l.fromStarId === connectStartId && l.toStarId === star.id) ||
          (l.fromStarId === star.id && l.toStarId === connectStartId),
      );
      if (alreadyLinked) {
        setConnectStartId(star.id);
        return;
      }
      if (busy) return;
      const id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      setBusy(true);
      try {
        await cornersStoreActions.addLine({
          id,
          fromStarId: connectStartId,
          toStarId: star.id,
          authorUid,
          visibility: 'shared',
          createdAtMs: Date.now(),
        });
        setConnectStartId(star.id);
      } catch {
        setErrorMsg('Could not connect stars right now.');
      } finally {
        setBusy(false);
      }
      return;
    }

    setSelectedStarId(star.id);
    setRenameDraft(star.label);
  };

  const handleLineClick = async (line: ConstellationLine) => {
    if (tool !== 'remove' || busy) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await cornersStoreActions.removeLine(line.id);
    } catch {
      setErrorMsg('Could not remove line right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleRenameStar = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStar || busy) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await cornersStoreActions.renameStar(selectedStar.id, renameDraft.trim().slice(0, MAX_STAR_LABEL));
      setSelectedStarId(null);
    } catch {
      setErrorMsg('Could not rename star right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSnapshot = async (e: FormEvent) => {
    e.preventDefault();
    if (savingSnapshot || stars.length === 0) return;
    const title = saveTitle.trim().slice(0, MAX_TITLE_LEN);
    if (!title) {
      setErrorMsg('Please name your constellation before saving it to the gallery.');
      return;
    }
    const caption = saveCaption.trim().slice(0, MAX_CAPTION_LEN);
    const snapStars = stars.slice(0, 60).map((s, idx) => ({
      id: /^[a-zA-Z0-9_\-]+$/.test(s.id) ? s.id.slice(0, 128) : `star-${idx}`,
      x: clampPercent(s.x, 2, 98),
      y: clampPercent(s.y, 4, 96),
      label: s.label.slice(0, MAX_STAR_LABEL),
      tone: (s.tone === 'gold' ? 'gold' : 'silver') as 'silver' | 'gold',
    }));
    const includedIds = new Set(stars.slice(0, 60).map((s) => s.id));
    const snapLines: SavedConstellationLine[] = validLines
      .filter((l) => includedIds.has(l.fromStarId) && includedIds.has(l.toStarId))
      .slice(0, 120)
      .map((l) => {
        const from = starById.get(l.fromStarId)!;
        const to = starById.get(l.toStarId)!;
        return {
          fromX: clampPercent(from.x, 0, 100),
          fromY: clampPercent(from.y, 0, 100),
          toX: clampPercent(to.x, 0, 100),
          toY: clampPercent(to.y, 0, 100),
          fromTone: from.tone === 'gold' ? 'gold' : 'silver',
          toTone: to.tone === 'gold' ? 'gold' : 'silver',
        };
      });
    const id = `const_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    setSavingSnapshot(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      await cornersStoreActions.saveConstellation(
        {
          id,
          title,
          caption,
          stars: snapStars,
          lines: snapLines,
          starCount: snapStars.length,
          lineCount: snapLines.length,
          authorUid,
          authorName: partner,
          visibility: 'shared',
          createdAtMs: Date.now(),
        },
        clearAfterSave,
      );
      if (clearAfterSave) {
        setSelectedStarId(null);
        setConnectStartId(null);
      }
      setSaveTitle('');
      setSaveCaption('');
      setClearAfterSave(false);
      setSaveOpen(false);
      setNoticeMsg(`Saved "${title}" to the constellation gallery.`);
    } catch {
      setErrorMsg('Could not save constellation right now.');
    } finally {
      setSavingSnapshot(false);
    }
  };

  const handleClearSky = async () => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      await cornersStoreActions.replaceSky([], [], authorUid, partner);
      setSelectedStarId(null);
      setConnectStartId(null);
      setConfirmClear(false);
      setNoticeMsg('Night sky cleared.');
    } catch {
      setErrorMsg('Could not clear the night sky right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleLoadToSky = async (saved: SavedConstellation) => {
    if (busy) return;
    setBusy(true);
    setErrorMsg(null);
    setNoticeMsg(null);

    try {
      const now = Date.now();
      const placedStars: ConstellationStar[] = saved.stars.slice(0, 60).map((s, idx) => ({
        id: `star_${now}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
        x: clampPercent(s.x, 2, 98),
        y: clampPercent(s.y, 4, 96),
        label: (s.label || '').slice(0, MAX_STAR_LABEL),
        tone: s.tone === 'gold' ? 'gold' : 'silver',
        authorUid,
        authorName: partner,
        visibility: 'shared',
        createdAtMs: now + idx,
      }));

      const findNearestId = (x: number, y: number): string | null => {
        let bestId: string | null = null;
        let bestDist = Infinity;
        for (const p of placedStars) {
          const dist = Math.hypot(p.x - x, p.y - y);
          if (dist < bestDist) {
            bestDist = dist;
            bestId = p.id;
          }
        }
        return bestDist <= 1.5 ? bestId : null;
      };

      const seenPairs = new Set<string>();
      const placedLines: ConstellationLine[] = [];
      for (let i = 0; i < Math.min(saved.lines.length, 120); i++) {
        const l = saved.lines[i];
        const fromId = findNearestId(l.fromX, l.fromY);
        const toId = findNearestId(l.toX, l.toY);
        if (!fromId || !toId || fromId === toId) continue;
        const pairKey = fromId < toId ? `${fromId}::${toId}` : `${toId}::${fromId}`;
        if (seenPairs.has(pairKey)) continue;
        seenPairs.add(pairKey);
        placedLines.push({
          id: `line_${now}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          fromStarId: fromId,
          toStarId: toId,
          authorUid,
          visibility: 'shared',
          createdAtMs: now + i,
        });
      }

      await cornersStoreActions.replaceSky(placedStars, placedLines, authorUid, partner);
      setSelectedStarId(null);
      setConnectStartId(null);
      setNoticeMsg(`Loaded "${saved.title}" onto the night sky.`);
      canvasRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch {
      setErrorMsg('Could not load saved constellation onto the sky.');
    } finally {
      setBusy(false);
    }
  };

  const connectStartStar = connectStartId ? starById.get(connectStartId) ?? null : null;
  const lastStar = stars.length > 0 ? stars[stars.length - 1] : null;

  return (
    <>
      <section
        aria-label="Shared Constellation Connect game"
        className="silver-glitter-card relative z-[2] mt-5 w-full max-w-5xl overflow-hidden rounded-[2rem] bg-[#0b132b]/82 px-5 py-6 text-[#f3ecfc] backdrop-blur-md sm:px-8 sm:py-8"
      >
        <div className="relative z-[1]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-medium tracking-tight text-[#f8f5ff] sm:text-4xl">
                Constellation connect
              </h1>
              <p className="mt-1 text-xs text-[#cbd5e1]">
                <span className="tabular-nums">{stars.length}</span>{' '}
                {stars.length === 1 ? 'star' : 'stars'}
                <span aria-hidden="true"> · </span>
                <span className="tabular-nums">{validLines.length}</span>{' '}
                {validLines.length === 1 ? 'connection' : 'connections'}
                {lastStar && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>Last star by {lastStar.authorName}</span>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Constellation tools"
                className="inline-flex items-center gap-1 rounded-xl border border-[#cbd5e1]/30 bg-[#070e21]/80 p-1"
              >
                <button
                  type="button"
                  onClick={() => {
                    setTool('place');
                    setConnectStartId(null);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2e8f0] ${
                    tool === 'place' ? 'bg-[#263561] text-white shadow-2xs' : 'text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add star</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTool('connect');
                    setSelectedStarId(null);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2e8f0] ${
                    tool === 'connect' ? 'bg-[#263561] text-white shadow-2xs' : 'text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Connect</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTool('remove');
                    setConnectStartId(null);
                    setSelectedStarId(null);
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fda4af] ${
                    tool === 'remove'
                      ? 'bg-[#4c1d2e] text-[#fecdd3] shadow-2xs'
                      : 'text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Erase</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowLabels((prev) => !prev)}
                aria-pressed={showLabels}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#cbd5e1]/30 bg-[#070e21]/80 px-3 text-xs font-medium text-[#e2e8f0] transition-colors hover:bg-[#162347] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e2e8f0]"
              >
                {showLabels ? (
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Labels</span>
              </button>

              <button
                type="button"
                disabled={stars.length === 0}
                onClick={() => {
                  setSaveOpen((prev) => !prev);
                  setNoticeMsg(null);
                  setErrorMsg(null);
                }}
                aria-expanded={saveOpen}
                className={`inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5df9c] ${
                  saveOpen
                    ? 'border-[#f5df9c]/70 bg-[#242b47] text-[#fff3cf]'
                    : 'border-[#f5df9c]/45 bg-[#151e3b]/85 text-[#f5df9c] hover:bg-[#1e2b52]'
                }`}
              >
                <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>

              {stars.length > 0 &&
                (confirmClear ? (
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="h-9 cursor-pointer rounded-xl border border-[#cbd5e1]/25 bg-[#070e21]/80 px-3 text-xs font-medium text-[#cbd5e1] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleClearSky()}
                      className="h-9 cursor-pointer rounded-xl border border-[#fda4af]/45 bg-[#4c1d2e] px-3 text-xs font-medium text-[#fecdd3] transition-colors hover:bg-[#66253c] disabled:opacity-50 whitespace-nowrap shrink-0"
                    >
                      Confirm clear
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#cbd5e1]/25 bg-[#070e21]/80 px-3 text-xs font-medium text-[#cbd5e1] transition-colors hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear sky</span>
                  </button>
                ))}
            </div>
          </div>

          {saveOpen && stars.length > 0 && (
            <form
              onSubmit={handleSaveSnapshot}
              className="mt-4 flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#f5df9c]/35 bg-[#070e21]/85 p-3.5"
            >
              <input
                type="text"
                maxLength={MAX_TITLE_LEN}
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                placeholder="Name this constellation…"
                aria-label="Constellation title"
                required
                className="min-w-[180px] flex-1 rounded-xl border border-[#cbd5e1]/30 bg-[#060c1c]/80 px-3 py-2 text-xs text-white placeholder:text-[#94a3b8] focus:border-[#f5df9c]/70 focus:outline-none"
              />
              <input
                type="text"
                maxLength={MAX_CAPTION_LEN}
                value={saveCaption}
                onChange={(e) => setSaveCaption(e.target.value)}
                placeholder="Short note or memory (optional)…"
                aria-label="Constellation caption"
                className="min-w-[200px] flex-[1.3] rounded-xl border border-[#cbd5e1]/30 bg-[#060c1c]/80 px-3 py-2 text-xs text-white placeholder:text-[#94a3b8] focus:border-[#f5df9c]/70 focus:outline-none"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-[#cbd5e1] select-none whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={clearAfterSave}
                  onChange={(e) => setClearAfterSave(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-[#cbd5e1]/40 accent-[#f5df9c]"
                />
                <span>Clear sky after saving</span>
              </label>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSaveOpen(false)}
                  className="cursor-pointer rounded-xl border border-[#cbd5e1]/25 px-3 py-2 text-xs font-medium text-[#cbd5e1] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!saveTitle.trim() || savingSnapshot}
                  className="cursor-pointer rounded-xl border border-[#f5df9c]/60 bg-[#2a3357] px-3.5 py-2 text-xs font-medium text-[#fff3cf] transition-colors hover:bg-[#35406b] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
                >
                  {savingSnapshot ? 'Saving…' : 'Save to gallery'}
                </button>
              </div>
            </form>
          )}

          {noticeMsg && <p className="mt-3 text-xs italic text-[#f5df9c]">{noticeMsg}</p>}

          {tool === 'place' && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
              <div className="min-w-[210px] flex-1">
                <input
                  type="text"
                  maxLength={MAX_STAR_LABEL}
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Name your next star (optional), then tap the sky…"
                  aria-label="New star name"
                  className="w-full max-w-md rounded-xl border border-[#cbd5e1]/30 bg-[#060c1c]/80 px-3.5 py-2 text-xs text-[#f8f5ff] placeholder:text-[#94a3b8] focus:border-[#cbd5e1]/70 focus:outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTone('silver')}
                  aria-pressed={tone === 'silver'}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    tone === 'silver'
                      ? 'border-[#e2e8f0]/75 bg-[#1e2d54] text-white shadow-2xs'
                      : 'border-[#cbd5e1]/25 bg-[#060c1c]/65 text-[#cbd5e1] hover:bg-[#131e3d]'
                  }`}
                >
                  <span className="silver-shimmer-text text-xs leading-none" aria-hidden="true">
                    ✦
                  </span>
                  <span>Silver star</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTone('gold')}
                  aria-pressed={tone === 'gold'}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                    tone === 'gold'
                      ? 'border-[#f5df9c]/75 bg-[#242b47] text-[#fff3cf] shadow-2xs'
                      : 'border-[#cbd5e1]/25 bg-[#060c1c]/65 text-[#cbd5e1] hover:bg-[#131e3d]'
                  }`}
                >
                  <span className="gold-shimmer-text text-xs leading-none" aria-hidden="true">
                    ✦
                  </span>
                  <span>Gold star</span>
                </button>
              </div>
            </div>
          )}

          {tool === 'connect' && (
            <p className="mt-3 text-xs italic text-[#e2d8f3]">
              {connectStartStar
                ? `Now tap another star to link it with ${connectStartStar.label || 'this star'}.`
                : 'Tap any star, then tap a second star to draw a constellation line between them.'}
            </p>
          )}
          {tool === 'remove' && (
            <p className="mt-3 text-xs italic text-[#fda4af]">
              Tap any star or line you added to remove it from the sky.
            </p>
          )}

          <div
            ref={canvasRef}
            onClick={(e) => void handleSkyClick(e)}
            onMouseMove={(e) => {
              if (tool !== 'connect' || !connectStartId || !canvasRef.current) return;
              const rect = canvasRef.current.getBoundingClientRect();
              setCursorPos({
                x: clampPercent(((e.clientX - rect.left) / rect.width) * 100, 0, 100),
                y: clampPercent(((e.clientY - rect.top) / rect.height) * 100, 0, 100),
              });
            }}
            onMouseLeave={() => setCursorPos(null)}
            className={`relative mt-4 h-[420px] w-full overflow-hidden rounded-[1.5rem] border border-[#cbd5e1]/35 shadow-[inset_0_0_80px_rgba(2,6,23,0.9)] select-none sm:h-[520px] ${
              tool === 'place' ? 'cursor-crosshair' : 'cursor-default'
            }`}
            style={{
              background:
                'radial-gradient(48rem 26rem at 14% 16%, rgba(147, 51, 134, 0.28), transparent 64%), radial-gradient(44rem 26rem at 85% 22%, rgba(37, 99, 185, 0.34), transparent 62%), radial-gradient(42rem 22rem at 50% 88%, rgba(217, 159, 67, 0.16), transparent 66%), linear-gradient(168deg, #030714 0%, #08122b 46%, #130c2a 76%, #050918 100%)',
            }}
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
              <defs>
                <radialGradient id="skyMoonGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fff7d6" stopOpacity="0.45" />
                  <stop offset="45%" stopColor="#e2e8f0" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="skyHorizonGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#091229" stopOpacity="0" />
                  <stop offset="100%" stopColor="#02040b" stopOpacity="0.88" />
                </linearGradient>
                <filter id="nebulaBlur">
                  <feGaussianBlur stdDeviation="4.5" />
                </filter>
              </defs>

              <g filter="url(#nebulaBlur)">
                {SKY_NEBULA.map((n, idx) => (
                  <ellipse
                    key={`mw-${idx}`}
                    cx={n.cx}
                    cy={n.cy}
                    rx={n.rx}
                    ry={n.ry}
                    fill={n.color}
                    fillOpacity={n.o}
                  />
                ))}
              </g>

              <g stroke="#cbd5e1" strokeOpacity="0.09" strokeWidth="0.2" fill="none">
                <ellipse cx="50" cy="54" rx="42" ry="30" strokeDasharray="1.2 1.6" />
                <ellipse cx="50" cy="54" rx="26" ry="18" strokeDasharray="0.9 1.8" />
                <path d="M 4 82 Q 50 16 96 76" strokeDasharray="1.5 2" />
              </g>

              <circle cx="87" cy="14" r="9" fill="url(#skyMoonGlow)" />
              <path
                d="M 88.2 10.6 A 3.4 3.4 0 1 0 89.6 16.8 A 2.8 2.8 0 1 1 88.2 10.6 Z"
                fill="#fff7e6"
                fillOpacity="0.85"
              />

              {SKY_DUST_STARS.map((s, idx) => (
                <circle
                  key={`dust-${idx}`}
                  cx={s.x}
                  cy={s.y}
                  r={s.r * 0.24}
                  fill="#f1f5f9"
                  fillOpacity={s.o}
                  className={s.twinkle ? 'constellation-node' : undefined}
                  style={
                    s.twinkle ? { transformOrigin: `${s.x}px ${s.y}px`, animationDelay: s.delay } : undefined
                  }
                />
              ))}

              <path
                d="M 0 100 L 0 91 Q 18 86 35 90 T 68 89 T 100 92 L 100 100 Z"
                fill="url(#skyHorizonGrad)"
              />
              <path
                d="M 0 100 L 0 94 Q 24 90 48 94 T 100 93 L 100 100 Z"
                fill="#02050f"
                fillOpacity="0.72"
              />

              {validLines.map((line) => {
                const from = starById.get(line.fromStarId);
                const to = starById.get(line.toStarId);
                if (!from || !to) return null;
                const removable = tool === 'remove';
                return (
                  <g key={line.id}>
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke="#f8fafc"
                      strokeOpacity="0.24"
                      strokeWidth="2.8"
                      vectorEffect="non-scaling-stroke"
                    />
                    <line
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={from.tone === 'gold' && to.tone === 'gold' ? '#f5df9c' : '#e2e8f0'}
                      strokeOpacity={removable ? '0.92' : '0.76'}
                      strokeWidth={removable ? '2' : '1.4'}
                      strokeDasharray="3.5 2.5"
                      vectorEffect="non-scaling-stroke"
                    />
                    {removable && (
                      <line
                        x1={from.x}
                        y1={from.y}
                        x2={to.x}
                        y2={to.y}
                        stroke="transparent"
                        strokeWidth="14"
                        vectorEffect="non-scaling-stroke"
                        className="cursor-pointer"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          void handleLineClick(line);
                        }}
                      />
                    )}
                  </g>
                );
              })}

              {tool === 'connect' && connectStartStar && cursorPos && (
                <line
                  x1={connectStartStar.x}
                  y1={connectStartStar.y}
                  x2={cursorPos.x}
                  y2={cursorPos.y}
                  stroke="#f5df9c"
                  strokeOpacity="0.58"
                  strokeWidth="1.4"
                  strokeDasharray="2.5 3"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </svg>

            <span
              aria-hidden="true"
              className="shooting-star pointer-events-none absolute right-[20%] top-[18%] block h-[1.5px] w-28 -rotate-[26deg] rounded-full"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,247,214,0.95) 0%, rgba(226,232,240,0.3) 50%, transparent 100%)',
                animationDelay: '1.5s',
              }}
            />

            {stars.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center">
                <p className="font-display text-xl italic text-[#e2e8f0]/80">
                  Tap anywhere in the night sky to place your first star…
                </p>
              </div>
            )}

            {stars.map((star) => {
              const highlighted = connectStartId === star.id || selectedStar?.id === star.id;
              const isGold = star.tone === 'gold';
              const fill = isGold ? '#fff3cf' : '#ffffff';
              const glow = isGold ? 'rgba(245, 223, 156, 0.92)' : 'rgba(226, 232, 240, 0.95)';
              return (
                <button
                  key={star.id}
                  type="button"
                  onClick={(ev) => void handleStarClick(ev, star)}
                  aria-label={star.label ? `Star: ${star.label} by ${star.authorName}` : `Star by ${star.authorName}`}
                  style={{ left: `${star.x}%`, top: `${star.y}%` }}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1.5 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5df9c] ${
                    highlighted ? 'z-20 scale-125' : 'z-10 hover:scale-125'
                  }`}
                >
                  {highlighted && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-[#f5df9c]/85"
                    />
                  )}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
                  >
                    <path
                      d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z"
                      fill={fill}
                    />
                  </svg>
                  {star.label && (
                    <span
                      className={`font-display pointer-events-none absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap text-xs italic text-[#f8f5ff] drop-shadow-[0_1px_5px_rgba(0,0,0,0.98)] transition-opacity ${
                        showLabels || highlighted ? 'opacity-95' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {star.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedStar && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#cbd5e1]/25 bg-[#070e21]/85 px-3.5 py-2.5">
              <div className="text-xs text-[#cbd5e1]">
                <span className="font-medium text-white">{selectedStar.label || 'Unnamed star'}</span>
                <span aria-hidden="true"> · </span>
                <span>placed by {selectedStar.authorName}</span>
              </div>
              <form onSubmit={handleRenameStar} className="flex items-center gap-1.5">
                <input
                  type="text"
                  maxLength={MAX_STAR_LABEL}
                  value={renameDraft}
                  onChange={(e) => setRenameDraft(e.target.value)}
                  placeholder="Star name…"
                  aria-label="Rename star"
                  className="w-40 rounded-lg border border-[#cbd5e1]/30 bg-[#0b1530] px-2.5 py-1 text-xs text-white focus:border-[#cbd5e1]/65 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy}
                  aria-label="Save star name"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1]/30 bg-[#1e2d54] text-white hover:bg-[#2a3f75]"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedStarId(null)}
                  aria-label="Close star editor"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1]/20 text-[#cbd5e1] hover:bg-white/10"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#cbd5e1]">
            <span className="italic">
              Place stars, link constellations, and save shared skies permanently without signing in.
            </span>
            <div className="inline-flex items-center gap-1.5">
              <span>Stargazing as:</span>
              {(['Kamal', 'Emanuel'] as const).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setPartner(name)}
                  aria-pressed={partner === name}
                  className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                    partner === name
                      ? 'border-[#f5df9c]/70 bg-[#242b47] text-[#fff3cf]'
                      : 'border-[#cbd5e1]/25 bg-[#070e21]/80 text-[#cbd5e1] hover:bg-white/10'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && <p className="mt-2 text-xs italic text-[#fda4af]">{errorMsg}</p>}
        </div>
      </section>

      <SavedConstellationsGallery
        onLoadToSky={handleLoadToSky}
        onError={() => setErrorMsg('Could not update gallery right now.')}
      />
    </>
  );
}
