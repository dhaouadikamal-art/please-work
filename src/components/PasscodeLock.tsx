import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Delete, Lock } from 'lucide-react';

const PASSCODE = '2611';
const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

interface PasscodeLockProps {
  onUnlock: () => void;
}

export function PasscodeLock({ onUnlock }: PasscodeLockProps) {
  const [pin, setPin] = useState('');
  const [shake, setShake] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const triggerError = () => {
    setShake(true);
    if (shakeTimerRef.current !== null) {
      window.clearTimeout(shakeTimerRef.current);
    }
    shakeTimerRef.current = window.setTimeout(() => {
      setShake(false);
      setPin('');
      inputRef.current?.focus();
    }, 420);
  };

  const evaluatePin = (nextPin: string) => {
    if (nextPin.length < 4) return;
    if (nextPin === PASSCODE) {
      setUnlocking(true);
      window.setTimeout(() => {
        onUnlock();
      }, 180);
    } else {
      triggerError();
    }
  };

  const handleDigit = (digit: string) => {
    if (unlocking || shake || pin.length >= 4) return;
    const nextPin = `${pin}${digit}`;
    setPin(nextPin);
    evaluatePin(nextPin);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (unlocking || shake) return;
    if (pin === PASSCODE) {
      setUnlocking(true);
      window.setTimeout(() => {
        onUnlock();
      }, 180);
    } else {
      triggerError();
    }
  };

  return (
    <div className="canvas-lavender relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 py-10">
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-70"
      >
        <defs>
          <pattern
            id="lavender-lace-pattern"
            width="88"
            height="88"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M44 0 L88 44 L44 88 L0 44 Z"
              fill="none"
              stroke="#b794f4"
              strokeOpacity="0.28"
              strokeWidth="0.9"
            />
            <circle
              cx="44"
              cy="44"
              r="18"
              fill="none"
              stroke="#c4b5fd"
              strokeOpacity="0.34"
              strokeWidth="0.9"
            />
            <circle cx="44" cy="44" r="6" fill="#ffffff" fillOpacity="0.48" />
            <path
              d="M44 10 C47 24 64 41 78 44 C64 47 47 64 44 78 C41 64 24 47 10 44 C24 41 41 24 44 10 Z"
              fill="#ffffff"
              fillOpacity="0.22"
              stroke="#a78bfa"
              strokeOpacity="0.25"
              strokeWidth="0.7"
            />
            <circle cx="0" cy="0" r="3" fill="#ddd6fe" fillOpacity="0.65" />
            <circle cx="88" cy="0" r="3" fill="#ddd6fe" fillOpacity="0.65" />
            <circle cx="0" cy="88" r="3" fill="#ddd6fe" fillOpacity="0.65" />
            <circle cx="88" cy="88" r="3" fill="#ddd6fe" fillOpacity="0.65" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#lavender-lace-pattern)" />
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45 blur-3xl"
      />

      <main
        className={`relative z-10 w-full max-w-sm rounded-[2.25rem] border border-[#c4a7f5]/65 bg-white/72 px-7 py-9 text-center shadow-[0_28px_70px_-24px_rgba(109,68,184,0.3)] backdrop-blur-xl transition-all duration-200 sm:px-9 sm:py-10 ${
          unlocking ? 'scale-[0.98] opacity-0' : 'scale-100 opacity-100'
        } ${shake ? 'animate-pin-shake border-[#e11d48]/45' : ''}`}
      >
        <div
          aria-hidden="true"
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#c4a7f5]/65 bg-gradient-to-br from-white via-[#f5efff] to-[#e9dbff] text-[#6d45b5] shadow-xs"
        >
          <Lock className="h-5 w-5" />
        </div>

        <h1 className="font-display mt-5 text-3xl font-medium tracking-tight text-[#362157] sm:text-4xl">
          Enter password
        </h1>

        <form onSubmit={handleSubmit} className="mt-6">
          <div
            onClick={() => inputRef.current?.focus()}
            className="relative mx-auto flex max-w-[230px] cursor-text items-center justify-center gap-3"
          >
            <input
              ref={inputRef}
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                if (unlocking || shake) return;
                const cleaned = e.target.value.replace(/\D/g, '').slice(0, 4);
                setPin(cleaned);
                evaluatePin(cleaned);
              }}
              aria-label="Enter password"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
            {[0, 1, 2, 3].map((slot) => {
              const filled = slot < pin.length;
              const active = slot === pin.length && !shake;
              return (
                <div
                  key={slot}
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border transition-all duration-150 ${
                    shake
                      ? 'border-[#e11d48]/55 bg-[#fff1f2]/85'
                      : filled
                        ? 'border-[#8b5cf6]/70 bg-[#f5efff] shadow-[0_6px_16px_-10px_rgba(109,68,184,0.45)]'
                        : active
                          ? 'border-[#8b5cf6]/80 bg-white ring-2 ring-[#c4b5fd]/55'
                          : 'border-[#d4c0fa]/70 bg-white/80'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full transition-transform duration-150 ${
                      filled ? 'scale-100 bg-[#5b349e]' : 'scale-50 bg-[#c4b5fd]/45'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-6 grid max-w-[230px] grid-cols-3 gap-2.5">
            {KEYPAD_DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="font-display flex h-12 cursor-pointer items-center justify-center rounded-2xl border border-[#d6c4fb]/65 bg-white/80 text-xl font-medium text-[#3b2263] tabular-nums shadow-2xs transition-all duration-150 hover:border-[#a78bfa]/80 hover:bg-[#f6f0ff] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (unlocking || shake || pin.length === 0) return;
                setPin((prev) => prev.slice(0, -1));
              }}
              aria-label="Delete"
              className="flex h-12 cursor-pointer items-center justify-center rounded-2xl border border-[#d6c4fb]/55 bg-white/60 text-[#6d45b5] transition-all duration-150 hover:bg-[#f6f0ff] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]"
            >
              <Delete className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="font-display flex h-12 cursor-pointer items-center justify-center rounded-2xl border border-[#d6c4fb]/65 bg-white/80 text-xl font-medium text-[#3b2263] tabular-nums shadow-2xs transition-all duration-150 hover:border-[#a78bfa]/80 hover:bg-[#f6f0ff] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]"
            >
              0
            </button>
            <button
              type="submit"
              aria-label="Submit"
              className="flex h-12 cursor-pointer items-center justify-center rounded-2xl border border-[#9f7aea]/70 bg-gradient-to-br from-[#ede2ff] to-[#dcc6ff] text-[#3b2263] shadow-xs transition-all duration-150 hover:from-[#e6d6ff] hover:to-[#d0b4ff] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5cf6]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
