import { useEffect, useState } from 'react';
import type {
  ConstellationLine,
  ConstellationStar,
  CornerName,
  CornerNote,
  CornerStatusRecord,
  CornersStoreSnapshot,
  FrontPolaroid,
  NoteComment,
  PartnerName,
  SavedConstellation,
  ShootingStarWish,
} from '../types';

const IDB_NAME = 'our_corners_permanent_v1';
const IDB_STORE = 'snapshots';
const IDB_KEY = 'shared';
const PARTNER_STORAGE_KEY = 'our_corners_partner_v1';

function createEmptySnapshot(): CornersStoreSnapshot {
  return {
    cornerNotes: [],
    noteComments: [],
    cornerStatuses: { kamal: null, emanuel: null },
    frontPolaroids: [],
    constellationStars: [],
    constellationLines: [],
    savedConstellations: [],
    shootingStarWishes: [],
  };
}

function normalizeSnapshot(raw: unknown): CornersStoreSnapshot {
  const base = createEmptySnapshot();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  if (Array.isArray(obj.cornerNotes)) base.cornerNotes = obj.cornerNotes as CornerNote[];
  if (Array.isArray(obj.noteComments)) base.noteComments = obj.noteComments as NoteComment[];
  if (obj.cornerStatuses && typeof obj.cornerStatuses === 'object') {
    const st = obj.cornerStatuses as Record<string, unknown>;
    base.cornerStatuses = {
      kamal: (st.kamal as CornerStatusRecord | null) ?? null,
      emanuel: (st.emanuel as CornerStatusRecord | null) ?? null,
    };
  }
  if (Array.isArray(obj.frontPolaroids)) base.frontPolaroids = obj.frontPolaroids as FrontPolaroid[];
  if (Array.isArray(obj.constellationStars)) {
    base.constellationStars = obj.constellationStars as ConstellationStar[];
  }
  if (Array.isArray(obj.constellationLines)) {
    base.constellationLines = obj.constellationLines as ConstellationLine[];
  }
  if (Array.isArray(obj.savedConstellations)) {
    base.savedConstellations = obj.savedConstellations as SavedConstellation[];
  }
  if (Array.isArray(obj.shootingStarWishes)) {
    base.shootingStarWishes = obj.shootingStarWishes as ShootingStarWish[];
  }
  return base;
}

function readFromIndexedDB(): Promise<CornersStoreSnapshot | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        try {
          const tx = db.transaction(IDB_STORE, 'readonly');
          const store = tx.objectStore(IDB_STORE);
          const getReq = store.get(IDB_KEY);
          getReq.onsuccess = () => {
            resolve(getReq.result ? normalizeSnapshot(getReq.result) : null);
          };
          getReq.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function writeToIndexedDB(snapshot: CornersStoreSnapshot): Promise<void> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        try {
          const tx = db.transaction(IDB_STORE, 'readwrite');
          const store = tx.objectStore(IDB_STORE);
          store.put(snapshot, IDB_KEY);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      };
      req.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

type StoreListener = (snapshot: CornersStoreSnapshot) => void;

let currentSnapshot: CornersStoreSnapshot = createEmptySnapshot();
let storeReady = false;
let initPromise: Promise<void> | null = null;
let serverAvailable = true;
let pollTimer: number | null = null;
const listeners = new Set<StoreListener>();

function emitSnapshot() {
  for (const fn of listeners) {
    fn(currentSnapshot);
  }
}

function isEmptySnapshot(s: CornersStoreSnapshot): boolean {
  return (
    s.cornerNotes.length === 0 &&
    s.noteComments.length === 0 &&
    !s.cornerStatuses.kamal &&
    !s.cornerStatuses.emanuel &&
    s.frontPolaroids.length === 0 &&
    s.constellationStars.length === 0 &&
    s.constellationLines.length === 0 &&
    s.savedConstellations.length === 0 &&
    s.shootingStarWishes.length === 0
  );
}

async function fetchServerStore(): Promise<{ snapshot: CornersStoreSnapshot } | null> {
  try {
    const res = await fetch('/api/store', { cache: 'no-store' });
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }
    const data = (await res.json()) as { snapshot?: unknown };
    if (!data?.snapshot) return null;
    return { snapshot: normalizeSnapshot(data.snapshot) };
  } catch {
    return null;
  }
}

function startBackgroundSync() {
  if (typeof window === 'undefined' || pollTimer !== null) return;
  pollTimer = window.setInterval(() => {
    if (document.hidden || listeners.size === 0 || !serverAvailable) return;
    void fetchServerStore().then((res) => {
      if (!res) return;
      currentSnapshot = res.snapshot;
      void writeToIndexedDB(currentSnapshot);
      emitSnapshot();
    });
  }, 4500);
}

async function ensureInitialized(): Promise<void> {
  if (storeReady) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const [localCached, serverData] = await Promise.all([
      readFromIndexedDB(),
      fetchServerStore(),
    ]);

    if (serverData) {
      serverAvailable = true;
      currentSnapshot =
        isEmptySnapshot(serverData.snapshot) && localCached && !isEmptySnapshot(localCached)
          ? localCached
          : serverData.snapshot;
    } else {
      serverAvailable = false;
      currentSnapshot = localCached ?? createEmptySnapshot();
    }

    storeReady = true;
    await writeToIndexedDB(currentSnapshot);
    emitSnapshot();
    startBackgroundSync();
  })().finally(() => {
    initPromise = null;
  });

  return initPromise;
}

export function useCornersStore(): { snapshot: CornersStoreSnapshot; loading: boolean } {
  const [snapshot, setSnapshot] = useState<CornersStoreSnapshot>(currentSnapshot);
  const [loading, setLoading] = useState(!storeReady);

  useEffect(() => {
    let active = true;
    const listener: StoreListener = (next) => {
      if (!active) return;
      setSnapshot(next);
      setLoading(false);
    };
    listeners.add(listener);
    if (storeReady) {
      setSnapshot(currentSnapshot);
      setLoading(false);
    } else {
      void ensureInitialized().then(() => {
        if (active) {
          setSnapshot(currentSnapshot);
          setLoading(false);
        }
      });
    }
    return () => {
      active = false;
      listeners.delete(listener);
    };
  }, []);

  return { snapshot, loading };
}

async function applyMutation(
  localUpdater: (prev: CornersStoreSnapshot) => CornersStoreSnapshot,
  remoteCall?: () => Promise<Response>,
): Promise<void> {
  await ensureInitialized();
  currentSnapshot = localUpdater({
    ...currentSnapshot,
    cornerNotes: [...currentSnapshot.cornerNotes],
    noteComments: [...currentSnapshot.noteComments],
    cornerStatuses: { ...currentSnapshot.cornerStatuses },
    frontPolaroids: [...currentSnapshot.frontPolaroids],
    constellationStars: [...currentSnapshot.constellationStars],
    constellationLines: [...currentSnapshot.constellationLines],
    savedConstellations: [...currentSnapshot.savedConstellations],
    shootingStarWishes: [...currentSnapshot.shootingStarWishes],
  });
  await writeToIndexedDB(currentSnapshot);
  emitSnapshot();

  if (!remoteCall) return;
  try {
    const res = await remoteCall();
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      serverAvailable = true;
      const data = (await res.json()) as { snapshot?: unknown };
      if (data?.snapshot) {
        currentSnapshot = normalizeSnapshot(data.snapshot);
        await writeToIndexedDB(currentSnapshot);
        emitSnapshot();
      }
    }
  } catch {
    // IndexedDB already saved the change permanently on this device
  }
}

export const cornersStoreActions = {
  async saveCornerStatus(record: CornerStatusRecord): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        cornerStatuses: { ...prev.cornerStatuses, [record.corner]: record },
      }),
      () =>
        fetch(`/api/store/statuses/${encodeURIComponent(record.corner)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        }),
    );
  },

  async createNote(note: CornerNote): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        cornerNotes: [...prev.cornerNotes, note],
      }),
      () =>
        fetch('/api/store/notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(note),
        }),
    );
  },

  async updateNote(
    id: string,
    patch: Partial<
      Pick<
        CornerNote,
        | 'title'
        | 'body'
        | 'segments'
        | 'imageData'
        | 'audioData'
        | 'audioDurationMs'
        | 'unlockAtMs'
        | 'stamp'
        | 'pinned'
      >
    >,
  ): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        cornerNotes: prev.cornerNotes.map((n) => (n.id === id ? { ...n, ...patch } : n)),
      }),
      () =>
        fetch(`/api/store/notes/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        }),
    );
  },

  async toggleNoteReaction(
    id: string,
    key: 'heart' | 'star' | 'moon',
    actorUid: string,
  ): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        cornerNotes: prev.cornerNotes.map((n) => {
          if (n.id !== id) return n;
          const list = n.reactions[key] ?? [];
          const nextList = list.includes(actorUid)
            ? list.filter((u) => u !== actorUid)
            : list.length < 20
              ? [...list, actorUid]
              : list;
          return { ...n, reactions: { ...n.reactions, [key]: nextList } };
        }),
      }),
      () =>
        fetch(`/api/store/notes/${encodeURIComponent(id)}/reaction`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key, actorUid }),
        }),
    );
  },

  async deleteNote(id: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        cornerNotes: prev.cornerNotes.filter((n) => n.id !== id),
        noteComments: prev.noteComments.filter((c) => c.noteId !== id),
      }),
      () =>
        fetch(`/api/store/notes/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }),
    );
  },

  async createComment(comment: NoteComment): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        noteComments: [...prev.noteComments, comment],
      }),
      () =>
        fetch('/api/store/comments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(comment),
        }),
    );
  },

  async updateComment(id: string, body: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        noteComments: prev.noteComments.map((c) => (c.id === id ? { ...c, body } : c)),
      }),
      () =>
        fetch(`/api/store/comments/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body }),
        }),
    );
  },

  async deleteComment(id: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        noteComments: prev.noteComments.filter((c) => c.id !== id),
      }),
      () =>
        fetch(`/api/store/comments/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }),
    );
  },

  async createPolaroid(item: FrontPolaroid): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        frontPolaroids: [...prev.frontPolaroids, item],
      }),
      () =>
        fetch('/api/store/polaroids', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        }),
    );
  },

  async updatePolaroid(
    id: string,
    patch: Partial<Pick<FrontPolaroid, 'caption' | 'favorited' | 'archived'>>,
  ): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        frontPolaroids: prev.frontPolaroids.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }),
      () =>
        fetch(`/api/store/polaroids/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        }),
    );
  },

  async reorderPolaroids(
    firstId: string,
    firstOrder: number,
    secondId: string,
    secondOrder: number,
  ): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        frontPolaroids: prev.frontPolaroids.map((p) =>
          p.id === firstId
            ? { ...p, sortOrder: firstOrder }
            : p.id === secondId
              ? { ...p, sortOrder: secondOrder }
              : p,
        ),
      }),
      () =>
        fetch('/api/store/polaroids/reorder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstId, firstOrder, secondId, secondOrder }),
        }),
    );
  },

  async deletePolaroid(id: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        frontPolaroids: prev.frontPolaroids.filter((p) => p.id !== id),
      }),
      () =>
        fetch(`/api/store/polaroids/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }),
    );
  },

  async addStar(star: ConstellationStar): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        constellationStars: [...prev.constellationStars, star],
      }),
      () =>
        fetch('/api/store/stars', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(star),
        }),
    );
  },

  async renameStar(id: string, label: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        constellationStars: prev.constellationStars.map((s) => (s.id === id ? { ...s, label } : s)),
      }),
      () =>
        fetch(`/api/store/stars/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ label }),
        }),
    );
  },

  async removeStar(id: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        constellationStars: prev.constellationStars.filter((s) => s.id !== id),
        constellationLines: prev.constellationLines.filter(
          (l) => l.fromStarId !== id && l.toStarId !== id,
        ),
      }),
      () =>
        fetch(`/api/store/stars/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }),
    );
  },

  async addLine(line: ConstellationLine): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        constellationLines: [...prev.constellationLines, line],
      }),
      () =>
        fetch('/api/store/lines', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(line),
        }),
    );
  },

  async removeLine(id: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        constellationLines: prev.constellationLines.filter((l) => l.id !== id),
      }),
      () =>
        fetch(`/api/store/lines/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }),
    );
  },

  async saveConstellation(item: SavedConstellation, clearSky: boolean): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        savedConstellations: [...prev.savedConstellations, item],
        constellationStars: clearSky ? [] : prev.constellationStars,
        constellationLines: clearSky ? [] : prev.constellationLines,
      }),
      () =>
        fetch('/api/store/constellations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...item, clearSky }),
        }),
    );
  },

  async deleteSavedConstellation(id: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        savedConstellations: prev.savedConstellations.filter((c) => c.id !== id),
      }),
      () =>
        fetch(`/api/store/constellations/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }),
    );
  },

  async replaceSky(
    stars: ConstellationStar[],
    lines: ConstellationLine[],
    authorUid: string,
    authorName: string,
  ): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        constellationStars: stars,
        constellationLines: lines,
      }),
      () =>
        fetch('/api/store/constellations/replace-sky', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stars, lines, authorUid, authorName }),
        }),
    );
  },

  async createWish(wish: ShootingStarWish): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        shootingStarWishes: [...prev.shootingStarWishes, wish],
      }),
      () =>
        fetch('/api/store/wishes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(wish),
        }),
    );
  },

  async toggleWishFulfilled(id: string, fulfilled: boolean): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        shootingStarWishes: prev.shootingStarWishes.map((w) =>
          w.id === id ? { ...w, fulfilled } : w,
        ),
      }),
      () =>
        fetch(`/api/store/wishes/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fulfilled }),
        }),
    );
  },

  async deleteWish(id: string): Promise<void> {
    await applyMutation(
      (prev) => ({
        ...prev,
        shootingStarWishes: prev.shootingStarWishes.filter((w) => w.id !== id),
      }),
      () =>
        fetch(`/api/store/wishes/${encodeURIComponent(id)}`, {
          method: 'DELETE',
        }),
    );
  },
};

function readInitialPartner(): PartnerName {
  try {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem(PARTNER_STORAGE_KEY) : null;
    return saved === 'Emanuel' ? 'Emanuel' : 'Kamal';
  } catch {
    return 'Kamal';
  }
}

let activePartner: PartnerName = readInitialPartner();
const partnerListeners = new Set<(p: PartnerName) => void>();

export function setPartnerIdentity(next: PartnerName): void {
  activePartner = next;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(PARTNER_STORAGE_KEY, next);
    }
  } catch {
    // ignore storage errors
  }
  for (const listener of partnerListeners) {
    listener(activePartner);
  }
}

export function usePartnerIdentity(): {
  partner: PartnerName;
  authorUid: string;
  authorName: string;
  setPartner: (next: PartnerName) => void;
} {
  const [partner, setLocalPartner] = useState<PartnerName>(activePartner);

  useEffect(() => {
    const listener = (next: PartnerName) => setLocalPartner(next);
    partnerListeners.add(listener);
    if (activePartner !== partner) {
      setLocalPartner(activePartner);
    }
    return () => {
      partnerListeners.delete(listener);
    };
  }, [partner]);

  return {
    partner,
    authorUid: partner === 'Emanuel' ? 'emanuel' : 'kamal',
    authorName: partner,
    setPartner: setPartnerIdentity,
  };
}
