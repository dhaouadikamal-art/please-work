import { memo, useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ArrowRight,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  ImagePlus,
  Moon,
  Pencil,
  Plus,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { cornersStoreActions, useCornersStore, usePartnerIdentity } from '../lib/cornersStore';
import type { FrontPolaroid, WeatherCondition, WeatherInfo } from '../types';

const MAX_CAPTION_LEN = 60;
const MAX_POLAROID_IMAGE_LEN = 240000;
const POLAROID_IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const POLAROID_TILTS = ['-rotate-3', 'rotate-2', '-rotate-2', 'rotate-3', '-rotate-1', 'rotate-2'];
const POLAROID_OFFSETS = ['mt-0', 'mt-1.5', 'mt-2.5', 'mt-2', 'mt-1', 'mt-0'];
const PIN_TINTS: Array<'blush' | 'sky' | 'birch'> = ['blush', 'sky', 'birch'];

async function preparePolaroidImage(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read selected image.'));
      el.src = objectUrl;
    });
    const maxDims = [760, 580, 440];
    const qualities = [0.84, 0.7, 0.56, 0.42];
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
        if (dataUrl.length <= MAX_POLAROID_IMAGE_LEN && POLAROID_IMAGE_RE.test(dataUrl)) {
          return dataUrl;
        }
      }
    }
    throw new Error('Image is too large to clip. Please pick a smaller photo.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function ClothespinSvg({ tint = 'birch' }: { tint?: 'birch' | 'blush' | 'sky' }) {
  const fill = tint === 'blush' ? '#f3d5e2' : tint === 'sky' ? '#d5e6f7' : '#eadbc8';
  const stroke = tint === 'blush' ? '#b98fa3' : tint === 'sky' ? '#83a1c2' : '#a89278';
  return (
    <svg
      width="14"
      height="22"
      viewBox="0 0 14 22"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none drop-shadow-[0_2px_2px_rgba(30,27,75,0.22)]"
    >
      <rect x="3.2" y="1" width="7.6" height="19.5" rx="2" fill={fill} stroke={stroke} strokeWidth="0.9" />
      <line x1="7" y1="1.5" x2="7" y2="20" stroke={stroke} strokeWidth="0.7" strokeOpacity="0.65" />
      <rect x="2.2" y="7.2" width="9.6" height="2.6" rx="1.2" fill="#f1f5f9" stroke="#64748b" strokeWidth="0.8" />
    </svg>
  );
}

export const PolaroidString = memo(function PolaroidString() {
  const { snapshot } = useCornersStore();
  const { partner, authorUid, setPartner } = usePartnerIdentity();
  const [listError, setListError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'favorites' | 'archived'>('all');

  const [addOpen, setAddOpen] = useState(false);
  const [pendingImage, setPendingImage] = useState('');
  const [pendingCaption, setPendingCaption] = useState('');
  const [preparingImg, setPreparingImg] = useState(false);
  const [savingNew, setSavingNew] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState(false);
  const [captionDraft, setCaptionDraft] = useState('');
  const [savingCaption, setSavingCaption] = useState(false);
  const [mutating, setMutating] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo(
    () =>
      [...snapshot.frontPolaroids].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.createdAtMs - b.createdAtMs,
      ),
    [snapshot.frontPolaroids],
  );

  const selected = useMemo(
    () => (selectedId ? items.find((item) => item.id === selectedId) ?? null : null),
    [items, selectedId],
  );

  const activeItems = useMemo(() => items.filter((item) => !item.archived), [items]);
  const favoriteItems = useMemo(() => activeItems.filter((item) => item.favorited), [activeItems]);
  const archivedItems = useMemo(() => items.filter((item) => item.archived), [items]);

  const visibleItems = useMemo(
    () => (filter === 'favorites' ? favoriteItems : filter === 'archived' ? archivedItems : activeItems),
    [filter, activeItems, favoriteItems, archivedItems],
  );

  const selectedActiveIndex = selected ? activeItems.findIndex((item) => item.id === selected.id) : -1;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setModalError('Please pick a JPG, PNG, or WebP photo.');
      return;
    }
    setModalError(null);
    setPreparingImg(true);
    try {
      const processed = await preparePolaroidImage(file);
      setPendingImage(processed);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Could not process that photo.');
    } finally {
      setPreparingImg(false);
    }
  };

  const handleAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pendingImage || !POLAROID_IMAGE_RE.test(pendingImage)) {
      setModalError('Please choose a photo first.');
      return;
    }
    const caption = pendingCaption.trim().slice(0, MAX_CAPTION_LEN);
    const maxSort = items.reduce((acc, item) => Math.max(acc, item.sortOrder), 0);
    const sortOrder = Math.max(Date.now(), maxSort + 100);
    setSavingNew(true);
    setModalError(null);
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `pol-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      await cornersStoreActions.createPolaroid({
        id,
        authorUid,
        authorName: partner,
        imageData: pendingImage,
        caption,
        sortOrder,
        favorited: false,
        archived: false,
        visibility: 'shared',
        createdAtMs: Date.now(),
      });
      setPendingImage('');
      setPendingCaption('');
      setAddOpen(false);
      setFilter('all');
    } catch {
      setModalError('Could not clip photo right now.');
    } finally {
      setSavingNew(false);
    }
  };

  const handleSaveCaption = async (item: FrontPolaroid) => {
    setSavingCaption(true);
    try {
      await cornersStoreActions.updatePolaroid(item.id, {
        caption: captionDraft.trim().slice(0, MAX_CAPTION_LEN),
      });
      setEditingCaption(false);
    } catch {
      setListError('Could not update caption right now.');
    } finally {
      setSavingCaption(false);
    }
  };

  const handleToggleFavorite = async (item: FrontPolaroid) => {
    if (mutating) return;
    setMutating(true);
    try {
      await cornersStoreActions.updatePolaroid(item.id, {
        favorited: !item.favorited,
      });
    } catch {
      setListError('Could not update favorite right now.');
    } finally {
      setMutating(false);
    }
  };

  const handleToggleArchive = async (item: FrontPolaroid) => {
    if (mutating) return;
    setMutating(true);
    try {
      await cornersStoreActions.updatePolaroid(item.id, {
        archived: !item.archived,
      });
      setSelectedId(null);
      setEditingCaption(false);
    } catch {
      setListError('Could not archive photo right now.');
    } finally {
      setMutating(false);
    }
  };

  const handleMoveOrder = async (item: FrontPolaroid, dir: -1 | 1) => {
    if (mutating || item.archived) return;
    const idx = activeItems.findIndex((p) => p.id === item.id);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= activeItems.length) return;
    const swapWith = activeItems[targetIdx];
    let nextOrderA = swapWith.sortOrder;
    const nextOrderB = item.sortOrder;
    if (nextOrderA === nextOrderB) {
      nextOrderA = idx < targetIdx ? nextOrderA + 1 : Math.max(0, nextOrderA - 1);
    }
    setMutating(true);
    try {
      await cornersStoreActions.reorderPolaroids(item.id, nextOrderA, swapWith.id, nextOrderB);
    } catch {
      setListError('Could not reorder photos right now.');
    } finally {
      setMutating(false);
    }
  };

  const handleDelete = async (item: FrontPolaroid) => {
    if (mutating) return;
    setMutating(true);
    try {
      await cornersStoreActions.deletePolaroid(item.id);
      setSelectedId(null);
      setEditingCaption(false);
    } catch {
      setListError('Could not remove photo right now.');
    } finally {
      setMutating(false);
    }
  };

  const hasFilters = favoriteItems.length > 0 || archivedItems.length > 0;

  return (
    <section aria-label="Polaroid photo string" className="relative z-[2] mt-6 w-full max-w-4xl px-2">
      {hasFilters && (
        <div className="mb-2 flex items-center justify-center">
          <div
            role="group"
            aria-label="Filter Polaroid string"
            className="inline-flex items-center gap-1 rounded-xl border border-[#94a3b8]/45 bg-white/60 p-1 backdrop-blur-sm dark:border-[#cbd5e1]/25 dark:bg-[#1b142d]/70"
          >
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] ${
                filter === 'all'
                  ? 'bg-white text-[#241b35] shadow-2xs dark:bg-[#2d2248] dark:text-[#f3ecfc]'
                  : 'text-[#5b4d78] hover:text-[#241b35] dark:text-[#c4b5d9] dark:hover:text-white'
              }`}
            >
              All <span className="tabular-nums opacity-75">({activeItems.length})</span>
            </button>
            {favoriteItems.length > 0 && (
              <button
                type="button"
                onClick={() => setFilter('favorites')}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] ${
                  filter === 'favorites'
                    ? 'bg-white text-[#241b35] shadow-2xs dark:bg-[#2d2248] dark:text-[#f3ecfc]'
                    : 'text-[#5b4d78] hover:text-[#241b35] dark:text-[#c4b5d9] dark:hover:text-white'
                }`}
              >
                Favorites <span className="tabular-nums opacity-75">({favoriteItems.length})</span>
              </button>
            )}
            {archivedItems.length > 0 && (
              <button
                type="button"
                onClick={() => setFilter('archived')}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] ${
                  filter === 'archived'
                    ? 'bg-white text-[#241b35] shadow-2xs dark:bg-[#2d2248] dark:text-[#f3ecfc]'
                    : 'text-[#5b4d78] hover:text-[#241b35] dark:text-[#c4b5d9] dark:hover:text-white'
                }`}
              >
                Archived <span className="tabular-nums opacity-75">({archivedItems.length})</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="relative mx-auto pt-4 pb-2">
        <svg
          viewBox="0 0 800 36"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-1.5 h-8 w-full"
        >
          <path
            d="M 10 8 Q 400 30 790 8"
            stroke="url(#polaroidStringGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="10" cy="8" r="2.5" fill="#94a3b8" fillOpacity="0.85" />
          <circle cx="790" cy="8" r="2.5" fill="#94a3b8" fillOpacity="0.85" />
          <defs>
            <linearGradient id="polaroidStringGrad" x1="0" y1="0" x2="800" y2="0" gradientUnits="userSpaceOnUse">
              <stop stopColor="#94a3b8" stopOpacity="0.55" />
              <stop offset="0.3" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="0.5" stopColor="#cbd5e1" stopOpacity="0.85" />
              <stop offset="0.7" stopColor="#ffffff" stopOpacity="0.92" />
              <stop offset="1" stopColor="#94a3b8" stopOpacity="0.55" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-[1] flex flex-wrap items-start justify-center gap-4 px-4 pt-2 sm:gap-5">
          {visibleItems.map((item, idx) => {
            const tilt = POLAROID_TILTS[idx % POLAROID_TILTS.length];
            const offset = POLAROID_OFFSETS[idx % POLAROID_OFFSETS.length];
            const tint = PIN_TINTS[idx % PIN_TINTS.length];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setEditingCaption(false);
                  setCaptionDraft(item.caption);
                }}
                aria-label={item.caption ? `View Polaroid: ${item.caption}` : 'View clipped Polaroid photo'}
                className={`group relative ${offset} ${tilt} w-[92px] cursor-pointer rounded-[4px] border border-[#cbd5e1]/70 bg-[#fffdf9] p-1.5 pb-2.5 text-center shadow-[0_14px_24px_-12px_rgba(71,85,105,0.48)] transition-transform duration-200 hover:z-10 hover:rotate-0 hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] dark:border-[#cbd5e1]/35 dark:bg-[#231b38] dark:shadow-[0_16px_26px_-12px_rgba(0,0,0,0.78)] dark:focus-visible:ring-[#f8fafc] sm:w-[100px] ${
                  item.archived ? 'opacity-75 grayscale-[25%]' : ''
                }`}
              >
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <ClothespinSvg tint={tint} />
                </span>
                {item.favorited && !item.archived && (
                  <span
                    aria-label="Favorite"
                    className="absolute right-1.5 top-1.5 z-[1] flex h-4 w-4 items-center justify-center rounded-full bg-white/90 text-[#8a641c] shadow-2xs dark:bg-[#161126]/90 dark:text-[#f5df9c]"
                  >
                    <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                  </span>
                )}
                <div className="aspect-square w-full overflow-hidden rounded-[2px] bg-[#f8fafc] dark:bg-[#161126]">
                  {item.imageData ? (
                    <img
                      src={item.imageData}
                      alt={item.caption || 'Shared Polaroid'}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : null}
                </div>
                <p className="font-display mt-1.5 truncate text-xs italic leading-tight text-[#4f4368] dark:text-[#e2d8f3]">
                  {item.caption || '✦'}
                </p>
              </button>
            );
          })}

          {filter !== 'archived' && (
            <button
              type="button"
              onClick={() => {
                setModalError(null);
                setAddOpen(true);
              }}
              aria-label="Add photo to Polaroid string"
              className="group relative mt-1 rotate-2 w-[92px] cursor-pointer rounded-[4px] border border-dashed border-[#94a3b8]/80 bg-white/75 p-1.5 pb-2.5 text-center shadow-[0_10px_20px_-12px_rgba(71,85,105,0.4)] backdrop-blur-sm transition-transform duration-200 hover:rotate-0 hover:-translate-y-1.5 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] dark:border-[#cbd5e1]/45 dark:bg-[#1e1732]/85 dark:hover:bg-[#271e40] dark:focus-visible:ring-[#f8fafc] sm:w-[100px]"
            >
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                <ClothespinSvg tint="birch" />
              </span>
              <div className="flex aspect-square w-full items-center justify-center rounded-[2px] border border-dashed border-[#cbd5e1]/80 bg-[#f8fafc]/65 text-[#64748b] transition-colors group-hover:text-[#334155] dark:border-[#cbd5e1]/25 dark:bg-[#140f24]/60 dark:text-[#cbd5e1] dark:group-hover:text-white">
                <Plus className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="font-display mt-1.5 truncate text-xs italic leading-tight text-[#475569] dark:text-[#cbd5e1]">
                add photo
              </p>
            </button>
          )}
        </div>

        {listError && (
          <p className="mt-2 text-center text-xs italic text-[#9f1239] dark:text-[#fda4af]">
            {listError}
          </p>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {addOpen &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Clip a Polaroid photo"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => setAddOpen(false)}
          >
            <div
              className="silver-glitter-card relative max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-[1.5rem] bg-[#fffdf9]/95 p-5 text-center shadow-2xl dark:bg-[#1b142d]/95"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close"
                className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#64748b] hover:bg-black/5 dark:text-[#cbd5e1] dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="font-display text-2xl font-medium text-[#241b35] dark:text-[#f3ecfc]">
                Clip a Polaroid
              </p>

              <form onSubmit={handleAddSubmit} className="mt-4 space-y-3">
                <div className="mx-auto w-48 rounded-[4px] border border-[#cbd5e1]/80 bg-[#fffdf9] p-2 pb-3 shadow-md dark:border-[#cbd5e1]/30 dark:bg-[#231b38]">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={preparingImg}
                    className="flex aspect-square w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[2px] border border-dashed border-[#cbd5e1] bg-[#f8fafc] text-[#64748b] transition-colors hover:border-[#94a3b8] dark:border-[#cbd5e1]/30 dark:bg-[#171128] dark:text-[#cbd5e1]"
                  >
                    {pendingImage ? (
                      <img
                        src={pendingImage}
                        alt="Selected Polaroid preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 px-2">
                        <ImagePlus className="h-6 w-6" aria-hidden="true" />
                        <span className="text-xs italic">
                          {preparingImg ? 'Preparing…' : 'Choose a photo'}
                        </span>
                      </div>
                    )}
                  </button>

                  <input
                    type="text"
                    value={pendingCaption}
                    onChange={(e) => setPendingCaption(e.target.value)}
                    maxLength={MAX_CAPTION_LEN}
                    placeholder="tiny caption (optional)"
                    aria-label="Polaroid caption"
                    className="mt-2.5 w-full border-b border-[#cbd5e1]/60 bg-transparent pb-0.5 text-center text-xs italic text-[#241b35] placeholder-[#94a3b8] focus:border-[#64748b] focus:outline-none dark:border-[#cbd5e1]/25 dark:text-[#f3ecfc] dark:placeholder-[#94a3b8]/70"
                  />
                </div>

                {pendingImage && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer text-xs italic text-[#475569] underline underline-offset-4 hover:text-[#241b35] dark:text-[#cbd5e1] dark:hover:text-white"
                  >
                    Pick another photo
                  </button>
                )}

                <div className="flex items-center justify-center gap-1.5 text-xs text-[#4f4368] dark:text-[#cbd5e1]">
                  <span>Clipping as:</span>
                  {(['Kamal', 'Emanuel'] as const).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setPartner(name)}
                      aria-pressed={partner === name}
                      className={`cursor-pointer rounded-lg border px-2.5 py-0.5 text-xs font-medium transition-colors ${
                        partner === name
                          ? 'border-[#64748b]/70 bg-white text-[#241b35] shadow-2xs dark:border-[#f8fafc]/50 dark:bg-[#2f244c] dark:text-white'
                          : 'border-[#94a3b8]/35 bg-transparent text-[#64748b] hover:bg-black/5 dark:border-[#cbd5e1]/20 dark:text-[#cbd5e1] dark:hover:bg-white/10'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                {modalError && (
                  <p className="text-xs italic text-[#9f1239] dark:text-[#fda4af]">
                    {modalError}
                  </p>
                )}

                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setAddOpen(false)}
                    className="cursor-pointer rounded-xl border border-[#94a3b8]/45 px-3.5 py-2 text-xs text-[#475569] transition-colors hover:bg-black/5 dark:border-[#cbd5e1]/30 dark:text-[#cbd5e1] dark:hover:bg-white/10 whitespace-nowrap shrink-0"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingNew || preparingImg || !pendingImage}
                    className="cursor-pointer rounded-xl border border-[#94a3b8]/75 bg-white px-4 py-2 text-xs text-[#241b35] shadow-sm transition-colors hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#cbd5e1]/45 dark:bg-[#2f244c] dark:text-[#f3ecfc] dark:hover:bg-[#3a2d5d] whitespace-nowrap shrink-0"
                  >
                    {savingNew ? 'Clipping…' : 'Clip to string'}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {selected &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Polaroid photo view"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => {
              setSelectedId(null);
              setEditingCaption(false);
            }}
          >
            <div
              className="relative max-h-[90dvh] w-full max-w-xs overflow-y-auto rounded-[6px] border border-[#cbd5e1]/80 bg-[#fffdf9] p-3.5 pb-5 text-center shadow-2xl dark:border-[#cbd5e1]/35 dark:bg-[#231b38]"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="absolute -top-4 left-1/2 -translate-x-1/2">
                <ClothespinSvg tint="birch" />
              </span>

              <button
                type="button"
                onClick={() => {
                  setSelectedId(null);
                  setEditingCaption(false);
                }}
                aria-label="Close Polaroid"
                className="absolute right-2 top-2 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/80 text-[#334155] shadow-sm hover:bg-white dark:bg-[#161126]/80 dark:text-[#f3ecfc]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <div className="aspect-square w-full overflow-hidden rounded-[2px] bg-[#f8fafc] dark:bg-[#140f24]">
                <img
                  src={selected.imageData}
                  alt={selected.caption || 'Clipped Polaroid'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              {editingCaption ? (
                <div className="mt-3 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={captionDraft}
                    onChange={(e) => setCaptionDraft(e.target.value)}
                    maxLength={MAX_CAPTION_LEN}
                    placeholder="Write a caption…"
                    aria-label="Edit Polaroid caption"
                    className="flex-1 border-b border-[#94a3b8]/70 bg-transparent pb-0.5 text-center text-sm italic text-[#241b35] focus:border-[#475569] focus:outline-none dark:border-[#cbd5e1]/40 dark:text-[#f3ecfc]"
                  />
                  <button
                    type="button"
                    disabled={savingCaption}
                    onClick={() => void handleSaveCaption(selected)}
                    className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-[#94a3b8]/60 px-2.5 py-1 text-xs text-[#241b35] hover:bg-black/5 dark:border-[#cbd5e1]/40 dark:text-[#f3ecfc]"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <p className="font-display mt-3 text-lg italic text-[#241b35] dark:text-[#f3ecfc]">
                  {selected.caption || '✦'}
                </p>
              )}

              <p className="mt-1 text-[11px] text-[#64748b] dark:text-[#cbd5e1]">
                clipped by {selected.authorName}
              </p>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 border-t border-[#cbd5e1]/40 pt-3 dark:border-[#cbd5e1]/20">
                {!selected.archived && (
                  <>
                    <button
                      type="button"
                      disabled={mutating || selectedActiveIndex <= 0}
                      onClick={() => void handleMoveOrder(selected, -1)}
                      aria-label="Move Polaroid left"
                      title="Move left"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#94a3b8]/45 text-[#475569] transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-35 dark:border-[#cbd5e1]/25 dark:text-[#cbd5e1] dark:hover:bg-white/10"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        mutating ||
                        selectedActiveIndex < 0 ||
                        selectedActiveIndex >= activeItems.length - 1
                      }
                      onClick={() => void handleMoveOrder(selected, 1)}
                      aria-label="Move Polaroid right"
                      title="Move right"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#94a3b8]/45 text-[#475569] transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-35 dark:border-[#cbd5e1]/25 dark:text-[#cbd5e1] dark:hover:bg-white/10"
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={mutating}
                      onClick={() => void handleToggleFavorite(selected)}
                      className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                        selected.favorited
                          ? 'border-[#c6a154]/70 bg-[#fffbeb] text-[#6e4e12] dark:border-[#f5df9c]/55 dark:bg-[#2f244c] dark:text-[#f5df9c]'
                          : 'border-[#94a3b8]/45 text-[#475569] hover:bg-black/5 dark:border-[#cbd5e1]/25 dark:text-[#cbd5e1] dark:hover:bg-white/10'
                      }`}
                    >
                      <Star
                        className={`h-3 w-3 ${selected.favorited ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{selected.favorited ? 'Favorited' : 'Favorite'}</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => void handleToggleArchive(selected)}
                  className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-lg border border-[#94a3b8]/45 px-2.5 py-1 text-xs text-[#475569] transition-colors hover:bg-black/5 dark:border-[#cbd5e1]/25 dark:text-[#cbd5e1] dark:hover:bg-white/10"
                >
                  {selected.archived ? (
                    <>
                      <ArchiveRestore className="h-3 w-3" aria-hidden="true" />
                      <span>Restore</span>
                    </>
                  ) : (
                    <>
                      <Archive className="h-3 w-3" aria-hidden="true" />
                      <span>Archive</span>
                    </>
                  )}
                </button>
              </div>

              <div className="mt-2.5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCaptionDraft(selected.caption);
                    setEditingCaption((prev) => !prev);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#475569] hover:text-[#241b35] dark:text-[#cbd5e1] dark:hover:text-white"
                >
                  <Pencil className="h-3 w-3" aria-hidden="true" />
                  <span>{editingCaption ? 'Cancel' : 'Edit caption'}</span>
                </button>
                <span aria-hidden="true" className="text-xs text-[#94a3b8]">
                  ·
                </span>
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => void handleDelete(selected)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#9f1239] hover:underline dark:text-[#fda4af]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Unclip</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
});

const LOCATIONS = [
  { key: 'indonesia', label: 'Indonesia', zoneLabel: 'WIB', timeZone: 'Asia/Jakarta' },
  { key: 'tunisia', label: 'Tunisia', zoneLabel: 'CET', timeZone: 'Africa/Tunis' },
] as const;

const timeFmtCache = new Map<string, Intl.DateTimeFormat>();
const hourFmtCache = new Map<string, Intl.DateTimeFormat>();
const dateFmtCache = new Map<string, Intl.DateTimeFormat>();

function getClockFormatters(timeZone: string) {
  let timeFmt = timeFmtCache.get(timeZone);
  if (!timeFmt) {
    timeFmt = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hourCycle: 'h23',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    timeFmtCache.set(timeZone, timeFmt);
  }
  let hourFmt = hourFmtCache.get(timeZone);
  if (!hourFmt) {
    hourFmt = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hourCycle: 'h23',
      hour: '2-digit',
    });
    hourFmtCache.set(timeZone, hourFmt);
  }
  let dateFmt = dateFmtCache.get(timeZone);
  if (!dateFmt) {
    dateFmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
    dateFmtCache.set(timeZone, dateFmt);
  }
  return { timeFmt, hourFmt, dateFmt };
}

function formatCityClock(date: Date, timeZone: string) {
  const { timeFmt, hourFmt, dateFmt } = getClockFormatters(timeZone);
  const time = timeFmt.format(date);
  const hour = Number(hourFmt.format(date));
  const dateText = dateFmt.format(date);
  return { time, dateText, isDay: hour >= 6 && hour < 18 };
}

function WeatherGlyph({ condition }: { condition: WeatherCondition }) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  switch (condition) {
    case 'clear_day':
      return <Sun className={cls} aria-hidden="true" />;
    case 'partly_cloudy':
      return <CloudSun className={cls} aria-hidden="true" />;
    case 'cloudy':
      return <Cloud className={cls} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={cls} aria-hidden="true" />;
    case 'storm':
      return <CloudLightning className={cls} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={cls} aria-hidden="true" />;
    default:
      return <Moon className={cls} aria-hidden="true" />;
  }
}

function CelestialMelodyButton({
  isDay,
  isPlaying,
  onToggleCrescent,
  isSunPlaying,
  onToggleSun,
}: {
  isDay: boolean;
  isPlaying: boolean;
  onToggleCrescent: () => void;
  isSunPlaying: boolean;
  onToggleSun: () => void;
}) {
  if (isDay) {
    return (
      <button
        type="button"
        onClick={onToggleSun}
        aria-label={isSunPlaying ? 'Pause day melody' : 'Play day melody'}
        aria-pressed={isSunPlaying}
        className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-all duration-200 hover:scale-125 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc] ${
          isSunPlaying
            ? 'bg-white/80 text-[#334155] ring-1 ring-[#94a3b8]/75 shadow-[0_0_14px_rgba(255,255,255,0.95)] dark:bg-white/15 dark:text-[#f8fafc] dark:ring-[#f8fafc]/60 dark:shadow-[0_0_16px_rgba(248,250,252,0.5)]'
            : 'text-[#64748b] hover:bg-white/50 dark:text-[#e2e8f0] dark:hover:bg-white/10'
        }`}
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="4.5"
            fill={isSunPlaying ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggleCrescent}
      aria-label={isPlaying ? 'Pause night melody' : 'Play night melody'}
      aria-pressed={isPlaying}
      className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-all duration-200 hover:scale-125 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#64748b] dark:focus-visible:ring-[#f8fafc] ${
        isPlaying
          ? 'bg-white/75 text-[#334155] ring-1 ring-[#94a3b8]/70 shadow-[0_0_14px_rgba(226,232,240,0.95)] dark:bg-white/15 dark:text-[#f8fafc] dark:ring-[#f8fafc]/60 dark:shadow-[0_0_16px_rgba(248,250,252,0.5)]'
          : 'text-[#64748b] hover:bg-white/50 dark:text-[#e2e8f0] dark:hover:bg-white/10'
      }`}
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill={isPlaying ? 'currentColor' : 'none'}
        aria-hidden="true"
      >
        <path
          d="M20.2 14.5A8.5 8.5 0 0 1 9.5 3.8a8.5 8.5 0 1 0 10.7 10.7Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

function WeatherSummary({ info }: { info: WeatherInfo }) {
  return (
    <p className="mt-1.5 inline-flex items-center justify-center gap-1.5 text-xs text-[#5b4d78] dark:text-[#d5c8eb]">
      <WeatherGlyph condition={info.condition} />
      {info.temperatureC !== null && (
        <>
          <span className="font-medium tabular-nums">{info.temperatureC}°C</span>
          <span aria-hidden="true">·</span>
        </>
      )}
      <span>{info.label}</span>
    </p>
  );
}

export const ClocksAndWeather = memo(function ClocksAndWeather({
  weather,
  isPlaying,
  onToggleCrescent,
  isSunPlaying,
  onToggleSun,
}: {
  weather: { indonesia: WeatherInfo; tunisia: WeatherInfo };
  isPlaying: boolean;
  onToggleCrescent: () => void;
  isSunPlaying: boolean;
  onToggleSun: () => void;
}) {
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));

  useEffect(() => {
    const syncClock = () => {
      if (document.hidden) return;
      const nextSec = Math.floor(Date.now() / 1000);
      setNowSec((prev) => (prev === nextSec ? prev : nextSec));
    };
    const id = window.setInterval(syncClock, 500);
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, []);

  const now = useMemo(() => new Date(nowSec * 1000), [nowSec]);
  const idClock = formatCityClock(now, LOCATIONS[0].timeZone);
  const tnClock = formatCityClock(now, LOCATIONS[1].timeZone);
  const bothDay = idClock.isDay && tnClock.isDay;
  const bothNight = !idClock.isDay && !tnClock.isDay;

  return (
    <section
      aria-label="Current time and weather in Indonesia and Tunisia"
      className="silver-glitter-card relative z-[2] mt-6 w-full max-w-4xl overflow-hidden rounded-[1.75rem] bg-white/58 px-6 py-6 backdrop-blur-md dark:bg-[#161126]/82 sm:px-12 sm:py-7"
    >
      <div className="relative z-[1] grid grid-cols-1 gap-6 sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-8">
        <div className="text-center">
          <div className="inline-flex min-h-7 items-center justify-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#475569] dark:text-[#cbd5e1]">
            <CelestialMelodyButton
              isDay={idClock.isDay}
              isPlaying={isPlaying}
              onToggleCrescent={onToggleCrescent}
              isSunPlaying={isSunPlaying}
              onToggleSun={onToggleSun}
            />
            <span>
              {LOCATIONS[0].label} · {LOCATIONS[0].zoneLabel}
            </span>
          </div>
          <p className="font-display mt-1.5 text-4xl font-medium tracking-tight text-[#241b35] tabular-nums dark:text-[#f3ecfc] sm:text-[2.75rem]">
            {idClock.time}
          </p>
          <p className="mt-1 text-xs text-[#4f4368] dark:text-[#c4b5d9]">{idClock.dateText}</p>
          <WeatherSummary info={weather.indonesia} />
        </div>

        <div className="flex flex-col items-center justify-center gap-1.5">
          <svg
            width="84"
            height="28"
            viewBox="0 0 84 28"
            fill="none"
            aria-hidden="true"
            className="hidden text-[#94a3b8] dark:text-[#cbd5e1] sm:block"
          >
            <path
              d="M4 22C22 4 62 4 80 22"
              stroke="currentColor"
              strokeOpacity="0.65"
              strokeWidth="1"
              strokeDasharray="2 3"
            />
            <circle cx="4" cy="22" r="2" fill="currentColor" fillOpacity="0.7" />
            <circle cx="80" cy="22" r="2" fill="currentColor" fillOpacity="0.7" />
          </svg>
          {bothDay ? (
            <CelestialMelodyButton
              isDay={false}
              isPlaying={isPlaying}
              onToggleCrescent={onToggleCrescent}
              isSunPlaying={isSunPlaying}
              onToggleSun={onToggleSun}
            />
          ) : bothNight ? (
            <CelestialMelodyButton
              isDay={true}
              isPlaying={isPlaying}
              onToggleCrescent={onToggleCrescent}
              isSunPlaying={isSunPlaying}
              onToggleSun={onToggleSun}
            />
          ) : (
            <span aria-hidden="true" className="silver-shimmer-text text-xs leading-none">
              ✦
            </span>
          )}
          <div aria-hidden="true" className="silver-divider h-px w-24 sm:w-16" />
        </div>

        <div className="text-center">
          <div className="inline-flex min-h-7 items-center justify-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#475569] dark:text-[#cbd5e1]">
            <CelestialMelodyButton
              isDay={tnClock.isDay}
              isPlaying={isPlaying}
              onToggleCrescent={onToggleCrescent}
              isSunPlaying={isSunPlaying}
              onToggleSun={onToggleSun}
            />
            <span>
              {LOCATIONS[1].label} · {LOCATIONS[1].zoneLabel}
            </span>
          </div>
          <p className="font-display mt-1.5 text-4xl font-medium tracking-tight text-[#241b35] tabular-nums dark:text-[#f3ecfc] sm:text-[2.75rem]">
            {tnClock.time}
          </p>
          <p className="mt-1 text-xs text-[#4f4368] dark:text-[#c4b5d9]">{tnClock.dateText}</p>
          <WeatherSummary info={weather.tunisia} />
        </div>
      </div>
    </section>
  );
});

function isZoneDay(timeZone: string): boolean {
  const { hourFmt } = getClockFormatters(timeZone);
  const hour = Number(hourFmt.format(new Date()));
  return hour >= 6 && hour < 18;
}

function mapWeatherCode(code: number, isDay: boolean): { condition: WeatherCondition; label: string } {
  if (!isDay && (code === 0 || code === 1)) {
    return { condition: 'night', label: code === 0 ? 'Clear night' : 'Starlit sky' };
  }
  if (code === 0) return { condition: 'clear_day', label: 'Clear sky' };
  if (code === 1 || code === 2) return { condition: 'partly_cloudy', label: 'Partly cloudy' };
  if (code === 3) return { condition: 'cloudy', label: 'Overcast' };
  if (code === 45 || code === 48) return { condition: 'fog', label: 'Misty' };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { condition: 'rain', label: code >= 63 || code >= 81 ? 'Rainy' : 'Light rain' };
  }
  if (code >= 95 && code <= 99) return { condition: 'storm', label: 'Thunderstorm' };
  if (code >= 71 && code <= 86) return { condition: 'cloudy', label: 'Chilly' };
  return {
    condition: isDay ? 'partly_cloudy' : 'night',
    label: isDay ? 'Mild sky' : 'Quiet night',
  };
}

function fallbackWeather(timeZone: string): WeatherInfo {
  const isDay = isZoneDay(timeZone);
  return {
    temperatureC: null,
    condition: isDay ? 'clear_day' : 'night',
    label: isDay ? 'Open sky' : 'Night sky',
  };
}

async function fetchLocationWeather(lat: number, lon: number, timeZone: string): Promise<WeatherInfo> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=${encodeURIComponent(timeZone)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Weather unavailable');
  const data = (await res.json()) as {
    current?: { temperature_2m?: number; weather_code?: number; is_day?: number };
  };
  const current = data.current;
  if (!current || typeof current.weather_code !== 'number') {
    throw new Error('Weather missing');
  }
  const isDay = typeof current.is_day === 'number' ? current.is_day === 1 : isZoneDay(timeZone);
  const mapped = mapWeatherCode(current.weather_code, isDay);
  const temperatureC = typeof current.temperature_2m === 'number' ? Math.round(current.temperature_2m) : null;
  return { temperatureC, condition: mapped.condition, label: mapped.label };
}

export function useSharedWeather() {
  const [weather, setWeather] = useState<{ indonesia: WeatherInfo; tunisia: WeatherInfo }>(() => ({
    indonesia: fallbackWeather('Asia/Jakarta'),
    tunisia: fallbackWeather('Africa/Tunis'),
  }));

  useEffect(() => {
    let active = true;
    const refresh = () => {
      Promise.allSettled([
        fetchLocationWeather(-6.2088, 106.8456, 'Asia/Jakarta'),
        fetchLocationWeather(36.8065, 10.1815, 'Africa/Tunis'),
      ]).then(([idRes, tnRes]) => {
        if (!active) return;
        setWeather((prev) => ({
          indonesia: idRes.status === 'fulfilled' ? idRes.value : prev.indonesia,
          tunisia: tnRes.status === 'fulfilled' ? tnRes.value : prev.tunisia,
        }));
      });
    };
    refresh();
    const timer = window.setInterval(refresh, 900000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return weather;
}
