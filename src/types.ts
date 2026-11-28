export type ViewName = 'front' | 'kamal' | 'emanuel' | 'constellation' | 'wishes';
export type CornerName = 'kamal' | 'emanuel';

export interface NoteSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
  br?: boolean;
}

export interface CornerNote {
  id: string;
  corner: CornerName;
  authorUid: string;
  authorName: string;
  title: string;
  body: string;
  segments: NoteSegment[];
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

export interface NoteComment {
  id: string;
  noteId: string;
  corner: CornerName;
  authorUid: string;
  authorName: string;
  body: string;
  visibility: 'shared';
  createdAtMs: number;
}

export interface ConstellationStar {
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

export interface ConstellationLine {
  id: string;
  fromStarId: string;
  toStarId: string;
  authorUid: string;
  visibility: 'shared';
  createdAtMs: number;
}

export interface SavedConstellationLine {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  fromTone: 'silver' | 'gold';
  toTone: 'silver' | 'gold';
}

export interface SavedConstellation {
  id: string;
  title: string;
  caption: string;
  stars: Array<{ id: string; x: number; y: number; label: string; tone: 'silver' | 'gold' }>;
  lines: SavedConstellationLine[];
  starCount: number;
  lineCount: number;
  authorUid: string;
  authorName: string;
  visibility: 'shared';
  createdAtMs: number;
}

export interface FrontPolaroid {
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

export type PartnerName = 'Kamal' | 'Emanuel';

export interface CornerStatusRecord {
  corner: CornerName;
  text: string;
  mood: string;
  updatedByUid: string;
  updatedByName: string;
  updatedAtMs: number;
}

export interface CornersStoreSnapshot {
  cornerNotes: CornerNote[];
  noteComments: NoteComment[];
  cornerStatuses: Record<CornerName, CornerStatusRecord | null>;
  frontPolaroids: FrontPolaroid[];
  constellationStars: ConstellationStar[];
  constellationLines: ConstellationLine[];
  savedConstellations: SavedConstellation[];
  shootingStarWishes: ShootingStarWish[];
}

export type PlaybackMode = 'youtube' | 'preview' | null;

export interface PlaylistTrack {
  id: string;
  uri: string;
  title: string;
  artist: string;
  durationMs: number;
  previewUrl: string | null;
}

export interface PlaylistData {
  id: string;
  name: string;
  owner: string;
  coverUrl: string;
  url: string;
  tracks: PlaylistTrack[];
}

export type WeatherCondition =
  | 'clear_day'
  | 'night'
  | 'partly_cloudy'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'storm';

export interface WeatherInfo {
  condition: WeatherCondition;
  temperatureC: number | null;
  label: string;
}

export interface ShootingStarWish {
  id: string;
  wish: string;
  tone: 'silver' | 'gold';
  originView: ViewName;
  x: number;
  y: number;
  fulfilled: boolean;
  authorUid: string;
  authorName: string;
  visibility: 'shared';
  createdAtMs: number;
}
