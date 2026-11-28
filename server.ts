import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  DEFAULT_PLAYLIST,
  PLAYLIST_ID,
  PLAYLIST_URL,
  type PlaylistData,
  type PlaylistTrack,
} from './server/defaultPlaylist.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PLAYLIST_CACHE_TTL_MS = 5 * 60 * 1000;
const TRACK_CACHE_TTL_MS = 60 * 60 * 1000;

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'corners-store.json');

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{3,128}$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const NOTE_IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const AUDIO_DATA_RE = /^data:audio\/(webm|mp4|ogg|mpeg|wav);base64,[A-Za-z0-9+/=]+$/;
const MAX_IMAGE_LEN = 260_000;
const MAX_AUDIO_LEN = 900_000;
const MAX_UNLOCK_MS = 4102444800000;
const VALID_CORNERS = new Set(['kamal', 'emanuel']);
const VALID_VIEWS = new Set(['front', 'kamal', 'emanuel', 'constellation', 'wishes']);
const VALID_MOODS = new Set(['', 'missing_you', 'studying', 'listening', 'resting', 'out_walking', 'asleep']);
const VALID_STAMPS = new Set([
  '',
  'tulip_pink',
  'tulip_red',
  'tulip_peach',
  'tulip_yellow',
  'tulip_lavender',
  'tulip_blue',
  'tulip_white',
  'tulip_burgundy',
]);
const VALID_REACTIONS = new Set(['heart', 'star', 'moon']);

interface NoteSegmentRecord {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
  br?: boolean;
}

interface CornerNoteRecord {
  id: string;
  corner: 'kamal' | 'emanuel';
  authorUid: string;
  authorName: string;
  title: string;
  body: string;
  segments: NoteSegmentRecord[];
  imageData: string;
  audioData: string;
  audioDurationMs: number;
  unlockAtMs: number;
  stamp: string;
  pinned: boolean;
  reactions: {
    star: string[];
    heart: string[];
    moon: string[];
  };
  visibility: 'shared';
  createdAtMs: number;
}

interface NoteCommentRecord {
  id: string;
  noteId: string;
  corner: 'kamal' | 'emanuel';
  authorUid: string;
  authorName: string;
  body: string;
  visibility: 'shared';
  createdAtMs: number;
}

interface CornerStatusRecord {
  corner: 'kamal' | 'emanuel';
  text: string;
  mood: string;
  updatedByUid: string;
  updatedByName: string;
  updatedAtMs: number;
}

interface FrontPolaroidRecord {
  id: string;
  authorUid: string;
  authorName: string;
  imageData: string;
  caption: string;
  sortOrder: number;
  favorited: boolean;
  archived: boolean;
  visibility: 'shared';
  createdAtMs: number;
}

interface ConstellationStarRecord {
  id: string;
  x: number;
  y: number;
  label: string;
  tone: 'silver' | 'gold';
  authorUid: string;
  authorName: string;
  visibility: 'shared';
  createdAtMs: number;
}

interface ConstellationLineRecord {
  id: string;
  fromStarId: string;
  toStarId: string;
  authorUid: string;
  visibility: 'shared';
  createdAtMs: number;
}

interface SavedConstellationRecord {
  id: string;
  title: string;
  caption: string;
  stars: Array<{ id: string; x: number; y: number; label: string; tone: 'silver' | 'gold' }>;
  lines: Array<{
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    fromTone: 'silver' | 'gold';
    toTone: 'silver' | 'gold';
  }>;
  starCount: number;
  lineCount: number;
  authorUid: string;
  authorName: string;
  visibility: 'shared';
  createdAtMs: number;
}

interface ShootingStarWishRecord {
  id: string;
  wish: string;
  tone: 'silver' | 'gold';
  originView: 'front' | 'kamal' | 'emanuel' | 'constellation' | 'wishes';
  x: number;
  y: number;
  fulfilled: boolean;
  authorUid: string;
  authorName: string;
  visibility: 'shared';
  createdAtMs: number;
}

interface CornersStoreState {
  version: number;
  cornerNotes: CornerNoteRecord[];
  noteComments: NoteCommentRecord[];
  cornerStatuses: {
    kamal: CornerStatusRecord | null;
    emanuel: CornerStatusRecord | null;
  };
  frontPolaroids: FrontPolaroidRecord[];
  constellationStars: ConstellationStarRecord[];
  constellationLines: ConstellationLineRecord[];
  savedConstellations: SavedConstellationRecord[];
  shootingStarWishes: ShootingStarWishRecord[];
}

function emptyStore(): CornersStoreState {
  return {
    version: 1,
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

function cleanStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function cleanRawStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.slice(0, maxLen) : '';
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function makeId(prefix: string, candidate?: unknown): string {
  if (typeof candidate === 'string' && SAFE_ID_RE.test(candidate.trim())) {
    return candidate.trim();
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeSegments(raw: unknown): NoteSegmentRecord[] {
  if (!Array.isArray(raw)) return [];
  const out: NoteSegmentRecord[] = [];
  for (const item of raw.slice(0, 150)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const seg: NoteSegmentRecord = {
      text: cleanRawStr(obj.text, 2000),
    };
    if (obj.bold) seg.bold = true;
    if (obj.italic) seg.italic = true;
    if (obj.underline) seg.underline = true;
    if (obj.br) seg.br = true;
    if (typeof obj.color === 'string' && HEX_COLOR_RE.test(obj.color)) {
      seg.color = obj.color.toLowerCase();
    }
    out.push(seg);
  }
  return out;
}

function sanitizeImageData(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  if (raw.length > MAX_IMAGE_LEN || !NOTE_IMAGE_RE.test(raw)) return '';
  return raw;
}

function sanitizeAudioData(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  if (raw.length > MAX_AUDIO_LEN || !AUDIO_DATA_RE.test(raw)) return '';
  return raw;
}

function normalizeStore(raw: unknown): CornersStoreState {
  const base = emptyStore();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.version === 'number' && Number.isFinite(obj.version) && obj.version >= 1) {
    base.version = Math.floor(obj.version);
  }
  if (Array.isArray(obj.cornerNotes)) {
    base.cornerNotes = obj.cornerNotes.filter((n): n is CornerNoteRecord => Boolean(n && typeof n === 'object'));
  }
  if (Array.isArray(obj.noteComments)) {
    base.noteComments = obj.noteComments.filter((c): c is NoteCommentRecord => Boolean(c && typeof c === 'object'));
  }
  if (obj.cornerStatuses && typeof obj.cornerStatuses === 'object') {
    const statuses = obj.cornerStatuses as Record<string, unknown>;
    base.cornerStatuses = {
      kamal:
        statuses.kamal && typeof statuses.kamal === 'object'
          ? (statuses.kamal as CornerStatusRecord)
          : null,
      emanuel:
        statuses.emanuel && typeof statuses.emanuel === 'object'
          ? (statuses.emanuel as CornerStatusRecord)
          : null,
    };
  }
  if (Array.isArray(obj.frontPolaroids)) {
    base.frontPolaroids = obj.frontPolaroids.filter((p): p is FrontPolaroidRecord => Boolean(p && typeof p === 'object'));
  }
  if (Array.isArray(obj.constellationStars)) {
    base.constellationStars = obj.constellationStars.filter(
      (s): s is ConstellationStarRecord => Boolean(s && typeof s === 'object'),
    );
  }
  if (Array.isArray(obj.constellationLines)) {
    base.constellationLines = obj.constellationLines.filter(
      (l): l is ConstellationLineRecord => Boolean(l && typeof l === 'object'),
    );
  }
  if (Array.isArray(obj.savedConstellations)) {
    base.savedConstellations = obj.savedConstellations.filter(
      (c): c is SavedConstellationRecord => Boolean(c && typeof c === 'object'),
    );
  }
  if (Array.isArray(obj.shootingStarWishes)) {
    base.shootingStarWishes = obj.shootingStarWishes.filter(
      (w): w is ShootingStarWishRecord => Boolean(w && typeof w === 'object'),
    );
  }
  return base;
}

let storeMemory: CornersStoreState | null = null;
let storeQueue: Promise<unknown> = Promise.resolve();

async function ensureStoreLoaded(): Promise<CornersStoreState> {
  if (storeMemory) return storeMemory;
  try {
    const raw = await fs.promises.readFile(STORE_FILE, 'utf8');
    storeMemory = normalizeStore(JSON.parse(raw));
  } catch {
    storeMemory = emptyStore();
    try {
      await persistStoreToDisk(storeMemory);
    } catch {
      // ignore if directory cannot be created yet
    }
  }
  return storeMemory;
}

async function persistStoreToDisk(next: CornersStoreState): Promise<void> {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = path.resolve(DATA_DIR, `corners-store.${process.pid}.${Date.now()}.tmp`);
  if (!tmpFile.startsWith(DATA_DIR + path.sep) || !STORE_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  await fs.promises.writeFile(tmpFile, JSON.stringify(next, null, 2), 'utf8');
  await fs.promises.rename(tmpFile, STORE_FILE);
}

function mutateStore<T>(fn: (state: CornersStoreState) => T): Promise<T> {
  const task = storeQueue.then(async () => {
    const state = await ensureStoreLoaded();
    const result = fn(state);
    state.version += 1;
    await persistStoreToDisk(state);
    return result;
  });
  storeQueue = task.catch(() => {});
  return task;
}

let cachedPlaylist: { data: PlaylistData; expiresAt: number } | null = null;
const trackCache = new Map<
  string,
  { videoIds: string[]; previewUrl: string | null; expiresAt: number }
>();

function extractNextData(html: string): Record<string, unknown> | null {
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match?.[1]) return null;
  try {
    return JSON.parse(match[1]) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function fetchLivePlaylist(): Promise<PlaylistData> {
  const now = Date.now();
  if (cachedPlaylist && cachedPlaylist.expiresAt > now) {
    return cachedPlaylist.data;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(`https://open.spotify.com/embed/playlist/${PLAYLIST_ID}`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Spotify embed HTTP ${response.status}`);
    }

    const html = await response.text();
    const nextData = extractNextData(html) as {
      props?: {
        pageProps?: {
          state?: {
            data?: {
              entity?: {
                id?: string;
                name?: string;
                title?: string;
                subtitle?: string;
                coverArt?: { sources?: Array<{ url?: string }> };
                trackList?: Array<{
                  uri?: string;
                  title?: string;
                  subtitle?: string;
                  duration?: number;
                  audioPreview?: { url?: string };
                }>;
              };
            };
          };
        };
      };
    } | null;

    const entity = nextData?.props?.pageProps?.state?.data?.entity;
    const rawTracks = entity?.trackList;
    if (entity && Array.isArray(rawTracks) && rawTracks.length > 0) {
      const tracks: PlaylistTrack[] = rawTracks
        .map((t) => {
          const uri = typeof t.uri === 'string' ? t.uri : '';
          const id = uri.startsWith('spotify:track:') ? uri.slice('spotify:track:'.length) : '';
          if (!id) return null;
          return {
            id,
            uri,
            title: typeof t.title === 'string' && t.title ? t.title : 'Untitled track',
            artist: typeof t.subtitle === 'string' && t.subtitle ? t.subtitle : 'Unknown artist',
            durationMs: typeof t.duration === 'number' && t.duration > 0 ? t.duration : 180000,
            previewUrl: typeof t.audioPreview?.url === 'string' ? t.audioPreview.url : null,
          };
        })
        .filter((t): t is PlaylistTrack => t !== null);

      if (tracks.length > 0) {
        const data: PlaylistData = {
          id: entity.id || PLAYLIST_ID,
          name: entity.name || entity.title || DEFAULT_PLAYLIST.name,
          owner: entity.subtitle || DEFAULT_PLAYLIST.owner,
          coverUrl: entity.coverArt?.sources?.[0]?.url || DEFAULT_PLAYLIST.coverUrl,
          url: PLAYLIST_URL,
          tracks,
        };
        cachedPlaylist = { data, expiresAt: now + PLAYLIST_CACHE_TTL_MS };
        return data;
      }
    }
  } catch {
    // Fall back to default playlist snapshot below
  }

  cachedPlaylist = { data: DEFAULT_PLAYLIST, expiresAt: now + 60_000 };
  return DEFAULT_PLAYLIST;
}

async function searchYouTubeIds(query: string): Promise<string[]> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`,
      {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: controller.signal,
      },
    );
    clearTimeout(timeout);
    if (!res.ok) return [];
    const html = await res.text();
    const matches = [...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map((m) => m[1]);
    return Array.from(new Set(matches)).slice(0, 8);
  } catch {
    return [];
  }
}

async function isEmbeddableYouTube(videoId: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`,
      { signal: controller.signal },
    );
    clearTimeout(timeout);
    return res.ok;
  } catch {
    return false;
  }
}

async function lookupTrackAudio(trackId: string): Promise<{
  trackId: string;
  videoIds: string[];
  previewUrl: string | null;
}> {
  const now = Date.now();
  const cached = trackCache.get(trackId);
  if (cached && cached.expiresAt > now) {
    return { trackId, videoIds: cached.videoIds, previewUrl: cached.previewUrl };
  }

  const playlist = await fetchLivePlaylist();
  const track = playlist.tracks.find((t) => t.id === trackId);
  const previewUrl = track?.previewUrl ?? null;

  if (!track) {
    return { trackId, videoIds: [], previewUrl };
  }

  const cleanArtist = track.artist.replace(/\u00a0/g, ' ').split(',')[0].trim();
  const [audioIds, lyricsIds, generalIds] = await Promise.all([
    searchYouTubeIds(`${track.title} ${cleanArtist} official audio`),
    searchYouTubeIds(`${track.title} ${cleanArtist} lyrics`),
    searchYouTubeIds(`${track.title} ${cleanArtist}`),
  ]);

  const merged = Array.from(new Set([...audioIds.slice(0, 3), ...lyricsIds.slice(0, 3), ...generalIds]));
  const candidates = merged.slice(0, 6);

  const checks = await Promise.all(
    candidates.map(async (id) => ({ id, ok: await isEmbeddableYouTube(id) })),
  );
  const videoIds = checks.filter((c) => c.ok).map((c) => c.id);

  trackCache.set(trackId, {
    videoIds,
    previewUrl,
    expiresAt: now + TRACK_CACHE_TTL_MS,
  });

  return { trackId, videoIds, previewUrl };
}

function sendStoreSnapshot(res: Response, state: CornersStoreState) {
  res.json({
    version: state.version,
    snapshot: {
      cornerNotes: state.cornerNotes,
      noteComments: state.noteComments,
      cornerStatuses: state.cornerStatuses,
      frontPolaroids: state.frontPolaroids,
      constellationStars: state.constellationStars,
      constellationLines: state.constellationLines,
      savedConstellations: state.savedConstellations,
      shootingStarWishes: state.shootingStarWishes,
    },
  });
}

async function startServer() {
  await ensureStoreLoaded();
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/store', async (_req: Request, res: Response) => {
    try {
      const state = await ensureStoreLoaded();
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to read store' });
    }
  });

  app.post('/api/store/notes', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const corner = b?.corner === 'emanuel' ? 'emanuel' : b?.corner === 'kamal' ? 'kamal' : null;
    if (!corner) {
      res.status(400).json({ error: 'Invalid corner' });
      return;
    }
    const segments = sanitizeSegments(b.segments);
    const body = cleanStr(b.body, 4000);
    const imageData = sanitizeImageData(b.imageData);
    const audioData = sanitizeAudioData(b.audioData);
    if (!body && !imageData && !audioData) {
      res.status(400).json({ error: 'Empty note' });
      return;
    }

    const note: CornerNoteRecord = {
      id: makeId('cnote', b.id),
      corner,
      authorUid: cleanStr(b.authorUid, 80) || 'kamal',
      authorName: cleanStr(b.authorName, 80) || 'Partner',
      title: cleanStr(b.title, 120),
      body,
      segments: body ? segments : [],
      imageData,
      audioData,
      audioDurationMs: audioData ? Math.round(clampNum(b.audioDurationMs, 0, 120000, 0)) : 0,
      unlockAtMs: Math.round(clampNum(b.unlockAtMs, 0, MAX_UNLOCK_MS, 0)),
      stamp: typeof b.stamp === 'string' && VALID_STAMPS.has(b.stamp) ? b.stamp : '',
      pinned: Boolean(b.pinned),
      reactions: { star: [], heart: [], moon: [] },
      visibility: 'shared',
      createdAtMs: clampNum(b.createdAtMs, 0, Date.now() + 60000, Date.now()),
    };

    try {
      const state = await mutateStore((s) => {
        if (s.cornerNotes.length >= 1000) {
          throw new Error('STORE_LIMIT');
        }
        const existingIdx = s.cornerNotes.findIndex((n) => n.id === note.id);
        if (existingIdx >= 0) s.cornerNotes[existingIdx] = note;
        else s.cornerNotes.push(note);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to save note' });
    }
  });

  app.patch('/api/store/notes/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid note id' });
      return;
    }
    const b = req.body as Record<string, unknown>;
    try {
      const state = await mutateStore((s) => {
        const note = s.cornerNotes.find((n) => n.id === id);
        if (!note) return null;
        if ('pinned' in b) note.pinned = Boolean(b.pinned);
        if ('title' in b) note.title = cleanStr(b.title, 120);
        if ('body' in b || 'segments' in b || 'imageData' in b || 'audioData' in b) {
          const nextSegments = 'segments' in b ? sanitizeSegments(b.segments) : note.segments;
          const nextBody = 'body' in b ? cleanStr(b.body, 4000) : note.body;
          const nextImage = 'imageData' in b ? sanitizeImageData(b.imageData) : note.imageData;
          const nextAudio = 'audioData' in b ? sanitizeAudioData(b.audioData) : note.audioData;
          if (nextBody || nextImage || nextAudio) {
            note.body = nextBody;
            note.segments = nextBody ? nextSegments : [];
            note.imageData = nextImage;
            note.audioData = nextAudio;
            note.audioDurationMs = nextAudio
              ? Math.round(clampNum(b.audioDurationMs ?? note.audioDurationMs, 0, 120000, 0))
              : 0;
          }
        }
        if ('unlockAtMs' in b) {
          note.unlockAtMs = Math.round(clampNum(b.unlockAtMs, 0, MAX_UNLOCK_MS, 0));
        }
        if ('stamp' in b && typeof b.stamp === 'string' && VALID_STAMPS.has(b.stamp)) {
          note.stamp = b.stamp;
        }
        return s;
      });
      if (!state) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to update note' });
    }
  });

  app.post('/api/store/notes/:id/reaction', async (req: Request, res: Response) => {
    const id = req.params.id;
    const b = req.body as Record<string, unknown>;
    const key = typeof b?.key === 'string' && VALID_REACTIONS.has(b.key)
      ? (b.key as 'heart' | 'star' | 'moon')
      : null;
    const actorUid = cleanStr(b?.actorUid, 80);
    if (!SAFE_ID_RE.test(id) || !key || !actorUid) {
      res.status(400).json({ error: 'Invalid reaction request' });
      return;
    }

    try {
      const state = await mutateStore((s) => {
        const note = s.cornerNotes.find((n) => n.id === id);
        if (!note) return null;
        const current = note.reactions[key] ?? [];
        if (current.includes(actorUid)) {
          note.reactions[key] = current.filter((u) => u !== actorUid);
        } else if (current.length < 20) {
          note.reactions[key] = [...current, actorUid];
        }
        return s;
      });
      if (!state) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to toggle reaction' });
    }
  });

  app.delete('/api/store/notes/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid note id' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        s.cornerNotes = s.cornerNotes.filter((n) => n.id !== id);
        s.noteComments = s.noteComments.filter((c) => c.noteId !== id);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to delete note' });
    }
  });

  app.post('/api/store/comments', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const noteId = cleanStr(b?.noteId, 128);
    const corner = b?.corner === 'emanuel' ? 'emanuel' : b?.corner === 'kamal' ? 'kamal' : null;
    const body = cleanStr(b?.body, 800);
    if (!SAFE_ID_RE.test(noteId) || !corner || !body) {
      res.status(400).json({ error: 'Invalid comment' });
      return;
    }
    const comment: NoteCommentRecord = {
      id: makeId('ncom', b.id),
      noteId,
      corner,
      authorUid: cleanStr(b.authorUid, 80) || 'kamal',
      authorName: cleanStr(b.authorName, 80) || 'Partner',
      body,
      visibility: 'shared',
      createdAtMs: clampNum(b.createdAtMs, 0, Date.now() + 60000, Date.now()),
    };

    try {
      const state = await mutateStore((s) => {
        if (s.noteComments.length >= 4000) {
          throw new Error('STORE_LIMIT');
        }
        s.noteComments.push(comment);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to save comment' });
    }
  });

  app.patch('/api/store/comments/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    const body = cleanStr((req.body as Record<string, unknown>)?.body, 800);
    if (!SAFE_ID_RE.test(id) || !body) {
      res.status(400).json({ error: 'Invalid comment update' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        const comment = s.noteComments.find((c) => c.id === id);
        if (!comment) return null;
        comment.body = body;
        return s;
      });
      if (!state) {
        res.status(404).json({ error: 'Comment not found' });
        return;
      }
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to update comment' });
    }
  });

  app.delete('/api/store/comments/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid comment id' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        s.noteComments = s.noteComments.filter((c) => c.id !== id);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to delete comment' });
    }
  });

  app.put('/api/store/statuses/:corner', async (req: Request, res: Response) => {
    const corner = req.params.corner;
    if (!VALID_CORNERS.has(corner)) {
      res.status(400).json({ error: 'Invalid corner' });
      return;
    }
    const typedCorner = corner as 'kamal' | 'emanuel';
    const b = req.body as Record<string, unknown>;
    const record: CornerStatusRecord = {
      corner: typedCorner,
      text: cleanStr(b?.text, 140),
      mood: typeof b?.mood === 'string' && VALID_MOODS.has(b.mood) ? b.mood : '',
      updatedByUid: cleanStr(b?.updatedByUid, 80) || typedCorner,
      updatedByName: cleanStr(b?.updatedByName, 80) || 'Partner',
      updatedAtMs: Date.now(),
    };
    try {
      const state = await mutateStore((s) => {
        s.cornerStatuses[typedCorner] = record;
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to update status' });
    }
  });

  app.post('/api/store/polaroids', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const imageData = sanitizeImageData(b?.imageData);
    if (!imageData) {
      res.status(400).json({ error: 'Invalid polaroid image' });
      return;
    }
    const item: FrontPolaroidRecord = {
      id: makeId('pol', b.id),
      authorUid: cleanStr(b.authorUid, 80) || 'kamal',
      authorName: cleanStr(b.authorName, 80) || 'Partner',
      imageData,
      caption: cleanStr(b.caption, 60),
      sortOrder: clampNum(b.sortOrder, 0, Number.MAX_SAFE_INTEGER, Date.now()),
      favorited: false,
      archived: false,
      visibility: 'shared',
      createdAtMs: clampNum(b.createdAtMs, 0, Date.now() + 60000, Date.now()),
    };

    try {
      const state = await mutateStore((s) => {
        if (s.frontPolaroids.length >= 200) {
          throw new Error('STORE_LIMIT');
        }
        s.frontPolaroids.push(item);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to save polaroid' });
    }
  });

  app.patch('/api/store/polaroids/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid polaroid id' });
      return;
    }
    const b = req.body as Record<string, unknown>;
    try {
      const state = await mutateStore((s) => {
        const item = s.frontPolaroids.find((p) => p.id === id);
        if (!item) return null;
        if ('caption' in b) item.caption = cleanStr(b.caption, 60);
        if ('favorited' in b) item.favorited = Boolean(b.favorited);
        if ('archived' in b) item.archived = Boolean(b.archived);
        return s;
      });
      if (!state) {
        res.status(404).json({ error: 'Polaroid not found' });
        return;
      }
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to update polaroid' });
    }
  });

  app.post('/api/store/polaroids/reorder', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const firstId = cleanStr(b?.firstId, 128);
    const secondId = cleanStr(b?.secondId, 128);
    if (!SAFE_ID_RE.test(firstId) || !SAFE_ID_RE.test(secondId)) {
      res.status(400).json({ error: 'Invalid polaroid reorder ids' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        const first = s.frontPolaroids.find((p) => p.id === firstId);
        const second = s.frontPolaroids.find((p) => p.id === secondId);
        if (first && second) {
          first.sortOrder = clampNum(b.firstOrder, 0, Number.MAX_SAFE_INTEGER, first.sortOrder);
          second.sortOrder = clampNum(b.secondOrder, 0, Number.MAX_SAFE_INTEGER, second.sortOrder);
        }
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to reorder polaroids' });
    }
  });

  app.delete('/api/store/polaroids/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid polaroid id' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        s.frontPolaroids = s.frontPolaroids.filter((p) => p.id !== id);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to delete polaroid' });
    }
  });

  app.post('/api/store/stars', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const star: ConstellationStarRecord = {
      id: makeId('star', b?.id),
      x: clampNum(b?.x, 2, 98, 50),
      y: clampNum(b?.y, 4, 96, 50),
      label: cleanStr(b?.label, 40),
      tone: b?.tone === 'gold' ? 'gold' : 'silver',
      authorUid: cleanStr(b?.authorUid, 80) || 'kamal',
      authorName: cleanStr(b?.authorName, 80) || 'Partner',
      visibility: 'shared',
      createdAtMs: clampNum(b?.createdAtMs, 0, Date.now() + 60000, Date.now()),
    };
    try {
      const state = await mutateStore((s) => {
        if (s.constellationStars.length >= 250) {
          throw new Error('STORE_LIMIT');
        }
        s.constellationStars.push(star);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to add star' });
    }
  });

  app.patch('/api/store/stars/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid star id' });
      return;
    }
    const label = cleanStr((req.body as Record<string, unknown>)?.label, 40);
    try {
      const state = await mutateStore((s) => {
        const star = s.constellationStars.find((st) => st.id === id);
        if (!star) return null;
        star.label = label;
        return s;
      });
      if (!state) {
        res.status(404).json({ error: 'Star not found' });
        return;
      }
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to rename star' });
    }
  });

  app.delete('/api/store/stars/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid star id' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        s.constellationStars = s.constellationStars.filter((st) => st.id !== id);
        s.constellationLines = s.constellationLines.filter(
          (l) => l.fromStarId !== id && l.toStarId !== id,
        );
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to remove star' });
    }
  });

  app.post('/api/store/lines', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const fromStarId = cleanStr(b?.fromStarId, 128);
    const toStarId = cleanStr(b?.toStarId, 128);
    if (!SAFE_ID_RE.test(fromStarId) || !SAFE_ID_RE.test(toStarId) || fromStarId === toStarId) {
      res.status(400).json({ error: 'Invalid line endpoints' });
      return;
    }
    const line: ConstellationLineRecord = {
      id: makeId('line', b.id),
      fromStarId,
      toStarId,
      authorUid: cleanStr(b?.authorUid, 80) || 'kamal',
      visibility: 'shared',
      createdAtMs: clampNum(b?.createdAtMs, 0, Date.now() + 60000, Date.now()),
    };
    try {
      const state = await mutateStore((s) => {
        if (s.constellationLines.length >= 600) {
          throw new Error('STORE_LIMIT');
        }
        s.constellationLines.push(line);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to connect stars' });
    }
  });

  app.delete('/api/store/lines/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid line id' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        s.constellationLines = s.constellationLines.filter((l) => l.id !== id);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to remove line' });
    }
  });

  app.post('/api/store/constellations', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const title = cleanStr(b?.title, 60);
    if (!title) {
      res.status(400).json({ error: 'Title required' });
      return;
    }
    const rawStars = Array.isArray(b?.stars) ? b.stars.slice(0, 60) : [];
    const stars = rawStars
      .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
      .map((s, idx) => ({
        id: makeId(`star_${idx}`, s.id),
        x: clampNum(s.x, 2, 98, 50),
        y: clampNum(s.y, 4, 96, 50),
        label: cleanStr(s.label, 40),
        tone: (s.tone === 'gold' ? 'gold' : 'silver') as 'silver' | 'gold',
      }));
    const rawLines = Array.isArray(b?.lines) ? b.lines.slice(0, 120) : [];
    const lines = rawLines
      .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object'))
      .map((l) => ({
        fromX: clampNum(l.fromX, 0, 100, 50),
        fromY: clampNum(l.fromY, 0, 100, 50),
        toX: clampNum(l.toX, 0, 100, 50),
        toY: clampNum(l.toY, 0, 100, 50),
        fromTone: (l.fromTone === 'gold' ? 'gold' : 'silver') as 'silver' | 'gold',
        toTone: (l.toTone === 'gold' ? 'gold' : 'silver') as 'silver' | 'gold',
      }));

    const item: SavedConstellationRecord = {
      id: makeId('const', b?.id),
      title,
      caption: cleanStr(b?.caption, 160),
      stars,
      lines,
      starCount: stars.length,
      lineCount: lines.length,
      authorUid: cleanStr(b?.authorUid, 80) || 'kamal',
      authorName: cleanStr(b?.authorName, 80) || 'Partner',
      visibility: 'shared',
      createdAtMs: clampNum(b?.createdAtMs, 0, Date.now() + 60000, Date.now()),
    };

    const clearSky = Boolean(b?.clearSky);
    try {
      const state = await mutateStore((s) => {
        if (s.savedConstellations.length >= 200) {
          throw new Error('STORE_LIMIT');
        }
        s.savedConstellations.push(item);
        if (clearSky) {
          s.constellationStars = [];
          s.constellationLines = [];
        }
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to save constellation' });
    }
  });

  app.delete('/api/store/constellations/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid constellation id' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        s.savedConstellations = s.savedConstellations.filter((c) => c.id !== id);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to delete constellation' });
    }
  });

  app.post('/api/store/constellations/replace-sky', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const rawStars = Array.isArray(b?.stars) ? b.stars.slice(0, 60) : [];
    const stars: ConstellationStarRecord[] = rawStars
      .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
      .map((s, idx) => ({
        id: makeId(`star_${idx}`, s.id),
        x: clampNum(s.x, 2, 98, 50),
        y: clampNum(s.y, 4, 96, 50),
        label: cleanStr(s.label, 40),
        tone: s.tone === 'gold' ? 'gold' : 'silver',
        authorUid: cleanStr(b?.authorUid, 80) || 'kamal',
        authorName: cleanStr(b?.authorName, 80) || 'Partner',
        visibility: 'shared',
        createdAtMs: clampNum(s.createdAtMs, 0, Date.now() + 60000, Date.now() + idx),
      }));

    const rawLines = Array.isArray(b?.lines) ? b.lines.slice(0, 120) : [];
    const starIds = new Set(stars.map((s) => s.id));
    const lines: ConstellationLineRecord[] = rawLines
      .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object'))
      .map((l, idx) => ({
        id: makeId(`line_${idx}`, l.id),
        fromStarId: cleanStr(l.fromStarId, 128),
        toStarId: cleanStr(l.toStarId, 128),
        authorUid: cleanStr(b?.authorUid, 80) || 'kamal',
        visibility: 'shared' as const,
        createdAtMs: clampNum(l.createdAtMs, 0, Date.now() + 60000, Date.now() + idx),
      }))
      .filter((l) => starIds.has(l.fromStarId) && starIds.has(l.toStarId) && l.fromStarId !== l.toStarId);

    try {
      const state = await mutateStore((s) => {
        s.constellationStars = stars;
        s.constellationLines = lines;
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to update sky' });
    }
  });

  app.post('/api/store/wishes', async (req: Request, res: Response) => {
    const b = req.body as Record<string, unknown>;
    const wishText = cleanStr(b?.wish, 400);
    if (!wishText) {
      res.status(400).json({ error: 'Wish text required' });
      return;
    }
    const originView =
      typeof b?.originView === 'string' && VALID_VIEWS.has(b.originView)
        ? (b.originView as ShootingStarWishRecord['originView'])
        : 'front';
    const item: ShootingStarWishRecord = {
      id: makeId('wish', b?.id),
      wish: wishText,
      tone: b?.tone === 'gold' ? 'gold' : 'silver',
      originView,
      x: clampNum(b?.x, 8, 92, 50),
      y: clampNum(b?.y, 12, 84, 50),
      fulfilled: false,
      authorUid: cleanStr(b?.authorUid, 80) || 'kamal',
      authorName: cleanStr(b?.authorName, 80) || 'Partner',
      visibility: 'shared',
      createdAtMs: clampNum(b?.createdAtMs, 0, Date.now() + 60000, Date.now()),
    };
    try {
      const state = await mutateStore((s) => {
        if (s.shootingStarWishes.length >= 500) {
          throw new Error('STORE_LIMIT');
        }
        s.shootingStarWishes.push(item);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to save wish' });
    }
  });

  app.patch('/api/store/wishes/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid wish id' });
      return;
    }
    const b = req.body as Record<string, unknown>;
    try {
      const state = await mutateStore((s) => {
        const item = s.shootingStarWishes.find((w) => w.id === id);
        if (!item) return null;
        if ('fulfilled' in b) item.fulfilled = Boolean(b.fulfilled);
        return s;
      });
      if (!state) {
        res.status(404).json({ error: 'Wish not found' });
        return;
      }
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to update wish' });
    }
  });

  app.delete('/api/store/wishes/:id', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!SAFE_ID_RE.test(id)) {
      res.status(400).json({ error: 'Invalid wish id' });
      return;
    }
    try {
      const state = await mutateStore((s) => {
        s.shootingStarWishes = s.shootingStarWishes.filter((w) => w.id !== id);
        return s;
      });
      sendStoreSnapshot(res, state);
    } catch {
      res.status(500).json({ error: 'Unable to delete wish' });
    }
  });

  app.get('/api/playlist', async (_req: Request, res: Response) => {
    try {
      const playlist = await fetchLivePlaylist();
      res.json(playlist);
    } catch {
      res.json(DEFAULT_PLAYLIST);
    }
  });

  app.get('/api/playlist/track/:id', async (req: Request, res: Response) => {
    const rawId = req.params.id;
    if (!rawId || !/^[a-zA-Z0-9_-]{8,64}$/.test(rawId)) {
      res.status(400).json({ error: 'Invalid track ID' });
      return;
    }
    try {
      const result = await lookupTrackAudio(rawId);
      res.json(result);
    } catch {
      const fallbackTrack = DEFAULT_PLAYLIST.tracks.find((t) => t.id === rawId);
      res.json({
        trackId: rawId,
        videoIds: [],
        previewUrl: fallbackTrack?.previewUrl ?? null,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${port}`);
  });
}

startServer();
