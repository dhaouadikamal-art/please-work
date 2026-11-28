import { memo, useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { VolumeX } from 'lucide-react';
import type { ViewName } from '../types';

const BASE_SPECKS = [
  { id: 's1', left: '6%', top: '8%', size: 15, delay: '0s', duration: '3.0s', kind: 'star' },
  { id: 's2', left: '14%', top: '20%', size: 7, delay: '0.6s', duration: '2.6s', kind: 'speck' },
  { id: 's3', left: '22%', top: '9%', size: 11, delay: '1.3s', duration: '3.4s', kind: 'star' },
  { id: 's4', left: '34%', top: '15%', size: 6, delay: '0.3s', duration: '2.9s', kind: 'speck' },
  { id: 's5', left: '48%', top: '7%', size: 13, delay: '1.8s', duration: '3.3s', kind: 'star' },
  { id: 's6', left: '62%', top: '13%', size: 7, delay: '0.9s', duration: '2.7s', kind: 'speck' },
  { id: 's7', left: '74%', top: '9%', size: 15, delay: '2.0s', duration: '3.5s', kind: 'star' },
  { id: 's8', left: '86%', top: '18%', size: 8, delay: '0.4s', duration: '2.8s', kind: 'speck' },
  { id: 's9', left: '92%', top: '10%', size: 12, delay: '1.1s', duration: '3.2s', kind: 'star' },
  { id: 's10', left: '8%', top: '38%', size: 8, delay: '1.6s', duration: '3.0s', kind: 'speck' },
  { id: 's11', left: '17%', top: '52%', size: 12, delay: '0.5s', duration: '3.6s', kind: 'star' },
  { id: 's12', left: '28%', top: '74%', size: 7, delay: '1.2s', duration: '2.9s', kind: 'speck' },
  { id: 's13', left: '81%', top: '39%', size: 12, delay: '1.5s', duration: '3.2s', kind: 'star' },
  { id: 's14', left: '90%', top: '52%', size: 7, delay: '2.1s', duration: '2.8s', kind: 'speck' },
  { id: 's15', left: '7%', top: '72%', size: 13, delay: '0.8s', duration: '3.4s', kind: 'star' },
  { id: 's16', left: '15%', top: '86%', size: 7, delay: '1.3s', duration: '3.0s', kind: 'speck' },
  { id: 's17', left: '36%', top: '88%', size: 10, delay: '1.9s', duration: '3.3s', kind: 'star' },
  { id: 's18', left: '54%', top: '91%', size: 6, delay: '0.7s', duration: '2.7s', kind: 'speck' },
  { id: 's19', left: '69%', top: '85%', size: 12, delay: '0.6s', duration: '3.5s', kind: 'star' },
  { id: 's20', left: '85%', top: '74%', size: 7, delay: '1.4s', duration: '2.9s', kind: 'speck' },
  { id: 's21', left: '93%', top: '86%', size: 14, delay: '0.2s', duration: '3.3s', kind: 'star' },
] as const;

const RICH_SPECKS = [
  { id: 'f1', left: '11%', top: '30%', size: 16, delay: '0.9s', duration: '3.8s', kind: 'burst' },
  { id: 'f2', left: '88%', top: '28%', size: 16, delay: '1.7s', duration: '3.6s', kind: 'burst' },
  { id: 'f3', left: '5%', top: '56%', size: 9, delay: '1.1s', duration: '2.9s', kind: 'speck' },
  { id: 'f4', left: '95%', top: '65%', size: 10, delay: '0.4s', duration: '3.1s', kind: 'star' },
  { id: 'f5', left: '24%', top: '92%', size: 8, delay: '1.5s', duration: '2.8s', kind: 'speck' },
  { id: 'f6', left: '78%', top: '92%', size: 15, delay: '0.7s', duration: '3.7s', kind: 'burst' },
  { id: 'f7', left: '41%', top: '5%', size: 8, delay: '2.2s', duration: '2.7s', kind: 'speck' },
  { id: 'f8', left: '59%', top: '5%', size: 11, delay: '0.3s', duration: '3.4s', kind: 'star' },
  { id: 'f9', left: '13%', top: '63%', size: 9, delay: '1.9s', duration: '3.0s', kind: 'speck' },
  { id: 'f10', left: '87%', top: '62%', size: 9, delay: '0.8s', duration: '3.2s', kind: 'speck' },
] as const;

export const GlitterSpecks = memo(function GlitterSpecks({
  variant,
  density = 'default',
}: {
  variant: 'silver' | 'gold';
  density?: 'default' | 'rich';
}) {
  const isGold = variant === 'gold';
  const speckClass = isGold ? 'gold-glitter-speck' : 'silver-glitter-speck';
  const fill = isGold ? '#d4a644' : '#ffffff';
  const radial = isGold
    ? 'radial-gradient(circle, rgba(255,244,200,0.95) 0%, rgba(212,166,68,0.45) 60%, transparent 100%)'
    : 'radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(203,213,225,0.65) 60%, transparent 100%)';

  const items = useMemo(
    () => (density === 'rich' ? [...BASE_SPECKS, ...RICH_SPECKS] : BASE_SPECKS),
    [density],
  );

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {items.map((item) => (
        <span
          key={item.id}
          className={`absolute block ${speckClass}`}
          style={{
            left: item.left,
            top: item.top,
            animationDelay: item.delay,
            animationDuration: item.duration,
          }}
        >
          {item.kind === 'star' && (
            <svg width={item.size} height={item.size} viewBox="0 0 24 24" fill="none">
              <path
                d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
                fill={fill}
                fillOpacity="0.94"
              />
            </svg>
          )}
          {item.kind === 'burst' && (
            <svg width={item.size} height={item.size} viewBox="0 0 24 24" fill="none">
              <path
                d="M12 0.5L13.8 10.2L23.5 12L13.8 13.8L12 23.5L10.2 13.8L0.5 12L10.2 10.2L12 0.5Z"
                fill={fill}
                fillOpacity="0.95"
              />
              <path
                d="M4.8 4.8L10.7 10.7M19.2 4.8L13.3 10.7M4.8 19.2L10.7 13.3M19.2 19.2L13.3 13.3"
                stroke={fill}
                strokeWidth="1"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
            </svg>
          )}
          {item.kind === 'speck' && (
            <span
              className="block rounded-full"
              style={{
                width: `${item.size}px`,
                height: `${item.size}px`,
                background: radial,
              }}
            />
          )}
        </span>
      ))}
    </div>
  );
});

const NIGHT_CONST_A = [
  'M 90 120 L 168 88 L 234 142 L 194 218 L 116 202 Z',
  'M 234 142 L 304 114',
];
const NIGHT_CONST_B = [
  'M 940 96 L 1018 148 L 1098 118 L 1152 192',
  'M 1018 148 L 986 232 L 1068 268',
];
const NIGHT_CONST_C = [
  'M 104 680 L 174 736 L 248 708 L 288 784',
  'M 1020 692 L 1092 648 L 1148 726 L 1072 786 Z',
];
const NIGHT_STARS = [
  { cx: 90, cy: 120, r: 2.2, delay: '0s' },
  { cx: 168, cy: 88, r: 1.7, delay: '0.6s' },
  { cx: 234, cy: 142, r: 2.6, delay: '1.2s' },
  { cx: 194, cy: 218, r: 1.8, delay: '1.8s' },
  { cx: 116, cy: 202, r: 1.6, delay: '0.9s' },
  { cx: 304, cy: 114, r: 1.9, delay: '2.1s' },
  { cx: 940, cy: 96, r: 1.9, delay: '0.4s' },
  { cx: 1018, cy: 148, r: 2.5, delay: '1.4s' },
  { cx: 1098, cy: 118, r: 1.7, delay: '0.8s' },
  { cx: 1152, cy: 192, r: 2.1, delay: '1.9s' },
  { cx: 986, cy: 232, r: 1.6, delay: '1.1s' },
  { cx: 1068, cy: 268, r: 2, delay: '2.3s' },
  { cx: 104, cy: 680, r: 2, delay: '0.5s' },
  { cx: 174, cy: 736, r: 2.4, delay: '1.3s' },
  { cx: 248, cy: 708, r: 1.6, delay: '2.0s' },
  { cx: 288, cy: 784, r: 1.8, delay: '0.7s' },
  { cx: 1020, cy: 692, r: 2.1, delay: '1.5s' },
  { cx: 1092, cy: 648, r: 2.5, delay: '0.3s' },
  { cx: 1148, cy: 726, r: 1.8, delay: '1.7s' },
  { cx: 1072, cy: 786, r: 1.7, delay: '2.4s' },
];

export const NightConstellations = memo(function NightConstellations({ variant }: { variant: 'silver' | 'gold' }) {
  const isGold = variant === 'gold';
  const stroke = isGold ? '#f5df9c' : '#e2e8f0';
  const fill = isGold ? '#fff3cf' : '#ffffff';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      <svg viewBox="0 0 1240 860" preserveAspectRatio="xMidYMid slice" fill="none" className="h-full w-full">
        <defs>
          <radialGradient id={`nightMoonHalo-${variant}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isGold ? '#fff3cf' : '#f1f5f9'} stopOpacity="0.22" />
            <stop offset="50%" stopColor={isGold ? '#f5df9c' : '#cbd5e1'} stopOpacity="0.07" />
            <stop offset="100%" stopColor={isGold ? '#f5df9c' : '#cbd5e1'} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="1095" cy="128" r="95" fill={`url(#nightMoonHalo-${variant})`} />
        <path
          d="M 1103 102 A 24 24 0 1 0 1114 146 A 20 20 0 1 1 1103 102 Z"
          fill={fill}
          fillOpacity="0.32"
        />
        <g stroke={stroke} strokeOpacity="0.34" strokeWidth="0.8" strokeDasharray="2.5 4">
          {NIGHT_CONST_A.map((d, i) => (
            <path key={`a-${i}`} d={d} />
          ))}
          {NIGHT_CONST_B.map((d, i) => (
            <path key={`b-${i}`} d={d} />
          ))}
          {NIGHT_CONST_C.map((d, i) => (
            <path key={`c-${i}`} d={d} />
          ))}
        </g>
        {NIGHT_STARS.map((star, i) => (
          <g key={i}>
            <circle cx={star.cx} cy={star.cy} r={star.r * 2.8} fill={fill} fillOpacity="0.08" />
            <circle
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              fill={fill}
              className="constellation-node"
              style={{
                transformOrigin: `${star.cx}px ${star.cy}px`,
                animationDelay: star.delay,
              }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
});

const PETALS = [
  { id: 'p1', color: 'pink', left: '4%', top: '14%', size: 24, variant: 'a', delay: '0s', duration: '11s', freq: 523.25 },
  { id: 'p2', color: 'blue', left: '10%', top: '28%', size: 20, variant: 'b', delay: '-3s', duration: '13s', freq: 587.33 },
  { id: 'p3', color: 'purple', left: '5%', top: '44%', size: 22, variant: 'a', delay: '-6s', duration: '12s', freq: 659.25 },
  { id: 'p4', color: 'pink', left: '12%', top: '60%', size: 21, variant: 'b', delay: '-2s', duration: '14s', freq: 783.99 },
  { id: 'p5', color: 'blue', left: '4%', top: '76%', size: 24, variant: 'a', delay: '-5s', duration: '12.5s', freq: 880 },
  { id: 'p6', color: 'purple', left: '14%', top: '87%', size: 19, variant: 'b', delay: '-8s', duration: '11.5s', freq: 1046.5 },
  { id: 'p7', color: 'purple', left: '92%', top: '12%', size: 23, variant: 'b', delay: '-1.5s', duration: '12s', freq: 659.25 },
  { id: 'p8', color: 'pink', left: '86%', top: '27%', size: 20, variant: 'a', delay: '-4.5s', duration: '13.5s', freq: 783.99 },
  { id: 'p9', color: 'blue', left: '94%', top: '43%', size: 24, variant: 'b', delay: '-7s', duration: '11.5s', freq: 880 },
  { id: 'p10', color: 'purple', left: '87%', top: '59%', size: 21, variant: 'a', delay: '-2.8s', duration: '13s', freq: 1046.5 },
  { id: 'p11', color: 'pink', left: '93%', top: '75%', size: 22, variant: 'b', delay: '-6.2s', duration: '12.5s', freq: 1174.66 },
  { id: 'p12', color: 'blue', left: '85%', top: '89%', size: 20, variant: 'a', delay: '-9s', duration: '14s', freq: 587.33 },
  { id: 'p13', color: 'blue', left: '24%', top: '5%', size: 19, variant: 'a', delay: '-3.5s', duration: '12s', freq: 659.25 },
  { id: 'p14', color: 'pink', left: '74%', top: '5%', size: 19, variant: 'b', delay: '-5.5s', duration: '13s', freq: 783.99 },
  { id: 'p15', color: 'purple', left: '30%', top: '92%', size: 20, variant: 'b', delay: '-1s', duration: '12.5s', freq: 523.25 },
  { id: 'p16', color: 'pink', left: '68%', top: '92%', size: 20, variant: 'a', delay: '-4s', duration: '11.5s', freq: 880 },
] as const;

const PETAL_PALETTE = {
  pink: {
    top: '#fff1f7',
    mid: '#f9a8d4',
    edge: '#f472b6',
    vein: '#fdf2f8',
    glow: 'drop-shadow(0 3px 8px rgba(244, 114, 182, 0.38))',
  },
  blue: {
    top: '#f0f9ff',
    mid: '#93c5fd',
    edge: '#60a5fa',
    vein: '#eff6ff',
    glow: 'drop-shadow(0 3px 8px rgba(96, 165, 250, 0.38))',
  },
  purple: {
    top: '#f5f3ff',
    mid: '#c4b5fd',
    edge: '#a78bfa',
    vein: '#faf5ff',
    glow: 'drop-shadow(0 3px 8px rgba(167, 139, 250, 0.38))',
  },
} as const;

export const FloatingPetals = memo(function FloatingPetals() {
  const ctxRef = useRef<AudioContext | null>(null);
  const timersRef = useRef<Map<string, number>>(new Map());
  const [chiming, setChiming] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      timers.clear();
      if (ctxRef.current && ctxRef.current.state !== 'closed') {
        void ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const playChime = useCallback((freq: number) => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      if (!ctxRef.current || ctxRef.current.state === 'closed') {
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      const gain2 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);
      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.linearRampToValueAtTime(0.14, now + 0.015);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.linearRampToValueAtTime(0.032, now + 0.012);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);
      osc1.connect(gain1);
      osc2.connect(gain2);
      gain1.connect(ctx.destination);
      gain2.connect(ctx.destination);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1);
      osc2.stop(now + 0.52);
    } catch {
      // ignore
    }
  }, []);

  const handleClick = (petal: (typeof PETALS)[number]) => {
    playChime(petal.freq);
    setChiming((prev) => ({ ...prev, [petal.id]: true }));
    const prevTimer = timersRef.current.get(petal.id);
    if (prevTimer) window.clearTimeout(prevTimer);
    const timer = window.setTimeout(() => {
      setChiming((prev) => {
        const next = { ...prev };
        delete next[petal.id];
        return next;
      });
      timersRef.current.delete(petal.id);
    }, 520);
    timersRef.current.set(petal.id, timer);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          {(Object.entries(PETAL_PALETTE) as Array<[keyof typeof PETAL_PALETTE, (typeof PETAL_PALETTE)[keyof typeof PETAL_PALETTE]]>).map(
            ([colorKey, pal]) => (
              <linearGradient
                key={colorKey}
                id={`petal-grad-${colorKey}`}
                x1="5"
                y1="2"
                x2="22"
                y2="25"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor={pal.top} />
                <stop offset="55%" stopColor={pal.mid} />
                <stop offset="100%" stopColor={pal.edge} />
              </linearGradient>
            ),
          )}
        </defs>
      </svg>
      {PETALS.map((petal) => {
        const palette = PETAL_PALETTE[petal.color];
        const gradId = `petal-grad-${petal.color}`;
        const active = Boolean(chiming[petal.id]);
        return (
          <button
            key={petal.id}
            type="button"
            onClick={() => handleClick(petal)}
            aria-label={`Play ${petal.color} petal chime`}
            className={`pointer-events-auto absolute flex h-9 w-9 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94a3b8] dark:focus-visible:ring-[#f8fafc] ${
              petal.variant === 'a' ? 'petal-drift-a' : 'petal-drift-b'
            }`}
            style={{
              left: petal.left,
              top: petal.top,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
            }}
          >
            <span
              className={`inline-flex items-center justify-center transition-transform duration-300 ${
                active ? 'scale-150 rotate-12 opacity-60' : 'hover:scale-125'
              }`}
              style={{ filter: palette.glow }}
            >
              <svg
                width={petal.size}
                height={petal.size}
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M14 3C9.2 6.5 5.6 12.2 6.4 18.2C7 22.3 10.1 24.8 14 25C17.9 24.8 21 22.3 21.6 18.2C22.4 12.2 18.8 6.5 14 3Z"
                  fill={`url(#${gradId})`}
                  fillOpacity="0.9"
                  stroke={palette.top}
                  strokeOpacity="0.8"
                  strokeWidth="0.8"
                />
                <path
                  d="M14 7.5C13.6 12.5 13.7 17.5 14 22.5"
                  stroke={palette.vein}
                  strokeOpacity="0.7"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </button>
        );
      })}
    </div>
  );
});

const TOP_NAV_STORAGE_KEY = 'top_nav_order_v1';
const NAV_ITEMS: Array<{ id: ViewName; label: string }> = [
  { id: 'front', label: 'Front door' },
  { id: 'kamal', label: "Kamal's corner" },
  { id: 'emanuel', label: "Emanuel's corner" },
  { id: 'constellation', label: 'Constellation' },
  { id: 'wishes', label: 'Wishes' },
];

function getInitialNavOrder(): ViewName[] {
  const defaults = NAV_ITEMS.map((item) => item.id);
  try {
    const raw = window.localStorage.getItem(TOP_NAV_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaults;
    const allowed = new Set<ViewName>(defaults);
    const valid = parsed.filter(
      (id): id is ViewName => typeof id === 'string' && allowed.has(id as ViewName),
    );
    const missing = defaults.filter((id) => !valid.includes(id));
    return Array.from(new Set([...valid, ...missing]));
  } catch {
    return defaults;
  }
}

export const TopNav = memo(function TopNav({
  view,
  onSelectView,
}: {
  view: ViewName;
  onSelectView: (next: ViewName) => void;
}) {
  const [order, setOrder] = useState<ViewName[]>(() => getInitialNavOrder());
  const [draggingId, setDraggingId] = useState<ViewName | null>(null);
  const [overId, setOverId] = useState<ViewName | null>(null);
  const draggingFlagRef = useRef(false);

  const orderedItems = useMemo(() => {
    const byId = new Map(NAV_ITEMS.map((item) => [item.id, item]));
    return order.map((id) => byId.get(id)).filter((item): item is (typeof NAV_ITEMS)[number] => Boolean(item));
  }, [order]);

  const persistOrder = (next: ViewName[]) => {
    setOrder(next);
    try {
      window.localStorage.setItem(TOP_NAV_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleDragStart = (e: DragEvent<HTMLButtonElement>, id: ViewName) => {
    draggingFlagRef.current = true;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    setDraggingId(id);
  };

  const handleDragOver = (e: DragEvent<HTMLButtonElement>, id: ViewName) => {
    if (draggingId && draggingId !== id) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (overId !== id) setOverId(id);
    }
  };

  const handleDrop = (e: DragEvent<HTMLButtonElement>, targetId: ViewName) => {
    e.preventDefault();
    const sourceId = (draggingId || e.dataTransfer.getData('text/plain')) as ViewName | '';
    if (!sourceId || sourceId === targetId) {
      setDraggingId(null);
      setOverId(null);
      return;
    }
    const fromIdx = order.indexOf(sourceId);
    const toIdx = order.indexOf(targetId);
    if (fromIdx >= 0 && toIdx >= 0) {
      const next = [...order];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      persistOrder(next);
    }
    setDraggingId(null);
    setOverId(null);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setOverId(null);
    window.setTimeout(() => {
      draggingFlagRef.current = false;
    }, 50);
  };

  const theme =
    view === 'constellation' || view === 'wishes'
      ? {
          maxWidth: 'max-w-5xl',
          brand: 'text-[#f3ecfc]',
          idleLink: 'text-[#cbd5e1] hover:text-white',
          activeLink: 'text-[#f5df9c] underline decoration-[#f5df9c]/75 underline-offset-4',
          dropRing: 'ring-1 ring-[#f5df9c]/70',
          focusRing: 'focus-visible:ring-[#f5df9c]',
        }
      : view === 'kamal'
        ? {
            maxWidth: 'max-w-5xl',
            brand: 'text-[#2c1421] dark:text-[#fcebf3]',
            idleLink: 'text-[#5b3549] hover:text-[#2c1421] dark:text-[#edd5e2] dark:hover:text-white',
            activeLink:
              'text-[#2c1421] underline decoration-[#64748b] underline-offset-4 dark:text-white dark:decoration-[#cbd5e1]',
            dropRing: 'ring-1 ring-[#94a3b8]/75 dark:ring-[#e2e8f0]/65',
            focusRing: 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#e2e8f0]',
          }
        : view === 'emanuel'
          ? {
              maxWidth: 'max-w-5xl',
              brand: 'text-[#131f38] dark:text-[#f8f1dc]',
              idleLink: 'text-[#283c63] hover:text-[#131f38] dark:text-[#e8dfc4] dark:hover:text-white',
              activeLink:
                'text-[#131f38] underline decoration-[#c6a154] underline-offset-4 dark:text-[#f5df9c] dark:decoration-[#f5df9c]',
              dropRing: 'ring-1 ring-[#c6a154]/75 dark:ring-[#f5df9c]/70',
              focusRing: 'focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#f5df9c]',
            }
          : {
              maxWidth: 'max-w-4xl',
              brand: 'text-[#241b35] dark:text-[#f3ecfc]',
              idleLink: 'text-[#5d4c7a] hover:text-[#241b35] dark:text-[#c4b5d9] dark:hover:text-white',
              activeLink:
                'text-[#241b35] underline decoration-[#64748b] underline-offset-4 dark:text-white dark:decoration-[#cbd5e1]',
              dropRing: 'ring-1 ring-[#94a3b8]/75 dark:ring-[#e2e8f0]/65',
              focusRing: 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#e2e8f0]',
            };

  return (
    <header
      className={`relative z-10 flex w-full ${theme.maxWidth} flex-col items-center justify-between gap-x-8 gap-y-2.5 px-1 sm:flex-row ${
        view === 'front' ? 'mb-5' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onSelectView('front')}
        className={`font-display cursor-pointer text-2xl font-medium tracking-tight whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 ${theme.brand} ${theme.focusRing}`}
      >
        Kamal &amp; Emanuel
      </button>

      <nav
        aria-label="Primary navigation (drag links to reorder)"
        className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 sm:justify-end"
      >
        {orderedItems.map((item) => {
          const isCurrent = view === item.id;
          const isDragging = draggingId === item.id;
          const isDropTarget = overId === item.id && draggingId !== item.id;
          return (
            <button
              key={item.id}
              type="button"
              draggable
              onClick={() => {
                if (!draggingFlagRef.current) onSelectView(item.id);
              }}
              onDragStart={(e) => handleDragStart(e, item.id)}
              onDragOver={(e) => handleDragOver(e, item.id)}
              onDrop={(e) => handleDrop(e, item.id)}
              onDragEnd={handleDragEnd}
              aria-current={isCurrent ? 'page' : undefined}
              title={`Open ${item.label} (drag to reorder)`}
              className={`cursor-pointer rounded-md px-1.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-all hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 ${theme.focusRing} ${
                isCurrent ? theme.activeLink : theme.idleLink
              } ${isDragging ? 'opacity-45' : ''} ${isDropTarget ? theme.dropRing : ''}`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
});

const AMBIENT_LABELS: Record<ViewName, string> = {
  front: 'Twilight felt piano & breeze',
  kamal: 'Velvet rain & music box',
  emanuel: 'Midnight ocean & warm Rhodes',
  constellation: 'Celestial bowls & starlight harp',
  wishes: 'Shooting starlight & night chimes',
};

export const AtmosphereControls = memo(function AtmosphereControls({
  view,
  isDark,
  onToggleDark,
  ambientPlaying,
  onToggleAmbient,
}: {
  view: ViewName;
  isDark: boolean;
  onToggleDark: () => void;
  ambientPlaying: boolean;
  onToggleAmbient: () => void;
}) {
  const theme =
    view === 'constellation' || view === 'wishes'
      ? {
          shell:
            'border-[#f5df9c]/35 bg-[#0a132c]/82 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85),0_0_24px_-10px_rgba(245,223,156,0.3),inset_0_1px_0_rgba(255,243,207,0.18)]',
          divider: 'bg-[#f5df9c]/25',
          idle: 'text-[#cbd5e1] hover:bg-white/10 hover:text-white',
          active: 'bg-[#f5df9c]/14 text-[#fff3cf] hover:bg-[#f5df9c]/22',
          waveBar: 'bg-[#f5df9c]',
          celestial: 'text-[#f5df9c]',
          focusRing: 'focus-visible:ring-[#f5df9c]',
        }
      : view === 'kamal'
        ? {
            shell:
              'border-[#94a3b8]/55 bg-[#fff6fa]/85 shadow-[0_18px_38px_-14px_rgba(148,163,184,0.6),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[#e2e8f0]/35 dark:bg-[#23101b]/86 dark:shadow-[0_20px_42px_-14px_rgba(0,0,0,0.85),0_0_24px_-10px_rgba(226,232,240,0.28),inset_0_1px_0_rgba(248,250,252,0.16)]',
            divider: 'bg-[#94a3b8]/35 dark:bg-[#cbd5e1]/25',
            idle: 'text-[#5b3549] hover:bg-[#fce7f3]/75 hover:text-[#2c1421] dark:text-[#edd5e2] dark:hover:bg-white/10 dark:hover:text-white',
            active:
              'bg-[#fce7f3]/90 text-[#2c1421] hover:bg-[#fbcfe8]/80 dark:bg-white/12 dark:text-[#fcebf3] dark:hover:bg-white/18',
            waveBar: 'bg-[#64748b] dark:bg-[#e2e8f0]',
            celestial: 'text-[#64748b] dark:text-[#e2e8f0]',
            focusRing: 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]',
          }
        : view === 'emanuel'
          ? {
              shell:
                'border-[#c6a154]/55 bg-[#f4faff]/86 shadow-[0_18px_38px_-14px_rgba(143,107,35,0.45),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[#f5df9c]/38 dark:bg-[#0b1730]/86 dark:shadow-[0_20px_42px_-14px_rgba(0,0,0,0.85),0_0_24px_-10px_rgba(245,223,156,0.3),inset_0_1px_0_rgba(255,243,207,0.16)]',
              divider: 'bg-[#c6a154]/35 dark:bg-[#f5df9c]/25',
              idle: 'text-[#283c63] hover:bg-[#e0f2fe]/80 hover:text-[#131f38] dark:text-[#e8dfc4] dark:hover:bg-white/10 dark:hover:text-white',
              active:
                'bg-[#e0f2fe]/90 text-[#131f38] hover:bg-[#dbeafe]/95 dark:bg-[#f5df9c]/14 dark:text-[#fff3cf] dark:hover:bg-[#f5df9c]/22',
              waveBar: 'bg-[#9f7422] dark:bg-[#f5df9c]',
              celestial: 'text-[#8a641c] dark:text-[#f5df9c]',
              focusRing: 'focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#fff3cf]',
            }
          : {
              shell:
                'border-[#94a3b8]/55 bg-white/82 shadow-[0_18px_38px_-14px_rgba(100,116,139,0.5),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[#e2e8f0]/35 dark:bg-[#19132b]/86 dark:shadow-[0_20px_42px_-14px_rgba(0,0,0,0.85),0_0_24px_-10px_rgba(226,232,240,0.28),inset_0_1px_0_rgba(248,250,252,0.16)]',
              divider: 'bg-[#94a3b8]/35 dark:bg-[#cbd5e1]/25',
              idle: 'text-[#5d4c7a] hover:bg-[#f3e8ff]/75 hover:text-[#241b35] dark:text-[#c4b5d9] dark:hover:bg-white/10 dark:hover:text-white',
              active:
                'bg-[#f3e8ff]/85 text-[#241b35] hover:bg-[#ede9fe]/95 dark:bg-white/12 dark:text-[#f3ecfc] dark:hover:bg-white/18',
              waveBar: 'bg-[#64748b] dark:bg-[#e2e8f0]',
              celestial: 'text-[#64748b] dark:text-[#e2e8f0]',
              focusRing: 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]',
            };

  return (
    <aside
      aria-label="Atmosphere controls"
      className="pointer-events-none relative z-30 mt-3 flex justify-center md:fixed md:inset-x-0 md:bottom-6 md:z-40 md:mt-0"
    >
      <div
        className={`pointer-events-auto inline-flex items-center gap-1 rounded-2xl border p-1.5 backdrop-blur-xl transition-colors duration-300 ${theme.shell}`}
      >
        <button
          type="button"
          data-ambient-toggle="true"
          onClick={onToggleAmbient}
          aria-label={ambientPlaying ? 'Stop ambient sound' : 'Play ambient sound'}
          aria-pressed={ambientPlaying}
          title={
            ambientPlaying
              ? `Playing: ${AMBIENT_LABELS[view]} (click to mute)`
              : `Play: ${AMBIENT_LABELS[view]}`
          }
          className={`group inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-medium transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${theme.focusRing} ${
            ambientPlaying ? theme.active : theme.idle
          }`}
        >
          {ambientPlaying ? (
            <>
              <span aria-hidden="true" className="flex h-3.5 items-end gap-[2.5px]">
                <span
                  className={`soundwave-bar block h-3 w-[2px] rounded-full ${theme.waveBar}`}
                  style={{ animationDelay: '0s' }}
                />
                <span
                  className={`soundwave-bar block h-3.5 w-[2px] rounded-full ${theme.waveBar}`}
                  style={{ animationDelay: '0.28s' }}
                />
                <span
                  className={`soundwave-bar block h-2.5 w-[2px] rounded-full ${theme.waveBar}`}
                  style={{ animationDelay: '0.52s' }}
                />
              </span>
              <span>Sound</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
              <span>Muted</span>
            </>
          )}
        </button>

        {view !== 'constellation' && view !== 'wishes' && (
          <>
            <span aria-hidden="true" className={`h-5 w-px shrink-0 ${theme.divider}`} />
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={isDark}
              title={isDark ? 'Switch to Day mode' : 'Switch to Night mode'}
              className={`group inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl px-3 text-xs font-medium transition-all duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${theme.focusRing} ${
                isDark ? theme.active : theme.idle
              }`}
            >
              {isDark ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className={`transition-transform duration-300 group-hover:rotate-45 ${theme.celestial}`}
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="4.2"
                    fill="currentColor"
                    fillOpacity="0.24"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M12 2.5V4.8M12 19.2V21.5M2.5 12H4.8M19.2 12H21.5M5.3 5.3L6.9 6.9M17.1 17.1L18.7 18.7M18.7 5.3L17.1 6.9M6.9 17.1L5.3 18.7"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className={`transition-transform duration-300 group-hover:-rotate-12 ${theme.celestial}`}
                >
                  <path
                    d="M20.2 14.5A8.3 8.3 0 0 1 9.5 3.8a8.3 8.3 0 1 0 10.7 10.7Z"
                    fill="currentColor"
                    fillOpacity="0.18"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M17.5 4.2L18 5.6L19.4 6.1L18 6.6L17.5 8L17 6.6L15.6 6.1L17 5.6Z"
                    fill="currentColor"
                  />
                </svg>
              )}
              <span>{isDark ? 'Day' : 'Night'}</span>
            </button>
          </>
        )}
      </div>
    </aside>
  );
});
