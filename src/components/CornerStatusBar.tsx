import { useEffect, useState, type FormEvent } from 'react';
import {
  BookOpen,
  Check,
  Coffee,
  Footprints,
  Headphones,
  Heart,
  Moon,
  Pencil,
  Smile,
  X,
} from 'lucide-react';
import { cornersStoreActions, useCornersStore, usePartnerIdentity } from '../lib/cornersStore';
import type { CornerName } from '../types';

const MAX_STATUS_LEN = 140;

const MOOD_PRESETS = [
  { key: 'missing_you', label: 'Missing you', Icon: Heart },
  { key: 'studying', label: 'Studying', Icon: BookOpen },
  { key: 'listening', label: 'Listening', Icon: Headphones },
  { key: 'resting', label: 'Resting', Icon: Coffee },
  { key: 'out_walking', label: 'Out walking', Icon: Footprints },
  { key: 'asleep', label: 'Asleep', Icon: Moon },
] as const;

const VALID_MOODS = new Set<string>(['', ...MOOD_PRESETS.map((m) => m.key)]);

export function CornerStatusBar({ corner }: { corner: CornerName }) {
  const isKamal = corner === 'kamal';
  const { snapshot } = useCornersStore();
  const { partner, authorUid } = usePartnerIdentity();
  const [editing, setEditing] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const record = snapshot.cornerStatuses[corner];
  const statusText = record?.text ?? '';
  const mood = record?.mood && VALID_MOODS.has(record.mood) ? record.mood : '';

  useEffect(() => {
    setEditing(false);
    setShowPresets(false);
    setErrorMsg(null);
  }, [corner]);

  const startEdit = () => {
    setDraft(statusText);
    setErrorMsg(null);
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setErrorMsg(null);
  };

  const saveStatus = async (nextText: string, nextMood: string): Promise<boolean> => {
    if (saving) return false;
    const text = nextText.trim().slice(0, MAX_STATUS_LEN);
    setSaving(true);
    setErrorMsg(null);
    try {
      await cornersStoreActions.saveCornerStatus({
        corner,
        text,
        mood: nextMood,
        updatedByUid: authorUid,
        updatedByName: partner,
        updatedAtMs: Date.now(),
      });
      return true;
    } catch {
      setErrorMsg('Could not save status right now. Please try again.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (await saveStatus(draft, mood)) {
      setEditing(false);
    }
  };

  const handleSelectMood = async (key: string) => {
    if (await saveStatus(statusText, mood === key ? '' : key)) {
      setShowPresets(false);
    }
  };

  const activePreset = MOOD_PRESETS.find((m) => m.key === mood) ?? null;

  const theme = isKamal
    ? {
        textClass: 'text-[#5b3549] dark:text-[#edd5e2]',
        placeholderClass: 'text-[#6b4457]/75 dark:text-[#d1a7bc]/70',
        inputClass:
          'border-[#94a3b8]/55 bg-white/85 text-[#2c1421] placeholder:text-[#6b4457]/55 focus:border-[#64748b] dark:border-[#cbd5e1]/40 dark:bg-[#170a12]/85 dark:text-[#fcebf3] dark:placeholder:text-[#d1a7bc]/55 dark:focus:border-[#e2e8f0]',
        btnClass:
          'border-[#94a3b8]/50 bg-white/80 text-[#334155] hover:bg-[#f1f5f9] dark:border-[#cbd5e1]/35 dark:bg-[#2c1421]/85 dark:text-[#e2e8f0] dark:hover:bg-[#3a1b2c]',
        presetActiveClass:
          'border-[#64748b]/80 bg-white text-[#2c1421] shadow-xs dark:border-[#e2e8f0]/65 dark:bg-[#3b1c2f] dark:text-white',
        presetIdleClass:
          'border-[#94a3b8]/35 bg-white/65 text-[#5b3549] hover:bg-white dark:border-[#cbd5e1]/20 dark:bg-[#24101c]/70 dark:text-[#edd5e2] dark:hover:bg-[#311726]',
        ringClass: 'focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc]',
      }
    : {
        textClass: 'text-[#283c63] dark:text-[#e8dfc4]',
        placeholderClass: 'text-[#42567a]/75 dark:text-[#b2c2e0]/70',
        inputClass:
          'border-[#c6a154]/55 bg-white/85 text-[#131f38] placeholder:text-[#42567a]/55 focus:border-[#8a641c] dark:border-[#f5df9c]/40 dark:bg-[#071022]/85 dark:text-[#f8f1dc] dark:placeholder:text-[#b2c2e0]/55 dark:focus:border-[#f5df9c]',
        btnClass:
          'border-[#c6a154]/50 bg-white/80 text-[#6e4e12] hover:bg-[#fef9e7] dark:border-[#f5df9c]/35 dark:bg-[#132547]/85 dark:text-[#f5df9c] dark:hover:bg-[#1a315c]',
        presetActiveClass:
          'border-[#a47a27]/80 bg-[#fffbeb] text-[#131f38] shadow-xs dark:border-[#f5df9c]/65 dark:bg-[#19305c] dark:text-[#f8f1dc]',
        presetIdleClass:
          'border-[#c6a154]/30 bg-white/65 text-[#283c63] hover:bg-white dark:border-[#f5df9c]/20 dark:bg-[#0d1933]/70 dark:text-[#e8dfc4] dark:hover:bg-[#132547]',
        ringClass: 'focus-visible:ring-[#c6a154] dark:focus-visible:ring-[#f5df9c]',
      };

  if (editing) {
    return (
      <form onSubmit={handleSubmit} className="mx-auto mt-4 max-w-md">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            maxLength={MAX_STATUS_LEN}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') cancelEdit();
            }}
            placeholder="Write a quiet status..."
            aria-label="Corner status"
            autoFocus
            className={`min-w-0 flex-1 rounded-xl border px-3 py-1.5 text-center text-sm italic outline-none focus-visible:ring-2 ${theme.inputClass} ${theme.ringClass}`}
          />
          <button
            type="submit"
            disabled={saving}
            aria-label="Save status"
            className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 ${theme.btnClass} ${theme.ringClass}`}
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={cancelEdit}
            aria-label="Cancel status edit"
            className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 ${theme.btnClass} ${theme.ringClass}`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        {errorMsg && <p className="mt-1.5 text-xs text-[#b91c1c] dark:text-[#fca5a5]">{errorMsg}</p>}
      </form>
    );
  }

  return (
    <div className="mt-4 flex flex-col items-center">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {activePreset && (
          <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${theme.textClass}`}>
            <activePreset.Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{activePreset.label}</span>
          </span>
        )}
        {activePreset && statusText && (
          <span aria-hidden="true" className={`text-xs opacity-60 ${theme.textClass}`}>
            ·
          </span>
        )}
        {statusText ? (
          <p className={`font-display text-xl italic ${theme.textClass}`}>{statusText}</p>
        ) : activePreset ? null : (
          <p className={`font-display text-lg italic ${theme.placeholderClass}`}>
            Add a quiet status...
          </p>
        )}

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={startEdit}
            aria-label={statusText ? 'Edit status' : 'Add status'}
            title={statusText ? 'Edit status' : 'Add status'}
            className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 ${theme.textClass} ${theme.ringClass}`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setShowPresets((prev) => !prev)}
            aria-expanded={showPresets}
            aria-label="Choose mood or activity preset"
            title="Set mood preset"
            className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 ${theme.textClass} ${theme.ringClass}`}
          >
            <Smile className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {showPresets && (
        <div
          role="group"
          aria-label="Mood and activity presets"
          className="mt-3 flex flex-wrap items-center justify-center gap-1.5"
        >
          {MOOD_PRESETS.map(({ key, label, Icon }) => {
            const active = mood === key;
            return (
              <button
                key={key}
                type="button"
                disabled={saving}
                aria-pressed={active}
                onClick={() => void handleSelectMood(key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 ${
                  active ? theme.presetActiveClass : theme.presetIdleClass
                } ${theme.ringClass}`}
              >
                <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      {errorMsg && <p className="mt-1.5 text-xs text-[#b91c1c] dark:text-[#fca5a5]">{errorMsg}</p>}
    </div>
  );
}
