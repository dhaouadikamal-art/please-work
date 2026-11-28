import {
  Component,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ErrorInfo,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import {
  Calendar,
  Check,
  ImagePlus,
  Lock,
  Maximize2,
  MessageCircle,
  Mic,
  Pause,
  Pencil,
  Pin,
  Play,
  Search,
  Send,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { cornersStoreActions, useCornersStore, usePartnerIdentity } from '../lib/cornersStore';
import type { CornerName, CornerNote, NoteComment, NoteSegment } from '../types';

const TULIP_STAMPS = [
  { key: 'tulip_pink', label: 'Pink', meaning: 'Blush pink tulip', outerFill: '#f472b6', midFill: '#f9a8d4', innerFill: '#fbcfe8', highlight: '#fff1f7', stroke: '#a8386b' },
  { key: 'tulip_red', label: 'Red', meaning: 'Velvet crimson tulip', outerFill: '#dc2626', midFill: '#ef4444', innerFill: '#f87171', highlight: '#fecaca', stroke: '#881337' },
  { key: 'tulip_peach', label: 'Peach', meaning: 'Warm sunset peach tulip', outerFill: '#fb923c', midFill: '#fdba74', innerFill: '#fed7aa', highlight: '#fff7ed', stroke: '#b45309' },
  { key: 'tulip_yellow', label: 'Yellow', meaning: 'Sunlit golden tulip', outerFill: '#eab308', midFill: '#facc15', innerFill: '#fef08a', highlight: '#fefce8', stroke: '#a16207' },
  { key: 'tulip_lavender', label: 'Lavender', meaning: 'Twilight lavender tulip', outerFill: '#a855f7', midFill: '#c084fc', innerFill: '#e9d5ff', highlight: '#faf5ff', stroke: '#6b21a8' },
  { key: 'tulip_blue', label: 'Blue', meaning: 'Celestial blue tulip', outerFill: '#3b82f6', midFill: '#60a5fa', innerFill: '#bfdbfe', highlight: '#eff6ff', stroke: '#1d4ed8' },
  { key: 'tulip_white', label: 'White', meaning: 'Ivory pearl tulip', outerFill: '#f1efe9', midFill: '#faf8f4', innerFill: '#ffffff', highlight: '#ffffff', stroke: '#94a3b8' },
  { key: 'tulip_burgundy', label: 'Plum', meaning: 'Midnight plum tulip', outerFill: '#881337', midFill: '#9f1239', innerFill: '#be185d', highlight: '#f9a8d4', stroke: '#4c0519' },
] as const;

const LEGACY_STAMP_MAP: Record<string, string> = {
  jasmine: 'tulip_white',
  lotus: 'tulip_pink',
  rose: 'tulip_red',
  olive: 'tulip_yellow',
  moonflower: 'tulip_lavender',
  crescent: 'tulip_blue',
};

const VALID_STAMPS = new Set<string>(['', ...TULIP_STAMPS.map((t) => t.key)]);

function normalizeStamp(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return VALID_STAMPS.has(raw) ? raw : LEGACY_STAMP_MAP[raw] ?? '';
}

function getTulipMeta(raw: string) {
  const key = normalizeStamp(raw);
  return key ? TULIP_STAMPS.find((t) => t.key === key) ?? null : null;
}

function TulipIcon({ stamp, className = 'h-7 w-7' }: { stamp: string; className?: string }) {
  const meta = TULIP_STAMPS.find((t) => t.key === stamp) ?? TULIP_STAMPS[0];
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M18 19.5V33" stroke="#4d7c59" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M17.5 31.5C12.5 29.5 8.5 24 9.5 18C13.5 20.5 16.5 25.5 17.5 31.5Z"
        fill="#6fa07a"
        stroke="#3e6949"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 31.5C23.5 29.5 27.5 24 26.5 18C22.5 20.5 19.5 25.5 18.5 31.5Z"
        fill="#82b38c"
        stroke="#3e6949"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M18 21.5C11.5 21 9.5 14.5 11.2 7.5C14 9 16.5 13 18 21.5Z"
        fill={meta.outerFill}
        stroke={meta.stroke}
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M18 21.5C24.5 21 26.5 14.5 24.8 7.5C22 9 19.5 13 18 21.5Z"
        fill={meta.midFill}
        stroke={meta.stroke}
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M18 21.5C13.2 19.5 13.5 11.5 18 5C22.5 11.5 22.8 19.5 18 21.5Z"
        fill={meta.innerFill}
        stroke={meta.stroke}
        strokeWidth="0.95"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 9.2C15.7 11.8 15.8 14.8 16.6 17.2"
        stroke={meta.highlight}
        strokeOpacity="0.85"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TulipStampPicker({
  selected,
  onChange,
  isKamal,
}: {
  selected: string;
  onChange: (next: string) => void;
  isKamal: boolean;
}) {
  const wrapCls = isKamal
    ? 'border-[#94a3b8]/25 bg-white/45 dark:border-[#cbd5e1]/20 dark:bg-black/15'
    : 'border-[#c6a154]/25 bg-white/45 dark:border-[#f5df9c]/20 dark:bg-black/15';
  const mutedCls = isKamal
    ? 'text-[#6b4457] dark:text-[#d1a7bc]'
    : 'text-[#42567a] dark:text-[#b2c2e0]';
  const idleBtnCls = isKamal
    ? 'border-[#94a3b8]/35 bg-white/65 text-[#5b3549] hover:border-[#64748b]/60 hover:bg-white dark:border-[#cbd5e1]/25 dark:bg-[#1a0b14]/70 dark:text-[#edd5e2] dark:hover:border-[#e2e8f0]/55'
    : 'border-[#c6a154]/35 bg-white/65 text-[#283c63] hover:border-[#b6892b]/65 hover:bg-white dark:border-[#f5df9c]/25 dark:bg-[#081226]/70 dark:text-[#e8dfc4] dark:hover:border-[#f5df9c]/55';
  const activeBtnCls = isKamal
    ? 'border-[#64748b] bg-[#fce7f3] text-[#2c1421] ring-2 ring-[#94a3b8]/45 dark:border-[#e2e8f0] dark:bg-[#3b1c2f] dark:text-white dark:ring-[#e2e8f0]/30'
    : 'border-[#b6892b] bg-[#fef9e7] text-[#131f38] ring-2 ring-[#c6a154]/45 dark:border-[#f5df9c] dark:bg-[#16294f] dark:text-[#fff3cf] dark:ring-[#f5df9c]/30';
  const activeMeta = getTulipMeta(selected);

  return (
    <div className={`mt-3 rounded-xl border px-3 py-2.5 ${wrapCls}`}>
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-medium ${mutedCls}`}>Pressed tulip stamp</span>
        <span className={`text-[11px] italic ${mutedCls}`}>
          {activeMeta ? activeMeta.meaning : 'Choose any color'}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Choose tulip stamp color">
        {TULIP_STAMPS.map((item) => {
          const isSelected = selected === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onChange(isSelected ? '' : item.key)}
              aria-pressed={isSelected}
              title={item.meaning}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2 py-1 text-[11px] font-medium transition-all focus-visible:outline-none ${
                isSelected ? activeBtnCls : idleBtnCls
              }`}
            >
              <TulipIcon stamp={item.key} className="h-5 w-5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TulipStampBadge({ stamp, isKamal }: { stamp: string; isKamal: boolean }) {
  const meta = getTulipMeta(stamp);
  if (!meta) return null;
  const outerCls = isKamal
    ? 'border-[#d985b1]/55 bg-[#fff8fb]/90 text-[#4a2638] shadow-[0_6px_16px_-10px_rgba(180,68,124,0.4)] dark:border-[#cbd5e1]/35 dark:bg-[#2c1221]/85 dark:text-[#fcebf3]'
    : 'border-[#c6a154]/55 bg-[#fffdf7]/90 text-[#223254] shadow-[0_6px_16px_-10px_rgba(143,107,35,0.45)] dark:border-[#f5df9c]/35 dark:bg-[#0c1a36]/85 dark:text-[#f8f1dc]';
  const innerCls = isKamal
    ? 'border-[#e5a6c6]/60 dark:border-[#cbd5e1]/25'
    : 'border-[#d6b66f]/60 dark:border-[#f5df9c]/25';

  return (
    <div
      title={meta.meaning}
      className={`inline-flex -rotate-2 select-none items-center gap-2 rounded-xl border px-2.5 py-1.5 backdrop-blur-sm ${outerCls}`}
    >
      <div className={`flex items-center gap-2 rounded-lg border border-dashed px-2 py-0.5 ${innerCls}`}>
        <TulipIcon stamp={meta.key} className="h-6 w-6 shrink-0" />
        <div className="leading-tight">
          <p className="font-display text-sm font-medium tracking-wide">{meta.label} Tulip</p>
        </div>
      </div>
    </div>
  );
}

const WHEEL_SIZE = 168;
const QUICK_COLORS = [
  '#be185d',
  '#9333ea',
  '#2563eb',
  '#0f766e',
  '#b45309',
  '#475569',
  '#f472b6',
  '#60a5fa',
];

function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h >= 0 && h < 60) {
    r = c;
    g = x;
  } else if (h >= 60 && h < 120) {
    r = x;
    g = c;
  } else if (h >= 120 && h < 180) {
    g = c;
    b = x;
  } else if (h >= 180 && h < 240) {
    g = x;
    b = c;
  } else if (h >= 240 && h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function rgbToHex(r: number, g: number, b: number): string {
  const hex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

function ColorWheelPicker({
  currentColor,
  onSelectColor,
  onResetColor,
  onClose,
  isKamal,
}: {
  currentColor: string | null;
  onSelectColor: (hex: string) => void;
  onResetColor: () => void;
  onClose: () => void;
  isKamal: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);
  const [hue, setHue] = useState(330);
  const [sat, setSat] = useState(0.55);
  const [val, setVal] = useState(0.85);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = WHEEL_SIZE;
    const half = size / 2;
    const img = ctx.createImageData(size, size);
    const data = img.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = x - half;
        const dy = y - half;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const idx = (y * size + x) * 4;
        if (dist <= half) {
          const angle = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
          const [r, g, b] = hsvToRgb(angle, Math.min(1, dist / half), val);
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          const alpha = dist > 82.8 ? Math.max(0, (half - dist) / 1.2) : 1;
          data[idx + 3] = Math.round(alpha * 255);
        } else {
          data[idx + 3] = 0;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [val]);

  const pickAt = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const half = rect.width / 2;
      const dx = clientX - rect.left - half;
      const dy = clientY - rect.top - half;
      const dist = Math.min(half, Math.sqrt(dx * dx + dy * dy));
      const nextHue = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
      const nextSat = Math.min(1, dist / half);
      setHue(nextHue);
      setSat(nextSat);
      const [r, g, b] = hsvToRgb(nextHue, nextSat, val);
      onSelectColor(rgbToHex(r, g, b));
    },
    [onSelectColor, val],
  );

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    pickAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    e.preventDefault();
    pickAt(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const commitBrightness = (nextVal: number) => {
    const [r, g, b] = hsvToRgb(hue, sat, nextVal);
    onSelectColor(rgbToHex(r, g, b));
  };

  const rad = (hue * Math.PI) / 180;
  const dist = sat * (WHEEL_SIZE / 2 - 4);
  const knobX = WHEEL_SIZE / 2 + Math.cos(rad) * dist;
  const knobY = WHEEL_SIZE / 2 + Math.sin(rad) * dist;
  const [pr, pg, pb] = hsvToRgb(hue, sat, val);
  const displayHex = currentColor || rgbToHex(pr, pg, pb);

  const panelCls = isKamal
    ? 'border-[#94a3b8]/55 bg-[#fff9fc]/95 text-[#2c1421] dark:border-[#cbd5e1]/40 dark:bg-[#24101c]/95 dark:text-[#fcebf3]'
    : 'border-[#c6a154]/55 bg-[#f7fbff]/95 text-[#131f38] dark:border-[#f5df9c]/40 dark:bg-[#0d1933]/95 dark:text-[#f8f1dc]';
  const btnCls = isKamal
    ? 'border border-[#94a3b8]/45 bg-white/85 text-[#334155] hover:bg-[#f1f5f9] dark:border-[#cbd5e1]/35 dark:bg-[#170a12] dark:text-[#e2e8f0] dark:hover:bg-[#311726]'
    : 'border border-[#c6a154]/45 bg-white/85 text-[#6e4e12] hover:bg-[#fef9e7] dark:border-[#f5df9c]/35 dark:bg-[#071022] dark:text-[#f5df9c] dark:hover:bg-[#132547]';

  return (
    <div
      role="dialog"
      aria-label="Text color wheel"
      className={`absolute right-0 top-11 z-30 w-60 rounded-2xl border p-4 shadow-xl backdrop-blur-md ${panelCls}`}
    >
      <div className="flex items-center justify-between gap-2 pb-2">
        <span className="text-xs uppercase tracking-[0.18em] opacity-80">Color Wheel</span>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            onClose();
          }}
          className={`cursor-pointer rounded-md px-2 py-0.5 text-xs ${btnCls}`}
        >
          Done
        </button>
      </div>

      <div className="relative mx-auto mt-1 h-[168px] w-[168px]">
        <canvas
          ref={canvasRef}
          width={WHEEL_SIZE}
          height={WHEEL_SIZE}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="h-[168px] w-[168px] cursor-crosshair touch-none rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_3px_rgba(0,0,0,0.65)]"
          style={{ left: `${knobX}px`, top: `${knobY}px`, backgroundColor: displayHex }}
        />
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px] opacity-75">
          <span>Brightness</span>
          <span className="tabular-nums">{Math.round(val * 100)}%</span>
        </div>
        <input
          type="range"
          min={0.15}
          max={1}
          step={0.01}
          value={val}
          onChange={(e) => setVal(Number(e.target.value))}
          onPointerUp={(e) => commitBrightness(Number((e.target as HTMLInputElement).value))}
          onKeyUp={(e) => commitBrightness(Number((e.target as HTMLInputElement).value))}
          aria-label="Color brightness"
          className="mt-1 w-full cursor-pointer accent-[#64748b]"
        />
      </div>

      <div className="mt-3 grid grid-cols-8 gap-1.5">
        {QUICK_COLORS.map((hex) => (
          <button
            key={hex}
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              onSelectColor(hex);
            }}
            aria-label={`Select color ${hex}`}
            className="h-5 w-5 cursor-pointer rounded-full border border-white/80 shadow-sm transition-transform hover:scale-110"
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-current/15 pt-2.5">
        <div className="flex items-center gap-2 text-xs">
          <span
            className="inline-block h-4 w-4 rounded-full border border-black/15"
            style={{ backgroundColor: displayHex }}
          />
          <span className="uppercase tabular-nums opacity-85">{displayHex}</span>
        </div>
        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            onResetColor();
          }}
          className={`cursor-pointer rounded-md px-2 py-1 text-[11px] ${btnCls}`}
        >
          Default
        </button>
      </div>
    </div>
  );
}

const MAX_COMMENT_LEN = 800;

function formatShortDateTime(ms: number): string {
  if (!ms) return 'Just now';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

function createCommentId(): string {
  return `ncom_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function NoteComments({
  noteId,
  corner,
  comments,
  partnerName,
  actorUid,
  isKamal,
  onError,
}: {
  noteId: string;
  corner: CornerName;
  comments: NoteComment[];
  partnerName: string;
  actorUid: string;
  isKamal: boolean;
  onError: (err: Error) => void;
}) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const visibleComments = showAll || comments.length <= 3 ? comments : comments.slice(-3);
  const hiddenCount = comments.length - visibleComments.length;

  const palette = isKamal
    ? {
        divider: 'silver-divider',
        muted: 'text-[#6b4457] dark:text-[#d1a7bc]',
        body: 'text-[#3d2331] dark:text-[#f3d7e4]',
        author: 'text-[#2c1421] dark:text-[#fcebf3]',
        rowBg: 'bg-white/55 border-[#94a3b8]/25 dark:bg-[#170a12]/55 dark:border-[#cbd5e1]/20',
        input:
          'border-[#94a3b8]/45 bg-white/85 text-[#2c1421] placeholder:text-[#6b4457]/60 focus:border-[#64748b] focus-visible:ring-[#94a3b8] dark:border-[#cbd5e1]/35 dark:bg-[#170a12]/80 dark:text-[#fcebf3] dark:placeholder:text-[#d1a7bc]/55',
        btn: 'border border-[#64748b]/50 bg-[#f1f5f9] text-[#1e293b] hover:bg-[#e2e8f0] dark:border-[#cbd5e1]/40 dark:bg-[#334155] dark:text-[#f8fafc] dark:hover:bg-[#475569]',
        iconHover: 'hover:bg-white/75 dark:hover:bg-white/10',
        ring: 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#e2e8f0]',
      }
    : {
        divider: 'gold-divider',
        muted: 'text-[#42567a] dark:text-[#b2c2e0]',
        body: 'text-[#223254] dark:text-[#dde6f7]',
        author: 'text-[#131f38] dark:text-[#f8f1dc]',
        rowBg: 'bg-white/55 border-[#c6a154]/25 dark:bg-[#071022]/55 dark:border-[#f5df9c]/20',
        input:
          'border-[#c6a154]/45 bg-white/85 text-[#131f38] placeholder:text-[#42567a]/60 focus:border-[#8a641c] focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/35 dark:bg-[#071022]/85 dark:text-[#f8f1dc] dark:placeholder:text-[#b2c2e0]/55',
        btn: 'border border-[#b6892b]/55 bg-[#fef3c7]/80 text-[#4c3508] hover:bg-[#f4dc96] dark:border-[#f5df9c]/45 dark:bg-[#8a641c]/80 dark:text-[#fff7dc] dark:hover:bg-[#9f7422]',
        iconHover: 'hover:bg-white/75 dark:hover:bg-white/10',
        ring: 'focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#f5df9c]',
      };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const body = draft.trim().slice(0, MAX_COMMENT_LEN);
    if (!body) return;
    const id = createCommentId();

    setSending(true);
    setErrorMsg(null);
    try {
      await cornersStoreActions.createComment({
        id,
        noteId,
        corner,
        authorUid: actorUid,
        authorName: partnerName || 'Partner',
        body,
        visibility: 'shared',
        createdAtMs: Date.now(),
      });
      setDraft('');
      setComposerOpen(false);
    } catch (err) {
      setErrorMsg('Could not save this comment right now.');
      onError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setSending(false);
    }
  };

  const handleSaveEdit = async (e: FormEvent, commentId: string) => {
    e.preventDefault();
    if (savingEdit) return;
    const body = editDraft.trim().slice(0, MAX_COMMENT_LEN);
    if (!body) return;
    setSavingEdit(true);
    setErrorMsg(null);
    try {
      await cornersStoreActions.updateComment(commentId, body);
      setEditingId(null);
      setEditDraft('');
    } catch (err) {
      onError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      await cornersStoreActions.deleteComment(commentId);
      if (editingId === commentId) {
        setEditingId(null);
        setEditDraft('');
      }
    } catch (err) {
      onError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  return (
    <div className="mt-4">
      <div aria-hidden="true" className={`mb-3 h-px w-full opacity-55 ${palette.divider}`} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 text-xs ${palette.muted}`}>
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">{comments.length}</span>{' '}
          <span>{comments.length === 1 ? 'comment' : 'comments'}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            setComposerOpen((prev) => !prev);
            setErrorMsg(null);
          }}
          className={`cursor-pointer rounded-md px-2 py-1 text-xs font-medium underline-offset-4 transition-opacity hover:underline whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${palette.ring} ${palette.muted}`}
        >
          {composerOpen ? 'Close' : 'Add comment'}
        </button>
      </div>

      {hiddenCount > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className={`mt-2 cursor-pointer text-xs underline underline-offset-4 hover:opacity-80 ${palette.muted}`}
        >
          Show {hiddenCount} earlier {hiddenCount === 1 ? 'comment' : 'comments'}
        </button>
      )}

      {visibleComments.length > 0 && (
        <ul className="mt-2.5 space-y-2" aria-label="Note comments">
          {visibleComments.map((comment) => {
            const isEditing = editingId === comment.id;
            return (
              <li key={comment.id} className={`rounded-xl border px-3.5 py-2.5 ${palette.rowBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs">
                    <span className={`font-semibold ${palette.author}`}>{comment.authorName}</span>
                    <span className={palette.muted}> · {formatShortDateTime(comment.createdAtMs)}</span>
                  </p>
                  {!isEditing && (
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditDraft(comment.body);
                        }}
                        aria-label="Edit comment"
                        className={`cursor-pointer rounded-md p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 ${palette.iconHover} ${palette.ring} ${palette.muted}`}
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(comment.id)}
                        aria-label="Delete comment"
                        className={`cursor-pointer rounded-md p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 ${palette.iconHover} ${palette.ring} ${palette.muted}`}
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <form onSubmit={(e) => void handleSaveEdit(e, comment.id)} className="mt-2 flex items-center gap-1.5">
                    <input
                      type="text"
                      maxLength={MAX_COMMENT_LEN}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      aria-label="Edit comment"
                      className={`min-w-0 flex-1 rounded-lg border px-2.5 py-1.5 text-xs outline-none focus-visible:ring-2 ${palette.input}`}
                    />
                    <button
                      type="submit"
                      disabled={!editDraft.trim() || savingEdit}
                      aria-label="Save edited comment"
                      className={`inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:opacity-45 ${palette.btn}`}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEditDraft('');
                      }}
                      aria-label="Cancel comment edit"
                      className={`inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg ${palette.iconHover} ${palette.muted}`}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </form>
                ) : (
                  <p className={`mt-1 whitespace-pre-wrap text-[13px] leading-relaxed ${palette.body}`}>
                    {comment.body}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {composerOpen && (
        <form onSubmit={handleCreate} className="mt-2.5 flex items-center gap-2">
          <input
            type="text"
            maxLength={MAX_COMMENT_LEN}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a comment…"
            aria-label="Write a comment"
            className={`min-w-0 flex-1 rounded-xl border px-3 py-2 text-xs outline-none focus-visible:ring-2 ${palette.input}`}
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${palette.ring} ${palette.btn}`}
          >
            <Send className="h-3 w-3" aria-hidden="true" />
            <span>{sending ? 'Sending…' : 'Send'}</span>
          </button>
        </form>
      )}

      {errorMsg && <p className="mt-2 text-xs text-[#b91c1c] dark:text-[#fca5a5]">{errorMsg}</p>}
    </div>
  );
}

const REACTION_DEFS = [
  { key: 'heart', idleSymbol: '♡', activeSymbol: '♥', label: 'Heart' },
  { key: 'star', idleSymbol: '✦', activeSymbol: '✦', label: 'Star' },
  { key: 'moon', idleSymbol: '☾', activeSymbol: '☾', label: 'Moon' },
] as const;

const MAX_REACTION_COUNT = 20;

function NoteReactions({
  note,
  actorUid,
  isKamal,
  onError,
}: {
  note: CornerNote;
  actorUid: string;
  isKamal: boolean;
  onError: (err: Error) => void;
}) {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const ringCls = isKamal
    ? 'focus-visible:ring-[#94a3b8]'
    : 'focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#f5df9c]';

  const handleToggle = async (key: 'heart' | 'star' | 'moon') => {
    if (busyKey) return;
    const list = note.reactions[key] ?? [];
    const reacted = list.includes(actorUid);
    if (!reacted && list.length >= MAX_REACTION_COUNT) {
      setStatusMsg('This reaction has reached its limit.');
      return;
    }
    setStatusMsg('');
    setBusyKey(key);
    try {
      await cornersStoreActions.toggleNoteReaction(note.id, key, actorUid);
    } catch (err) {
      onError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="mt-4 flex flex-col items-end gap-1.5">
      <div role="group" aria-label="Note reactions" className="flex flex-wrap items-center justify-end gap-2">
        {REACTION_DEFS.map((item) => {
          const list = note.reactions[item.key] ?? [];
          const count = list.length;
          const active = list.includes(actorUid);
          const pending = busyKey === item.key;
          const activeCls = isKamal
            ? 'border-[#94a3b8]/75 bg-white/85 text-[#2c1421] shadow-xs dark:border-[#cbd5e1]/55 dark:bg-[#3b1c2f]/90 dark:text-[#fcebf3]'
            : 'border-[#c6a154]/75 bg-[#fffbeb]/85 text-[#131f38] shadow-xs dark:border-[#f5df9c]/55 dark:bg-[#19305c]/90 dark:text-[#f8f1dc]';
          const idleCls = isKamal
            ? 'border-[#cbd5e1]/45 bg-white/40 text-[#64748b] hover:bg-white/70 dark:border-[#cbd5e1]/20 dark:bg-[#24101c]/45 dark:text-[#cbd5e1] dark:hover:bg-[#2f1625]/70'
            : 'border-[#c6a154]/30 bg-white/40 text-[#8a641c] hover:bg-white/70 dark:border-[#f5df9c]/20 dark:bg-[#0d1933]/45 dark:text-[#f5df9c] dark:hover:bg-[#132547]/70';

          return (
            <button
              key={item.key}
              type="button"
              disabled={Boolean(busyKey)}
              onClick={() => void handleToggle(item.key)}
              aria-label={`${active ? 'Remove' : 'Add'} ${item.label} reaction${count > 0 ? ` (${count})` : ''}`}
              aria-pressed={active}
              title={item.label}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 ${ringCls} ${
                !busyKey ? 'cursor-pointer hover:scale-105 active:scale-95' : 'cursor-default opacity-75'
              } ${pending ? 'opacity-60' : ''} ${active ? activeCls : idleCls}`}
            >
              <span
                aria-hidden="true"
                className={
                  active
                    ? isKamal
                      ? 'silver-shimmer-text leading-none'
                      : 'gold-shimmer-text leading-none'
                    : 'leading-none'
                }
              >
                {active ? item.activeSymbol : item.idleSymbol}
              </span>
              {count > 0 && (
                <span className="tabular-nums text-[11px] font-medium leading-none">{count}</span>
              )}
            </button>
          );
        })}
      </div>
      {statusMsg && (
        <p role="status" className="text-[11px] text-[#b91c1c] dark:text-[#fca5a5]">
          {statusMsg}
        </p>
      )}
    </div>
  );
}

function WaxSealArt({
  isKamal,
  variant = 'sealed',
  stamp = '',
  className = '',
}: {
  isKamal: boolean;
  variant?: 'sealed' | 'opened';
  stamp?: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const gradId = `seal-grad-${uid}`;
  const ringId = `seal-ring-${uid}`;
  const flapShadowId = `flap-shadow-${uid}`;
  const envShadowId = `env-shadow-${uid}`;

  const metal = isKamal
    ? {
        highlight: '#ffffff',
        bright: '#f1f5f9',
        mid: '#cbd5e1',
        deep: '#64748b',
        rim: '#475569',
        embossDark: '#475569',
        embossLight: '#ffffff',
        crest: '#334155',
      }
    : {
        highlight: '#fffdf2',
        bright: '#f8e6a0',
        mid: '#dfb657',
        deep: '#a47721',
        rim: '#6e4c0f',
        embossDark: '#6e4c0f',
        embossLight: '#fff8dc',
        crest: '#573a09',
      };

  if (variant === 'opened') {
    return (
      <svg
        viewBox="0 0 48 40"
        className={`h-8 w-10 drop-shadow-[0_2px_6px_rgba(0,0,0,0.12)] ${className}`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={gradId} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor={metal.highlight} />
            <stop offset="28%" stopColor={metal.bright} />
            <stop offset="65%" stopColor={metal.mid} />
            <stop offset="88%" stopColor={metal.deep} />
            <stop offset="100%" stopColor={metal.rim} />
          </radialGradient>
        </defs>
        <path
          d="M 4 15 L 24 3 L 44 15 Z"
          className={
            isKamal
              ? 'fill-[#f9bcdb] stroke-[#d985b1] dark:fill-[#4a1e34] dark:stroke-[#9e5377]'
              : 'fill-[#b9d8fc] stroke-[#7caae6] dark:fill-[#152e59] dark:stroke-[#4f78bf]'
          }
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <rect
          x="9"
          y="7"
          width="30"
          height="18"
          rx="1.5"
          className="fill-[#fffdf9] stroke-[#e2d8d0] dark:fill-[#f8f4ee] dark:stroke-[#cbbba8]"
          strokeWidth="0.7"
        />
        <rect
          x="4"
          y="15"
          width="40"
          height="22"
          rx="2.5"
          className={
            isKamal
              ? 'fill-[#ffeaf5] stroke-[#d985b1] dark:fill-[#5e2743] dark:stroke-[#a65a7f]'
              : 'fill-[#e3f1ff] stroke-[#7caae6] dark:fill-[#1c3b70] dark:stroke-[#5582cf]'
          }
          strokeWidth="1"
        />
        <path
          d="M 4 16 L 24 28 L 44 16"
          fill="none"
          className={isKamal ? 'stroke-[#e59bc1] dark:stroke-[#8a4567]' : 'stroke-[#93bdf2] dark:stroke-[#3a63aa]'}
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M 4 36.5 L 18 24.5 M 44 36.5 L 30 24.5"
          fill="none"
          className={isKamal ? 'stroke-[#eeb2d0] dark:stroke-[#783958]' : 'stroke-[#a7cbf7] dark:stroke-[#2f5391]'}
          strokeWidth="0.9"
        />
        <circle cx="24" cy="29" r="5.2" fill={`url(#${gradId})`} />
        <circle
          cx="24"
          cy="29"
          r="3.7"
          fill="none"
          stroke={metal.embossDark}
          strokeOpacity="0.45"
          strokeWidth="0.6"
        />
        <path
          d="M 24 26.7 L 24.6 28.4 L 26.3 29 L 24.6 29.6 L 24 31.3 L 23.4 29.6 L 21.7 29 L 23.4 28.4 Z"
          fill={metal.crest}
          fillOpacity="0.85"
        />
      </svg>
    );
  }

  const stampMeta = getTulipMeta(stamp);

  return (
    <div className={`relative mx-auto w-full max-w-[248px] select-none ${className}`}>
      <svg
        viewBox="0 0 240 156"
        className="w-full overflow-visible drop-shadow-[0_14px_24px_rgba(32,20,40,0.16)] dark:drop-shadow-[0_16px_28px_rgba(0,0,0,0.48)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="72%">
            <stop offset="0%" stopColor={metal.highlight} />
            <stop offset="22%" stopColor={metal.bright} />
            <stop offset="56%" stopColor={metal.mid} />
            <stop offset="84%" stopColor={metal.deep} />
            <stop offset="100%" stopColor={metal.rim} />
          </radialGradient>
          <linearGradient id={ringId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={metal.embossLight} stopOpacity="0.85" />
            <stop offset="50%" stopColor={metal.embossDark} stopOpacity="0.55" />
            <stop offset="100%" stopColor={metal.embossLight} stopOpacity="0.65" />
          </linearGradient>
          <filter id={flapShadowId} x="-15%" y="-15%" width="130%" height="145%">
            <feDropShadow dx="0" dy="3.5" stdDeviation="3" floodColor="#180d1d" floodOpacity="0.18" />
          </filter>
          <filter id={envShadowId} x="-15%" y="-15%" width="130%" height="140%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#180d1d" floodOpacity="0.28" />
          </filter>
        </defs>

        <rect
          x="18"
          y="16"
          width="204"
          height="128"
          rx="10"
          className={
            isKamal
              ? 'fill-[#ffe4f2] stroke-[#e396be] dark:fill-[#4a1e34] dark:stroke-[#9e5377]'
              : 'fill-[#dfeeff] stroke-[#80aee8] dark:fill-[#17325e] dark:stroke-[#5884cf]'
          }
          strokeWidth="1.3"
        />
        <path
          d="M 21 141 L 106 81 M 219 141 L 134 81"
          fill="none"
          className={isKamal ? 'stroke-[#ebb1cf] dark:stroke-[#7a3859]' : 'stroke-[#a3c7f5] dark:stroke-[#2b4f8c]'}
          strokeWidth="1"
          strokeLinecap="round"
        />
        <g filter={`url(#${flapShadowId})`}>
          <path
            d="M 18 20 Q 18 16 22 16 L 218 16 Q 222 16 222 20 L 128 86 Q 120 92 112 86 Z"
            className={
              isKamal
                ? 'fill-[#fff0f8] stroke-[#e396be] dark:fill-[#5e2743] dark:stroke-[#a65a7f]'
                : 'fill-[#ebf5ff] stroke-[#80aee8] dark:fill-[#1e3e75] dark:stroke-[#5884cf]'
            }
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M 20 18 L 220 18 L 127 83 Q 120 88 113 83 Z"
            fill="none"
            strokeDasharray="3 3"
            className={
              isKamal ? 'stroke-[#e6a3c5]/70 dark:stroke-[#f3bdd7]/25' : 'stroke-[#9bc1f0]/75 dark:stroke-[#bcd6fc]/25'
            }
            strokeWidth="0.9"
          />
        </g>

        <g filter={`url(#${envShadowId})`}>
          <path
            d="M 120 65 C 127 64.5, 134 67.5, 137.5 73 C 141 78.5, 141.5 85.5, 138 92 C 134.5 98, 127.5 101.5, 120.5 101 C 113 101.5, 106 98.5, 102.5 92.5 C 98.5 86.5, 99 78.5, 103 73 C 106.5 67.5, 113 65.5, 120 65 Z"
            fill={`url(#${gradId})`}
          />
          <circle cx="120" cy="83" r="14.5" fill="none" stroke={`url(#${ringId})`} strokeWidth="1.4" />
          <circle
            cx="120"
            cy="83"
            r="11.2"
            fill="none"
            stroke={metal.embossDark}
            strokeOpacity="0.4"
            strokeWidth="0.8"
          />
          <path
            d="M 120 75.2 L 122 81 L 127.8 83 L 122 85 L 120 90.8 L 118 85 L 112.2 83 L 118 81 Z"
            fill={metal.crest}
            fillOpacity="0.82"
          />
          <path
            d="M 120 76.2 L 121.3 80.7 L 125.5 82.3"
            fill="none"
            stroke={metal.highlight}
            strokeOpacity="0.65"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
        </g>
      </svg>

      {stampMeta && (
        <div
          title={`Stamped with ${stampMeta.label}`}
          className={`absolute -bottom-1.5 right-1 flex rotate-6 items-center gap-1 rounded-lg border px-1.5 py-1 shadow-sm backdrop-blur-sm ${
            isKamal
              ? 'border-[#d985b1]/65 bg-[#fff8fb]/95 dark:border-[#cbd5e1]/35 dark:bg-[#2c1221]/92'
              : 'border-[#c6a154]/65 bg-[#fffdf7]/95 dark:border-[#f5df9c]/35 dark:bg-[#0d1c3b]/92'
          }`}
        >
          <TulipIcon stamp={stampMeta.key} className="h-5 w-5" />
        </div>
      )}
    </div>
  );
}

const AUDIO_DATA_RE = /^data:audio\/(webm|mp4|ogg|mpeg|wav);base64,[A-Za-z0-9+/=]+$/;
const PREFERRED_AUDIO_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
  'audio/ogg',
];

function normalizeAudioMime(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower.includes('mp4') || lower.includes('aac') || lower.includes('m4a')) return 'audio/mp4';
  if (lower.includes('ogg')) return 'audio/ogg';
  if (lower.includes('mpeg') || lower.includes('mp3')) return 'audio/mpeg';
  if (lower.includes('wav')) return 'audio/wav';
  return 'audio/webm';
}

function formatAudioClock(sec: number): string {
  const safe = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function blobToAudioDataUrl(blob: BlobPart, mimeType: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const file = new Blob([blob], { type: mimeType });
    const reader = new FileReader();
    reader.onload = () => {
      const result = (typeof reader.result === 'string' ? reader.result : '').replace(
        /^data:(audio\/[a-z0-9]+)(?:;[^;,]+)?;base64,/i,
        'data:$1;base64,',
      );
      if (!AUDIO_DATA_RE.test(result)) {
        reject(new Error('Unsupported audio format.'));
        return;
      }
      if (result.length > 320000) {
        reject(new Error('Voice note is too large to save. Try a shorter recording.'));
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Could not read recorded audio.'));
    reader.readAsDataURL(file);
  });
}

function measureAudioDurationMs(dataUrl: string): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    const finish = (ms: number) => {
      audio.src = '';
      resolve(Math.max(0, Math.min(120000, Math.round(ms))));
    };
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        finish(audio.duration * 1000);
      } else {
        finish(0);
      }
    };
    audio.onerror = () => finish(0);
    audio.src = dataUrl;
  });
}

function computeWaveformBars(seedData: string, count = 26): number[] {
  let hash = 0x811c9dc5;
  const tail = seedData.slice(-96);
  for (let i = 0; i < tail.length; i += 1) {
    hash ^= tail.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i += 1) {
    hash ^= (i + 1) * 31;
    hash = Math.imul(hash, 16777619);
    const r = ((hash >>> 0) % 100) / 100;
    const wave = Math.sin(((i + 1) / (count + 1)) * Math.PI);
    const val = Math.round(24 + (r * 54 + wave * 22));
    bars.push(Math.min(100, Math.max(22, val)));
  }
  return bars;
}

function VoiceNotePlayer({
  audioData,
  durationMs,
  isKamal,
  compact = false,
}: {
  audioData: string;
  durationMs: number;
  isKamal: boolean;
  compact?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [curTime, setCurTime] = useState(0);
  const [audioDur, setAudioDur] = useState(0);
  const [rate, setRate] = useState<1 | 1.5>(1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const bars = useMemo(() => computeWaveformBars(audioData, compact ? 22 : 28), [audioData, compact]);
  const totalSec = audioDur > 0 ? audioDur : durationMs > 0 ? durationMs / 1000 : 0;

  useEffect(() => {
    setPlaying(false);
    setCurTime(0);
    setAudioDur(0);
    setErrorMsg(null);
  }, [audioData]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setErrorMsg(null);
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        audio.playbackRate = rate;
        await audio.play();
        setPlaying(true);
      } catch {
        setErrorMsg('Audio playback unavailable in this browser.');
        setPlaying(false);
      }
    }
  };

  const seekBar = (idx: number) => {
    const audio = audioRef.current;
    if (!audio || totalSec <= 0) return;
    const target = ((idx + 0.5) / bars.length) * totalSec;
    if (Number.isFinite(target)) {
      try {
        audio.currentTime = Math.min(totalSec, Math.max(0, target));
        setCurTime(audio.currentTime);
      } catch {
        // ignore
      }
    }
  };

  const progress = totalSec > 0 ? Math.min(1, Math.max(0, curTime / totalSec)) : 0;
  const boxCls = isKamal
    ? 'border-[#cbd5e1]/55 bg-white/65 dark:border-[#cbd5e1]/22 dark:bg-[#1b0b15]/65'
    : 'border-[#c6a154]/40 bg-white/65 dark:border-[#f5df9c]/22 dark:bg-[#09152c]/65';
  const btnCls = isKamal
    ? 'border-[#94a3b8]/65 bg-white text-[#2c1421] hover:bg-[#fdf2f8] dark:border-[#cbd5e1]/40 dark:bg-[#311726] dark:text-[#fcebf3] dark:hover:bg-[#3f1f31] focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]'
    : 'border-[#c6a154]/60 bg-white text-[#131f38] hover:bg-[#fef9e7] dark:border-[#f5df9c]/40 dark:bg-[#132547] dark:text-[#f8f1dc] dark:hover:bg-[#1a315c] focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#f5df9c]';
  const activeBarCls = isKamal ? 'bg-[#9d4b75] dark:bg-[#f4b6d2]' : 'bg-[#b6892b] dark:bg-[#f5df9c]';
  const idleBarCls = isKamal ? 'bg-[#cbd5e1]/75 dark:bg-[#cbd5e1]/25' : 'bg-[#c6a154]/30 dark:bg-[#f5df9c]/20';
  const mutedCls = isKamal ? 'text-[#6b4457] dark:text-[#d1a7bc]' : 'text-[#42567a] dark:text-[#b2c2e0]';

  return (
    <div className={`rounded-2xl border px-3.5 py-2.5 backdrop-blur-sm ${boxCls}`}>
      <audio
        ref={audioRef}
        src={audioData}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setAudioDur(d);
        }}
        onTimeUpdate={(e) => setCurTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setPlaying(false);
          setCurTime(0);
        }}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onError={() => {
          setPlaying(false);
          setErrorMsg('Could not play this voice note.');
        }}
      />
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => void togglePlay()}
          aria-label={playing ? 'Pause voice note' : 'Play voice note'}
          aria-pressed={playing}
          className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border shadow-xs transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 ${btnCls}`}
        >
          {playing ? (
            <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex h-7 items-center gap-[3px]" role="group" aria-label="Voice note waveform scrubber">
            {bars.map((height, idx) => {
              const ratio = (idx + 0.5) / bars.length;
              const filled = ratio <= progress;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => seekBar(idx)}
                  aria-label={`Seek to ${Math.round(ratio * 100)}%`}
                  className="flex h-full flex-1 cursor-pointer items-center justify-center focus-visible:outline-none"
                >
                  <span
                    className={`block w-full max-w-[4px] rounded-full transition-colors duration-150 ${
                      filled ? activeBarCls : idleBarCls
                    }`}
                    style={{ height: `${height}%` }}
                  />
                </button>
              );
            })}
          </div>
          <div className={`mt-1 flex items-center justify-between text-[11px] tabular-nums ${mutedCls}`}>
            <span className="inline-flex items-center gap-1">
              <Volume2 className="h-3 w-3 opacity-80" aria-hidden="true" />
              <span>Voice note</span>
            </span>
            <span>
              {formatAudioClock(curTime)}
              {totalSec > 0 ? ` / ${formatAudioClock(totalSec)}` : ''}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setRate((prev) => (prev === 1 ? 1.5 : 1))}
          aria-label={`Playback speed ${rate}x`}
          className={`inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border px-2 text-[11px] font-medium tabular-nums whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 ${btnCls}`}
        >
          {rate}×
        </button>
      </div>
      {errorMsg && <p className="mt-1.5 text-[11px] text-[#b91c1c] dark:text-[#fca5a5]">{errorMsg}</p>}
    </div>
  );
}

function VoiceNoteRecorder({
  audioData,
  audioDurationMs,
  onChange,
  isKamal,
}: {
  audioData: string;
  audioDurationMs: number;
  onChange: (nextAudio: string, nextDurationMs: number) => void;
  isKamal: boolean;
}) {
  const [recording, setRecording] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [levels, setLevels] = useState<number[]>(() => Array.from({ length: 16 }, () => 22));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const analyserCtxRef = useRef<AudioContext | null>(null);
  const cancelFlagRef = useRef(false);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const cleanupMedia = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (analyserCtxRef.current && analyserCtxRef.current.state !== 'closed') {
      void analyserCtxRef.current.close().catch(() => {});
      analyserCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cancelFlagRef.current = true;
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      cleanupMedia();
    };
  }, []);

  const stopRecording = (cancel = false) => {
    cancelFlagRef.current = cancel;
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        cleanupMedia();
        setRecording(false);
      }
    } else {
      cleanupMedia();
      setRecording(false);
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setErrorMsg('Voice recording is not supported in this browser. You can upload an audio clip instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = PREFERRED_AUDIO_TYPES.find((m) => MediaRecorder.isTypeSupported(m));
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 18000 })
        : new MediaRecorder(stream, { audioBitsPerSecond: 18000 });
      chunksRef.current = [];
      cancelFlagRef.current = false;
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const cancelled = cancelFlagRef.current;
        const durationEstimate = Math.max(500, Date.now() - startedAtRef.current);
        const normalizedType = normalizeAudioMime(recorder.mimeType || mimeType || 'audio/webm');
        const parts = [...chunksRef.current];
        cleanupMedia();
        setRecording(false);
        setElapsedSec(0);
        if (cancelled || parts.length === 0) return;

        setPreparing(true);
        try {
          const dataUrl = await blobToAudioDataUrl(new Blob(parts, { type: normalizedType }), normalizedType);
          const measuredMs = await measureAudioDurationMs(dataUrl);
          onChange(dataUrl, measuredMs > 0 ? measuredMs : Math.min(120000, durationEstimate));
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Could not save voice note.');
        } finally {
          setPreparing(false);
        }
      };

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          const ctx = new AudioCtx();
          analyserCtxRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 64;
          source.connect(analyser);
          const bins = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            analyser.getByteFrequencyData(bins);
            const bars = Array.from({ length: 16 }, (_, idx) => {
              const v = bins[idx % bins.length] ?? 0;
              return Math.min(100, Math.max(18, Math.round((v / 255) * 90 + 18)));
            });
            setLevels(bars);
            rafRef.current = window.requestAnimationFrame(tick);
          };
          rafRef.current = window.requestAnimationFrame(tick);
        } catch {
          // ignore meter errors
        }
      }

      startedAtRef.current = Date.now();
      setElapsedSec(0);
      setRecording(true);
      recorder.start(250);
      timerRef.current = window.setInterval(() => {
        const secs = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsedSec(secs);
        if (secs >= 60) stopRecording(false);
      }, 250);
    } catch {
      cleanupMedia();
      setRecording(false);
      setErrorMsg('Microphone permission was denied or unavailable.');
    }
  };

  const handleAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setErrorMsg('Please choose an audio file (MP3, M4A, WebM, OGG, or WAV).');
      return;
    }
    setErrorMsg(null);
    setPreparing(true);
    try {
      const dataUrl = await blobToAudioDataUrl(file, normalizeAudioMime(file.type || 'audio/mpeg'));
      const durMs = await measureAudioDurationMs(dataUrl);
      onChange(dataUrl, durMs);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not attach that audio clip.');
    } finally {
      setPreparing(false);
    }
  };

  const cardCls = isKamal
    ? 'border-[#cbd5e1]/55 bg-white/55 dark:border-[#cbd5e1]/22 dark:bg-[#1b0b15]/55'
    : 'border-[#c6a154]/35 bg-white/55 dark:border-[#f5df9c]/22 dark:bg-[#09152c]/55';
  const btnCls = isKamal
    ? 'border-[#94a3b8]/55 bg-white/85 text-[#2c1421] hover:bg-white dark:border-[#cbd5e1]/35 dark:bg-[#2c1421]/85 dark:text-[#fcebf3] dark:hover:bg-[#3a1b2c] focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]'
    : 'border-[#c6a154]/50 bg-white/85 text-[#131f38] hover:bg-white dark:border-[#f5df9c]/35 dark:bg-[#0d1933]/85 dark:text-[#f8f1dc] dark:hover:bg-[#132547] focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#f5df9c]';
  const mutedCls = isKamal ? 'text-[#6b4457] dark:text-[#d1a7bc]' : 'text-[#42567a] dark:text-[#b2c2e0]';
  const barCls = isKamal ? 'bg-[#be6491] dark:bg-[#f4b6d2]' : 'bg-[#b6892b] dark:bg-[#f5df9c]';

  if (audioData) {
    return (
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <VoiceNotePlayer audioData={audioData} durationMs={audioDurationMs} isKamal={isKamal} compact />
          </div>
          <button
            type="button"
            onClick={() => onChange('', 0)}
            aria-label="Remove voice note"
            className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 ${btnCls}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {errorMsg && <p className="text-xs text-[#b91c1c] dark:text-[#fca5a5]">{errorMsg}</p>}
      </div>
    );
  }

  return (
    <div className="mt-3">
      <input
        ref={uploadInputRef}
        type="file"
        accept="audio/webm,audio/mp4,audio/ogg,audio/mpeg,audio/wav,.m4a,.mp3,.wav,.ogg,.webm"
        onChange={(e) => void handleAudioUpload(e)}
        className="hidden"
      />
      {recording ? (
        <div className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 backdrop-blur-sm ${cardCls}`}>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="inline-flex h-2.5 w-2.5 shrink-0 rounded-full bg-[#e11d48] dark:bg-[#fb7185]" aria-hidden="true" />
            <div className="flex h-6 flex-1 items-center gap-1" aria-hidden="true">
              {levels.map((lvl, idx) => (
                <span
                  key={idx}
                  className={`block flex-1 rounded-full transition-transform duration-75 ${barCls}`}
                  style={{ height: `${lvl}%` }}
                />
              ))}
            </div>
            <span className={`shrink-0 text-xs font-medium tabular-nums ${mutedCls}`}>
              {formatAudioClock(elapsedSec)} / {formatAudioClock(60)}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => stopRecording(true)}
              aria-label="Cancel voice recording"
              className={`inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border px-2.5 text-xs whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 ${btnCls}`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => stopRecording(false)}
              aria-label="Stop and attach voice note"
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 ${btnCls}`}
            >
              <Square className="h-3 w-3 fill-current text-[#e11d48] dark:text-[#fb7185]" aria-hidden="true" />
              <span>Done</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={preparing}
              onClick={() => void startRecording()}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 ${btnCls}`}
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{preparing ? 'Preparing voice note…' : 'Record voice note'}</span>
            </button>
            <button
              type="button"
              disabled={preparing}
              onClick={() => uploadInputRef.current?.click()}
              className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 ${btnCls}`}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload audio</span>
            </button>
          </div>
          <span className={`text-[11px] italic ${mutedCls}`}>Up to 60s</span>
        </div>
      )}
      {errorMsg && <p className="mt-1.5 text-xs text-[#b91c1c] dark:text-[#fca5a5]">{errorMsg}</p>}
    </div>
  );
}

const MAX_UNLOCK_MS = 4102444800000;

function toDateInputValue(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseDateInputValue(val: string): number {
  if (!val) return 0;
  const ms = new Date(`${val}T00:00:00`).getTime();
  return !Number.isFinite(ms) || ms <= 0 ? 0 : Math.min(MAX_UNLOCK_MS, ms);
}

function formatLongDate(ms: number): string {
  if (!ms) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(ms));
}

function formatCountdown(unlockMs: number, nowMs: number): string {
  const diff = Math.max(0, unlockMs - nowMs);
  const days = Math.ceil(diff / 86400000);
  if (days <= 0) return 'Opens today';
  if (days === 1) return 'Opens tomorrow';
  return `Opens in ${days} days`;
}

function toMonthKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthLabel(key: string): string {
  const [y, m] = key.split('-');
  const d = new Date(Number(y), Math.max(0, Number(m) - 1), 1);
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(d);
}

const MAX_TITLE_LEN = 120;
const MAX_BODY_LEN = 4000;
const MAX_SEGMENTS = 150;
const MAX_NOTE_IMAGE_LEN = 240000;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const NOTE_IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function normalizeCssColor(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (HEX_COLOR_RE.test(trimmed)) return trimmed.toLowerCase();
  const match = trimmed.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
  if (!match) return undefined;
  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return `#${toHex(Number(match[1]))}${toHex(Number(match[2]))}${toHex(Number(match[3]))}`;
}

async function prepareNoteImage(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read selected image.'));
      el.src = objectUrl;
    });
    const maxDims = [840, 640, 480];
    const qualities = [0.82, 0.68, 0.54, 0.42];
    for (const dim of maxDims) {
      const scale = Math.min(1, dim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is unavailable in this browser.');
      ctx.drawImage(img, 0, 0, width, height);
      for (const quality of qualities) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= MAX_NOTE_IMAGE_LEN && NOTE_IMAGE_RE.test(dataUrl)) {
          return dataUrl;
        }
      }
    }
    throw new Error('Image is too large to save. Please choose a smaller photo.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function serializeEditableSegments(root: HTMLElement): NoteSegment[] {
  const out: NoteSegment[] = [];
  function walk(node: Node, style: { bold: boolean; italic: boolean; underline: boolean; color?: string }) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? '';
      if (text.length > 0) {
        const seg: NoteSegment = { text: text.slice(0, 2000) };
        if (style.bold) seg.bold = true;
        if (style.italic) seg.italic = true;
        if (style.underline) seg.underline = true;
        if (style.color) seg.color = style.color;
        out.push(seg);
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === 'br') {
      out.push({ text: '', br: true });
      return;
    }
    if ((tag === 'div' || tag === 'p') && out.length > 0 && !out[out.length - 1].br) {
      out.push({ text: '', br: true });
    }
    const inline = el.style;
    const color = normalizeCssColor(inline.color) || normalizeCssColor(el.getAttribute('color'));
    const nextStyle = {
      bold: style.bold || tag === 'b' || tag === 'strong' || inline.fontWeight === 'bold' || Number(inline.fontWeight) >= 600,
      italic: style.italic || tag === 'i' || tag === 'em' || inline.fontStyle === 'italic',
      underline:
        style.underline ||
        tag === 'u' ||
        inline.textDecoration.includes('underline') ||
        inline.textDecorationLine.includes('underline'),
      color: color ?? style.color,
    };
    el.childNodes.forEach((child) => walk(child, nextStyle));
  }

  walk(root, { bold: false, italic: false, underline: false });
  while (out.length > 0 && out[out.length - 1].br) {
    out.pop();
  }
  return out.slice(0, MAX_SEGMENTS);
}

function hydrateEditableContent(root: HTMLElement, segments: NoteSegment[], fallbackBody: string) {
  root.replaceChildren();
  if (segments.length > 0) {
    for (const seg of segments) {
      if (seg.br) {
        root.appendChild(document.createElement('br'));
        continue;
      }
      let node: Node = document.createTextNode(seg.text);
      if (seg.underline) {
        const u = document.createElement('u');
        u.appendChild(node);
        node = u;
      }
      if (seg.italic) {
        const em = document.createElement('em');
        em.appendChild(node);
        node = em;
      }
      if (seg.bold) {
        const strong = document.createElement('strong');
        strong.appendChild(node);
        node = strong;
      }
      if (seg.color && HEX_COLOR_RE.test(seg.color)) {
        const span = document.createElement('span');
        span.style.color = seg.color;
        span.appendChild(node);
        node = span;
      }
      root.appendChild(node);
    }
  } else if (fallbackBody) {
    fallbackBody.split('\n').forEach((line, idx) => {
      if (idx > 0) root.appendChild(document.createElement('br'));
      if (line) root.appendChild(document.createTextNode(line));
    });
  }
}

function formatNoteTimestamp(ms: number): string {
  if (!ms) return 'Just now';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

function createNoteId(): string {
  return `cnote_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export class NotesErrorBoundary extends Component<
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
    console.error('Notes section error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="mt-10 w-full max-w-2xl rounded-2xl border border-[#94a3b8]/45 bg-white/80 p-8 text-center backdrop-blur-md dark:border-[#cbd5e1]/35 dark:bg-[#1a1224]/85">
          <p className="text-base text-[#241b35] dark:text-[#f4eefc]">
            Saved notes could not be loaded right now. Please refresh the page to try again.
          </p>
        </section>
      );
    }
    return this.props.children;
  }
}

export function CornerNotesSection({ corner }: { corner: CornerName }) {
  const isKamal = corner === 'kamal';
  const { snapshot, loading: loadingNotes } = useCornersStore();
  const { partner, authorUid, setPartner } = usePartnerIdentity();

  const [title, setTitle] = useState('');
  const [hasBody, setHasBody] = useState(false);
  const [imageData, setImageData] = useState('');
  const [audioData, setAudioData] = useState('');
  const [audioDurationMs, setAudioDurationMs] = useState(0);
  const [capsuleDate, setCapsuleDate] = useState('');
  const [stamp, setStamp] = useState('');
  const [preparingImage, setPreparingImage] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [savingNote, setSavingNote] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const [fmt, setFmt] = useState({ bold: false, italic: false, underline: false });
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [wheelOpen, setWheelOpen] = useState(false);

  const [filterTab, setFilterTab] = useState<'all' | 'pinned' | 'photos' | 'voice' | 'capsules'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [monthFilter, setMonthFilter] = useState('all');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editHasBody, setEditHasBody] = useState(false);
  const [editImageData, setEditImageData] = useState('');
  const [editAudioData, setEditAudioData] = useState('');
  const [editAudioDurationMs, setEditAudioDurationMs] = useState(0);
  const [editCapsuleDate, setEditCapsuleDate] = useState('');
  const [editStamp, setEditStamp] = useState('');
  const [editPreparingImg, setEditPreparingImg] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editFmt, setEditFmt] = useState({ bold: false, italic: false, underline: false });
  const [editColor, setEditColor] = useState<string | null>(null);
  const [editWheelOpen, setEditWheelOpen] = useState(false);

  const createEditorRef = useRef<HTMLDivElement | null>(null);
  const createFileRef = useRef<HTMLInputElement | null>(null);
  const createSelRef = useRef<Range | null>(null);
  const createToolbarRef = useRef<HTMLDivElement | null>(null);
  const editEditorRef = useRef<HTMLDivElement | null>(null);
  const editFileRef = useRef<HTMLInputElement | null>(null);
  const editSelRef = useRef<Range | null>(null);
  const editToolbarRef = useRef<HTMLDivElement | null>(null);

  const notes = useMemo(() => {
    return snapshot.cornerNotes
      .filter((item) => item.corner === corner)
      .map((item) => ({
        ...item,
        stamp: normalizeStamp(item.stamp),
        imageData: NOTE_IMAGE_RE.test(item.imageData) ? item.imageData : '',
        audioData: AUDIO_DATA_RE.test(item.audioData) ? item.audioData : '',
      }))
      .sort((a, b) =>
        a.pinned === b.pinned ? b.createdAtMs - a.createdAtMs : a.pinned ? -1 : 1,
      );
  }, [snapshot.cornerNotes, corner]);

  const comments = useMemo(() => {
    return snapshot.noteComments
      .filter((c) => c.corner === corner)
      .sort((a, b) => a.createdAtMs - b.createdAtMs);
  }, [snapshot.noteComments, corner]);

  useEffect(() => {
    setTitle('');
    setHasBody(false);
    setImageData('');
    setAudioData('');
    setAudioDurationMs(0);
    setCapsuleDate('');
    setStamp('');
    setFormError(null);
    setWheelOpen(false);
    setActiveColor(null);
    setLightboxImage(null);
    setEditingNoteId(null);
    setEditCapsuleDate('');
    setEditStamp('');
    setEditWheelOpen(false);
    setEditError(null);
    setFilterTab('all');
    setSearchTerm('');
    setMonthFilter('all');
    createSelRef.current = null;
    editSelRef.current = null;
    if (createEditorRef.current) createEditorRef.current.innerHTML = '';
  }, [corner]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!lightboxImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxImage]);

  const saveSelection = useCallback((mode: 'create' | 'edit') => {
    const el = mode === 'create' ? createEditorRef.current : editEditorRef.current;
    const ref = mode === 'create' ? createSelRef : editSelRef;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !el) return;
    const range = sel.getRangeAt(0);
    if (el.contains(range.commonAncestorContainer)) {
      ref.current = range.cloneRange();
    }
  }, []);

  const restoreSelection = useCallback((mode: 'create' | 'edit') => {
    const el = mode === 'create' ? createEditorRef.current : editEditorRef.current;
    const ref = mode === 'create' ? createSelRef : editSelRef;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (sel && ref.current && el.contains(ref.current.commonAncestorContainer)) {
      sel.removeAllRanges();
      sel.addRange(ref.current);
    }
  }, []);

  const syncFormatState = useCallback(
    (mode: 'create' | 'edit') => {
      saveSelection(mode);
      try {
        const next = {
          bold: document.queryCommandState('bold'),
          italic: document.queryCommandState('italic'),
          underline: document.queryCommandState('underline'),
        };
        const col = normalizeCssColor(document.queryCommandValue('foreColor'));
        if (mode === 'create') {
          setFmt(next);
          if (col) setActiveColor(col);
        } else {
          setEditFmt(next);
          if (col) setEditColor(col);
        }
      } catch {
        // ignore
      }
    },
    [saveSelection],
  );

  useEffect(() => {
    const onSel = () => {
      if (createEditorRef.current && document.activeElement === createEditorRef.current) {
        syncFormatState('create');
      } else if (editEditorRef.current && document.activeElement === editEditorRef.current) {
        syncFormatState('edit');
      }
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, [syncFormatState]);

  useEffect(() => {
    if (!wheelOpen && !editWheelOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (wheelOpen && createToolbarRef.current && !createToolbarRef.current.contains(target)) {
        setWheelOpen(false);
      }
      if (editWheelOpen && editToolbarRef.current && !editToolbarRef.current.contains(target)) {
        setEditWheelOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [wheelOpen, editWheelOpen]);

  const applyCommand = (cmd: 'bold' | 'italic' | 'underline', mode: 'create' | 'edit' = 'create') => {
    restoreSelection(mode);
    document.execCommand(cmd, false);
    syncFormatState(mode);
  };

  const applyColor = (hex: string, mode: 'create' | 'edit' = 'create') => {
    restoreSelection(mode);
    try {
      document.execCommand('styleWithCSS', false, 'true');
    } catch {
      // ignore
    }
    document.execCommand('foreColor', false, hex);
    const hasText =
      ((mode === 'create' ? createEditorRef.current : editEditorRef.current)?.textContent?.trim() ?? '').length >
      0;
    if (mode === 'create') {
      setActiveColor(hex);
      setHasBody(hasText);
    } else {
      setEditColor(hex);
      setEditHasBody(hasText);
    }
    saveSelection(mode);
  };

  const resetColor = (mode: 'create' | 'edit' = 'create') => {
    const fallback = isKamal ? '#3d2331' : '#223254';
    restoreSelection(mode);
    try {
      document.execCommand('styleWithCSS', false, 'true');
    } catch {
      // ignore
    }
    document.execCommand('foreColor', false, fallback);
    if (mode === 'create') setActiveColor(null);
    else setEditColor(null);
    saveSelection(mode);
  };

  const handleEditorInput = (mode: 'create' | 'edit' = 'create') => {
    const hasText =
      ((mode === 'create' ? createEditorRef.current : editEditorRef.current)?.textContent?.trim() ?? '').length >
      0;
    if (mode === 'create') setHasBody(hasText);
    else setEditHasBody(hasText);
    syncFormatState(mode);
  };

  const handlePickImage = async (e: ChangeEvent<HTMLInputElement>, mode: 'create' | 'edit' = 'create') => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      if (mode === 'create') setFormError('Please select a valid image file.');
      else setEditError('Please select a valid image file.');
      return;
    }
    if (mode === 'create') {
      setFormError(null);
      setPreparingImage(true);
    } else {
      setEditError(null);
      setEditPreparingImg(true);
    }
    try {
      const processed = await prepareNoteImage(file);
      if (mode === 'create') setImageData(processed);
      else setEditImageData(processed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not prepare this image for sharing.';
      if (mode === 'create') setFormError(msg);
      else setEditError(msg);
    } finally {
      if (mode === 'create') setPreparingImage(false);
      else setEditPreparingImg(false);
    }
  };

  const handleCreateNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!createEditorRef.current || savingNote || preparingImage) return;
    const segments = serializeEditableSegments(createEditorRef.current);
    const body = segments
      .map((s) => (s.br ? '\n' : s.text))
      .join('')
      .trim()
      .slice(0, MAX_BODY_LEN);
    if (!body && !imageData && !audioData) return;

    setSavingNote(true);
    setFormError(null);
    const id = createNoteId();
    const cleanTitle = title.trim().slice(0, MAX_TITLE_LEN);
    const unlockAtMs = parseDateInputValue(capsuleDate);

    try {
      await cornersStoreActions.createNote({
        id,
        corner,
        authorUid,
        authorName: partner,
        title: cleanTitle,
        body,
        segments: body ? segments : [],
        imageData: NOTE_IMAGE_RE.test(imageData) ? imageData : '',
        audioData: AUDIO_DATA_RE.test(audioData) ? audioData : '',
        audioDurationMs: audioData ? Math.max(0, Math.min(120000, Math.round(audioDurationMs))) : 0,
        unlockAtMs,
        stamp: normalizeStamp(stamp),
        pinned: false,
        reactions: { star: [], heart: [], moon: [] },
        visibility: 'shared',
        createdAtMs: Date.now(),
      });
      setTitle('');
      setHasBody(false);
      setImageData('');
      setAudioData('');
      setAudioDurationMs(0);
      setCapsuleDate('');
      setStamp('');
      setFmt({ bold: false, italic: false, underline: false });
      setActiveColor(null);
      setWheelOpen(false);
      createSelRef.current = null;
      createEditorRef.current.innerHTML = '';
    } catch {
      setFormError('Could not save this note right now. Please try again.');
    } finally {
      setSavingNote(false);
    }
  };

  const beginEditNote = (note: CornerNote) => {
    setEditingNoteId(note.id);
    setEditTitle(note.title);
    setEditImageData(note.imageData);
    setEditAudioData(note.audioData);
    setEditAudioDurationMs(note.audioDurationMs);
    setEditCapsuleDate(note.unlockAtMs > 0 ? toDateInputValue(note.unlockAtMs) : '');
    setEditStamp(note.stamp);
    setEditError(null);
    setEditWheelOpen(false);
    setEditFmt({ bold: false, italic: false, underline: false });
    setEditColor(null);
    editSelRef.current = null;
    setEditHasBody(Boolean(note.body.trim()));

    requestAnimationFrame(() => {
      if (editEditorRef.current) {
        hydrateEditableContent(editEditorRef.current, note.segments, note.body);
        const text = editEditorRef.current.textContent?.trim() ?? '';
        setEditHasBody(text.length > 0);
      }
    });
  };

  const cancelEditNote = () => {
    setEditingNoteId(null);
    setEditCapsuleDate('');
    setEditStamp('');
    setEditWheelOpen(false);
    setEditError(null);
    editSelRef.current = null;
  };

  const handleSaveEditNote = async (e: FormEvent, noteId: string) => {
    e.preventDefault();
    if (!editEditorRef.current || savingEdit || editPreparingImg) return;
    const segments = serializeEditableSegments(editEditorRef.current);
    const body = segments
      .map((s) => (s.br ? '\n' : s.text))
      .join('')
      .trim()
      .slice(0, MAX_BODY_LEN);
    if (!body && !editImageData && !editAudioData) {
      setEditError('Please include a message, photo, or voice note.');
      return;
    }
    setSavingEdit(true);
    setEditError(null);
    const cleanTitle = editTitle.trim().slice(0, MAX_TITLE_LEN);
    const unlockAtMs = parseDateInputValue(editCapsuleDate);
    try {
      await cornersStoreActions.updateNote(noteId, {
        title: cleanTitle,
        body,
        segments: body ? segments : [],
        imageData: NOTE_IMAGE_RE.test(editImageData) ? editImageData : '',
        audioData: AUDIO_DATA_RE.test(editAudioData) ? editAudioData : '',
        audioDurationMs: editAudioData
          ? Math.max(0, Math.min(120000, Math.round(editAudioDurationMs)))
          : 0,
        unlockAtMs,
        stamp: normalizeStamp(editStamp),
      });
      setEditingNoteId(null);
      setEditWheelOpen(false);
      editSelRef.current = null;
    } catch {
      setEditError('Could not save changes right now. Please try again.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTogglePin = async (note: CornerNote) => {
    setListError(null);
    try {
      await cornersStoreActions.updateNote(note.id, { pinned: !note.pinned });
    } catch {
      setListError('Could not update pin right now.');
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    setListError(null);
    try {
      await cornersStoreActions.deleteNote(noteId);
      if (editingNoteId === noteId) cancelEditNote();
    } catch {
      setListError('Could not delete note right now.');
    }
  };

  const commentsByNote = useMemo(() => {
    const map = new Map<string, NoteComment[]>();
    for (const c of comments) {
      const arr = map.get(c.noteId);
      if (arr) arr.push(c);
      else map.set(c.noteId, [c]);
    }
    return map;
  }, [comments]);

  const monthOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of notes) {
      const key = toMonthKey(note.createdAtMs || nowMs);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([key, count]) => ({ key, label: formatMonthLabel(key), count }));
  }, [notes, nowMs]);

  const canSubmit = (hasBody || Boolean(imageData) || Boolean(audioData)) && !savingNote && !preparingImage;
  const searchQuery = searchTerm.trim().toLowerCase();

  const filteredNotes = notes.filter((note) => {
    const locked = note.unlockAtMs > 0 && nowMs < note.unlockAtMs;
    if (filterTab === 'pinned' && !note.pinned) return false;
    if (filterTab === 'photos' && (locked || !note.imageData)) return false;
    if (filterTab === 'voice' && (locked || !note.audioData)) return false;
    if (filterTab === 'capsules' && note.unlockAtMs <= 0) return false;
    if (monthFilter !== 'all' && toMonthKey(note.createdAtMs || nowMs) !== monthFilter) return false;
    if (searchQuery) {
      if (locked) return note.authorName.toLowerCase().includes(searchQuery);
      const noteComments = commentsByNote.get(note.id) ?? [];
      const matchesNote =
        note.title.toLowerCase().includes(searchQuery) ||
        note.body.toLowerCase().includes(searchQuery) ||
        note.authorName.toLowerCase().includes(searchQuery);
      const matchesComment = noteComments.some(
        (c) =>
          c.body.toLowerCase().includes(searchQuery) ||
          c.authorName.toLowerCase().includes(searchQuery),
      );
      if (!matchesNote && !matchesComment) return false;
    }
    return true;
  });

  const minCapsuleDate = toDateInputValue(nowMs + 86400000);

  const theme = isKamal
    ? {
        cardClass: 'silver-glitter-card bg-[#fff5f9]/88 dark:bg-[#24101c]/88',
        shimmerText: 'silver-shimmer-text',
        headingColor: 'text-[#2c1421] dark:text-[#fcebf3]',
        bodyColor: 'text-[#3d2331] dark:text-[#f3d7e4]',
        mutedColor: 'text-[#6b4457] dark:text-[#d1a7bc]',
        dividerClass: 'silver-divider',
        inputClass:
          'border-[#94a3b8]/45 bg-white/85 text-[#2c1421] placeholder:text-[#6b4457]/60 focus:border-[#64748b] focus-visible:ring-[#94a3b8] dark:border-[#cbd5e1]/35 dark:bg-[#170a12]/80 dark:text-[#fcebf3] dark:placeholder:text-[#d1a7bc]/55 dark:focus:border-[#e2e8f0]',
        toolBtnIdle:
          'border border-[#94a3b8]/45 bg-white/80 text-[#334155] hover:bg-[#f1f5f9] dark:border-[#cbd5e1]/35 dark:bg-[#1b0d15]/85 dark:text-[#e2e8f0] dark:hover:bg-[#311726]',
        toolBtnActive:
          'border border-[#475569] bg-[#e2e8f0] text-[#1e293b] shadow-inner dark:border-[#f8fafc] dark:bg-[#475569] dark:text-white',
        saveBtn:
          'border border-[#64748b]/60 bg-gradient-to-r from-[#f8fafc] via-[#e2e8f0] to-[#f1f5f9] text-[#1e293b] hover:from-[#f1f5f9] hover:to-[#cbd5e1] dark:border-[#e2e8f0]/55 dark:from-[#334155] dark:via-[#475569] dark:to-[#334155] dark:text-[#f8fafc] dark:hover:from-[#475569] dark:hover:to-[#64748b]',
        ringColor: 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#e2e8f0]',
        deleteHover: 'hover:bg-white/70 dark:hover:bg-white/10',
        imgBorder: 'border-[#94a3b8]/45 bg-white/65 dark:border-[#cbd5e1]/35 dark:bg-[#170a12]/65',
        filterTrack: 'border-[#cbd5e1]/50 bg-white/55 dark:border-[#cbd5e1]/20 dark:bg-[#1a0a14]/65',
        filterActive: 'bg-white text-[#2c1421] shadow-xs dark:bg-[#3b1c2f] dark:text-[#fcebf3]',
        filterIdle: 'text-[#6b4457] hover:text-[#2c1421] dark:text-[#d1a7bc] dark:hover:text-[#fcebf3]',
      }
    : {
        cardClass: 'gold-glitter-card bg-[#f3f9ff]/88 dark:bg-[#0d1933]/88',
        shimmerText: 'gold-shimmer-text',
        headingColor: 'text-[#131f38] dark:text-[#f8f1dc]',
        bodyColor: 'text-[#223254] dark:text-[#dde6f7]',
        mutedColor: 'text-[#42567a] dark:text-[#b2c2e0]',
        dividerClass: 'gold-divider',
        inputClass:
          'border-[#c6a154]/45 bg-white/85 text-[#131f38] placeholder:text-[#42567a]/60 focus:border-[#8a641c] focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/35 dark:bg-[#071022]/85 dark:text-[#f8f1dc] dark:placeholder:text-[#b2c2e0]/55 dark:focus:border-[#f5df9c]',
        toolBtnIdle:
          'border border-[#c6a154]/45 bg-white/80 text-[#6e4e12] hover:bg-[#fef9e7] dark:border-[#f5df9c]/35 dark:bg-[#081226]/85 dark:text-[#f5df9c] dark:hover:bg-[#132547]',
        toolBtnActive:
          'border border-[#8a641c] bg-[#f4dc96]/65 text-[#4c3508] shadow-inner dark:border-[#fff3cf] dark:bg-[#c6a154]/35 dark:text-[#fff7dc]',
        saveBtn:
          'border border-[#b6892b]/65 bg-gradient-to-r from-[#fff7dc] via-[#f4dc96] to-[#fef3c7] text-[#4c3508] hover:from-[#f4dc96] hover:to-[#ebd081] dark:border-[#f5df9c]/55 dark:from-[#8a641c] dark:via-[#b6892b] dark:to-[#8a641c] dark:text-[#fff7dc] dark:hover:from-[#9f7422] dark:hover:to-[#c6a154]',
        ringColor: 'focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#f5df9c]',
        deleteHover: 'hover:bg-white/70 dark:hover:bg-white/10',
        imgBorder: 'border-[#c6a154]/45 bg-white/65 dark:border-[#f5df9c]/35 dark:bg-[#071022]/65',
        filterTrack: 'border-[#c6a154]/35 bg-white/55 dark:border-[#f5df9c]/20 dark:bg-[#081226]/65',
        filterActive: 'bg-white text-[#131f38] shadow-xs dark:bg-[#19305c] dark:text-[#f8f1dc]',
        filterIdle: 'text-[#42567a] hover:text-[#131f38] dark:text-[#b2c2e0] dark:hover:text-[#f8f1dc]',
      };

  return (
    <section aria-labelledby={`${corner}-notes-heading`} className="relative z-[2] mt-8 w-full max-w-5xl">
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        <div className="lg:sticky lg:top-6 lg:col-span-5">
          <div className={`relative rounded-[1.75rem] p-6 backdrop-blur-md sm:p-7 ${theme.cardClass}`}>
            <div className="relative z-[1]">
              <form onSubmit={handleCreateNote}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span aria-hidden="true" className={`${theme.shimmerText} text-xs leading-none`}>
                        ✦
                      </span>
                      <h2
                        id={`${corner}-notes-heading`}
                        className={`font-display text-3xl font-medium tracking-tight ${theme.headingColor}`}
                      >
                        Leave a note
                      </h2>
                    </div>
                    <div className={`mt-1 flex flex-wrap items-center gap-1.5 text-xs ${theme.mutedColor}`}>
                      <span>Writing as</span>
                      <div className="inline-flex items-center gap-1" role="group" aria-label="Select note author">
                        {(['Kamal', 'Emanuel'] as const).map((name) => {
                          const active = partner === name;
                          return (
                            <button
                              key={name}
                              type="button"
                              onClick={() => setPartner(name)}
                              aria-pressed={active}
                              className={`cursor-pointer rounded-md px-2 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                                active ? theme.toolBtnActive : theme.toolBtnIdle
                              }`}
                            >
                              {name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                      <div
                        ref={createToolbarRef}
                        role="toolbar"
                        aria-label="Note formatting and image tools"
                        className="relative flex items-center gap-1.5"
                      >
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            applyCommand('bold');
                          }}
                          aria-label="Bold"
                          aria-pressed={fmt.bold}
                          className={`h-8 w-8 cursor-pointer rounded-lg text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                            fmt.bold ? theme.toolBtnActive : theme.toolBtnIdle
                          }`}
                        >
                          B
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            applyCommand('italic');
                          }}
                          aria-label="Italic"
                          aria-pressed={fmt.italic}
                          className={`h-8 w-8 cursor-pointer rounded-lg text-sm italic transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                            fmt.italic ? theme.toolBtnActive : theme.toolBtnIdle
                          }`}
                        >
                          I
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            applyCommand('underline');
                          }}
                          aria-label="Underline"
                          aria-pressed={fmt.underline}
                          className={`h-8 w-8 cursor-pointer rounded-lg text-sm underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                            fmt.underline ? theme.toolBtnActive : theme.toolBtnIdle
                          }`}
                        >
                          U
                        </button>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            saveSelection('create');
                            setWheelOpen((prev) => !prev);
                          }}
                          aria-label="Open color wheel"
                          aria-expanded={wheelOpen}
                          className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                            wheelOpen ? theme.toolBtnActive : theme.toolBtnIdle
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="relative flex h-4 w-4 items-center justify-center rounded-full"
                            style={{
                              background:
                                'conic-gradient(#f43f5e, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ec4899, #f43f5e)',
                            }}
                          >
                            <span
                              className="h-2 w-2 rounded-full border border-white"
                              style={{ backgroundColor: activeColor || '#ffffff' }}
                            />
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => createFileRef.current?.click()}
                          aria-label="Attach image"
                          disabled={preparingImage}
                          className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                            imageData ? theme.toolBtnActive : theme.toolBtnIdle
                          }`}
                        >
                          <ImagePlus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <input
                          ref={createFileRef}
                          type="file"
                          accept="image/*"
                          onChange={(e) => void handlePickImage(e, 'create')}
                          className="hidden"
                        />
                        {wheelOpen && (
                          <ColorWheelPicker
                            currentColor={activeColor}
                            onSelectColor={(hex) => applyColor(hex, 'create')}
                            onResetColor={() => resetColor('create')}
                            onClose={() => setWheelOpen(false)}
                            isKamal={isKamal}
                          />
                        )}
                      </div>
                    </div>

                    <div aria-hidden="true" className={`my-4 h-px ${theme.dividerClass}`} />

                    <input
                      type="text"
                      maxLength={MAX_TITLE_LEN}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Title (optional)"
                      aria-label="Note title"
                      className={`w-full rounded-xl border px-4 py-2.5 text-base outline-none focus-visible:ring-2 ${theme.inputClass}`}
                    />

                    <div className="relative mt-3">
                      {!hasBody && (
                        <span
                          aria-hidden="true"
                          className={`pointer-events-none absolute left-4 top-3 text-base italic opacity-55 ${theme.mutedColor}`}
                        >
                          Write a note...
                        </span>
                      )}
                      <div
                        ref={createEditorRef}
                        contentEditable
                        suppressContentEditableWarning
                        role="textbox"
                        aria-multiline="true"
                        aria-label="Note content"
                        onInput={() => handleEditorInput('create')}
                        onKeyUp={() => syncFormatState('create')}
                        onMouseUp={() => syncFormatState('create')}
                        onBlur={() => saveSelection('create')}
                        className={`min-h-[150px] w-full rounded-xl border px-4 py-3 text-base leading-relaxed outline-none focus-visible:ring-2 ${theme.inputClass}`}
                      />
                    </div>

                    {preparingImage && (
                      <p className={`mt-3 text-xs italic ${theme.mutedColor}`}>Preparing image...</p>
                    )}

                    {imageData && (
                      <div className={`relative mt-3 overflow-hidden rounded-xl border p-2 ${theme.imgBorder}`}>
                        <img
                          src={imageData}
                          alt="Attached preview"
                          referrerPolicy="no-referrer"
                          className="max-h-60 w-full rounded-lg object-contain"
                        />
                        <button
                          type="button"
                          onClick={() => setImageData('')}
                          aria-label="Remove attached image"
                          className="absolute right-3 top-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    <VoiceNoteRecorder
                      audioData={audioData}
                      audioDurationMs={audioDurationMs}
                      onChange={(aud, dur) => {
                        setAudioData(aud);
                        setAudioDurationMs(dur);
                      }}
                      isKamal={isKamal}
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#94a3b8]/25 bg-white/45 px-3 py-2 dark:border-[#cbd5e1]/20 dark:bg-black/15">
                      <label
                        htmlFor={`${corner}-create-capsule-date`}
                        className={`inline-flex items-center gap-1.5 text-xs ${theme.mutedColor}`}
                      >
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Seal as time capsule until</span>
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          id={`${corner}-create-capsule-date`}
                          type="date"
                          min={minCapsuleDate}
                          value={capsuleDate}
                          onChange={(e) => setCapsuleDate(e.target.value)}
                          className={`rounded-lg border px-2.5 py-1 text-xs outline-none focus-visible:ring-2 ${theme.inputClass}`}
                        />
                        {capsuleDate && (
                          <button
                            type="button"
                            onClick={() => setCapsuleDate('')}
                            aria-label="Clear time capsule date"
                            className={`cursor-pointer rounded-md p-1 transition-colors ${theme.deleteHover} ${theme.mutedColor}`}
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <TulipStampPicker selected={stamp} onChange={setStamp} isKamal={isKamal} />

                    {formError && (
                      <p className="mt-3 text-sm text-[#b91c1c] dark:text-[#fca5a5]">{formError}</p>
                    )}

                    <div className="mt-4 flex justify-end">
                      <button
                        type="submit"
                        disabled={!canSubmit}
                        className={`cursor-pointer rounded-xl px-5 py-2 text-sm font-semibold shadow-sm transition-opacity disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${theme.saveBtn}`}
                      >
                        {savingNote ? 'Saving...' : 'Save note'}
                      </button>
                    </div>
                  </form>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {loadingNotes ? (
            <div className={`relative rounded-[1.75rem] p-10 text-center backdrop-blur-md ${theme.cardClass}`}>
              <p className={`text-sm italic ${theme.mutedColor}`}>Loading saved notes...</p>
            </div>
          ) : notes.length === 0 ? (
            <div
              className={`relative rounded-[1.75rem] p-10 text-center backdrop-blur-md sm:p-14 ${theme.cardClass}`}
            >
              <span aria-hidden="true" className={`${theme.shimmerText} inline-block text-lg leading-none`}>
                ✦
              </span>
              <div aria-hidden="true" className={`mx-auto my-4 h-px w-20 ${theme.dividerClass}`} />
              <p className={`font-display text-2xl font-medium tracking-tight ${theme.headingColor}`}>
                No notes yet
              </p>
              <p className={`mt-2 text-sm ${theme.mutedColor}`}>
                Letters, voice notes, and shared photos saved here stay permanently in this corner.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {listError && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#fda4af]/60 bg-[#fff1f2]/85 px-4 py-2.5 text-xs text-[#9f1239] dark:border-[#fda4af]/35 dark:bg-[#3f1422]/75 dark:text-[#fecdd3]">
                  <span>{listError}</span>
                  <button
                    type="button"
                    onClick={() => setListError(null)}
                    aria-label="Dismiss message"
                    className="cursor-pointer rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-3 px-1">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="relative min-w-[200px] flex-1">
                    <Search
                      className={`pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${theme.mutedColor}`}
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Search notes, titles, or comments…"
                      aria-label="Search notes and comments"
                      className={`w-full rounded-xl border py-2 pl-8 pr-8 text-xs outline-none focus-visible:ring-2 ${theme.inputClass}`}
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => setSearchTerm('')}
                        aria-label="Clear search"
                        className={`absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-0.5 ${theme.mutedColor}`}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div className="relative flex items-center shrink-0">
                    <Calendar
                      className={`pointer-events-none absolute left-2.5 h-3.5 w-3.5 ${theme.mutedColor}`}
                      aria-hidden="true"
                    />
                    <select
                      value={monthFilter}
                      onChange={(e) => setMonthFilter(e.target.value)}
                      aria-label="Jump to month"
                      className={`cursor-pointer rounded-xl border py-2 pl-8 pr-3 text-xs outline-none focus-visible:ring-2 ${theme.inputClass}`}
                    >
                      <option value="all">All dates</option>
                      {monthOptions.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.label} ({opt.count})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className={`text-xs ${theme.mutedColor}`}>
                    <span className="tabular-nums">{filteredNotes.length}</span>{' '}
                    {filteredNotes.length === 1 ? 'memory' : 'memories'}
                  </p>
                  <div
                    role="tablist"
                    aria-label="Filter notes"
                    className={`inline-flex flex-wrap items-center gap-1 rounded-xl border p-1 backdrop-blur-sm ${theme.filterTrack}`}
                  >
                    {(
                      [
                        { id: 'all', label: 'All' },
                        { id: 'pinned', label: 'Pinned' },
                        { id: 'photos', label: 'Photos' },
                        { id: 'voice', label: 'Voice' },
                        { id: 'capsules', label: 'Capsules' },
                      ] as const
                    ).map((tab) => {
                      const active = filterTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setFilterTab(tab.id)}
                          className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                            active ? theme.filterActive : theme.filterIdle
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {filteredNotes.length === 0 ? (
                <div className={`rounded-[1.75rem] p-10 text-center backdrop-blur-md ${theme.cardClass}`}>
                  <p className={`font-display text-xl font-medium ${theme.headingColor}`}>
                    Nothing here yet
                  </p>
                  <p className={`mt-1.5 text-sm ${theme.mutedColor}`}>
                    No notes match your search or date filter.
                  </p>
                  {(searchTerm || monthFilter !== 'all' || filterTab !== 'all') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('');
                        setMonthFilter('all');
                        setFilterTab('all');
                      }}
                      className={`mt-3 cursor-pointer text-xs underline underline-offset-4 hover:opacity-80 ${theme.mutedColor}`}
                    >
                      Reset filters
                    </button>
                  )}
                </div>
              ) : (
                filteredNotes.map((note) => {
                  const isEditing = editingNoteId === note.id;
                  const locked = note.unlockAtMs > 0 && nowMs < note.unlockAtMs;
                  const canSaveEdit =
                    (editHasBody || Boolean(editImageData) || Boolean(editAudioData)) &&
                    !savingEdit &&
                    !editPreparingImg;
                  const pinCls = isKamal
                    ? 'text-[#475569] dark:text-[#f8fafc] drop-shadow-[0_0_6px_rgba(226,232,240,0.85)]'
                    : 'text-[#b6892b] dark:text-[#f5df9c] drop-shadow-[0_0_6px_rgba(243,213,134,0.8)]';

                  return (
                    <article
                      key={note.id}
                      className={`relative rounded-[1.65rem] p-6 backdrop-blur-md transition-shadow duration-200 sm:p-7 ${theme.cardClass}`}
                    >
                      <div className="relative z-[1]">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            {!isEditing && !locked && note.unlockAtMs > 0 && (
                              <WaxSealArt variant="opened" isKamal={isKamal} className="mt-0.5 shrink-0" />
                            )}
                            <div>
                              <div className="flex items-center gap-2">
                                <span aria-hidden="true" className={`${theme.shimmerText} text-[11px] leading-none`}>
                                  ✦
                                </span>
                                <p className={`text-xs ${theme.mutedColor}`}>
                                  {note.authorName} · {formatNoteTimestamp(note.createdAtMs)}
                                  {note.pinned && <span className="italic"> · Pinned</span>}
                                  {note.unlockAtMs > 0 && !locked && (
                                    <span className="italic">
                                      {' '}
                                      · Capsule opened {formatLongDate(note.unlockAtMs)}
                                    </span>
                                  )}
                                </p>
                              </div>
                              {!isEditing && !locked && note.title && (
                                <h3
                                  className={`font-display mt-2 text-3xl font-medium tracking-tight ${theme.headingColor}`}
                                >
                                  {note.title}
                                </h3>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleTogglePin(note)}
                              aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                              aria-pressed={note.pinned}
                              className={`cursor-pointer rounded-lg p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.deleteHover} ${theme.ringColor} ${
                                note.pinned ? pinCls : theme.mutedColor
                              }`}
                            >
                              <Pin
                                className={`h-4 w-4 ${note.pinned ? 'fill-current' : ''}`}
                                aria-hidden="true"
                              />
                            </button>
                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => beginEditNote(note)}
                                aria-label="Edit note"
                                className={`cursor-pointer rounded-lg p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.deleteHover} ${theme.ringColor} ${theme.mutedColor}`}
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => void handleDeleteNote(note.id)}
                              aria-label="Delete note"
                              className={`cursor-pointer rounded-lg p-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.deleteHover} ${theme.ringColor} ${theme.mutedColor}`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <form onSubmit={(e) => void handleSaveEditNote(e, note.id)} className="mt-4">
                            <div
                              ref={editToolbarRef}
                              role="toolbar"
                              aria-label="Edit note formatting and image tools"
                              className="relative mb-3 flex flex-wrap items-center gap-1.5"
                            >
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  applyCommand('bold', 'edit');
                                }}
                                aria-label="Bold"
                                aria-pressed={editFmt.bold}
                                className={`h-8 w-8 cursor-pointer rounded-lg text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                                  editFmt.bold ? theme.toolBtnActive : theme.toolBtnIdle
                                }`}
                              >
                                B
                              </button>
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  applyCommand('italic', 'edit');
                                }}
                                aria-label="Italic"
                                aria-pressed={editFmt.italic}
                                className={`h-8 w-8 cursor-pointer rounded-lg text-sm italic transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                                  editFmt.italic ? theme.toolBtnActive : theme.toolBtnIdle
                                }`}
                              >
                                I
                              </button>
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  applyCommand('underline', 'edit');
                                }}
                                aria-label="Underline"
                                aria-pressed={editFmt.underline}
                                className={`h-8 w-8 cursor-pointer rounded-lg text-sm underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                                  editFmt.underline ? theme.toolBtnActive : theme.toolBtnIdle
                                }`}
                              >
                                U
                              </button>
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  saveSelection('edit');
                                  setEditWheelOpen((prev) => !prev);
                                }}
                                aria-label="Open color wheel"
                                aria-expanded={editWheelOpen}
                                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                                  editWheelOpen ? theme.toolBtnActive : theme.toolBtnIdle
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="relative flex h-4 w-4 items-center justify-center rounded-full"
                                  style={{
                                    background:
                                      'conic-gradient(#f43f5e, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ec4899, #f43f5e)',
                                  }}
                                >
                                  <span
                                    className="h-2 w-2 rounded-full border border-white"
                                    style={{ backgroundColor: editColor || '#ffffff' }}
                                  />
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() => editFileRef.current?.click()}
                                aria-label="Attach or replace image"
                                disabled={editPreparingImg}
                                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${
                                  editImageData ? theme.toolBtnActive : theme.toolBtnIdle
                                }`}
                              >
                                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <input
                                ref={editFileRef}
                                type="file"
                                accept="image/*"
                                onChange={(e) => void handlePickImage(e, 'edit')}
                                className="hidden"
                              />
                              {editWheelOpen && (
                                <ColorWheelPicker
                                  currentColor={editColor}
                                  onSelectColor={(hex) => applyColor(hex, 'edit')}
                                  onResetColor={() => resetColor('edit')}
                                  onClose={() => setEditWheelOpen(false)}
                                  isKamal={isKamal}
                                />
                              )}
                            </div>

                            <input
                              type="text"
                              maxLength={MAX_TITLE_LEN}
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              placeholder="Title (optional)"
                              aria-label="Edit note title"
                              className={`w-full rounded-xl border px-4 py-2.5 text-base outline-none focus-visible:ring-2 ${theme.inputClass}`}
                            />

                            <div className="relative mt-3">
                              {!editHasBody && (
                                <span
                                  aria-hidden="true"
                                  className={`pointer-events-none absolute left-4 top-3 text-base italic opacity-55 ${theme.mutedColor}`}
                                >
                                  Write a note...
                                </span>
                              )}
                              <div
                                ref={editEditorRef}
                                contentEditable
                                suppressContentEditableWarning
                                role="textbox"
                                aria-multiline="true"
                                aria-label="Edit note content"
                                onInput={() => handleEditorInput('edit')}
                                onKeyUp={() => syncFormatState('edit')}
                                onMouseUp={() => syncFormatState('edit')}
                                onBlur={() => saveSelection('edit')}
                                className={`min-h-[120px] w-full rounded-xl border px-4 py-3 text-base leading-relaxed outline-none focus-visible:ring-2 ${theme.inputClass}`}
                              />
                            </div>

                            {editPreparingImg && (
                              <p className={`mt-2.5 text-xs italic ${theme.mutedColor}`}>
                                Preparing image...
                              </p>
                            )}

                            {editImageData && (
                              <div className={`relative mt-3 overflow-hidden rounded-xl border p-2 ${theme.imgBorder}`}>
                                <img
                                  src={editImageData}
                                  alt="Attached preview"
                                  referrerPolicy="no-referrer"
                                  className="max-h-56 w-full rounded-lg object-contain"
                                />
                                <button
                                  type="button"
                                  onClick={() => setEditImageData('')}
                                  aria-label="Remove attached image"
                                  className="absolute right-3 top-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}

                            <VoiceNoteRecorder
                              audioData={editAudioData}
                              audioDurationMs={editAudioDurationMs}
                              onChange={(aud, dur) => {
                                setEditAudioData(aud);
                                setEditAudioDurationMs(dur);
                              }}
                              isKamal={isKamal}
                            />

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#94a3b8]/25 bg-white/45 px-3 py-2 dark:border-[#cbd5e1]/20 dark:bg-black/15">
                              <label
                                htmlFor={`${corner}-edit-capsule-date`}
                                className={`inline-flex items-center gap-1.5 text-xs ${theme.mutedColor}`}
                              >
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Seal as time capsule until</span>
                              </label>
                              <div className="flex items-center gap-1.5">
                                <input
                                  id={`${corner}-edit-capsule-date`}
                                  type="date"
                                  min={minCapsuleDate}
                                  value={editCapsuleDate}
                                  onChange={(e) => setEditCapsuleDate(e.target.value)}
                                  className={`rounded-lg border px-2.5 py-1 text-xs outline-none focus-visible:ring-2 ${theme.inputClass}`}
                                />
                                {editCapsuleDate && (
                                  <button
                                    type="button"
                                    onClick={() => setEditCapsuleDate('')}
                                    aria-label="Clear time capsule date"
                                    className={`cursor-pointer rounded-md p-1 transition-colors ${theme.deleteHover} ${theme.mutedColor}`}
                                  >
                                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </div>

                            <TulipStampPicker selected={editStamp} onChange={setEditStamp} isKamal={isKamal} />

                            {editError && (
                              <p className="mt-2.5 text-sm text-[#b91c1c] dark:text-[#fca5a5]">{editError}</p>
                            )}

                            <div className="mt-3.5 flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={cancelEditNote}
                                className={`cursor-pointer rounded-xl px-4 py-2 text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${theme.toolBtnIdle}`}
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={!canSaveEdit}
                                className={`cursor-pointer rounded-xl px-5 py-2 text-sm font-semibold shadow-sm transition-opacity disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 ${theme.ringColor} ${theme.saveBtn}`}
                              >
                                {savingEdit ? 'Saving...' : 'Save changes'}
                              </button>
                            </div>
                          </form>
                        ) : locked ? (
                          <div
                            className={`mt-4 rounded-2xl border px-5 py-7 text-center ${
                              isKamal
                                ? 'border-[#e79cc1]/55 bg-[#fff0f7]/65 dark:border-[#cbd5e1]/25 dark:bg-[#2a1220]/55'
                                : 'border-[#8cb7f0]/55 bg-[#eef6ff]/65 dark:border-[#f5df9c]/25 dark:bg-[#0b1936]/55'
                            }`}
                          >
                            <WaxSealArt variant="sealed" isKamal={isKamal} stamp={note.stamp} />
                            <p
                              className={`font-display mt-4 text-2xl font-medium tracking-tight ${theme.headingColor}`}
                            >
                              Sealed time capsule
                            </p>
                            <p className={`mt-1 text-xs ${theme.mutedColor}`}>
                              Tucked away by {note.authorName} · Unlocks {formatLongDate(note.unlockAtMs)} ·{' '}
                              {formatCountdown(note.unlockAtMs, nowMs)}
                            </p>
                          </div>
                        ) : (
                          <>
                            {(note.segments.length > 0 || note.body) && (
                              <>
                                <div aria-hidden="true" className={`my-3.5 h-px w-20 ${theme.dividerClass}`} />
                                <p className={`whitespace-pre-wrap text-[15px] leading-relaxed ${theme.bodyColor}`}>
                                  {note.segments.length > 0
                                    ? note.segments.map((seg, idx) => {
                                        if (seg.br) return <br key={idx} />;
                                        let node: ReactNode = seg.text;
                                        if (seg.underline) {
                                          node = <span className="underline underline-offset-2">{node}</span>;
                                        }
                                        if (seg.italic) {
                                          node = <em>{node}</em>;
                                        }
                                        if (seg.bold) {
                                          node = <strong>{node}</strong>;
                                        }
                                        return (
                                          <span key={idx} style={seg.color ? { color: seg.color } : undefined}>
                                            {node}
                                          </span>
                                        );
                                      })
                                    : note.body}
                                </p>
                              </>
                            )}

                            {note.audioData && (
                              <div className="mt-4">
                                <VoiceNotePlayer
                                  audioData={note.audioData}
                                  durationMs={note.audioDurationMs}
                                  isKamal={isKamal}
                                />
                              </div>
                            )}

                            {note.imageData && !brokenImages[note.id] && (
                              <button
                                type="button"
                                onClick={() => setLightboxImage(note.imageData)}
                                aria-label="View full size photo"
                                className={`group relative mt-4 block w-full cursor-pointer overflow-hidden rounded-2xl border p-2 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 ${theme.imgBorder} ${theme.ringColor}`}
                              >
                                <img
                                  src={note.imageData}
                                  alt={note.title || 'Shared note photo'}
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setBrokenImages((prev) => ({ ...prev, [note.id]: true }))
                                  }
                                  className="max-h-[26rem] w-full rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                                />
                                <span
                                  aria-hidden="true"
                                  className="absolute bottom-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                                >
                                  <Maximize2 className="h-3.5 w-3.5" />
                                </span>
                              </button>
                            )}

                            {note.stamp && (
                              <div className="mt-4 flex justify-end">
                                <TulipStampBadge stamp={note.stamp} isKamal={isKamal} />
                              </div>
                            )}

                            <NoteReactions
                              note={note}
                              actorUid={authorUid}
                              isKamal={isKamal}
                              onError={() => setListError('Could not update reaction right now.')}
                            />

                            <NoteComments
                              noteId={note.id}
                              corner={corner}
                              comments={commentsByNote.get(note.id) ?? []}
                              partnerName={partner}
                              actorUid={authorUid}
                              isKamal={isKamal}
                              onError={() => setListError('Could not save comment right now.')}
                            />
                          </>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {lightboxImage &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Shared photo preview"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setLightboxImage(null)}
          >
            <div
              className={`relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl p-3 ${theme.cardClass}`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close photo preview"
                className="absolute right-4 top-4 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <img
                src={lightboxImage}
                alt="Full size shared note photo"
                referrerPolicy="no-referrer"
                className="max-h-[82vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
