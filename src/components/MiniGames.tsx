import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

const LETTER_URL = 'https://the-past-the-present-and-the-future-for-emanuel.ai.studio';

export const EmanuelPastPresentFutureModal = memo(function EmanuelPastPresentFutureModal() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoaded(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="gold-glitter-card group relative z-[2] mt-6 flex w-full max-w-5xl cursor-pointer items-center justify-between gap-4 overflow-hidden rounded-[1.75rem] bg-[#f3f9ff]/85 px-6 py-5 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:bg-[#0d1933]/88 dark:focus-visible:ring-[#f5df9c] sm:px-8"
      >
        <div className="relative z-[1] flex items-center gap-3.5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c6a154]/45 bg-white/75 text-[#8a641c] dark:border-[#f5df9c]/40 dark:bg-[#132547]/80 dark:text-[#f5df9c]"
          >
            <span className="gold-shimmer-text text-sm leading-none">✦</span>
          </span>
          <div>
            <p className="font-display text-2xl font-medium tracking-tight text-[#131f38] dark:text-[#f8f1dc]">
              The past, the present and the future
            </p>
            <p className="text-xs text-[#42567a] dark:text-[#b2c2e0]">A letter for Emanuel</p>
          </div>
        </div>
        <span className="relative z-[1] inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#b6892b]/65 bg-gradient-to-r from-[#fff7dc] via-[#f4dc96] to-[#fef3c7] px-4 py-2 text-xs font-medium text-[#4c3508] shadow-xs transition-colors group-hover:from-[#f4dc96] group-hover:to-[#ebd081] dark:border-[#f5df9c]/50 dark:from-[#8a641c] dark:via-[#b6892b] dark:to-[#8a641c] dark:text-[#fff7dc]">
          Open
        </span>
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="The past, the present and the future for Emanuel"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
            onClick={() => setOpen(false)}
          >
            <div
              className="gold-glitter-card relative flex h-[86vh] max-h-[880px] w-full max-w-5xl flex-col overflow-hidden rounded-[1.75rem] bg-[#f3f9ff]/95 shadow-2xl dark:bg-[#0d1933]/95"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative z-[1] flex items-center justify-between gap-3 border-b border-[#c6a154]/30 px-5 py-3.5 dark:border-[#f5df9c]/20">
                <div className="flex min-w-0 items-center gap-2">
                  <span aria-hidden="true" className="gold-shimmer-text text-xs leading-none">
                    ✦
                  </span>
                  <h2 className="font-display truncate text-xl font-medium tracking-tight text-[#131f38] dark:text-[#f8f1dc] sm:text-2xl">
                    The past, the present and the future
                  </h2>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={LETTER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open in a new tab"
                    title="Open in a new tab"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#c6a154]/45 bg-white/75 text-[#6e4e12] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/35 dark:bg-[#132547]/85 dark:text-[#f5df9c] dark:hover:bg-[#19305c]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#c6a154]/45 bg-white/75 text-[#6e4e12] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/35 dark:bg-[#132547]/85 dark:text-[#f5df9c] dark:hover:bg-[#19305c]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="relative flex-1 bg-[#fdfbf7]">
                {!loaded && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 bg-[#f3f9ff] text-[#42567a] dark:bg-[#0b162e] dark:text-[#e7d49c]">
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <p className="text-xs italic">Opening…</p>
                  </div>
                )}
                <iframe
                  src={LETTER_URL}
                  title="The past, the present and the future · For Emanuel"
                  onLoad={() => setLoaded(true)}
                  allow="autoplay; fullscreen"
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
});

type GameMode = 'TITLE_MENU' | 'PLAYING' | 'PAUSED';

const HIPPO_BEST_KEY = 'emanuel_hippo_best_v2';
const HIPPO_W = 1040;
const HIPPO_H = 560;
const HIPPO_WATER_Y = 396;

function readHippoBest(): number {
  try {
    const val = Number(window.localStorage.getItem(HIPPO_BEST_KEY));
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

function writeHippoBest(val: number) {
  try {
    window.localStorage.setItem(HIPPO_BEST_KEY, String(Math.floor(val)));
  } catch {
    // ignore
  }
}

function initialKoi() {
  return [
    { x: 180, y: 480, speed: 24, dir: 1, phase: 0.3, color: 'rgba(253, 186, 116, 0.45)' },
    { x: 640, y: 510, speed: 20, dir: -1, phase: 1.9, color: 'rgba(249, 168, 212, 0.42)' },
    { x: 890, y: 468, speed: 28, dir: -1, phase: 3.1, color: 'rgba(254, 240, 138, 0.45)' },
  ];
}

interface HippoItem {
  id: number;
  x: number;
  y: number;
  vy: number;
  vx: number;
  kind: 'watermelon' | 'mango' | 'tulip' | 'lotus' | 'golden_melon';
  r: number;
  rot: number;
  vRot: number;
  resolved?: boolean;
}

interface HippoRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  color: string;
}

interface HippoSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
  color: string;
}

interface HippoPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export const EmanuelHippoGame = memo(function EmanuelHippoGame() {
  const [mode, setMode] = useState<GameMode>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readHippoBest());
  const [treats, setTreats] = useState(0);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<GameMode>('TITLE_MENU');
  modeRef.current = mode;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const bestRef = useRef(best);
  bestRef.current = best;
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSfx = useCallback((kind: 'chomp' | 'golden' | 'dash') => {
    if (mutedRef.current || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      audioCtxRef.current ||= new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (kind === 'chomp') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(392, now);
        osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.12);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      } else if (kind === 'golden') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.07);
        osc.frequency.setValueAtTime(783.99, now + 0.14);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(261.63, now);
        osc.frequency.exponentialRampToValueAtTime(349.23, now + 0.11);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      }
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
    } catch {
      // ignore
    }
  }, []);

  const inputRef = useRef<{
    left: boolean;
    right: boolean;
    pointerX: number | null;
    dashQueued: boolean;
  }>({
    left: false,
    right: false,
    pointerX: null,
    dashQueued: false,
  });

  const stateRef = useRef({
    hippoX: HIPPO_W / 2,
    hippoVx: 0,
    facing: 1,
    mouthOpen: 0,
    dashTimer: 0,
    dashCooldown: 0,
    elapsed: 0,
    score: 0,
    caughtCount: 0,
    spawnTimer: 0.45,
    nextId: 1,
    items: [] as HippoItem[],
    ripples: [] as HippoRipple[],
    sparkles: [] as HippoSparkle[],
    popups: [] as HippoPopup[],
    bgKoi: initialKoi(),
  });

  const resetState = useCallback(() => {
    stateRef.current = {
      hippoX: HIPPO_W / 2,
      hippoVx: 0,
      facing: 1,
      mouthOpen: 0,
      dashTimer: 0,
      dashCooldown: 0,
      elapsed: 0,
      score: 0,
      caughtCount: 0,
      spawnTimer: 0.45,
      nextId: 1,
      items: [],
      ripples: [],
      sparkles: [],
      popups: [],
      bgKoi: initialKoi(),
    };
    inputRef.current.left = false;
    inputRef.current.right = false;
    inputRef.current.pointerX = null;
    inputRef.current.dashQueued = false;
    setScore(0);
    setTreats(0);
  }, []);

  const startGame = useCallback(() => {
    resetState();
    setMode('PLAYING');
    playSfx('dash');
  }, [playSfx, resetState]);

  const togglePause = useCallback(() => {
    setMode((prev) => (prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && expanded) {
        setExpanded(false);
        return;
      }
      if (modeRef.current !== 'PLAYING') return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        (document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        return;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        inputRef.current.left = true;
        inputRef.current.pointerX = null;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        inputRef.current.right = true;
        inputRef.current.pointerX = null;
      } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) inputRef.current.dashQueued = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') inputRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') inputRef.current.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [expanded]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let isDarkCached = document.documentElement.classList.contains('dark');

    let cw = canvas.clientWidth || 760;
    let ch = canvas.clientHeight || 440;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let scale = ch / HIPPO_H;
    let worldW = cw / scale;

    const syncCanvasSize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = canvas.clientWidth || 760;
      ch = canvas.clientHeight || 440;
      scale = ch / HIPPO_H;
      worldW = cw / scale;
      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    syncCanvasSize();

    let gradKey = '';
    let cachedSkyGrad: CanvasGradient | null = null;
    let cachedSunHalo: CanvasGradient | null = null;
    let cachedWaterBg: CanvasGradient | null = null;
    let cachedWaveGrad: CanvasGradient | null = null;

    const ensureGradients = (dark: boolean, sunX: number) => {
      const nextKey = `${dark ? 1 : 0}:${Math.round(sunX)}`;
      if (gradKey === nextKey && cachedSkyGrad && cachedSunHalo && cachedWaterBg && cachedWaveGrad) {
        return;
      }
      gradKey = nextKey;

      const sky = ctx.createLinearGradient(0, 0, 0, HIPPO_WATER_Y);
      if (dark) {
        sky.addColorStop(0, '#0a1533');
        sky.addColorStop(0.45, '#142652');
        sky.addColorStop(0.82, '#1f3970');
        sky.addColorStop(1, '#294885');
      } else {
        sky.addColorStop(0, '#e5f3ff');
        sky.addColorStop(0.45, '#fff7e6');
        sky.addColorStop(0.8, '#eef6ff');
        sky.addColorStop(1, '#e4f0ff');
      }
      cachedSkyGrad = sky;

      const halo = ctx.createRadialGradient(sunX, 92, 12, sunX, 92, 82);
      halo.addColorStop(0, dark ? 'rgba(247, 230, 178, 0.35)' : 'rgba(254, 240, 138, 0.65)');
      halo.addColorStop(1, 'rgba(254, 240, 138, 0)');
      cachedSunHalo = halo;

      const water = ctx.createLinearGradient(0, HIPPO_WATER_Y, 0, HIPPO_H);
      if (dark) {
        water.addColorStop(0, '#2a4a8a');
        water.addColorStop(1, '#152957');
      } else {
        water.addColorStop(0, '#bfe0fc');
        water.addColorStop(1, '#98c7f5');
      }
      cachedWaterBg = water;

      const wave = ctx.createLinearGradient(0, 410, 0, HIPPO_H);
      if (dark) {
        wave.addColorStop(0, 'rgba(54, 92, 168, 0.54)');
        wave.addColorStop(1, 'rgba(20, 41, 87, 0.78)');
      } else {
        wave.addColorStop(0, 'rgba(165, 210, 252, 0.5)');
        wave.addColorStop(1, 'rgba(128, 184, 245, 0.72)');
      }
      cachedWaveGrad = wave;
    };

    const addSparkles = (x: number, y: number, count: number, color: string) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * Math.random();
        const speed = 40 + Math.random() * 80;
        s.sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          life: 0.5 + Math.random() * 0.35,
          maxLife: 0.85,
          r: 2 + Math.random() * 2.5,
          color,
        });
      }
    };

    const drawHippo = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      facing: number,
      vx: number,
      mouthOpen: number,
      dashTimer: number,
      elapsed: number,
      dark: boolean,
    ) => {
      const bob = Math.sin(elapsed * 2.5) * 2.6;
      const moveTilt = Math.max(-0.08, Math.min(0.08, (vx * facing) * 0.00018));
      const dashStretch = dashTimer > 0 ? 1 + Math.sin((dashTimer / 0.18) * Math.PI) * 0.07 : 1;
      const dashSquash = dashTimer > 0 ? 1 / Math.sqrt(dashStretch) : 1;

      const skinTop = dark ? '#78718e' : '#968ca8';
      const skinMid = dark ? '#635c78' : '#807692';
      const skinDeep = dark ? '#4d4761' : '#685f7a';
      const skinStroke = dark ? '#3a344c' : '#534b63';
      const muzzleTop = dark ? '#867e9c' : '#a79db8';
      const muzzleLip = dark ? '#c99ba8' : '#e8bcc6';
      const bellyBlush = dark ? '#b88b99' : '#e8bdc8';
      const earInner = dark ? '#d9a4b3' : '#f4c6d1';
      const highlight = dark ? 'rgba(226, 232, 248, 0.22)' : 'rgba(255, 250, 252, 0.48)';

      ctx.save();
      ctx.translate(x, y + bob);
      ctx.scale(facing * 1.24 * dashStretch, 1.24 * dashSquash);
      ctx.rotate(moveTilt);

      // Soft submerged chubby legs paddling gently under the lagoon surface
      const paddle = Math.sin(elapsed * 4.2 + Math.abs(vx) * 0.01) * 3.2;
      ctx.fillStyle = dark ? 'rgba(72, 66, 94, 0.42)' : 'rgba(104, 95, 122, 0.32)';
      ctx.beginPath();
      ctx.ellipse(-20 + paddle, 25.5, 8.5, 6.5, 0.18, 0, Math.PI * 2);
      ctx.ellipse(10 - paddle, 26.5, 8.2, 6.2, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Gentle waterline halo around submerged torso
      ctx.fillStyle = dark ? 'rgba(247, 230, 178, 0.16)' : 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-2, 19.5, 45, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute short hippo tail with tiny tuft flicking gently
      const tailWag = Math.sin(elapsed * 5.8) * 2.1;
      ctx.fillStyle = skinMid;
      ctx.strokeStyle = skinStroke;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-36, 3);
      ctx.quadraticCurveTo(-43, 2 + tailWag * 0.6, -45, 7 + tailWag);
      ctx.quadraticCurveTo(-41, 9 + tailWag, -36, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Organic plump pygmy-hippo torso (curved spine, chubby rump, soft belly)
      const bodyGrad = ctx.createLinearGradient(-12, -18, -4, 24);
      bodyGrad.addColorStop(0, skinTop);
      bodyGrad.addColorStop(0.65, skinMid);
      bodyGrad.addColorStop(1, skinDeep);
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = skinStroke;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-37, 6);
      ctx.bezierCurveTo(-39, -11, -22, -18, -4, -15.5);
      ctx.bezierCurveTo(10, -14, 21, -8, 23, 6);
      ctx.bezierCurveTo(22, 21, 5, 24, -10, 23.5);
      ctx.bezierCurveTo(-28, 23, -36, 17, -37, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft warm rose-peach hippo underbelly peeking above water
      ctx.fillStyle = bellyBlush;
      ctx.globalAlpha = 0.52;
      ctx.beginPath();
      ctx.ellipse(-8, 17.5, 22, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Subtle cute neck/back chonk fold & glossy wet-skin sheen along the back
      ctx.strokeStyle = skinStroke;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, -1, 13, -0.55, 0.45);
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = highlight;
      ctx.beginPath();
      ctx.ellipse(-13, -9.5, 16, 4.2, -0.1, 0, Math.PI * 2);
      ctx.fill();

      // Back ear (slightly behind crown)
      const earBob = Math.sin(elapsed * 4.8) * 1.1;
      ctx.fillStyle = skinTop;
      ctx.strokeStyle = skinStroke;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(2, -19.5 + earBob, 4.4, 5.8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = earInner;
      ctx.beginPath();
      ctx.ellipse(2.3, -19.2 + earBob, 2.3, 3.4, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Dainty shaded golden crown nestled naturally between the ears
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#b98d32';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(4.5, -18.5);
      ctx.lineTo(2.8, -26.5);
      ctx.lineTo(7.5, -22.8);
      ctx.lineTo(10.5, -28.5);
      ctx.lineTo(13.5, -22.8);
      ctx.lineTo(18.2, -26.5);
      ctx.lineTo(16.5, -18.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.arc(10.5, -22.2, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath();
      ctx.arc(6.6, -21.1, 0.9, 0, Math.PI * 2);
      ctx.arc(14.4, -21.1, 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Front ear
      ctx.fillStyle = skinTop;
      ctx.strokeStyle = skinStroke;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(15.5, -18.8 - earBob, 4.6, 6, 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = earInner;
      ctx.beginPath();
      ctx.ellipse(15.3, -18.6 - earBob, 2.4, 3.5, 0.28, 0, Math.PI * 2);
      ctx.fill();

      // Sculpted rounded hippo cranium with characteristic raised eye brow bumps
      const headGrad = ctx.createRadialGradient(13, -9, 3, 14, -3, 22);
      headGrad.addColorStop(0, muzzleTop);
      headGrad.addColorStop(0.6, skinTop);
      headGrad.addColorStop(1, skinMid);
      ctx.fillStyle = headGrad;
      ctx.strokeStyle = skinStroke;
      ctx.lineWidth = 1.45;
      ctx.beginPath();
      ctx.moveTo(-4, 6);
      ctx.bezierCurveTo(-5, -8, 1, -18, 10, -19);
      ctx.bezierCurveTo(17, -20, 24, -16, 26, -10);
      ctx.bezierCurveTo(30, -5, 31, 4, 27, 11);
      ctx.bezierCurveTo(22, 16, 6, 16, -2, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft cheek jowl contour
      ctx.fillStyle = bellyBlush;
      ctx.globalAlpha = 0.36;
      ctx.beginPath();
      ctx.ellipse(11, 5.5, 8.5, 4.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Open mouth & lower jaw (hinged realistically at cheek back)
      const jaw = mouthOpen * 13.5;
      if (mouthOpen > 0.03) {
        // Lower jaw outer skin
        ctx.fillStyle = skinMid;
        ctx.strokeStyle = skinStroke;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.ellipse(26.5, 4.5 + jaw * 0.72, 14.5, 6.2, 0.14 * mouthOpen, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Warm rosy mouth interior
        ctx.fillStyle = '#a84462';
        ctx.beginPath();
        ctx.ellipse(26, 2.2 + jaw * 0.38, 13.8, 4.2 + jaw * 0.48, 0.06, 0, Math.PI * 2);
        ctx.fill();

        // Cute plump tongue
        ctx.fillStyle = '#f99ab0';
        ctx.beginPath();
        ctx.ellipse(27, 4.6 + jaw * 0.56, 8.5, 3.2, 0.08, 0, Math.PI * 2);
        ctx.fill();

        // Iconic rounded baby-hippo lower tusks + tiny upper teeth
        ctx.fillStyle = '#fffdf7';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 0.6;
        // Lower rounded tusks
        ctx.beginPath();
        ctx.roundRect(19.5, 2.5 + jaw * 0.62, 3.6, 4.2, 1.8);
        ctx.roundRect(30.5, 2.2 + jaw * 0.62, 3.6, 4.2, 1.8);
        ctx.fill();
        ctx.stroke();
        // Tiny upper pegs
        ctx.beginPath();
        ctx.roundRect(22, 0.2 - jaw * 0.06, 2.8, 2.6, 1.2);
        ctx.roundRect(29, 0.2 - jaw * 0.06, 2.8, 2.6, 1.2);
        ctx.fill();
      }

      // Soft peach-pink underside of upper lip
      ctx.fillStyle = muzzleLip;
      ctx.beginPath();
      ctx.ellipse(27.5, 4.6 - jaw * 0.2, 14.5, 5.2, -0.04, 0, Math.PI);
      ctx.fill();

      // Characteristic broad, squishy bilobed hippo snout
      const snoutGrad = ctx.createRadialGradient(25, -4 - jaw * 0.22, 2, 27, 0 - jaw * 0.22, 18);
      snoutGrad.addColorStop(0, muzzleTop);
      snoutGrad.addColorStop(0.75, skinTop);
      snoutGrad.addColorStop(1, skinMid);
      ctx.fillStyle = snoutGrad;
      ctx.strokeStyle = skinStroke;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(13.5, -1 - jaw * 0.2);
      ctx.bezierCurveTo(14, -10.5 - jaw * 0.22, 24, -12.5 - jaw * 0.22, 33, -9.5 - jaw * 0.22);
      ctx.bezierCurveTo(42.5, -6.5 - jaw * 0.22, 43.5, 3 - jaw * 0.2, 35.5, 5.8 - jaw * 0.18);
      ctx.bezierCurveTo(28.5, 8 - jaw * 0.18, 21, 7.2 - jaw * 0.18, 16, 4.5 - jaw * 0.18);
      ctx.bezierCurveTo(13.5, 3 - jaw * 0.18, 13, 1 - jaw * 0.2, 13.5, -1 - jaw * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Soft bilobed nose crease & rosy snout glow
      ctx.fillStyle = muzzleLip;
      ctx.globalAlpha = 0.34;
      ctx.beginPath();
      ctx.ellipse(30.5, 2.8 - jaw * 0.19, 8.8, 3.2, -0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Glossy wet-skin highlight across snout bridge
      ctx.fillStyle = highlight;
      ctx.beginPath();
      ctx.ellipse(26.5, -6.4 - jaw * 0.22, 7.2, 2.1, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Cute crescent hippo nostrils (flare slightly when mouth opens)
      const flare = 1 + mouthOpen * 0.25;
      ctx.fillStyle = dark ? '#2d273b' : '#433b52';
      ctx.beginPath();
      ctx.ellipse(27.5, -4.4 - jaw * 0.22, 2.1 * flare, 1.45 * flare, 0.28, 0, Math.PI * 2);
      ctx.ellipse(35.2, -4.2 - jaw * 0.22, 2.0 * flare, 1.4 * flare, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Tiny inner nostril sheen
      ctx.fillStyle = 'rgba(255, 240, 245, 0.32)';
      ctx.beginPath();
      ctx.arc(27.2, -5.0 - jaw * 0.22, 0.65, 0, Math.PI * 2);
      ctx.arc(34.9, -4.8 - jaw * 0.22, 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Subtle cute whisker-pore dots on snout pad
      ctx.fillStyle = skinStroke;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(23.5, -0.6 - jaw * 0.2, 0.55, 0, Math.PI * 2);
      ctx.arc(25.8, 0.6 - jaw * 0.2, 0.55, 0, Math.PI * 2);
      ctx.arc(33.2, 0.8 - jaw * 0.2, 0.55, 0, Math.PI * 2);
      ctx.arc(36.2, -0.3 - jaw * 0.2, 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Gentle smile corner when mouth is relaxed
      if (mouthOpen <= 0.12) {
        ctx.strokeStyle = skinStroke;
        ctx.lineWidth = 1.05;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(18.5, 2.8, 2.8, 0.15, 1.35);
        ctx.stroke();
        ctx.lineCap = 'butt';
      }

      // Soulful glossy hippo eye nestled under raised brow arch
      if (Math.sin(elapsed * 1.45) > 0.965) {
        ctx.strokeStyle = dark ? '#2a2438' : '#3d354d';
        ctx.lineWidth = 1.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(13.5, -10.4, 2.8, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.lineCap = 'butt';
      } else {
        // Subtle brow shadow & warm eye socket
        ctx.fillStyle = skinDeep;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.ellipse(13.4, -10.8, 3.6, 3.3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        // Main dark glossy eye
        ctx.fillStyle = '#1b1826';
        ctx.beginPath();
        ctx.arc(13.6, -10.8, 2.75, 0, Math.PI * 2);
        ctx.fill();

        // Warm hazel-amber lower iris crescent for lifelike warmth
        ctx.fillStyle = '#8a6246';
        ctx.beginPath();
        ctx.arc(13.8, -10.2, 1.8, 0.15, Math.PI - 0.15);
        ctx.fill();

        // Dual bright catchlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(14.5, -11.7, 0.95, 0, Math.PI * 2);
        ctx.arc(12.6, -10.1, 0.45, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft rosy cheek blush
      ctx.fillStyle = 'rgba(244, 158, 186, 0.56)';
      ctx.beginPath();
      ctx.ellipse(11.5, -4.8, 4.1, 2.1, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Tiny glistening water droplet pearls on shoulder & snout
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(-5, -11.5, 1.0, 0, Math.PI * 2);
      ctx.arc(-17, -6.5, 0.8, 0, Math.PI * 2);
      ctx.arc(31, -8.0 - jaw * 0.22, 0.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawItem = (ctx: CanvasRenderingContext2D, item: HippoItem) => {
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.scale(1.16, 1.16);
      ctx.rotate(item.rot);
      if (item.kind === 'watermelon') {
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.arc(0, -2, 16, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f0fdf4';
        ctx.beginPath();
        ctx.arc(0, -2, 13.5, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.arc(0, -2, 11.6, 0.14 * Math.PI, 0.86 * Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fecdd3';
        ctx.beginPath();
        ctx.arc(0, -2, 6, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(-3.5, 3.2, 1, 0, Math.PI * 2);
        ctx.arc(0.5, 5.2, 1, 0, Math.PI * 2);
        ctx.arc(4.2, 2.8, 1, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'mango') {
        ctx.fillStyle = '#fdba74';
        ctx.strokeStyle = '#ea9854';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10.5, 13.8, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.ellipse(-3, -4, 3.2, 5.5, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.ellipse(3.5, -13, 5.5, 2.6, -0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'tulip') {
        ctx.strokeStyle = '#86efac';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(0, 15);
        ctx.stroke();
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.ellipse(4, 11, 4.5, 2.2, -0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f9a8d4';
        ctx.beginPath();
        ctx.ellipse(-4.5, -2, 5.5, 8.8, -0.22, 0, Math.PI * 2);
        ctx.ellipse(4.5, -2, 5.5, 8.8, 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fce7f3';
        ctx.beginPath();
        ctx.ellipse(0, -3.5, 4.8, 9.6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.kind === 'lotus') {
        ctx.fillStyle = 'rgba(221, 214, 254, 0.42)';
        ctx.beginPath();
        ctx.arc(0, 0, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ddd6fe';
        ctx.beginPath();
        ctx.ellipse(-5.5, 0, 5.5, 8.6, -0.38, 0, Math.PI * 2);
        ctx.ellipse(5.5, 0, 5.5, 8.6, 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5f3ff';
        ctx.beginPath();
        ctx.ellipse(0, -2.5, 5.4, 9.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(253, 230, 138, 0.36)';
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.strokeStyle = '#d4a84f';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fffbeb';
        ctx.beginPath();
        ctx.arc(-4.2, -4.2, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawLagoonFlora = (
      ctx: CanvasRenderingContext2D,
      elapsed: number,
      dark: boolean,
      width: number,
    ) => {
      const reeds = [32, 54, 78, width - 82, width - 56, width - 34];
      for (let i = 0; i < reeds.length; i++) {
        const x = reeds[i];
        const sway = Math.sin(elapsed * 1.8 + i * 1.1) * 6;
        const h = 66 + (i % 3) * 18;
        ctx.strokeStyle = dark ? 'rgba(134, 239, 172, 0.34)' : 'rgba(110, 212, 165, 0.72)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(x, 430);
        ctx.quadraticCurveTo(x + sway * 0.5, 430 - h * 0.5, x + sway, 430 - h);
        ctx.stroke();
        if (i % 2 === 0) {
          ctx.fillStyle = dark ? '#a78bfa' : '#d8b4fe';
          ctx.beginPath();
          ctx.ellipse(x + sway, 430 - h + 4, 3.5, 9, 0.08, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const pads = [
        { x: width * 0.14, y: 452, flower: true, tint: '#fbcfe8' },
        { x: width * 0.34, y: 482, flower: false, tint: '' },
        { x: width * 0.66, y: 476, flower: true, tint: '#ddd6fe' },
        { x: width * 0.86, y: 448, flower: true, tint: '#fef08a' },
      ];
      for (let i = 0; i < pads.length; i++) {
        const pad = pads[i];
        const bob = Math.sin(elapsed * 1.9 + i) * 2;
        ctx.fillStyle = dark ? 'rgba(134, 239, 172, 0.32)' : 'rgba(167, 243, 208, 0.8)';
        ctx.beginPath();
        ctx.ellipse(pad.x, pad.y + bob, 26, 8.5, 0, 0.2, Math.PI * 1.88);
        ctx.lineTo(pad.x, pad.y + bob);
        ctx.closePath();
        ctx.fill();
        if (pad.flower) {
          ctx.fillStyle = pad.tint;
          ctx.beginPath();
          ctx.ellipse(pad.x - 4, pad.y + bob - 5, 4.5, 7, -0.35, 0, Math.PI * 2);
          ctx.ellipse(pad.x + 4, pad.y + bob - 5, 4.5, 7, 0.35, 0, Math.PI * 2);
          ctx.ellipse(pad.x, pad.y + bob - 6, 4.2, 7.8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

      const dark = isDarkCached;
      const s = stateRef.current;

      if (modeRef.current !== 'PAUSED') {
        s.elapsed += dt;
        for (const koi of s.bgKoi) {
          koi.x += koi.speed * koi.dir * dt;
          if (koi.dir > 0 && koi.x > Math.max(HIPPO_W, worldW) + 40) koi.x = -40;
          if (koi.dir < 0 && koi.x < -40) koi.x = Math.max(HIPPO_W, worldW) + 40;
        }
      }

      if (modeRef.current === 'PLAYING') {
        if (s.dashCooldown > 0) s.dashCooldown = Math.max(0, s.dashCooldown - dt);
        if (s.dashTimer > 0) s.dashTimer = Math.max(0, s.dashTimer - dt);
        if (inputRef.current.dashQueued) {
          inputRef.current.dashQueued = false;
          if (s.dashCooldown <= 0) {
            s.dashTimer = 0.18;
            s.dashCooldown = 0.42;
            s.ripples.push({
              x: s.hippoX,
              y: 420,
              r: 18,
              maxR: 72,
              life: 0.52,
              color: dark ? '#f5df9c' : '#ffffff',
            });
            playSfx('dash');
          }
        }

        const speed = 420 * (s.dashTimer > 0 ? 1.85 : 1);
        const prevHippoX = s.hippoX;
        if (inputRef.current.pointerX !== null) {
          const diff = inputRef.current.pointerX - s.hippoX;
          if (Math.abs(diff) > 3) {
            s.facing = diff > 0 ? 1 : -1;
            const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt * 1.4);
            s.hippoX += step;
            s.hippoVx = step / dt;
          } else {
            s.hippoVx *= Math.pow(0.002, dt);
          }
        } else {
          const dir = (inputRef.current.right ? 1 : 0) - (inputRef.current.left ? 1 : 0);
          if (dir === 0) {
            s.hippoVx *= Math.pow(0.002, dt);
          } else {
            s.facing = dir;
            s.hippoVx = dir * speed;
          }
          s.hippoX += s.hippoVx * dt;
        }
        s.hippoX = Math.max(58, Math.min(worldW - 58, s.hippoX));
        if (Math.abs(s.hippoX - prevHippoX) < 0.1 && inputRef.current.pointerX !== null) {
          s.hippoVx = 0;
        }

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          s.spawnTimer = 0.88 + Math.random() * 0.55;
          const roll = Math.random();
          const kind: HippoItem['kind'] =
            roll < 0.32
              ? 'watermelon'
              : roll < 0.56
                ? 'mango'
                : roll < 0.74
                  ? 'tulip'
                  : roll < 0.88
                    ? 'lotus'
                    : 'golden_melon';
          s.items.push({
            id: s.nextId++,
            x: 64 + Math.random() * Math.max(120, worldW - 128),
            y: -26,
            vy: 105 + Math.random() * 42,
            vx: (Math.random() - 0.5) * 22,
            kind,
            r: 18,
            rot: (Math.random() - 0.5) * 0.45,
            vRot: (Math.random() - 0.5) * 1.2,
          });
        }

        let mouthNear = false;
        const mouthX = s.hippoX + s.facing * 26;
        for (const item of s.items) {
          item.x += item.vx * dt;
          item.y += item.vy * dt;
          item.rot += item.vRot * dt;
          if (item.x < 34 || item.x > worldW - 34) item.vx *= -1;
          const dx = item.x - mouthX;
          const dy = item.y - 390;
          const distSq = dx * dx + dy * dy;
          if (distSq < 15625 && item.y < 418) mouthNear = true;
          if (!item.resolved && distSq <= 2304) {
            item.resolved = true;
            const pts =
              item.kind === 'golden_melon'
                ? 40
                : item.kind === 'lotus'
                  ? 30
                  : item.kind === 'tulip'
                    ? 25
                    : item.kind === 'mango'
                      ? 18
                      : 15;
            s.score += pts;
            s.caughtCount += 1;
            setScore(s.score);
            setTreats(s.caughtCount);
            if (s.score > bestRef.current) {
              setBest(s.score);
              writeHippoBest(s.score);
            }
            const textColor =
              item.kind === 'golden_melon' ? '#fef08a' : dark ? '#fff3cf' : '#2a4575';
            const sparkColor =
              item.kind === 'golden_melon'
                ? '#fde68a'
                : item.kind === 'lotus'
                  ? '#ddd6fe'
                  : item.kind === 'tulip'
                    ? '#fbcfe8'
                    : '#a7f3d0';
            addSparkles(mouthX, 384, 9, sparkColor);
            s.ripples.push({
              x: mouthX,
              y: 418,
              r: 10,
              maxR: 46,
              life: 0.44,
              color: item.kind === 'golden_melon' ? '#fde68a' : '#bae6fd',
            });
            s.popups.push({
              x: mouthX,
              y: 350,
              text: `+${pts}`,
              color: textColor,
              life: 0.95,
            });
            playSfx(item.kind === 'golden_melon' ? 'golden' : 'chomp');
          } else if (!item.resolved && item.y > 430) {
            item.resolved = true;
            s.ripples.push({
              x: item.x,
              y: 422,
              r: 8,
              maxR: 34,
              life: 0.4,
              color: dark ? 'rgba(186, 230, 253, 0.48)' : 'rgba(255, 255, 255, 0.8)',
            });
          }
        }
        s.items = s.items.filter((item) => !item.resolved && item.y < 596);
        s.mouthOpen += ((mouthNear ? 1 : 0) - s.mouthOpen) * Math.min(1, dt * 10);
      } else if (modeRef.current === 'TITLE_MENU') {
        s.hippoX = Math.min(Math.max(s.hippoX, 80), Math.max(80, worldW - 80));
        s.mouthOpen = 0.25 + 0.18 * Math.sin(s.elapsed * 2.1);
      }

      if (modeRef.current !== 'PAUSED') {
        for (const rip of s.ripples) {
          rip.life -= dt;
          rip.r += (rip.maxR - rip.r) * dt * 5;
        }
        s.ripples = s.ripples.filter((rip) => rip.life > 0);
        for (const sp of s.sparkles) {
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 130 * dt;
          sp.life -= dt;
        }
        s.sparkles = s.sparkles.filter((sp) => sp.life > 0);
        for (const pop of s.popups) {
          pop.y -= 26 * dt;
          pop.life -= dt;
        }
        s.popups = s.popups.filter((pop) => pop.life > 0);
      }

      const sunX = Math.min(148, worldW * 0.18);
      ensureGradients(dark, sunX);
      ctx.fillStyle = cachedSkyGrad!;
      ctx.fillRect(0, 0, worldW, 420);

      if (dark) {
        const stars: Array<[number, number]> = [
          [0.09, 54],
          [0.21, 96],
          [0.33, 42],
          [0.46, 78],
          [0.59, 36],
          [0.72, 88],
          [0.85, 48],
          [0.94, 108],
        ];
        ctx.fillStyle = '#f7e6b2';
        for (let i = 0; i < stars.length; i++) {
          const [rx, sy] = stars[i];
          ctx.globalAlpha = Math.max(0.05, 0.3 + 0.55 * Math.sin(s.elapsed * 2 + i * 1.4));
          ctx.beginPath();
          ctx.arc(rx * worldW, sy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = cachedSunHalo!;
      ctx.beginPath();
      ctx.arc(sunX, 92, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = dark ? '#f7e6b2' : '#fef08a';
      ctx.beginPath();
      ctx.arc(sunX, 92, 26, 0, Math.PI * 2);
      ctx.fill();

      const cloudSpan = Math.max(HIPPO_W, worldW) + 180;
      const clouds: Array<[number, number, number]> = [
        [270, 86, 56],
        [540, 62, 72],
        [810, 98, 60],
        [980, 66, 46],
      ];
      ctx.fillStyle = dark ? 'rgba(186, 214, 247, 0.1)' : 'rgba(255, 255, 255, 0.78)';
      for (const [cx, cy, r] of clouds) {
        const x = (((cx - s.elapsed * 4.5) % cloudSpan) + cloudSpan) % cloudSpan - 90;
        ctx.beginPath();
        ctx.ellipse(x, cy, r, 16, 0, 0, Math.PI * 2);
        ctx.ellipse(x - 24, cy + 5, r * 0.65, 11, 0, 0, Math.PI * 2);
        ctx.ellipse(x + 26, cy + 5, r * 0.62, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = dark ? 'rgba(30, 52, 102, 0.62)' : 'rgba(196, 222, 250, 0.56)';
      ctx.beginPath();
      ctx.moveTo(0, HIPPO_WATER_Y);
      ctx.quadraticCurveTo(worldW * 0.16, 286, worldW * 0.34, 350);
      ctx.quadraticCurveTo(worldW * 0.52, 274, worldW * 0.7, 344);
      ctx.quadraticCurveTo(worldW * 0.86, 294, worldW, 362);
      ctx.lineTo(worldW, 414);
      ctx.lineTo(0, 414);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = dark ? 'rgba(42, 71, 133, 0.55)' : 'rgba(182, 216, 244, 0.58)';
      ctx.beginPath();
      ctx.moveTo(0, HIPPO_WATER_Y);
      ctx.quadraticCurveTo(worldW * 0.22, 324, worldW * 0.46, 374);
      ctx.quadraticCurveTo(worldW * 0.72, 320, worldW, 378);
      ctx.lineTo(worldW, 414);
      ctx.lineTo(0, 414);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 3; i++) {
        const bx = (0.25 + i * 0.25) * worldW + Math.sin(s.elapsed * 0.9 + i * 2) * 32;
        const by = 318 + Math.cos(s.elapsed * 1.4 + i) * 14;
        const wing = 3.5 + Math.sin(s.elapsed * 12 + i) * 2.2;
        ctx.fillStyle = i === 0 ? '#fbcfe8' : i === 1 ? '#fde68a' : '#ddd6fe';
        ctx.beginPath();
        ctx.ellipse(bx - 3, by, wing, 3.2, -0.4, 0, Math.PI * 2);
        ctx.ellipse(bx + 3, by, wing, 3.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = cachedWaterBg!;
      ctx.fillRect(0, 402, worldW, 164);

      ctx.fillStyle = dark ? 'rgba(247, 230, 178, 0.14)' : 'rgba(255, 252, 232, 0.45)';
      for (let i = 0; i < 6; i++) {
        const ry = 424 + i * 20;
        const rw = 42 - i * 4 + Math.sin(s.elapsed * 2.4 + i) * 6;
        ctx.beginPath();
        ctx.ellipse(sunX + Math.sin(s.elapsed * 1.6 + i) * 5, ry, rw, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const koi of s.bgKoi) {
        ctx.save();
        ctx.translate(koi.x, koi.y + Math.sin(s.elapsed * 2.5 + koi.phase) * 4);
        ctx.scale(koi.dir, 1);
        ctx.fillStyle = koi.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, 10, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(-15, -4);
        ctx.lineTo(-15, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      drawLagoonFlora(ctx, s.elapsed, dark, worldW);
      for (const item of s.items) drawItem(ctx, item);
      drawHippo(
        ctx,
        s.hippoX,
        HIPPO_WATER_Y,
        s.facing,
        s.hippoVx,
        s.mouthOpen,
        s.dashTimer,
        s.elapsed,
        dark,
      );

      ctx.fillStyle = cachedWaveGrad!;
      ctx.beginPath();
      ctx.moveTo(0, HIPPO_H);
      for (let x = 0; x <= worldW + 22; x += 22) {
        const y = 416 + Math.sin(s.elapsed * 2.1 + x * 0.015) * 4.5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(worldW, HIPPO_H);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = dark ? 'rgba(247, 230, 178, 0.45)' : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= worldW + 22; x += 22) {
        const y = 416 + Math.sin(s.elapsed * 2.1 + x * 0.015) * 4.5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      for (const rip of s.ripples) {
        ctx.globalAlpha = Math.max(0, Math.min(1, rip.life * 2));
        ctx.strokeStyle = rip.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rip.x, rip.y, rip.r, rip.r * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const sp of s.sparkles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, sp.life / sp.maxLife));
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      for (const pop of s.popups) {
        ctx.globalAlpha = Math.max(0, Math.min(1, pop.life / 0.95));
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncCanvasSize();
            drawFrame(performance.now());
          })
        : null;
    resizeObserver?.observe(canvas);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const nextVisible = Boolean(entries[0]?.isIntersecting);
              if (nextVisible !== isVisible) {
                isVisible = nextVisible;
                if (isVisible) startLoop();
                else stopLoop();
              }
            },
            { threshold: 0.01 },
          )
        : null;
    intersectionObserver?.observe(canvas);

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            isDarkCached = document.documentElement.classList.contains('dark');
          })
        : null;
    mutationObserver?.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    drawFrame(lastTime);
    startLoop();
    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      mutationObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [playSfx]);

  const setPointerFromClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas || modeRef.current !== 'PLAYING') return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const worldW = (rect.width / rect.height) * HIPPO_H;
    const worldX = ((clientX - rect.left) / rect.width) * worldW;
    inputRef.current.pointerX = Math.max(58, Math.min(worldW - 58, worldX));
  };

  return (
    <section
      aria-labelledby="emanuel-hippo-heading"
      className={
        expanded
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-[#081226]/75 p-3 backdrop-blur-md sm:p-6'
          : 'relative z-[2] mt-8 w-full max-w-6xl'
      }
    >
      <div
        className={`gold-glitter-card w-full overflow-hidden rounded-[2rem] bg-[#f5faff]/92 p-4 backdrop-blur-md dark:bg-[#0e1b38]/92 sm:p-7 ${
          expanded ? 'max-h-[96vh] max-w-7xl overflow-y-auto shadow-2xl' : ''
        }`}
      >
        <div className="relative z-[1]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="gold-shimmer-text text-xs leading-none">
                  ✦
                </span>
                <h2
                  id="emanuel-hippo-heading"
                  className="font-display text-3xl font-medium tracking-tight text-[#1a2b4c] dark:text-[#f8f1dc]"
                >
                  Hippo Lagoon Catch
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-[#4b6187] dark:text-[#b8c7e4]">
                Lounging in a pastel lagoon · Gently catch drifting melons, mangoes &amp; blossoms
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#2d446e] dark:text-[#e8dfc4]">
              <span className="tabular-nums">
                Treats <strong className="font-semibold text-[#1a2b4c] dark:text-white">{treats}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Score <strong className="font-semibold text-[#1a2b4c] dark:text-white">{score}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Best <strong className="font-semibold text-[#1a2b4c] dark:text-white">{best}</strong>
              </span>

              {mode !== 'TITLE_MENU' && (
                <>
                  <button
                    type="button"
                    onClick={togglePause}
                    aria-label={mode === 'PAUSED' ? 'Resume game' : 'Pause game'}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#c6a154]/45 bg-white/80 px-2.5 text-xs font-medium text-[#6e4e12] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/35 dark:bg-[#081226]/80 dark:text-[#f5df9c] dark:hover:bg-[#132547]"
                  >
                    {mode === 'PAUSED' ? (
                      <Play className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Pause className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{mode === 'PAUSED' ? 'Resume' : 'Pause'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={startGame}
                    aria-label="Reset lagoon"
                    title="Reset"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#c6a154]/45 bg-white/80 text-[#6e4e12] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/35 dark:bg-[#081226]/80 dark:text-[#f5df9c] dark:hover:bg-[#132547]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? 'Unmute game sound effects' : 'Mute game sound effects'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#c6a154]/45 bg-white/80 text-[#6e4e12] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/35 dark:bg-[#081226]/80 dark:text-[#f5df9c] dark:hover:bg-[#132547]"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-label={expanded ? 'Exit full view' : 'Expand game screen'}
                title={expanded ? 'Exit full view' : 'Expand game screen'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#c6a154]/45 bg-white/80 text-[#6e4e12] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/35 dark:bg-[#081226]/80 dark:text-[#f5df9c] dark:hover:bg-[#132547]"
              >
                {expanded ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#c6a154]/40 shadow-inner dark:border-[#f5df9c]/25">
            <canvas
              ref={canvasRef}
              onPointerMove={(e) => setPointerFromClientX(e.clientX)}
              onPointerDown={(e) => {
                setPointerFromClientX(e.clientX);
                if (modeRef.current === 'PLAYING') {
                  inputRef.current.dashQueued = true;
                }
              }}
              className={`block w-full cursor-pointer touch-none select-none ${
                expanded
                  ? 'h-[62vh] min-h-[340px] max-h-[680px]'
                  : 'h-[320px] sm:h-[440px] lg:h-[540px]'
              }`}
            />

            {mode !== 'PLAYING' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-[#e0f2fe]/35 p-3 text-center backdrop-blur-[2px] dark:bg-[#061024]/50 sm:p-4">
                <div className="w-full max-w-[270px] rounded-2xl border border-[#f5df9c]/75 bg-[#f7fbff]/94 px-4 py-4 shadow-lg backdrop-blur-md dark:border-[#f5df9c]/35 dark:bg-[#0d1a36]/94 sm:max-w-sm sm:px-6 sm:py-5">
                  <p className="font-display text-xl font-medium text-[#1a2b4c] dark:text-[#f8f1dc] sm:text-2xl">
                    {mode === 'PAUSED' ? 'Lagoon Float' : 'Play with the Hippo'}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-[#4b6187] dark:text-[#b8c7e4] sm:mt-1.5 sm:text-xs sm:leading-relaxed">
                    {mode === 'PAUSED'
                      ? 'Drift peacefully in the lagoon and resume whenever you are ready.'
                      : 'Glide with your pointer or Arrow keys to chomp drifting fruits and flowers. Tap or press Space for a happy splash.'}
                  </p>
                  <button
                    type="button"
                    onClick={mode === 'PAUSED' ? togglePause : startGame}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-[#c6a154]/55 bg-gradient-to-r from-[#fff9e6] via-[#fae7ad] to-[#fef6d8] px-5 py-2 text-xs font-semibold text-[#543c0e] shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c6a154] dark:border-[#f5df9c]/45 dark:from-[#6d5019] dark:via-[#8f6a24] dark:to-[#6d5019] dark:text-[#fff7dc] sm:mt-4"
                  >
                    <span>{mode === 'PAUSED' ? 'Resume' : 'Start Game'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-[#4b6187] dark:text-[#b8c7e4]">
              Controls: Move pointer / ← → keys · Space or tap to splash · No losing
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={() => {
                  inputRef.current.pointerX = null;
                  inputRef.current.left = true;
                }}
                onPointerUp={() => {
                  inputRef.current.left = false;
                }}
                onPointerLeave={() => {
                  inputRef.current.left = false;
                }}
                onPointerCancel={() => {
                  inputRef.current.left = false;
                }}
                disabled={mode !== 'PLAYING'}
                aria-label="Move hippo left"
                className="inline-flex h-10 cursor-pointer select-none items-center gap-1 whitespace-nowrap rounded-xl border border-[#c6a154]/45 bg-white/85 px-3.5 text-xs font-medium text-[#6e4e12] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#f5df9c]/35 dark:bg-[#081226]/85 dark:text-[#f5df9c]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Left</span>
              </button>
              <button
                type="button"
                onPointerDown={() => {
                  inputRef.current.pointerX = null;
                  inputRef.current.right = true;
                }}
                onPointerUp={() => {
                  inputRef.current.right = false;
                }}
                onPointerLeave={() => {
                  inputRef.current.right = false;
                }}
                onPointerCancel={() => {
                  inputRef.current.right = false;
                }}
                disabled={mode !== 'PLAYING'}
                aria-label="Move hippo right"
                className="inline-flex h-10 cursor-pointer select-none items-center gap-1 whitespace-nowrap rounded-xl border border-[#c6a154]/45 bg-white/85 px-3.5 text-xs font-medium text-[#6e4e12] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#f5df9c]/35 dark:bg-[#081226]/85 dark:text-[#f5df9c]"
              >
                <span>Right</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});

const ORCA_BEST_KEY = 'kamal_orca_best_v2';
const ORCA_W = 1040;
const ORCA_H = 560;
const ORCA_SURFACE_Y = 288;

function readOrcaBest(): number {
  try {
    const val = Number(window.localStorage.getItem(ORCA_BEST_KEY));
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

function writeOrcaBest(val: number) {
  try {
    window.localStorage.setItem(ORCA_BEST_KEY, String(Math.floor(val)));
  } catch {
    // ignore
  }
}

function initialBubbles() {
  const arr = [];
  for (let i = 0; i < 22; i++) {
    arr.push({
      x: (i * 53) % ORCA_W,
      y: 318 + ((i * 37) % 222),
      r: 2 + (i % 4) * 1.3,
      speed: 14 + (i % 5) * 4,
      phase: i * 0.9,
    });
  }
  return arr;
}

function initialJellies() {
  const tints = [
    'rgba(251, 207, 232, 0.36)',
    'rgba(221, 214, 254, 0.34)',
    'rgba(167, 243, 208, 0.3)',
  ];
  return [
    { x: 240, y: 423, scale: 0.95, speed: 16, phase: 0.4, tint: tints[0] },
    { x: 580, y: 460, scale: 0.75, speed: 12, phase: 2.1, tint: tints[1] },
    { x: 870, y: 410, scale: 0.85, speed: 18, phase: 3.7, tint: tints[2] },
  ];
}

interface OrcaItem {
  id: number;
  x: number;
  y: number;
  kind: 'fish' | 'star' | 'tulip' | 'pearl';
  r: number;
  phase: number;
  tint: number;
  collected?: boolean;
}

interface OrcaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
  color: string;
}

interface OrcaPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

export const KamalOrcaGame = memo(function KamalOrcaGame() {
  const [mode, setMode] = useState<GameMode>('TITLE_MENU');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => readOrcaBest());
  const [collected, setCollected] = useState(0);
  const [muted, setMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<GameMode>('TITLE_MENU');
  modeRef.current = mode;
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const bestRef = useRef(best);
  bestRef.current = best;
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSfx = useCallback((kind: 'leap' | 'splash' | 'collect' | 'pearl') => {
    if (mutedRef.current || typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      audioCtxRef.current ||= new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (kind === 'leap') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(293.66, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.16);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      } else if (kind === 'splash') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(130, now + 0.14);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      } else if (kind === 'collect') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.14);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(739.99, now + 0.08);
        osc.frequency.setValueAtTime(880, now + 0.16);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      }
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    } catch {
      // ignore
    }
  }, []);

  const inputRef = useRef({ diveHeld: false, leapQueued: false });
  const stateRef = useRef({
    orcaX: 190,
    orcaY: ORCA_SURFACE_Y,
    orcaVy: 0,
    airJumpsLeft: 2,
    elapsed: 0,
    speed: 170,
    score: 0,
    collectedCount: 0,
    spawnTimer: 0.45,
    nextId: 1,
    wasUnderwater: false,
    items: [] as OrcaItem[],
    particles: [] as OrcaParticle[],
    popups: [] as OrcaPopup[],
    bgBubbles: initialBubbles(),
    bgJellies: initialJellies(),
  });

  const resetState = useCallback(() => {
    stateRef.current = {
      orcaX: 190,
      orcaY: ORCA_SURFACE_Y,
      orcaVy: 0,
      airJumpsLeft: 2,
      elapsed: 0,
      speed: 170,
      score: 0,
      collectedCount: 0,
      spawnTimer: 0.45,
      nextId: 1,
      wasUnderwater: false,
      items: [],
      particles: [],
      popups: [],
      bgBubbles: initialBubbles(),
      bgJellies: initialJellies(),
    };
    inputRef.current.diveHeld = false;
    inputRef.current.leapQueued = false;
    setScore(0);
    setCollected(0);
  }, []);

  const startGame = useCallback(() => {
    resetState();
    setMode('PLAYING');
    playSfx('leap');
  }, [playSfx, resetState]);

  const togglePause = useCallback(() => {
    setMode((prev) => (prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev));
  }, []);

  const queueLeap = useCallback(() => {
    if (modeRef.current === 'PLAYING') {
      inputRef.current.leapQueued = true;
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && expanded) {
        setExpanded(false);
        return;
      }
      if (modeRef.current !== 'PLAYING') return;
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        (document.activeElement as HTMLElement | null)?.isContentEditable
      ) {
        return;
      }
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) inputRef.current.leapQueued = true;
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        inputRef.current.diveHeld = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        inputRef.current.diveHeld = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [expanded]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let isDarkCached = document.documentElement.classList.contains('dark');

    let cw = canvas.clientWidth || 760;
    let ch = canvas.clientHeight || 440;
    let dpr = Math.min(2, window.devicePixelRatio || 1);
    let scale = ch / ORCA_H;
    let worldW = cw / scale;

    const syncCanvasSize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = canvas.clientWidth || 760;
      ch = canvas.clientHeight || 440;
      scale = ch / ORCA_H;
      worldW = cw / scale;
      const targetW = Math.round(cw * dpr);
      const targetH = Math.round(ch * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };
    syncCanvasSize();

    let gradKey = '';
    let cachedSkyGrad: CanvasGradient | null = null;
    let cachedAurora: CanvasGradient | null = null;
    let cachedMoonGlow: CanvasGradient | null = null;
    let cachedOceanGrad: CanvasGradient | null = null;
    let cachedFloorGrad: CanvasGradient | null = null;

    const ensureGradients = (dark: boolean, w: number, moonX: number) => {
      const nextKey = `${dark ? 1 : 0}:${Math.round(w)}:${Math.round(moonX)}`;
      if (
        gradKey === nextKey &&
        cachedSkyGrad &&
        cachedAurora &&
        cachedMoonGlow &&
        cachedOceanGrad &&
        cachedFloorGrad
      ) {
        return;
      }
      gradKey = nextKey;

      const sky = ctx.createLinearGradient(0, 0, 0, ORCA_SURFACE_Y);
      if (dark) {
        sky.addColorStop(0, '#140b1d');
        sky.addColorStop(0.42, '#231434');
        sky.addColorStop(0.78, '#2d1e48');
        sky.addColorStop(1, '#372b5e');
      } else {
        sky.addColorStop(0, '#ffeef7');
        sky.addColorStop(0.4, '#f8e9ff');
        sky.addColorStop(0.78, '#e8f1ff');
        sky.addColorStop(1, '#fff5fa');
      }
      cachedSkyGrad = sky;

      const aurora = ctx.createLinearGradient(0, 60, w, 180);
      aurora.addColorStop(0, '#fbcfe8');
      aurora.addColorStop(0.5, '#ddd6fe');
      aurora.addColorStop(1, '#bae6fd');
      cachedAurora = aurora;

      const moonGlow = ctx.createRadialGradient(moonX, 76, 8, moonX, 76, 64);
      moonGlow.addColorStop(0, dark ? 'rgba(243, 232, 255, 0.28)' : 'rgba(255, 255, 255, 0.72)');
      moonGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      cachedMoonGlow = moonGlow;

      const ocean = ctx.createLinearGradient(0, 278, 0, ORCA_H);
      if (dark) {
        ocean.addColorStop(0, '#3a3469');
        ocean.addColorStop(0.5, '#27224c');
        ocean.addColorStop(1, '#151233');
      } else {
        ocean.addColorStop(0, '#d6ecff');
        ocean.addColorStop(0.5, '#baddfc');
        ocean.addColorStop(1, '#9cc9f5');
      }
      cachedOceanGrad = ocean;

      const floor = ctx.createLinearGradient(0, 468, 0, ORCA_H);
      if (dark) {
        floor.addColorStop(0, '#1c1840');
        floor.addColorStop(1, '#120f2b');
      } else {
        floor.addColorStop(0, '#c8e1fc');
        floor.addColorStop(1, '#b6d5f7');
      }
      cachedFloorGrad = floor;
    };

    const addBurst = (x: number, y: number, count: number, color: string, scale = 1) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * Math.random();
        const vel = (36 + Math.random() * 98) * scale;
        s.particles.push({
          x,
          y,
          vx: Math.cos(angle) * vel * 0.72,
          vy: Math.sin(angle) * vel - 20,
          life: 0.55 + Math.random() * 0.4,
          maxLife: 0.95,
          r: 2.2 + Math.random() * 2.8,
          color,
        });
      }
    };

    const drawOrca = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      vy: number,
      elapsed: number,
      dark: boolean,
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1.22, 1.22);
      const tilt = Math.max(-0.52, Math.min(0.52, vy * 0.0011));
      ctx.rotate(tilt);

      const fluke = Math.sin(elapsed * 7.2) * 4.5;
      const bodyColor = dark ? '#262b4a' : '#2f3554';
      const highlightColor = dark ? '#3d4570' : '#4a527d';
      const finColor = dark ? '#31375c' : '#3d4469';

      ctx.strokeStyle = dark ? 'rgba(233, 213, 255, 0.25)' : 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-42, fluke * 0.6);
      ctx.quadraticCurveTo(-56, -4 + fluke * 0.3, -68, -1);
      ctx.stroke();

      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-26, 2);
      ctx.quadraticCurveTo(-40, -11 + fluke * 0.5, -47, -15 + fluke);
      ctx.quadraticCurveTo(-38, -1 + fluke * 0.2, -33, 2);
      ctx.quadraticCurveTo(-39, 7 + fluke * 0.2, -46, 16 + fluke);
      ctx.quadraticCurveTo(-38, 10 + fluke * 0.5, -26, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-3, -11);
      ctx.quadraticCurveTo(-11, -32, -19, -29);
      ctx.quadraticCurveTo(-14, -18, -15, -10);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-5, -13);
      ctx.quadraticCurveTo(-11, -27, -17, -27);
      ctx.stroke();

      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(33, 1);
      ctx.quadraticCurveTo(23, -15, -2, -14);
      ctx.quadraticCurveTo(-23, -12, -32, 1);
      ctx.quadraticCurveTo(-23, 12, 2, 13);
      ctx.quadraticCurveTo(25, 13, 33, 1);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = highlightColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(22, -6);
      ctx.quadraticCurveTo(4, -12, -18, -8);
      ctx.stroke();

      ctx.fillStyle = '#fffafc';
      ctx.beginPath();
      ctx.moveTo(29, 4);
      ctx.quadraticCurveTo(15, 14, -9, 11);
      ctx.quadraticCurveTo(-2, 4, 9, 5);
      ctx.quadraticCurveTo(19, 5, 29, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(233, 224, 248, 0.58)';
      ctx.beginPath();
      ctx.ellipse(-13, -5.5, 6.2, 2.5, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fffafc';
      ctx.beginPath();
      ctx.ellipse(14.5, -4.5, 5.6, 2.9, -0.18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e2238';
      ctx.beginPath();
      ctx.arc(21.5, -2.2, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(22.2, -2.8, 0.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(27, 1.5, 3.2, 0.2, 1.3);
      ctx.stroke();

      ctx.fillStyle = 'rgba(249, 168, 212, 0.74)';
      ctx.beginPath();
      ctx.ellipse(20.5, 2.2, 3.1, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = finColor;
      ctx.beginPath();
      ctx.moveTo(6, 7.5);
      ctx.quadraticCurveTo(0, 19.5, -10, 18.5);
      ctx.quadraticCurveTo(-6, 11.5, -1, 6.5);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const drawReef = (
      ctx: CanvasRenderingContext2D,
      elapsed: number,
      speed: number,
      dark: boolean,
      width: number,
    ) => {
      ctx.fillStyle = cachedFloorGrad!;
      ctx.beginPath();
      ctx.moveTo(0, ORCA_H);
      for (let x = 0; x <= width + 26; x += 26) {
        const y = 516 + Math.sin(x * 0.008 + elapsed * 0.25) * 11 + Math.cos(x * 0.017) * 5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, ORCA_H);
      ctx.closePath();
      ctx.fill();

      const span = Math.max(1260, width + 220);
      const scroll = (elapsed * speed * 0.36) % span;
      const kelpAnchors = [95, 195, 340, 490, 625, 790, 955, 1110];
      for (let i = 0; i < kelpAnchors.length; i++) {
        const kx = ((kelpAnchors[i] - scroll + span) % span) - 80;
        const ky = 526 + Math.sin(kx * 0.008 + elapsed * 0.25) * 9;
        const kh = 42 + (i % 3) * 18;
        const sway = Math.sin(elapsed * 1.9 + i * 1.1) * 9;
        ctx.strokeStyle = dark
          ? i % 2 === 0
            ? 'rgba(167, 243, 208, 0.26)'
            : 'rgba(196, 181, 253, 0.26)'
          : i % 2 === 0
            ? 'rgba(110, 231, 183, 0.56)'
            : 'rgba(167, 243, 208, 0.65)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(kx, ky);
        ctx.quadraticCurveTo(kx + sway * 0.5, ky - kh * 0.5, kx + sway, ky - kh);
        ctx.stroke();

        if (i % 2 === 0) {
          const cx = kx + 28;
          const cy = ky + 4;
          ctx.fillStyle = dark ? 'rgba(249, 168, 212, 0.25)' : 'rgba(249, 168, 212, 0.55)';
          ctx.beginPath();
          ctx.ellipse(cx - 7, cy - 13, 5, 12, -0.35, 0, Math.PI * 2);
          ctx.ellipse(cx + 7, cy - 13, 5, 12, 0.35, 0, Math.PI * 2);
          ctx.ellipse(cx, cy - 16, 5, 14, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const sx = kx + 24;
          const sy = ky + 6;
          ctx.fillStyle = dark ? 'rgba(254, 240, 138, 0.28)' : 'rgba(255, 245, 224, 0.8)';
          ctx.beginPath();
          ctx.arc(sx, sy, 7, Math.PI, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.lineCap = 'butt';
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);

      const dark = isDarkCached;
      const s = stateRef.current;
      s.orcaX = Math.min(190, Math.max(88, worldW * 0.24));

      if (modeRef.current !== 'PAUSED') {
        s.elapsed += dt;
        for (const bubble of s.bgBubbles) {
          bubble.y -= bubble.speed * dt;
          bubble.x -= s.speed * 0.14 * dt;
          if (bubble.y < 302) {
            bubble.y = 538;
            bubble.x = (bubble.x + 170) % Math.max(ORCA_W, worldW);
          }
          if (bubble.x < -10) bubble.x += Math.max(ORCA_W, worldW) + 20;
        }
        for (const jelly of s.bgJellies) {
          jelly.x -= (jelly.speed + s.speed * 0.12) * dt;
          if (jelly.x < -40) jelly.x = Math.max(ORCA_W, worldW) + 40;
        }
      }

      if (modeRef.current === 'PLAYING') {
        s.speed = Math.min(215, 170 + s.elapsed * 1.1);
        const waveY = ORCA_SURFACE_Y + Math.sin(s.elapsed * 2.1 + s.orcaX * 0.012) * 8;
        const underwater = s.orcaY > waveY + 6;
        if (underwater !== s.wasUnderwater) {
          addBurst(s.orcaX + 12, waveY, 10, dark ? '#e9d5ff' : '#ffffff', 0.9);
          playSfx('splash');
          s.wasUnderwater = underwater;
        }

        if (!underwater) {
          s.orcaVy += 780 * dt;
        } else {
          if (inputRef.current.diveHeld) {
            s.orcaVy += 540 * dt;
          } else {
            const buoyancy = (waveY - s.orcaY) * 6;
            s.orcaVy += buoyancy * dt;
            s.orcaVy *= Math.pow(0.18, dt);
          }
          s.airJumpsLeft = 2;
        }

        if (Math.abs(s.orcaY - waveY) < 22) s.airJumpsLeft = 2;
        if (inputRef.current.leapQueued) {
          inputRef.current.leapQueued = false;
          if (s.orcaY >= waveY - 24) {
            s.orcaVy = -465;
            s.airJumpsLeft = 2;
            addBurst(s.orcaX, waveY, 12, dark ? '#fbcfe8' : '#ffffff', 1);
            playSfx('leap');
          } else if (s.airJumpsLeft > 0) {
            s.orcaVy = -395;
            s.airJumpsLeft -= 1;
            addBurst(s.orcaX - 12, s.orcaY + 8, 8, '#fbcfe8', 0.8);
            playSfx('leap');
          }
        }
        if (inputRef.current.diveHeld && !underwater && s.orcaVy < 250) {
          s.orcaVy += 620 * dt;
        }

        s.orcaY += s.orcaVy * dt;
        if (s.orcaY < 42) {
          s.orcaY = 42;
          s.orcaVy = Math.max(0, s.orcaVy);
        }
        if (s.orcaY > 514) {
          s.orcaY = 514;
          s.orcaVy = Math.min(0, s.orcaVy);
        }

        if (underwater && Math.random() < 0.28) {
          s.particles.push({
            x: s.orcaX - 24,
            y: s.orcaY + (Math.random() - 0.5) * 14,
            vx: -34 - Math.random() * 24,
            vy: -30 - Math.random() * 24,
            life: 0.8,
            maxLife: 0.8,
            r: 2.2 + Math.random() * 2.4,
            color: 'rgba(255, 250, 252, 0.72)',
          });
        }

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          s.spawnTimer = 0.82 + Math.random() * 0.55;
          const roll = Math.random();
          let kind: OrcaItem['kind'] = 'fish';
          let y = 348 + Math.random() * 140;
          const r = 17;
          if (roll < 0.34) {
            kind = 'fish';
            y = 342 + Math.random() * 146;
          } else if (roll < 0.62) {
            kind = 'star';
            y = 74 + Math.random() * 140;
          } else if (roll < 0.84) {
            kind = 'tulip';
            y = 283;
          } else {
            kind = 'pearl';
            y = Math.random() < 0.5 ? 64 + Math.random() * 110 : 418 + Math.random() * 75;
          }
          s.items.push({
            id: s.nextId++,
            x: worldW + 46,
            y,
            kind,
            r,
            phase: Math.random() * Math.PI * 2,
            tint: Math.floor(Math.random() * 4),
          });
        }

        for (const item of s.items) {
          item.x -= s.speed * dt;
          if (item.kind === 'fish') {
            item.y += Math.sin(s.elapsed * 3.1 + item.phase) * 24 * dt;
          } else if (item.kind === 'tulip') {
            item.y = 283 + Math.sin(s.elapsed * 2.1 + item.x * 0.012) * 8;
          } else {
            item.y += Math.sin(s.elapsed * 2.4 + item.phase) * 14 * dt;
          }
          if (!item.collected) {
            const dx = item.x - s.orcaX;
            const dy = item.y - s.orcaY;
            const hitR = item.r + 30;
            if (dx * dx + dy * dy <= hitR * hitR) {
              item.collected = true;
              const pts =
                item.kind === 'pearl'
                  ? 35
                  : item.kind === 'tulip'
                    ? 25
                    : item.kind === 'star'
                      ? 20
                      : 15;
              s.score += pts;
              s.collectedCount += 1;
              setScore(s.score);
              setCollected(s.collectedCount);
              if (s.score > bestRef.current) {
                setBest(s.score);
                writeOrcaBest(s.score);
              }
              const sparkColor =
                item.kind === 'pearl'
                  ? '#fef08a'
                  : item.kind === 'tulip'
                    ? '#fbcfe8'
                    : item.kind === 'star'
                      ? '#e9d5ff'
                      : '#a7f3d0';
              addBurst(item.x, item.y, 13, sparkColor, 0.92);
              s.popups.push({
                x: item.x,
                y: item.y - 18,
                text: `+${pts}`,
                color: dark ? sparkColor : '#6b3e57',
                life: 0.95,
              });
              playSfx(item.kind === 'pearl' ? 'pearl' : 'collect');
            }
          }
        }
        s.items = s.items.filter((item) => !item.collected && item.x > -60);
      } else if (modeRef.current === 'TITLE_MENU') {
        s.orcaY = ORCA_SURFACE_Y + Math.sin(s.elapsed * 1.9) * 9;
        s.orcaVy = Math.cos(s.elapsed * 1.9) * 18;
      }

      if (modeRef.current !== 'PAUSED') {
        for (const p of s.particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 155 * dt;
          p.life -= dt;
        }
        s.particles = s.particles.filter((p) => p.life > 0);
        for (const pop of s.popups) {
          pop.y -= 26 * dt;
          pop.life -= dt;
        }
        s.popups = s.popups.filter((pop) => pop.life > 0);
      }

      const moonX = Math.max(180, worldW - 125);
      ensureGradients(dark, worldW, moonX);

      ctx.fillStyle = cachedSkyGrad!;
      ctx.fillRect(0, 0, worldW, 306);

      ctx.save();
      ctx.globalAlpha = dark ? 0.22 : 0.38;
      ctx.fillStyle = cachedAurora!;
      ctx.beginPath();
      ctx.moveTo(0, 140);
      for (let x = 0; x <= worldW + 40; x += 40) {
        const y = 115 + Math.sin(x * 0.006 + s.elapsed * 0.45) * 28;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(worldW, 210);
      ctx.lineTo(0, 210);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = cachedMoonGlow!;
      ctx.beginPath();
      ctx.arc(moonX, 76, 64, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = dark ? '#f8f5ff' : '#fffcff';
      ctx.beginPath();
      ctx.arc(moonX, 76, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = dark ? '#1c1029' : '#f8eafe';
      ctx.beginPath();
      ctx.arc(moonX + 10, 69, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const skyStars: Array<[number, number, number]> = [
        [0.08, 48, 1],
        [0.16, 88, 0.8],
        [0.25, 38, 1.1],
        [0.34, 74, 0.75],
        [0.44, 36, 1.2],
        [0.54, 82, 0.85],
        [0.64, 44, 1],
        [0.73, 92, 0.9],
        [0.82, 36, 0.7],
        [0.94, 114, 0.85],
      ];
      ctx.fillStyle = dark ? '#f3e8ff' : '#c084fc';
      for (let i = 0; i < skyStars.length; i++) {
        const [rx, sy, sr] = skyStars[i];
        const sx = rx * worldW;
        const alpha = Math.max(0.05, 0.32 + 0.5 * Math.sin(s.elapsed * 2.1 + i * 1.4));
        ctx.globalAlpha = dark ? alpha : alpha * 0.55;
        const r = 3.2 * sr;
        ctx.beginPath();
        ctx.moveTo(sx, sy - r);
        ctx.quadraticCurveTo(sx, sy, sx + r, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy + r);
        ctx.quadraticCurveTo(sx, sy, sx - r, sy);
        ctx.quadraticCurveTo(sx, sy, sx, sy - r);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const cloudSpan = Math.max(ORCA_W, worldW) + 180;
      const clouds: Array<[number, number, number]> = [
        [150, 92, 54],
        [430, 68, 66],
        [710, 102, 58],
        [960, 74, 48],
      ];
      for (const [cx, cy, r] of clouds) {
        const x = (((cx - s.elapsed * 5) % cloudSpan) + cloudSpan) % cloudSpan - 90;
        ctx.fillStyle = dark ? 'rgba(233, 213, 255, 0.08)' : 'rgba(255, 255, 255, 0.72)';
        ctx.beginPath();
        ctx.ellipse(x, cy, r, 16, 0, 0, Math.PI * 2);
        ctx.ellipse(x - 24, cy + 5, r * 0.65, 12, 0, 0, Math.PI * 2);
        ctx.ellipse(x + 26, cy + 6, r * 0.62, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const islandSpan = Math.max(ORCA_W, worldW) + 400;
      const islandScroll = (s.elapsed * s.speed * 0.08) % islandSpan;
      const drawIsland = (baseX: number, w: number, h: number, lighthouse: boolean) => {
        const ix = ((baseX - islandScroll + islandSpan) % islandSpan) - 200;
        ctx.fillStyle = dark ? 'rgba(62, 48, 102, 0.55)' : 'rgba(209, 219, 247, 0.78)';
        ctx.beginPath();
        ctx.moveTo(ix - w, 294);
        ctx.quadraticCurveTo(ix - w * 0.3, ORCA_SURFACE_Y - h, ix, ORCA_SURFACE_Y - h * 0.85);
        ctx.quadraticCurveTo(ix + w * 0.45, ORCA_SURFACE_Y - h * 0.6, ix + w, 294);
        ctx.closePath();
        ctx.fill();
        if (lighthouse) {
          const lx = ix + 12;
          const ly = ORCA_SURFACE_Y - h * 0.72;
          ctx.fillStyle = dark ? 'rgba(248, 250, 252, 0.35)' : 'rgba(255, 250, 252, 0.9)';
          ctx.fillRect(lx - 4, ly - 24, 8, 24);
          ctx.fillStyle = '#f9a8d4';
          ctx.beginPath();
          ctx.moveTo(lx - 6, ly - 24);
          ctx.lineTo(lx, ly - 32);
          ctx.lineTo(lx + 6, ly - 24);
          ctx.closePath();
          ctx.fill();
          const beamAlpha = 0.14 + 0.08 * Math.sin(s.elapsed * 2.2);
          ctx.fillStyle = `rgba(254, 240, 138, ${beamAlpha})`;
          ctx.beginPath();
          ctx.moveTo(lx, ly - 22);
          ctx.lineTo(lx - 86, ly - 44);
          ctx.lineTo(lx - 86, ly - 6);
          ctx.closePath();
          ctx.fill();
        }
      };
      drawIsland(260, 130, 42, false);
      drawIsland(Math.max(420, worldW * 0.72), 155, 48, true);

      ctx.fillStyle = dark ? 'rgba(67, 56, 117, 0.55)' : 'rgba(196, 224, 252, 0.75)';
      ctx.beginPath();
      ctx.moveTo(0, ORCA_H);
      for (let x = 0; x <= worldW + 20; x += 20) {
        const y = 283 + Math.sin(s.elapsed * 1.5 + x * 0.01 + 1.4) * 5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(worldW, ORCA_H);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = cachedOceanGrad!;
      ctx.beginPath();
      ctx.moveTo(0, ORCA_H);
      for (let x = 0; x <= worldW + 18; x += 18) {
        const y = ORCA_SURFACE_Y + Math.sin(s.elapsed * 2.1 + x * 0.012) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(worldW, ORCA_H);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      for (let i = 0; i < 4; i++) {
        const rx = (0.16 + i * 0.23) * worldW + Math.sin(s.elapsed * 0.55 + i) * 26;
        const ray = ctx.createLinearGradient(rx, ORCA_SURFACE_Y, rx - 70, 530);
        ray.addColorStop(0, dark ? 'rgba(233, 213, 255, 0.11)' : 'rgba(255, 255, 255, 0.34)');
        ray.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = ray;
        ctx.beginPath();
        ctx.moveTo(rx - 22, 292);
        ctx.lineTo(rx + 26, 292);
        ctx.lineTo(rx - 42, 540);
        ctx.lineTo(rx - 110, 540);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      drawReef(ctx, s.elapsed, s.speed, dark, worldW);

      for (const jelly of s.bgJellies) {
        const pulse = Math.sin(s.elapsed * 3.1 + jelly.phase);
        const jy = jelly.y + pulse * 6;
        ctx.save();
        ctx.translate(jelly.x, jy);
        ctx.scale(jelly.scale * (1 + pulse * 0.06), jelly.scale * (1 - pulse * 0.05));
        ctx.fillStyle = jelly.tint;
        ctx.beginPath();
        ctx.arc(0, 0, 14, Math.PI, Math.PI * 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = jelly.tint;
        ctx.lineWidth = 1.4;
        for (let tx = -8; tx <= 8; tx += 4) {
          ctx.beginPath();
          ctx.moveTo(tx, 0);
          ctx.quadraticCurveTo(tx + pulse * 3, 10, tx - pulse * 2, 20);
          ctx.stroke();
        }
        ctx.restore();
      }

      for (const bubble of s.bgBubbles) {
        const bx = bubble.x + Math.sin(s.elapsed * 2.4 + bubble.phase) * 4;
        ctx.strokeStyle = dark ? 'rgba(233, 213, 255, 0.32)' : 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx, bubble.y, bubble.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = dark ? 'rgba(233, 213, 255, 0.5)' : 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let x = 0; x <= worldW + 18; x += 18) {
        const y = ORCA_SURFACE_Y + Math.sin(s.elapsed * 2.1 + x * 0.012) * 8;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const fishFills = dark
        ? ['#fbcfe8', '#ddd6fe', '#a7f3d0', '#fed7aa']
        : ['#fff0f7', '#f3edff', '#ecfdf5', '#fff7ed'];
      const fishStrokes = ['#f472b6', '#a78bfa', '#34d399', '#fb923c'];

      for (const item of s.items) {
        ctx.save();
        ctx.translate(item.x, item.y);
        if (item.kind === 'fish') {
          const fill = fishFills[item.tint % 4];
          const stroke = fishStrokes[item.tint % 4];
          const wag = Math.sin(s.elapsed * 9 + item.phase) * 2.2;
          ctx.fillStyle = fill;
          ctx.strokeStyle = stroke;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.ellipse(-1, -7.5, 5, 3, -0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(11, 0);
          ctx.lineTo(22, -7 + wag);
          ctx.quadraticCurveTo(18, 0, 22, 7 + wag);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(0, 0, 13.5, 7.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = 'rgba(249, 168, 212, 0.45)';
          ctx.beginPath();
          ctx.arc(-4.5, 2, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.arc(-7, -1.6, 1.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (item.kind === 'tulip') {
          ctx.fillStyle = 'rgba(251, 207, 232, 0.36)';
          ctx.beginPath();
          ctx.arc(0, 0, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#86efac';
          ctx.beginPath();
          ctx.ellipse(0, 10, 12, 3.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f472b6';
          ctx.beginPath();
          ctx.ellipse(-5, -1, 5.8, 9, -0.22, 0, Math.PI * 2);
          ctx.ellipse(5, -1, 5.8, 9, 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fbcfe8';
          ctx.beginPath();
          ctx.ellipse(0, -2.5, 5.2, 10, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff5fa';
          ctx.beginPath();
          ctx.ellipse(-1.2, -5, 1.8, 4.5, -0.1, 0, Math.PI * 2);
          ctx.fill();
        } else if (item.kind === 'pearl') {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.34)';
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fbcfe8';
          ctx.strokeStyle = '#ec4899';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(0, 6, 13, 6.5, 0, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          const pearlGrad = ctx.createRadialGradient(-2.5, -3.5, 1, 0, -1, 9);
          pearlGrad.addColorStop(0, '#ffffff');
          pearlGrad.addColorStop(0.7, '#fef3c7');
          pearlGrad.addColorStop(1, '#fde68a');
          ctx.fillStyle = pearlGrad;
          ctx.beginPath();
          ctx.arc(0, -1, 8.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.rotate(s.elapsed * 0.9 + item.phase);
          ctx.fillStyle = 'rgba(233, 213, 255, 0.36)';
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fdf4ff';
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            const rad = i % 2 === 0 ? 13 : 5.4;
            if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
            else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      drawOrca(ctx, s.orcaX, s.orcaY, s.orcaVy, s.elapsed, dark);

      for (const p of s.particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      for (const pop of s.popups) {
        ctx.globalAlpha = Math.max(0, Math.min(1, pop.life / 0.95));
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncCanvasSize();
            drawFrame(performance.now());
          })
        : null;
    resizeObserver?.observe(canvas);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const nextVisible = Boolean(entries[0]?.isIntersecting);
              if (nextVisible !== isVisible) {
                isVisible = nextVisible;
                if (isVisible) startLoop();
                else stopLoop();
              }
            },
            { threshold: 0.01 },
          )
        : null;
    intersectionObserver?.observe(canvas);

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            isDarkCached = document.documentElement.classList.contains('dark');
          })
        : null;
    mutationObserver?.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    drawFrame(lastTime);
    startLoop();
    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      mutationObserver?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [playSfx]);

  return (
    <section
      aria-labelledby="kamal-orca-heading"
      className={
        expanded
          ? 'fixed inset-0 z-50 flex items-center justify-center bg-[#241320]/75 p-3 backdrop-blur-md sm:p-6'
          : 'relative z-[2] mt-8 w-full max-w-6xl'
      }
    >
      <div
        className={`silver-glitter-card w-full overflow-hidden rounded-[2rem] bg-[#fff7fb]/92 p-4 backdrop-blur-md dark:bg-[#241320]/92 sm:p-7 ${
          expanded ? 'max-h-[96vh] max-w-7xl overflow-y-auto shadow-2xl' : ''
        }`}
      >
        <div className="relative z-[1]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="silver-shimmer-text text-xs leading-none">
                  ✦
                </span>
                <h2
                  id="kamal-orca-heading"
                  className="font-display text-3xl font-medium tracking-tight text-[#331a28] dark:text-[#fcebf3]"
                >
                  Orca Wave Leap
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-[#6e4b5e] dark:text-[#d9b8c8]">
                A gentle endless swim · Leap for starlight &amp; blossoms, dive to the pastel reef
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#5e3d4f] dark:text-[#edd5e2]">
              <span className="tabular-nums">
                Collected{' '}
                <strong className="font-semibold text-[#331a28] dark:text-white">{collected}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Score <strong className="font-semibold text-[#331a28] dark:text-white">{score}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Best <strong className="font-semibold text-[#331a28] dark:text-white">{best}</strong>
              </span>

              {mode !== 'TITLE_MENU' && (
                <>
                  <button
                    type="button"
                    onClick={togglePause}
                    aria-label={mode === 'PAUSED' ? 'Resume game' : 'Pause game'}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#cbd5e1]/65 bg-white/80 px-2.5 text-xs font-medium text-[#334155] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94a3b8] dark:border-[#cbd5e1]/30 dark:bg-[#1b0d15]/80 dark:text-[#e2e8f0] dark:hover:bg-[#311726]"
                  >
                    {mode === 'PAUSED' ? (
                      <Play className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Pause className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{mode === 'PAUSED' ? 'Resume' : 'Pause'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={startGame}
                    aria-label="Reset swim"
                    title="Reset"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1]/65 bg-white/80 text-[#334155] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94a3b8] dark:border-[#cbd5e1]/30 dark:bg-[#1b0d15]/80 dark:text-[#e2e8f0] dark:hover:bg-[#311726]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setMuted((prev) => !prev)}
                aria-label={muted ? 'Unmute game sound effects' : 'Mute game sound effects'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1]/65 bg-white/80 text-[#334155] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94a3b8] dark:border-[#cbd5e1]/30 dark:bg-[#1b0d15]/80 dark:text-[#e2e8f0] dark:hover:bg-[#311726]"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                aria-label={expanded ? 'Exit full view' : 'Expand game screen'}
                title={expanded ? 'Exit full view' : 'Expand game screen'}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1]/65 bg-white/80 text-[#334155] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94a3b8] dark:border-[#cbd5e1]/30 dark:bg-[#1b0d15]/80 dark:text-[#e2e8f0] dark:hover:bg-[#311726]"
              >
                {expanded ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#e2e8f0]/80 shadow-inner dark:border-[#cbd5e1]/25">
            <canvas
              ref={canvasRef}
              onPointerDown={() => {
                if (modeRef.current === 'PLAYING') queueLeap();
              }}
              className={`block w-full cursor-pointer touch-none select-none ${
                expanded
                  ? 'h-[62vh] min-h-[340px] max-h-[680px]'
                  : 'h-[320px] sm:h-[440px] lg:h-[540px]'
              }`}
            />

            {mode !== 'PLAYING' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-[#fce7f3]/35 p-3 text-center backdrop-blur-[2px] dark:bg-[#140a12]/50 sm:p-4">
                <div className="w-full max-w-[270px] rounded-2xl border border-white/85 bg-[#fff8fb]/94 px-4 py-4 shadow-lg backdrop-blur-md dark:border-[#cbd5e1]/30 dark:bg-[#241320]/94 sm:max-w-sm sm:px-6 sm:py-5">
                  <p className="font-display text-xl font-medium text-[#331a28] dark:text-[#fcebf3] sm:text-2xl">
                    {mode === 'PAUSED' ? 'Quiet Float' : 'Swim with the orca'}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-[#6e4b5e] dark:text-[#d9b8c8] sm:mt-1.5 sm:text-xs sm:leading-relaxed">
                    {mode === 'PAUSED'
                      ? 'Take a breath by the pastel waves and resume whenever you like.'
                      : 'Tap or press Space / Up to leap through stars and tulips. Hold Down to glide through the coral reef.'}
                  </p>
                  <button
                    type="button"
                    onClick={mode === 'PAUSED' ? togglePause : startGame}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-[#94a3b8]/55 bg-gradient-to-r from-[#fff8fb] via-[#fce7f3] to-[#f3e8ff] px-5 py-2 text-xs font-semibold text-[#331a28] shadow-sm transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94a3b8] dark:border-[#e2e8f0]/45 dark:from-[#3b2033] dark:via-[#4a2840] dark:to-[#3b2033] dark:text-[#f8fafc] sm:mt-4"
                  >
                    <span>{mode === 'PAUSED' ? 'Resume' : 'Start Game'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] text-[#6e4b5e] dark:text-[#d9b8c8]">
              Keyboard: Space / ↑ to leap · ↓ to dive · No timers or losing
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onPointerDown={() => {
                  inputRef.current.diveHeld = true;
                }}
                onPointerUp={() => {
                  inputRef.current.diveHeld = false;
                }}
                onPointerLeave={() => {
                  inputRef.current.diveHeld = false;
                }}
                onPointerCancel={() => {
                  inputRef.current.diveHeld = false;
                }}
                disabled={mode !== 'PLAYING'}
                className="inline-flex h-10 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#cbd5e1]/75 bg-white/85 px-4 text-xs font-medium text-[#334155] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#cbd5e1]/30 dark:bg-[#1b0d15]/85 dark:text-[#e2e8f0]"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hold to Dive</span>
              </button>
              <button
                type="button"
                onPointerDown={queueLeap}
                disabled={mode !== 'PLAYING'}
                className="inline-flex h-10 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#cbd5e1]/80 bg-gradient-to-r from-[#fff5fa] to-[#f3e8ff] px-4 text-xs font-semibold text-[#331a28] transition-colors hover:to-[#e9d5ff] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#e2e8f0]/40 dark:from-[#3b2033] dark:to-[#4a2840] dark:text-[#f8fafc]"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Leap</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
